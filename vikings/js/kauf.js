// Shop mit echtem Geld (seit 15.12., Wunsch des Users): Gold-Säcke, Rohstoff-Kisten, 3. Bauarbeiter.
// Nur in der App (Capacitor). Bezahlt wird bei Apple bzw. Google über das Plugin @capgo/native-purchases (StoreKit 2 und
// Play Billing). Gutgeschrieben wird NUR auf dem Server: Das Handy schickt den Beleg (Apple: signierte Transaktion,
// Google: purchaseToken) als Aktion „kauf“, die Funktion „dorf“ prüft ihn bei Apple bzw. Google (supabase/functions/dorf/
// kauf.js) und schreibt gut. Erst danach wird der Kauf beim Store abgeschlossen; bricht das Netz mitten im Kauf ab, holt
// nachholen() ihn beim nächsten Öffnen nach.
// ?kaufvorschau: Schein-Shop ohne Store (Prüfer-Bild für Apple, Prüfungen); gutgeschrieben wird nur im lokalen Modus.
// Achtung: Das Plugin ist ein Proxy von Capacitor. Nie aus einer async-Funktion zurückgeben oder awaiten (sein .then hängt).
import * as server from './server.js';
import * as konto from './konto.js';
import { SHOP } from './wirtschaft.js';
import { T } from './sprache.js';

const VORSCHAU = new URLSearchParams(location.search).has('kaufvorschau');
const nativ = () => !!window.Capacitor?.isNativePlatform?.();
const plattform = () => VORSCHAU ? 'vorschau' : window.Capacitor?.getPlatform?.();
export const kaufMoeglich = () => VORSCHAU || (nativ() && !server.LOKAL && konto.eingerichtet());
export const PRODUKTE = Object.keys(SHOP);

// Schein-Store für ?kaufvorschau: Preise wie vorgeschlagen, jeder Kauf klappt sofort
let scheinNr = 0;
const SCHEIN = {
  getProducts: async ({ productIdentifiers }) => ({ products: productIdentifiers.map(id => ({ identifier: id, priceString: SHOP[id].preis.toLocaleString('de', { style: 'currency', currency: 'EUR' }) })) }),
  purchaseProduct: async ({ productIdentifier }) => ({ productIdentifier, transactionId: 'vorschau-' + Date.now() + '-' + (++scheinNr) }),
  finishTransaction: async () => {}, getUnfinishedTransactions: async () => ({ transactions: [] }), getPurchases: async () => ({ purchases: [] }), restorePurchases: async () => {},
};
let NP = null, EK = null, laden = null;   // EK: eigener Kauf-Baustein der iPhone-App (CapacitorView.swift), nennt Apples Grund
// lädt die Capacitor-Brücke (www/vikings/js/capacitor.js, legt baue-www.mjs an) und meldet das Plugin an; true = bereit
function bereit() {
  if (NP) return Promise.resolve(true);
  if (VORSCHAU) { NP = SCHEIN; return Promise.resolve(true); }
  if (!nativ()) return Promise.resolve(false);
  laden ??= new Promise(fertig => {
    const anmelden = () => { const reg = window.capacitorExports?.registerPlugin ?? window.Capacitor?.registerPlugin; if (reg) NP = reg('NativePurchases'); if (reg && plattform() === 'ios' && window.Capacitor?.isPluginAvailable?.('VikingsKauf')) EK = reg('VikingsKauf');
      // Manche Käufe meldet Apple erst nachträglich (Freigabe durch Eltern, hängendes Kauffenster): auch die gutschreiben
      try { NP?.addListener('transactionUpdated', t => { if (SHOP[t?.productIdentifier] && !t.revocationDate && plattform() === 'ios') melde(t, t.productIdentifier).then(a => { if (a.ok && !a.antwort?.doppelt) hoerer(); }).catch(() => {}); }); } catch (_) { /* dann eben nicht */ }
      fertig(!!NP); };
    if (window.capacitorExports?.registerPlugin) return anmelden();
    const s = document.createElement('script'); s.src = 'js/capacitor.js'; s.onload = anmelden; s.onerror = () => fertig(false); document.head.appendChild(s);
  });
  return laden;
}

// Preise in Landeswährung aus dem Store: { produkt: '4,99 €' }; fehlt ein Produkt (noch nicht angelegt), fehlt es hier
// storeFehler: warum keine Preise da sind (steht klein im Shop, damit ein Bildschirmfoto den Grund zeigt)
export let storeFehler = '';
export async function preise() {
  storeFehler = '';
  if (!kaufMoeglich()) return {};
  if (!(await bereit())) { storeFehler = 'Plugin'; return {}; }
  try { const { products } = await NP.getProducts({ productIdentifiers: PRODUKTE, productType: 'inapp' });
    if (!products?.length) storeFehler = '0/' + PRODUKTE.length; return Object.fromEntries((products ?? []).map(p => [p.identifier, p.priceString])); }
  catch (f) { storeFehler = String(f?.message ?? f).slice(0, 160); return {}; }
}

// Beleg an den Server; erst wenn er gutgeschrieben hat, beim Store abschließen
let hoerer = () => {}; export const beiGutschrift = f => { hoerer = f; };
const unterwegs = new Map();   // derselbe Beleg nie zweimal gleichzeitig
function melde(t, produkt) {
  const k = t.transactionId ?? t.purchaseToken; if (unterwegs.has(k)) return unterwegs.get(k);
  const v = meldeJetzt(t, produkt).finally(() => unterwegs.delete(k)); unterwegs.set(k, v); return v;
}
async function meldeJetzt(t, produkt) {
  const pl = plattform(), beleg = pl === 'ios' ? t.jwsRepresentation : pl === 'android' ? t.purchaseToken : t.transactionId;
  if (!beleg) return { ok: false, fehler: T('Der Kauf ist noch nicht abgeschlossen. Er wird gutgeschrieben, sobald der Store ihn bestätigt.') };
  const a = await server.aktion('kauf', { plattform: pl, produkt, beleg }, { sofort: false }).fertig;
  if (a.ok) {
    if (pl === 'ios') NP.finishTransaction({ transactionId: t.transactionId }).catch(() => {});   // nicht darauf warten: gutgeschrieben ist schon
    if (pl === 'android' && a.antwort?.abgeschlossen === false)   // der Server konnte nicht abschließen: das Handy tut es
      await (SHOP[produkt]?.dauerhaft ? NP.acknowledgePurchase({ purchaseToken: beleg }) : NP.consumePurchase({ purchaseToken: beleg })).catch(() => {});
  }
  return a;
}

// Ein Paket kaufen: { ok } oder { ok: false, abgebrochen } oder { ok: false, fehler }
// bericht: Apples genauer Grund, nur in der Testversion (TestFlight); alt = zweiter Weg über die ältere Kauf-Schnittstelle
export async function kaufe(produkt, alt = false) {
  if (!SHOP[produkt] || !kaufMoeglich() || !(await bereit())) return { ok: false, fehler: T('Einkaufen geht nur in der App.') };
  const id = konto.sitzung()?.id;
  let t;
  if (EK) {
    try { t = await EK[alt ? 'kaufeAlt' : 'kaufe']({ produkt, konto: id ?? '' }); } catch (f) { return { ok: false, fehler: String(f?.message ?? f) }; }
    if (t.fehlschlag) return { ok: false, abgebrochen: t.abgebrochen, fehler: t.text || T('Der Kauf hat nicht geklappt.'), bericht: t.test ? t.bericht : '' };
    return melde(t, produkt);
  }
  try { t = await NP.purchaseProduct({ productIdentifier: produkt, productType: 'inapp', isConsumable: false, autoAcknowledgePurchases: false, ...(id ? { appAccountToken: id } : {}) }); }
  catch (f) { const m = String(f?.message ?? f ?? ''); return /cancel|abbr/i.test(m) || f?.code === 'USER_CANCELLED' ? { ok: false, abgebrochen: true } : { ok: false, fehler: m || T('Der Kauf hat nicht geklappt.') }; }
  return melde(t, produkt);
}

// Beim Öffnen: Käufe, die bezahlt, aber noch nicht gutgeschrieben sind (Netz weg, App beendet), nachmelden
// { n, fehler }: n gutgeschriebene Käufe; fehler = Grund, warum ein bezahlter Kauf nicht ankam (jeder Grund je Kauf nur einmal)
let nachgeholt = false;
export async function nachholen() {
  if (nachgeholt || !kaufMoeglich() || !(await bereit())) return { n: 0 }; nachgeholt = true;
  let n = 0, fehler = '';
  try { const { transactions } = await NP.getUnfinishedTransactions();
    for (const t of transactions ?? []) { if (!SHOP[t.productIdentifier]) continue; const a = await melde(t, t.productIdentifier); if (a.ok) { n++; continue; }
      nachgeholt = false;   // in einer Minute nochmal
      const k = t.transactionId + ':' + a.fehler; let alt = ''; try { alt = localStorage.getItem('vk_kaufHinweis') ?? ''; localStorage.setItem('vk_kaufHinweis', k); } catch (_) {}
      if (alt !== k) fehler = a.fehler; } } catch (_) { nachgeholt = false; }
  return { n, fehler };
}

// „Käufe wiederherstellen“ (Pflicht bei Apple für dauerhafte Käufe): den 3. Bauarbeiter erneut melden
export async function wiederherstellen() {
  if (!kaufMoeglich() || !(await bereit())) return { ok: false, fehler: T('Einkaufen geht nur in der App.') };
  try { await NP.restorePurchases(); } catch (_) { /* weiter mit dem, was das Gerät kennt */ }
  let n = 0;
  try { const { purchases } = await NP.getPurchases({ productType: 'inapp', onlyCurrentEntitlements: true });
    for (const t of purchases ?? []) if (SHOP[t.productIdentifier]?.dauerhaft && (await melde(t, t.productIdentifier)).ok) n++; }
  catch (f) { return { ok: false, fehler: String(f?.message ?? f) }; }
  return { ok: true, n };
}
