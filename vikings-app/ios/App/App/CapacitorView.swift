import SwiftUI
import Capacitor
import StoreKit
import OSLog

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        VikingsViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

// Meldet den eigenen Kauf-Baustein an, bevor die Seite laedt.
class VikingsViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(VikingsKauf())
    }
}

// Eigener Kauf-Baustein (seit 23.12., Anlass: Probekaeufe endeten immer mit „User cancelled“, ohne den Grund zu nennen).
// kaufe: StoreKit 2, das Kauffenster wird ausdruecklich in das Fenster des Spiels gesetzt.
// kaufeAlt: aeltere Kauf-Schnittstelle (StoreKit 1). Sie nennt bei einem Fehlschlag Apples Fehlernummern.
// Beide liefern { transactionId, productIdentifier, jwsRepresentation } und schliessen NICHT ab: Das tut das Spiel nach der
// Gutschrift ueber finishTransaction von @capgo/native-purchases. Bei Fehlschlag { abgebrochen, bericht, test }.
@objc(VikingsKauf)
class VikingsKauf: CAPPlugin, CAPBridgedPlugin, SKProductsRequestDelegate, SKPaymentTransactionObserver {
    let identifier = "VikingsKauf"
    let jsName = "VikingsKauf"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "kaufe", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "kaufeAlt", returnType: CAPPluginReturnPromise)
    ]

    private var anfrage: SKProductsRequest?
    private var alterRuf: CAPPluginCall?
    private var altesProdukt = ""
    private var altesKonto = ""
    private var altSeit = Date()

    private var istTest: Bool { Bundle.main.appStoreReceiptURL?.lastPathComponent == "sandboxReceipt" }

    @objc func kaufe(_ call: CAPPluginCall) {
        let id = call.getString("produkt", ""), konto = call.getString("konto", "")
        Task { @MainActor in
            let seit = Date()
            do {
                guard let produkt = try await Product.products(for: [id]).first else {
                    await self.scheitert(call, "Produkt fehlt", seit, abgebrochen: false)
                    return
                }
                var wahl = Set<Product.PurchaseOption>()
                if let u = UUID(uuidString: konto) { wahl.insert(.appAccountToken(u)) }
                let ergebnis: Product.PurchaseResult
                if #available(iOS 17.0, *), let szene = self.bridge?.viewController?.view.window?.windowScene {
                    ergebnis = try await produkt.purchase(confirmIn: szene, options: wahl)
                } else {
                    ergebnis = try await produkt.purchase(options: wahl)
                }
                switch ergebnis {
                case .success(let v):
                    call.resolve(self.beleg(v))
                case .pending:
                    call.reject("Transaction pending")
                case .userCancelled:
                    await self.scheitert(call, "SK2 userCancelled", seit, abgebrochen: true)
                @unknown default:
                    call.reject("Unknown error")
                }
            } catch {
                await self.scheitert(call, "SK2 " + self.kette(error), seit, abgebrochen: false, text: error.localizedDescription)
            }
        }
    }

    @objc func kaufeAlt(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard self.alterRuf == nil else { call.reject("Es läuft schon ein Kauf"); return }
            self.altesProdukt = call.getString("produkt", "")
            self.altesKonto = call.getString("konto", "")
            self.altSeit = Date()
            self.alterRuf = call
            SKPaymentQueue.default().add(self)
            let a = SKProductsRequest(productIdentifiers: [self.altesProdukt])
            a.delegate = self
            self.anfrage = a
            a.start()
        }
    }

    func productsRequest(_ request: SKProductsRequest, didReceive response: SKProductsResponse) {
        DispatchQueue.main.async {
            guard let p = response.products.first else { self.altEnde(fehler: "SK1 Produkt fehlt", abgebrochen: false); return }
            let z = SKMutablePayment(product: p)
            if !self.altesKonto.isEmpty { z.applicationUsername = self.altesKonto }
            SKPaymentQueue.default().add(z)
        }
    }

    func request(_ request: SKRequest, didFailWithError error: Error) {
        DispatchQueue.main.async { self.altEnde(fehler: "SK1 Anfrage " + self.kette(error), abgebrochen: false) }
    }

    func paymentQueue(_ queue: SKPaymentQueue, updatedTransactions transactions: [SKPaymentTransaction]) {
        DispatchQueue.main.async {
            for t in transactions where self.alterRuf != nil && t.payment.productIdentifier == self.altesProdukt {
                switch t.transactionState {
                case .purchased:
                    self.altFertig(t.transactionIdentifier ?? "")
                case .failed:
                    let f = t.error
                    queue.finishTransaction(t)
                    let ab = (f as? SKError)?.code == .paymentCancelled
                    self.altEnde(fehler: "SK1 " + (f.map { self.kette($0) } ?? "ohne Fehler"), abgebrochen: ab)
                case .deferred:
                    self.altEnde(fehler: "SK1 deferred", abgebrochen: false)
                default:
                    break
                }
            }
        }
    }

    // Den signierten Beleg gibt es nur bei StoreKit 2; der Kauf ist dort unter derselben Nummer offen.
    private func altFertig(_ nummer: String) {
        guard let call = alterRuf else { return }
        alterRuf = nil
        SKPaymentQueue.default().remove(self)
        let produkt = altesProdukt, seit = altSeit
        Task { @MainActor in
            for _ in 0..<10 {
                for await v in StoreKit.Transaction.unfinished {
                    if case .verified(let t) = v, t.productID == produkt, nummer.isEmpty || String(t.id) == nummer {
                        call.resolve(self.beleg(v))
                        return
                    }
                }
                try? await Task.sleep(nanoseconds: 500_000_000)
            }
            await self.scheitert(call, "SK1 gekauft, Beleg fehlt", seit, abgebrochen: false)
        }
    }

    private func altEnde(fehler: String, abgebrochen: Bool) {
        guard let call = alterRuf else { return }
        alterRuf = nil
        SKPaymentQueue.default().remove(self)
        let seit = altSeit
        Task { @MainActor in await self.scheitert(call, fehler, seit, abgebrochen: abgebrochen) }
    }

    private func beleg(_ v: VerificationResult<StoreKit.Transaction>) -> [String: Any] {
        let t = v.unsafePayloadValue
        return ["transactionId": String(t.id), "productIdentifier": t.productID, "jwsRepresentation": v.jwsRepresentation]
    }

    // Fehler samt den darunterliegenden (nur Bereich und Nummer, keine Kontodaten)
    private func kette(_ fehler: Error) -> String {
        var teile: [String] = [], offen: [NSError] = [fehler as NSError]
        while let e = offen.first, teile.count < 6 {
            offen.removeFirst()
            teile.append("\(e.domain) \(e.code)")
            if let u = e.userInfo[NSUnderlyingErrorKey] as? NSError { offen.append(u) }
            if let m = e.userInfo[NSMultipleUnderlyingErrorsKey] as? [NSError] { offen.append(contentsOf: m) }
        }
        return teile.joined(separator: " > ")
    }

    @MainActor
    private func scheitert(_ call: CAPPluginCall, _ grund: String, _ seit: Date, abgebrochen: Bool, text: String = "") async {
        var b = grund + String(format: " | %.1f s", Date().timeIntervalSince(seit))
        if istTest {
            b += " | Land \(await Storefront.current?.countryCode ?? "keins")"
            b += " | darf zahlen \(AppStore.canMakePayments ? "ja" : "nein")"
            b += " | iOS \(UIDevice.current.systemVersion)"
            let p = protokoll(seit)
            if !p.isEmpty { b += " | " + p }
        }
        call.resolve(["fehlschlag": true, "abgebrochen": abgebrochen, "bericht": b, "text": text, "test": istTest])
    }

    // Fehlerzeilen, die StoreKit in dieser App waehrend des Kaufs geschrieben hat (nur in der Testversion)
    private func protokoll(_ seit: Date) -> String {
        guard let s = try? OSLogStore(scope: .currentProcessIdentifier),
              let zeilen = try? s.getEntries(at: s.position(date: seit)) else { return "" }
        let treffer = zeilen.compactMap { $0 as? OSLogEntryLog }.filter {
            ($0.level == .error || $0.level == .fault)
                && ($0.subsystem.localizedCaseInsensitiveContains("storekit") || $0.subsystem.localizedCaseInsensitiveContains("AppleMediaServices"))
        }
        return treffer.suffix(4).map { String($0.composedMessage.prefix(220)) }.joined(separator: " / ")
    }
}
