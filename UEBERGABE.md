# Übergabe – Stand 26.12.2026

> **23.12. abends: Bestätigungs-Mail lag bei ihm (GMX) im Spam.** Sein Ziel: Sie darf nicht im Spam landen (versprochen ist das nicht). Neu: eigene Mails in 21 Sprachen,
> Link über `konto.wellapps.app`, deutlicher Spam-Hinweis im Spiel (`vikings/CLAUDE.md`, „Mails“). Auftrag 25 spielt die Mails ein, Auftrag 26 baut Android 7 / iOS Build 7, nur intern.
> Landet die Mail bei seinem Test weiter im Spam: Anmelden mit Apple/Google vorschlagen (braucht keine Mail).

> **23.12. nachmittags: Hilfe bei falscher E-Mail** (seine Wahl; Bestätigung bleibt an). Fenster „Fast fertig“ mit „Mail nochmal schicken“ und „E-Mail war falsch“.
> `verwerfen.sql` hat er bei Supabase ausgeführt (von außen geprüft: Funktion antwortet). Auftrag 24 baut die Test-App 1.1 neu (Android 6, iOS Build 6),
> nur intern, nichts eingereicht. Beide Apps sind hochgeladen (iPhone erst im 7. Versuch, vorher hatte GitHub keinen Mac frei). Mit echter E-Mail noch nicht durchgespielt.
> **Frist:** Apple nimmt ab April 2027 nur noch Apps an, die mit dem iOS-27-SDK gebaut sind (jetzt iOS 26.5); dann den Bau-Ablauf auf ein neueres Xcode stellen.

> **26.12. abends: Version 1.4 „vier neue Verteidigungen“ in Arbeit** (Plan bestätigt): Katapult, Speerschleuder, Fallgruben, Pechkessel, überall, je vier Modelle (Stufe 1, 4, 7, 10).
> **Fertig:** Regeln (`REGELN` 11, `tests/wehr.test.mjs`), auch für die Karte (Dorf 4–6, 10–24), Computer-Dörfer und alte Apps (sehen sie nicht, Kämpfe bitgleich mit 1.3). Er hat **alle 16 Modelle bei Tripo erlaubt** (je 40 Credits, einmal je Stück;
> schwache nur auf seine Ansage neu). Die 4 Katapulte sind erzeugt, Originale in Unleashed2 `vorlagen/katapult-s*`, Prompts in `vikings/werkzeug/stufen/tripo-texte.json`, Bild ging an ihn. **Zugesagt: Die anderen 12 erst, wenn er die Katapulte gesehen hat.**
> **Offen:** 12 Modelle, Einbau (bis dahin meldet `dorfplan.test.mjs` „jede Stufe hat ihr Modell“), Shop-Reiter, Fenster, Kampf-Bilder, 20 Sprachen, Test-App Nummer 17, Server-Text. Nichts davon ist auf `main`.
> **26.12. nachmittags: Version 1.3 (Nummer 16) ist bei BEIDEN Stores eingereicht** (er hat getestet: „Passt, veröffentlichen“). `main` ist auf 1.3 (`REGELN` 10). Apple: 1.2 zurückgezogen (ging sofort), 1.3 mit Build 16 `WAITING_FOR_REVIEW`, erscheint nach Freigabe von selbst. Google: `production` 16 für alle gesetzt, Google prüft.
> Offen: Ergebnis der Prüfungen, Android-Kauf nie echt geprüft, Mail-Vorlagen. Idee für danach: neue Verteidigung (Katapult, Fallen; Tripo nur mit seinem Ja). Der Absatz darunter ist damit erledigt.
> **26.12. nachts: Version 1.3 (Nummer 16) gebaut, nur zum Testen:** Krieger einzeln ausbauen, Kaserne bildet aus, neues Aussehen je Stufe, Krieger laufen durch Mauerlücken (`vikings/CLAUDE.md`, letzter Abschnitt, `REGELN` 10).
> **Server-Text mit `REGELN` 10 ist laut User drin.** Plan bestätigt: Er testet Nummer 16. Erst nach seinem „Passt, veröffentlichen“: `main`, bei Apple **1.2 zurückziehen** (seine Wahl; `zurueckziehen`, dann `version-anlegen` 1.3, `texte`, `build` 16, `pflicht`, `einreichen`), Google `produktion` 16. Ist 1.2 dann schon frei, entfällt das Zurückziehen und die fünf Zeilen zu 1.2 unter `whatsNew` müssen weg. Entwickler berichten, dass ein Rückzug bei Apple manchmal länger hängt (`CANCELING`).
> Nummer 16 liegt in TestFlight (`IN_BETA_TESTING`) und im internen Test bei Google. Alle Prüfungen grün, nur am nachgestellten Handy. Apple 1.2 war da noch `WAITING_FOR_REVIEW`.
> Offen: Er fügt den neuen Server-Text ein (vom Zweig `claude/vibrant-goodall-e5o0x8`) und testet. `main` und Stores erst nach seinem Ja. Er fragte nach neuen Gebäuden/Türmen: für 1.3 keine; Idee für später: Katapult, Fallen (Tripo nur mit seinem Ja).
> **26.12. abends: Version 1.2 (Nummer 15) ist bei BEIDEN Stores eingereicht:** Apple `WAITING_FOR_REVIEW` (erscheint nach Freigabe von selbst), Google `production` 15 für alle gesetzt, Google prüft. `main` ist auf 1.2. Er hat Nummer 15 getestet („Alles passt“), Server-Text `REGELN` 9 ist laut ihm drin, Plan zum Einreichen bei beiden Stores bestätigt.
> Neuigkeiten nennen die längeren Bauzeiten. Danach offen: Krieger-Arten ausbauen (eigener Plan), Android-Kauf nie echt geprüft, Mail-Vorlagen.
> **26.12. später: Bauzeit ab Stufe 4 doppelt so lang** (seine Wahl „Langsamer“): 2/4/8/16/24/36/48 Std., Sofort-Gold weiter 40 je Stunde (Stufe 10 = 2.000, ihm gesagt). `REGELN` 9, **Nummer 15** (1.2).
> Er hat den Server-Text mit `REGELN` 8 schon eingefügt, der mit 9 muss noch einmal rein.
> **26.12.: Version 1.2 (Nummer 14) ist gebaut:** eigene Dorfwache, Land wächst mit dem Langhaus, Bäume und Felsen wegräumen, Fenster „Truppe“ (`vikings/CLAUDE.md`, letzter Abschnitt, `REGELN` 8).
> Alle Prüfungen grün. Nummer 14 liegt bei Apple (VALID, TestFlight) und im internen Test bei Google; gebaut vom Zweig `claude/vibrant-goodall-e5o0x8`, `main` ist noch auf 1.1. Bei Apple ist 1.1 live, Version 1.2 dort noch nicht angelegt.
> Offen: er fügt den neuen Server-Text ein und testet, eingereicht wird erst nach seinem Ja. **Danach geplant:** Krieger-Arten einzeln ausbauen mit neuem Aussehen (eigener Plan, Tripo nur mit seinem Ja).
> **25.12. später:** Laut User ist 1.1 im **App Store freigegeben** (Google noch nicht gemeldet). Er will sein Dorf zum Prüfen voll ausgebaut: `vikings/supabase/testdorf-an.sql` / `testdorf-zurueck.sql`, fügt er selbst ein.
> **25.12.: Version 1.1 (Nummer 13) ist bei BEIDEN Stores eingereicht.** Der User hat Nummer 13 getestet („Passt, veröffentlichen“) und danach ausdrücklich verlangt, dass ich auch Apple einreiche.
> Google: `produktion` 13 für alle gesetzt, Google prüft. Apple: Version 1.1 mit Build 13 und allen 7 Käufen in einer Einreichung, `WAITING_FOR_REVIEW`, erscheint nach der Freigabe von selbst (`AFTER_APPROVAL`).
> `asc.py --einreichen` nimmt jetzt die Käufe mit und schickt nur ab, wenn alles drin ist. Offen: Ergebnis der Prüfungen, Android-Kauf nie echt geprüft, neue Mail-Vorlagen noch nicht bei Supabase eingefügt.
> **24.12. abends:** Rückmeldungen zu Nummer 12: Zahl unscharf, Lücken in der Mauer, jedes Mauerstück soll einzeln besser werden, freie Bauarbeiter nicht zu sehen. Alles gebaut (`REGELN` 7, `vikings/CLAUDE.md` letzter Abschnitt), **Nummer 13** liegt bei Apple (VALID) und im internen Test bei Google; Auftrag 35 hängt sie bei Apple an 1.1. Nummer 13 hängt bei Apple an 1.1. Server-Text (`REGELN` 7) ist laut User eingefügt. Er hat Nummer 13 getestet: „Passt, veröffentlichen“. Auftrag 36 gibt sie bei Google für alle frei (`produktion` 13). Offen: bei Apple fügt er die 7 Käufe hinzu und reicht selbst ein. Nummer 12 nicht einreichen.
> **24.12. später:** User meldet: Server-Text eingefügt, „erledigt“ (als Formulare verstanden), **Gold ist nach dem Testkauf angekommen**. Nummer 12 liegt bei Apple und im internen Test bei Google. Auftrag 33 hängt sie bei Apple an 1.1 (kein Einreichen). Offen: er testet Nummer 12 (Mauern, Tempo), dann Google `produktion` 12, bei Apple fügt er die 7 Käufe hinzu und reicht selbst ein.
> **24.12. nachmittags:** Dorf startet näher, 60/80 Mauerstücke, `REGELN` 6, Nummer 12 (vom User freigegeben). Offen: er fügt den neuen Server-Text ein, prüft Gold nach dem Kauf, füllt die zwei Formulare aus; danach Auftrag 33 mit Apple `build 12`, `pflicht`, Google `produktion` 12 (nicht mehr 11).
> **24.12. mittags:** Testkauf am iPhone mit seinem zweiten Apple-Konto hat geklappt. Nummer 11 (Reiter „Ressourcen“) wird gebaut. Offen: seine Formulare (Käufe bei Apple und Google), dann Auftrag mit Apple `build 11`, `pflicht`, Google `produktion` 11; „Zur Prüfung einreichen“ drückt er selbst.
> **24.12.:** iPhone-Testversion 1.1 (10) ist in TestFlight (Bau jetzt auf `macos-26-intel`). Sein Testkauf scheitert an Apple: Anmeldung des Apple-Kontos im Test-Store abgelehnt (AMSErrorDomain 100).
> Er testet mit seinem zweiten Apple-Konto (Klick-Schritte im Chat). Erst wenn dort Gold ankommt: Formulare, dann einreichen mit Nummer 10. Server-Text `index.ts` muss er noch einfügen (nicht bestätigt).
> **23.12. nachts:** Veröffentlichen von 1.1 ist gewünscht, **wartet aber auf das Gold**: Beim Probekauf (TestFlight) kam keines an. Vermutete Ursache behoben (`vikings/CLAUDE.md`, „Kauf ohne
> Gutschrift“), er muss `index.ts` neu einfügen. Kein Supabase-Zugang für mich (Datenschutz, seine Entscheidung). Auftrag 27 baute Nummer 8 (nur Android), Auftrag 28 baut Nummer 9 mit klaren Meldungen beim Kaufen. Danach: Probekauf, Formulare
> (Apple „Kaufverlauf“, Google „Käufe“, Altersfreigabe digitale Käufe), Google `produktion` 9, Apple reicht er selbst auf der Webseite ein (erste Käufe gehen nicht per Skript).
>
> **23.12.: LIVE auf `main` (dc11dbe) nach seinem Ja, alle Prüfungen grün.** iOS Build 5 ist bei TestFlight hochgeladen; Android 5 ist im internen Test (Auftrag 23; Bausteine jetzt über `scripts/maven-spiegel.gradle`, weil Maven Central GitHub mit 429 abwies). Offen: Er muss `index.ts` (`REGELN` 5) bei Supabase einfügen. Nichts eingereicht. Ladebildschirm mit Balken, Anmeldung in kleinen Schritten,
> neue Begrüßung (`vikings/CLAUDE.md`, Abschnitt „Startbild“). Das Bild von Muse ist eingesetzt und
> dem User gezeigt („Anmeldung passt so“). Danach auf seinen Wunsch die Tipps schöner gemacht (großer Anführer, passender Rahmen). Dazu gemalte Zeichen und Leiste oben links, Bauen nur noch im Shop, Shop ganz neu mit seinen Muse-Bildern (Drachen-Tafel, Pergament-Karten). Gold hat jetzt Zwecke (seine Wahl): erster Bau kostet Gold, Fehlendes mit Gold auffüllen, Schmuck für Gold (Kriegsbanner, Brunnen, Goldener Drache); `REGELN` 5, also muss er nach dem Veröffentlichen `index.ts` bei Supabase neu einfügen. Neuer Modus „Dorf anpassen“ (Hammer-Knopf). Insel und Bauland größer (80 × 80 Felder). Nach seinem Ja und grünen Prüfungen: auf `main`, App 1.1 neu bauen (Android 5, iOS 5, Auftrag 22, nur interner Test).
> TestFlight: Kontoinhaber ist jetzt als Tester eingetragen, Einladung kommt per Mail.

> **22.12. abends: Stufe 4 bis 10 LIVE auf `main`.** Der User hat die Funktion `dorf` (`REGELN` 4) um 17:28 eingefügt. Alle Prüfungen grün
> (die große Raubzug-Prüfung in Teilen). Auftrag 20 baut App 1.1 (Android 4, iOS Build 4) für den internen Test.
> Einreichen erst nach seinem „ja“. Er fragt nach **Reitern** (Pferd als Probe, etwa 40 Credits) und hat noch 755 Credits; Vorschlag dazu:
> vier schwache alte Stufen neu (160). Nichts davon ist freigegeben.

> **22.12.: Gebäude bis Stufe 10 entschieden** („mach mit Schmuck“): neue Modelle auf 4/7/10, dazwischen Schmuck. Einzelheiten und
> Langhaus-Prompts: `vikings/STUFEN-PLAN.md`. **Alle 44 Modelle sind erzeugt und im Modell-Repo gesichert (22.12.), noch nicht im Spiel.** Liste und Urteil oben in `vikings/STUFEN-PLAN.md`. Werft 4, Methalle 4 und Kaserne 10 wurden mit seinem Ja neu erzeugt und sind jetzt gut. Nächster Schritt: Plan für den Einbau. Formulare und Testkonten gab er an Muse weiter (Text im Chat).

> **22.12., Auftrag 19: Google-Shop-Pakete ANGELEGT** (alle 7, 174 Regionen, 26 Sprachen). Ursache vorher: Version 3 lag
> im internen Test nur als Entwurf; Google erkennt BILLING nur an freigegebenen Versionen. Jetzt internal versionCode 3
> „completed“ (nur Tester). Neuer Modus `intern` in `vikings-play.yml` (`version_code`, `notes`). Händlerkonto bei Google
> war also kein Problem. Offen: Formulare (Apple Datenschutz „Kaufverlauf“, Google Datensicherheit „Käufe“, Altersfreigabe
> „digitale Käufe“), Testkonten (Apple Sandbox, Google Lizenztester), Probekauf, Version 1.1 einreichen nach „ja“.

> **22.12., Auftrag 18:** Apple-Vertrag „gebührenpflichtige Apps“ AKTIV (N26), Supabase-Funktion `dorf` am 16.12.
> aktualisiert, Tabelle `kauf` da (Fotos vom User) → erledigt. Google-Pakete erneut abgelehnt: „request billing permission“.
> Vermutung: Google-Zahlungsprofil (Händlerkonto) fehlt; zweite mögliche Ursache: Version 3 liegt im internen Test nur als
> Entwurf („draft“). User prüft das Zahlungsprofil.

> **22.12., Auftrag 17 (Supabase nur lesen):** `PLAY_DIENSTKONTO` ist gesetzt. Ob Funktion `dorf` neu ist und `kauf.sql`/
> `loeschen.sql` liefen, ist von hier NICHT prüfbar: Der Zugangsschlüssel `SUPABASE_ACCESS_TOKEN` darf nur Secrets, nicht
> Datenbank/Funktionen lesen („Missing required permission(s): database_read“). User schaut selbst nach (Tabelle `kauf`,
> Datum der Funktion `dorf` nach 15.12.). Ablauf `vikings-supabase-secret.yml` hat Modus `status` (`"supabase": {"modus": "status"}`).

> **22.12.: Version 1.0 ist LIVE** (Auftrag 16, nur gelesen): Apple READY_FOR_SALE (Build 2), Google Produktion
> versionCode 2 „completed“, intern versionCode 3 (mit Shop). Damit lassen sich die Google-Shop-Pakete jetzt anlegen.
> Konto-Fenster (Anlegen/Anmelden) neu: zwei Spalten, passt ohne Scrollen ins Querformat (Wunsch: „übersichtlicher,
> nicht zum Scrollen, schöner“); dazu `-webkit-text-size-adjust: 100%` in `dorf.html` und `index.html` (iPhone vergrößerte
> im Querformat alle Texte). Google-Ablauf hat jetzt den Modus `status` (nur lesen).

> **21.12. spät: Gebäudestufen EINGEBAUT** (Wunsch: „Alle und bau sie dann ein … im Modell-Repo hinterlegen … die
> schwachen neu erstellen“). Neu erzeugt (3 × 40 Credits, Prompts mit „no tower, no pagoda“ bzw. „very long and wide, low
> great hall“): Kaserne St.3 `01a29a7c-e512-771f-94d3-9ecf726783ac` (gut, lange Halle), Methalle St.2
> `01a29a7d-7975-7ddd-9e76-9f4514960de3` (in Ordnung, schlicht), Methalle St.3 `01a29a7d-75ef-7e97-9713-3e3a227ad3ed`
> (gut, sehr lang, rote Banner). Im Spiel: `modelle/dorf/` holzfaellerlager-s3, eisenmine-s3, schmiede-s3,
> trainingsplatz-s3, kaserne-s2/-s3, methalle-s2/-s3, werft-s2/-s3 (30k, je ~0,55 MB), `stufen` in `js/dorfplan.js`.
> **Grundfläche aller Gebäude unverändert** (geprüft: `grundflaeche` vorher = nachher), daher muss der User die Funktion
> `dorf` NICHT neu einfügen; Werft St.3 dafür 12,6 m lang (`eng`), Methalle zeigt die Giebelseite nach vorn (Platz ist
> lang in z). Dorf mit allem auf Stufe 3: 199 MB Grafikspeicher. `sw.js` 'vikings-19'. Originale (alle 12 + Brunnen +
> 3 verworfene) in Unleashed2 `vorlagen/*-stufe2|3-original.glb`, Zweig `claude/vibrant-goodall-e5o0x8` (dort liegen
> seit 10.12. alle Stufen-Originale; `main` von Unleashed2 ist älter). Brunnen noch nicht im Spiel.

> **(War am 22.12. nur für die 44 Stufen-Modelle aufgehoben; die sind fertig, die Regel gilt wieder.) REGEL (21.12., User): Auf Tripo NICHTS erzeugen, exportieren oder ändern ohne seine ausdrückliche Anweisung**
> (je Modell bzw. je Schritt). Nur Lesen ist erlaubt.
> **Geprüft 21.12.:** Erzeugen kostet 70 Credits je Modell mit PBR (HD v3.5, Textur standard), **ohne PBR nur 40** (S.4 Holzfällerlager St. 3, Modell `01a29a2e-b1cf-76bb-9504-636f3e72bc40`, noch nicht geladen) → künftig `pbr: false`; Herunterladen über den Konnektor ist mit seinem Abo
> kostenlos (Credits blieben gleich). Brunnen D.1 erzeugt und geladen (Scratchpad, 2 Mio. Dreiecke, 30k-Fassung 1,1 MB,
> Urteil gut, Trog fehlt), noch nicht eingebaut.
> **21.12. abends erzeugt (ohne PBR, je 40 Credits), Modell-IDs:** S.4 Holzfällerlager St.3 `01a29a2e-b1cf-76bb-9504-636f3e72bc40`
> (geladen, gut), S.9 Eisenmine St.3 `01a29a3e-67aa-7ef2-b705-cf007896664d`, S.13 Schmiede St.3 `01a29a47-65d0-7062-b5ec-774e0cfbb6e8`,
> S.15 Trainingsplatz St.3 `01a29a50-3cb2-7e36-8a2c-78b09ab76464`, S.21 Kaserne St.2 `01a29a50-8ffd-7067-b86a-b00ddce373d5`,
> S.22 Kaserne St.3 `01a29a50-b447-738b-95a8-d43b5c28bf15` (Turm wirkt asiatisch), S.23 Methalle St.2 `01a29a52-8d6d-7501-8533-d900ff30ccd3`,
> S.24 Methalle St.3 `01a29a74-4b2e-725e-a1c9-60d824607f7e` (zu klein für „grand“), S.25 Werft St.2 `01a29a74-bbc5-70a6-9391-e96e95ccdc1e`,
> S.26 Werft St.3 `01a29a74-aff4-78e7-8c60-0a314ee7ac2c`. Nur Vorschau gesehen; Download je auf sein Wort.
> **21.12.: Tripo ist mit Claude verbunden** (Konnektor „Tripo“, `https://msapi.tripo3d.ai/mcp`, OAuth; verbraucht die
> Credits seines Tripo-Monats, Gutschein 3,60 €). Werkzeuge `mcp__Tripo__*`: `tripo_text_to_model` (HD v3.5), Abfrage
> `tripo_get_model_task`, Download `tripo_export_model` → `tripo_get_model_export`. **Erst ein Probe-Modell** (Brunnen
> D.1), Credits nennen, prüfen ob der Download in den Container geht; neu erzeugen nur nach seinem „ja“.
> **Zu erzeugen (25):** Gebäudestufen S.4, S.9, S.13, S.15 (Stufe 3 Holzfällerlager, Eisenmine, Schmiede,
> Trainingsplatz), S.21–S.26 (Kaserne, Methalle, Werft je Stufe 2 und 3), Schmuck D.1–D.15 – alle Prompts in
> `vikings/FIGUREN.md` (bei S.4/9/13/15 das Ende „…standing alone, plain light grey background, even lighting, no ground
> plate, no smoke, no fire, no water, no people, no animals, no text.“ nehmen). **Tor bleibt ohne Stufen** (S.27/S.28
> verworfen). Tiere bewusst weggelassen. Einbau: `figur-stufen.mjs --art=gebaeude`, `modelle/dorf/<name>-s2|s3.glb`,
> leichte Fassung `grob.mjs`, `stufen` in `js/dorfplan.js`, Schmuck neu in `BAUARTEN` (`schmuck: true`) mit Texten in
> 21 Sprachen, Grafikspeicher < 300 MB, `sw.js` FASSUNG hochzählen. Originale nach Unleashed2 (am 21.12. von ihm verlangt und erledigt).
> **Später: Gebäude bis Stufe 10** – Entwurf `vikings/STUFEN-PLAN.md` (seine Wahl: sichtbare Unterschiede je Stufe mit
> Fell, Fackeln, Rot; alte Kapitel werden schwerer statt neuer Kapitel). Offen: ob ich die 44 Prompts (Stufe 4/7/10 je
> Gebäude + 8 Zusatz-Teile) schreiben soll.
> **Shop (Update 1.1) offen:** Google-Produkte erneut anlegen, sobald Google Version 1.0 freigibt (Fehler „request
> billing permission“; Auftrag `play` `kaeufe` in `vikings-app/auftrag.json`); bei Apple prüfen, dass `arbeiter3`
> „Bereit zur Einreichung“ ist; unbeantwortet: ob die Funktion `dorf` neu eingefügt wurde; danach Testkonten, Formulare,
> Probekauf, Version 1.1 anlegen, einreichen erst nach seinem „ja“.

> **15.12.: Shop mit echtem Geld gebaut (Update 1.1), noch nicht eingereicht.** Wunsch des Users: „ok dann jetzt den Shop
> bauen“. Seine Wahl: Pakete wie vorgeschlagen (Gold-Säcke 0,99/4,99/9,99/19,99 €, Rohstoff-Kisten 1,99/4,99 €),
> Bauarbeiter „Beides“ (2. für 1.500 Gold im Spiel, 3. für 9,99 € dauerhaft), Gekauftes darf über die Lager-Grenze,
> **ohne RevenueCat** (der Server prüft jeden Kauf selbst bei Apple bzw. Google). Aufbau in `vikings/CLAUDE.md`, Abschnitt
> „Shop“. Version 1.1 (Android versionCode 3, iOS Build 3), Store-Beschreibungen sagen jetzt „freiwillige Käufe“ statt
> „ohne Käufe“ (erst mit 1.1 hochladen!), Rechtsseiten mit Abschnitt „Käufe im Spiel“.
> **Nie nach Schlüsseldateien (JSON, .p8 …) fragen:** Der User behält sie nie (16.12.: „ich behalte diese datein nie!“).
> Schlüssel liegen in den GitHub-Secrets; was woanders gebraucht wird, kopiert ein Ablauf. Google-Schlüssel → Supabase:
> `.github/workflows/vikings-supabase-secret.yml` (braucht einmalig das GitHub-Secret `SUPABASE_ACCESS_TOKEN`, Auftrag
> `"supabase": {"secret": "play"}` in `vikings-app/auftrag.json`).
> **Offen beim User (genaue Klicks hat er im Chat bekommen):** Apple-Vertrag „Kostenpflichtige Apps“ samt Bank und Steuer,
> Small Business Program; Google Händlerkonto; Supabase-Zugangsschlüssel als GitHub-Secret `SUPABASE_ACCESS_TOKEN`
> (dann setzt der Ablauf `PLAY_DIENSTKONTO`); Funktion `dorf` neu einfügen, `kauf.sql` und danach `loeschen.sql` ausführen; Formulare (Apple Datenschutz
> „Kaufverlauf“, Google Datensicherheit „Käufe“, Altersfreigabe „digitale Käufe“); Testkonten (Sandbox, Lizenz-Tester).
> **Danach ich:** Builds 3 hochladen (Google zuerst intern, sonst lassen sich keine Produkte anlegen), Aufträge
> `kaeufe` (asc.py, play-upload.py), echte Probekäufe mit den Testkonten, Texte und Bilder 1.1, einreichen erst nach seinem „ja“.
> **Ehrlich:** Echte Käufe sind nirgends geprüft; Kaufprüfung nur mit nachgebauter Apple-Kette und nachgebautem Google.
> `asc.py --kaeufe` legt die Produkte selbst an (POST v2/inAppPurchases) – das war bei Planeten RevenueCat, also nie am
> echten Apple erprobt. Google-Preise werden aus netto umgerechnet, ein Cent Abweichung je Land ist möglich.

> **14.12.: Spiel und Store-Einträge in 21 Sprachen** (Wunsch des Users: „die app soll es in jeder größeren sprache geben!!!!!“,
> gewählt: „Erst Sprachen, dann einreichen“, „12 große Sprachen + Arabisch und weitere, die Sinn machen“).
> Sprachen: de en es fr it pt nl pl sv tr ru uk ar hi id vi th ja ko zh-Hans zh-Hant. Aufbau in `vikings/CLAUDE.md`
> Abschnitt „Sprachen“. Store: `vikings-app/store-assets/texte/<sprache>.json`, Bilder je Sprache in
> `store-assets/ios|play/<sprache>/`, Werbebild Google je Sprache, Rechtsseiten zusätzlich englisch (`*-en.html`, Datenschutz-Link
> je Sprache in `asc.py`), iOS `CFBundleLocalizations`, Version 2 (Android versionCode 2, iOS Build 2).
> Alle Übersetzungen von Claude, **kein Muttersprachler hat sie gelesen**. Danach: Build 2 hochladen, Store-Texte/Bilder je
> Sprache, einreichen (der User hatte schon „ja“ gesagt). Bei Apple fehlen noch die zwei Formulare (Sicherheit, KI-Inhalte),
> die nur der User ausfüllen kann. Google-Roll-out startet er selbst erst danach.
> **Stand 14.12. abends (Aufträge 7–9 grün):** Spiel mit 21 Sprachen live. Apple: Build 2 an Version 1.0, Texte und
> Bilder in 25 Store-Sprachen, Pflichtangaben gesetzt; offen nur `einreichen` (Auftrag mit `{"mode":"einreichen"}`),
> sobald der User die zwei Formulare ausgefüllt hat. Google: Texte, Bilder, Werbebild in 23 Store-Sprachen, versionCode 2
> als Entwurf in der Produktion (`"entwurf": true` im Auftrag nötig, solange die App nie veröffentlicht war); den
> Roll-out startet der User in der Play Console.
> **14.12., 17:10: Apple eingereicht** (Auftrag 10, Version 1.0 mit Build 2, WAITING_FOR_REVIEW), nachdem der User die
> Formulare Sicherheitsbewertung und KI-Inhalte (China) ausgefüllt hatte. Google: der User reicht die 38 Änderungen in
> der Play Console unter „Veröffentlichungen – Übersicht“ selbst zur Prüfung ein (erledigt 14.12. abends: beide Stores prüfen jetzt).


Dieses Dokument ist für eine neue Claude-Sitzung ohne Vorwissen. Lies es zuerst, danach `CLAUDE.md`
(Regeln, Kampfwerte, Aufbau des Codes).

> **Neuer Chat: hier anfangen (8.12. abends, der User hat die lange Sitzung beendet).**
> - Gearbeitet wird nur noch am **Wikinger-Spiel in `vikings/`**; Regeln, Aufbau, Werte und Prüfungen stehen in
>   [`vikings/CLAUDE.md`](vikings/CLAUDE.md) (ausführlich und aktuell). Das alte Spiel in der Wurzel bleibt liegen.
> - Live: `https://almaz6380.github.io/Unleashed-Kingdom/vikings/` (`main`, GitHub Pages). Alles ist gespeichert und
>   live; `main` und der Arbeitszweig sind gleich, alle Prüfungen waren zuletzt grün (Raubzug 192, Konto 34).
> - **Fertig und live:** Raubzug mit eigenen Figuren, eigenes Dorf auf einer Insel mit Bauen, Wirtschaft, Erste
>   Schritte, Karte mit 12 Dörfern, Konto (Supabase), Überfälle auf andere Spieler, Clans mit Chat, Kaserne mit 4 neuen
>   Kriegern und selbst aufgestellter Truppe, **10 Feldschlachten** (Wiese/Schnee), seit heute abend: gesperrte
>   Schlachten und Dörfer lassen sich nicht mehr über den Link öffnen.
>   **Spätabends am 8.12. (neuer Chat):** er wählte **Draugr und Frostriese** als Gegner der Schnee-Schlachten → gebaut.
>   **9.12.: Weg in die Stores.** Er will die App „langsam in die Stores bringen“, **Google und Apple gleichzeitig**.
>   Plan (von ihm freigegeben): (1) Rohstoff-Bilder Holz,
>   Lehm, Eisen, Gold malt er in Gemini (Prompts R.1–R.4 in `vikings/FIGUREN.md`), ich baue sie ein; (2) **Computer-Dörfer
>   in „Gegner suchen“ mit normalen Namen** (sein Wunsch: man soll nicht merken, dass es Bots sind) → **gebaut**;
>   (3) **Computer-Wikinger greifen sein Dorf an**, Verlust aus den Lagern, Knopf „Rache“ → **gebaut**; (4) mehr Inhalt
>   allein: Kapitel 2 (6 Dörfer, 5 Schlachten), Wochenaufgaben, später Drache oder Seeschlange; (5) App-Paket mit
>   Capacitor: Konto löschen in der App, Nutzungsbedingungen (mit Satz zu Computer-Gegnern), Store-Texte, Bilder,
>   Altersfreigabe. Er selbst: Google-Play-Konto 25 $, Apple Developer 99 $/Jahr, Android Studio und Xcode auf dem Mac,
>   App-Name („Vikings“ allein geht nicht), bei Google 12 Tester über 14 Tage. Details in `vikings/CLAUDE.md`,
>   Abschnitt „Computer-Dörfer“. **Offen beim User:** `vikings/supabase/bots.sql` im SQL Editor ausführen.
>   **9.12. später:** Seine vier Rohstoff-Bilder (Holz, Lehm, Eisen, Gold) sind eingebaut (Leiste, Fenster, Kosten,
>   Beute, Berichte, Schilder über Gebäuden, schwebende Beute). Nächster Schritt laut Plan: Kapitel 2 und Wochenaufgaben.
>   **9.12. abends („mach einfach alles fertig“): Schritt 4 und 5 gebaut.** Kapitel 2 „Eisküste“ (Dörfer 13–18 im
>   Schnee, Schlachten 11–15, frei mit einer Rune in Fürstenhof, Reiter auf der Karte), Wochenaufgaben (3 je Woche).
>   Kartenbild Kapitel 2 ist ein **Platzhalter** (Karte 1 gespiegelt und vereist), Prompt K2 für Gemini in
>   `vikings/FIGUREN.md`. App-Paket in `vikings-app/` (Capacitor, Android und iOS, Symbole, Startbilder,
>   Store-Bildschirmfotos), Anleitung und Store-Texte in `vikings-app/STORE.md`. Konto löschen in der App
>   (`vikings/supabase/loeschen.sql`), Seiten `nutzungsbedingungen.html` und `konto-loeschen.html`.
>   **Ehrlich:** Die App wurde hier nie gebaut oder auf einem Gerät gestartet (kein Android Studio, kein Xcode).
>   **Offen beim User:** `bots.sql` und `loeschen.sql` im SQL Editor ausführen; App-Name entscheiden; Konten bei Google
>   (25 $) und Apple (99 $/Jahr); Bauen und Hochladen am Mac nach `STORE.md`; Kartenbild K2 malen.
>   **9.12. spät: SQL erledigt** (bots.sql und loeschen.sql vom User ausgeführt, von außen geprüft). **Ton gebaut**
>   (sein Wunsch, mit kie.ai): Wikinger-Musik im Dorf (ab dem ersten Tippen), Kampfmusik und 16 Geräusche im Raubzug,
>   Schalter in den Einstellungen; Abschnitt „Ton“ in `vikings/CLAUDE.md`. Klang nur vom User beurteilbar (Hörproben
>   geschickt). Offen: Rechte an kie.ai-Ergebnissen beim Anbieter nachfragen.
>   **10.12.: Kapitel 3 „Drachenküste“ gebaut** (seine Wahl: Seeschlange und Drache aus seinen Tripo-Modellen, Bewegung
>   aus dem Code, als Kapitel 3). Dörfer 19–24 mit Seeschlangen vor dem Strand, Schlachten 16–20, Schlacht 20
>   „Drachenhort“ mit dem fliegenden, Feuer speienden Drachen; 5 neue Geräusche (kie.ai). Kartenbilder K2 und K3 hat er
>   gleich gemalt (eingebaut). Details: Abschnitt „Kapitel 3“ in `vikings/CLAUDE.md`. Nur simuliert geprüft.
>   **10.12. abends: Schutz vor Schummeln gebaut** (seine Wahl): Der Server rechnet Überfälle auf Spieler nach
>   (`js/pruefung.js`, Edge Function `vikings/supabase/functions/pruefe-ueberfall`, `vikings/supabase/pruefung.sql`).
>   (Davon nie eingerichtet; ersetzt durch den nächsten Schritt.)
>   **10.12. spät: das ganze Dorf auf dem Server** (sein Satz: „Dann machen wir halt alles auf den server damit es
>   klappt!“; gewählt: **Konto Pflicht ab dem Start**, **er kopiert den Server-Text selbst** ins Dashboard). Rohstoffe,
>   Bauen, Aufgaben, Kämpfe (Startzahl vom Server, Nachrechnen), Beute und Angriffe der Computer-Wikinger rechnet jetzt der
>   Server (`vikings/js/dorfserver.js`, Edge Function `vikings/supabase/functions/dorf`, `vikings/supabase/server.sql`).
>   Alte Dörfer ziehen einmal um (bis 1.1.2027). Abschnitt „Das Dorf auf dem Server“ in `vikings/CLAUDE.md`.
>   **Offen beim User:** zuerst die Funktion „dorf“ anlegen (Verify JWT aus), dann `server.sql` ausführen. **Bis dahin
>   kann das Spiel online nichts speichern.** Danach mit einem echten Konto ausprobieren. Bei jeder Regeländerung die
>   Funktion neu einfügen. Überlegen, ob die E-Mail-Bestätigung in Supabase aus soll (bremst den Start).
>   **10.12. nachts: letzte Tripo-Modelle** (Abo endet am 11.12., er hatte noch 3): auf meinen Vorschlag Stufe 2 von
>   Eisenmine (S.8), Vorratshaus (S.10) und Schmiede (S.12). Eingebaut als `eisenmine-s2` (270° gedreht), `vorratshaus-s2`,
>   `schmiede-s2` (gelten auch für Stufe 3). Jeweils **gleicher Platz wie Stufe 1** (bestehende Dörfer bleiben gültig); die
>   Eisenmine wirkt dadurch kaum größer, das Schmiededach ist heller als im Bild. Vergleichsbilder
>   `vikings/tests/screenshots/eisenmine-s2-vergleich.png`, `vorrat-schmiede-s2-vergleich.png`. Vorlagen in Unleashed2 auf
>   dem Zweig `claude/vibrant-goodall-e5o0x8`. Ihm angeboten: größerer Platz für die Eisenmine.
>   **11.12.: Einführung für Neue** (vom User gewählt nach „Was als nächstes?“): kleine Sprechblasen mit dem Anführer und
>   pulsierendem Ring, nicht blockierend, „×“ und „Ohne Tipps spielen“ (er fand die Erste-Schritte-Liste am 6.12. „zu
>   penetrant“). Abgelesen aus dem Spielstand, **keine Server-Änderung, Funktion nicht neu einfügen**. Abschnitt
>   „Einführung für Neue“ in `vikings/CLAUDE.md`. Nur im nachgebauten Handy geprüft; ob die Texte verständlich sind, sagt er.
>   Seine letzten 2 Tripo-Credits: Trainingsplatz Stufe 2 (S.14) und Vorratshaus Stufe 3 (S.11), Prompts hat er; einbauen
>   wie die Modelle vom 10.12., sobald er sie schickt. **Trainingsplatz Stufe 2 ist seit 11.12. drin** (`trainingsplatz-s2`,
>   gleicher Platz, Unterstand hinten; Vergleichsbild `vikings/tests/screenshots/trainingsplatz-s2-vergleich.png`).
>   **Vorratshaus Stufe 3** (`vorratshaus-s3`): auf seinen Wunsch **Platz 8 × 8 statt 6 × 6**; zu dichte alte Vorratshäuser
>   rücken beim Laden auf einen freien Platz. `REGELN` 2, Import `?v=2`: **er muss die Funktion „dorf“ neu einfügen.**
>   **11.12. nachmittags: Klötze statt Hütten.** Er sah in Safari am Mac im Raubzug gelbe Klötze, braune Säulen und
>   schwarzen Boden (Ersatzformen, weil Dateien nicht ankamen; alles war erreichbar, wahrscheinlich lief gerade eine
>   Veröffentlichung). Seitdem lädt das Spiel jede Datei ein zweites Mal (`js/nachladen.js`), sonst Hinweis „Einige
>   Modelle fehlen / Neu laden“. Prüfung `vikings/tests/nachladen.test.cjs`. Ob es bei ihm wieder auftritt: offen.
>   Gleichzeitig hat er begonnen, die Funktion „dorf“ in Supabase anzulegen (Schritt für Schritt geführt; Text über
>   `https://raw.githubusercontent.com/almaz6380/Unleashed-Kingdom/main/vikings/supabase/functions/dorf/index.ts`,
>   danach „Verify JWT“ aus und `server.sql` ausführen). Danach von außen prüfen: ohne Anmeldung muss sie 401 sagen.
>   Erster Versuch scheiterte: Supabase lädt beim Deploy nichts von GitHub Pages. Seitdem ist `index.ts` eine einzige
>   gebündelte Datei (`vikings/werkzeug/funktion-buendeln.mjs`, Quelle `quelle.ts`); gleicher Link zum Kopieren.
>   **Um 18:02 erledigt:** Funktion „dorf“ angelegt, „Verify JWT“ aus, `server.sql` ohne Fehler. Von außen geprüft:
>   ohne Anmeldung 401 „Bitte melde dich neu an.“ (also die eigene Prüfung der Funktion), `nimm_stand` mit dem
>   öffentlichen Schlüssel verweigert. Offen: echtes Spielen mit seinem Konto (er öffnet das Dorf und meldet sich an).
>   **11.12. abends: Store wie bei Planeten.** Er fragte „was fehlt, um live zu gehen?“ und wollte dann ausdrücklich
>   **keinen Mac-Weg**: „wieso lädst du die app nicht wie meine anderen apps selbst hoch und baust sie alleine? wie meine
>   planeten app?!“. Gewählt: Name **„Vikings: Unleashed Kingdom“**, Kennung **`app.wellapps.vikings`** (er schrieb
>   „wellapps vikings“). Gebaut: vier GitHub-Abläufe (Vikings Android / iOS / App Store / Play-Eintrag) und die Skripte
>   aus `almaz6380/planeten` ohne Werbung und Kauf, Store-Texte als JSON, Vorstellungsgrafik. Alles in
>   `vikings-app/STORE.md`. **Nie gelaufen.** Offen bei ihm: Schlüssel über „Schluessel nach …“ in `anigosha` (dort fehlt
>   ein Eintrag für Unleashed-Kingdom; ich darf `anigosha` nur nach seinem „ja“ ändern), Test-Konto für Apple als
>   Secrets `VIKINGS_TEST_EMAIL`/`VIKINGS_TEST_PASSWORT`, „+ Neue App“ in App Store Connect, „App erstellen“ in der Play
>   Console mit Freigabe für das Dienstkonto, App-Datenschutz bei Apple von Hand.
>   **Danach („ja“):** in `anigosha` liegt jetzt `schluessel-nach-vikings.yml` (auf `main`, Secret `VIKINGS_TOKEN`).
>   Prüfer-Konto: seine Gmail-Adresse mit „+vikings-review“, Name „Pruefer“ (Adresse nicht ins Repo schreiben).
>   **13.12.: Registrieren ging nicht** („Diesen Namen hat schon ein anderer Wikinger“, obwohl frei). Echter Grund aus den
>   Supabase-Auth-Logs: Resend lehnte die Anmeldung ab (`535 Authentication credentials invalid`). Er hat in Resend einen
>   neuen API-Schlüssel angelegt und in Supabase → Authentication → SMTP als Passwort eingetragen: **geht wieder**.
>   `js/konto.js` meldet „Name vergeben“ jetzt nur noch, wenn `name_frei` es bestätigt, sonst den echten Fehler
>   (u. a. „Die Bestätigungs-Mail ließ sich nicht verschicken“). Bei solchen Fehlern zuerst die Auth-Logs ansehen lassen.
>   Tripo-Abo ist abgelaufen (Schmiede Stufe 3 bleibt beim Modell von Stufe 2).
>   **13.12.: Store-Läufe startet Claude selbst** über `vikings-app/auftrag.json` (Push auf `main` startet die vier
>   Abläufe mit den Werten daraus; ohne eigenen Abschnitt tut ein Ablauf nichts). „Run workflow“ kann Claude nicht
>   drücken, Läufe und Protokolle aber über `gh api …/actions/runs` lesen. Auftrag 1 grün: Android-AAB signiert gebaut
>   (vc1, 82 MB), App-ID `app.wellapps.vikings` und Profil „vikings AppStore“ bei Apple angelegt. Nächste Aufträge:
>   iOS bauen + hochladen, sobald er die App in App Store Connect angelegt hat; dann texte/screenshots/pflicht/build;
>   Android hochladen (internal, Entwurf) und Play-Eintrag, sobald die App in der Play Console existiert. Einreichen nur
>   nach seinem „ja“.
>   **Aufträge 2–5 (13.12., 22:30) grün:** iOS Build 1 bei Apple (VALID, an Version 1.0), Android vc1 im internen Test
>   (Entwurf). Apple: Hauptsprache auf Deutsch umgestellt (neuer Schritt `hauptsprache`, Apple legt neue Apps mit en-US
>   an), Texte, 6 Bilder, Exportfrage, Inhaberrechte, Altersfreigabe (offen: datingAndRelationships, sharedLocation u. a.),
>   Copyright, Kategorie, Prüf-Kontakt + Test-Konto, kostenlos, 175 Länder. Play: Texte, 6 Bilder, Symbol, Titelgrafik.
>   Matrix mit `fail-fast: false`. **Offen nur beim User:** Apple App-Datenschutz, Play-Fragebögen (Antworten STORE.md).
>   **Shop mit echtem Geld (14.12., Entscheidung des Users): kommt als Update NACH Version 1.0.** Verkauft werden
>   Rohstoffe, Münzen, zusätzliche Bauarbeiter, nur feste Pakete (keine Zufallskisten/Lootboxen). Dazu dann: Produkte
>   bei Apple/Google per Skript, Kauf-Plugin in `vikings-app`, Kauf auf dem Server prüfen und gutschreiben (Edge
>   Function `dorf`), `datenschutz.html` Abschnitt „Käufe im Spiel“ (Apple/Google zahlen ab, wir speichern
>   Kaufnachweis: Produkt, Zeit, Transaktions-Nr., Konto; Art. 6 Abs. 1 lit. b), `nutzungsbedingungen.html` („kein
>   Geldwert“ anpassen), Apple App-Datenschutz + Google Datensicherheit „Kaufverlauf“, IARC „digitale Käufe: ja“.
> - **Offen beim User:**  Clans mit zwei echten Konten testen; Gemini-Kartenbilder K.5–K.8 (Berserker, Speerträger,
>   Schildmaid, Seherin; Prompts in `vikings/FIGUREN.md`); Tripo: nur noch wenig Guthaben (etwa ein Modell am Tag).
>   Rückmeldung, wie sich Feldschlachten und neue Krieger am echten Handy spielen (alles nur simuliert geprüft).
> - **Mögliche nächste Schritte (er entscheidet):** richtiger Ton; Server rechnet Überfälle nach; Gebäude-Modelle für
>   weitere Stufen.
> - Neueste Einträge stehen weiter unten unter „Abends am 8.12.“, „Nachmittags am 8.12.“ usw.

> **Richtungswechsel am 26.11.2026: neues Wikinger-Spiel („Vikings“ als Arbeitstitel).** Der User will Bauen, Clans,
> Spielersuche über Supabase und richtig gute 3D-Grafik. Die Analyse dazu steht in
> [`VIKINGS-ANALYSE.md`](VIKINGS-ANALYSE.md): Spielsinn, Bausteine, Online, Grafik, Kosten, Etappen.
> **Das neue Spiel liegt im Ordner [`vikings/`](vikings/); lies dafür [`vikings/CLAUDE.md`](vikings/CLAUDE.md).**
>
> **Von ihm entschieden (26. und 27.11.):**
> - **Neu anfangen**, nicht umbauen. Ich hatte Umbauen empfohlen, er entscheidet. Das bisherige Spiel bleibt
>   unverändert liegen und dient nur als Vorlage: wiederholbare Kampf-Rechnung, Tests, Figuren-Weg über Tripo und
>   Mixamo, Grafik-Stufen.
> - **Kampf:** „Figuren einzeln losschicken und einige Figuren (wie bspw. der Wikingerführer) haben
>   Spezialfähigkeit“. **Zuerst Raubzüge auf Dörfer, später auch Feldschlachten** (seine Antwort: „Beides“).
>   Einen selbst gesteuerten Helden gibt es nicht mehr.
> - **Held:** eine ganz neue Figur, der junge Anführer: „etwas blonder, mit Tattoos und seitliche Haare abrasiert
>   und mit Zopf und minimal mehr Bart (ca. 7 cm)“. Nicht mehr der Junge aus Anigosha.
> - **Stil:** Er hat ein Bild des Anführers im rauen, fast echten Stil geschickt (Wolfspelz, blaue Tunika, Tattoos
>   an Unterarmen und Hals). Das ist die Richtung. Die Prompts stehen in Abschnitt 10 der Analyse.
> - **Dorf:** gemaltes Bild mit Gebäude-Bildern in Stufen, kein 3D-Dorf.
> - **Qualität der Figuren (27.11.):** „Nein, wir machen es nicht mit 10000 in 2K. Ich will eine bessere Qualität
>   für das Spiel.“ Vereinbart: Er exportiert aus Tripo **nur einmal, in der höchsten Qualität** (ohne Retopo,
>   größte Textur, GLB). Die kleine Hilfsfigur, die Mixamo für das Skelett braucht, bauen wir selbst aus diesem
>   Export; sie ist im Spiel nie zu sehen. Die Figur im Spiel entsteht wie beim Knappen aus dem großen Export
>   (`werkzeug/knappe-fein.mjs` als Vorlage). **Wie fein sie wird, entscheidet er**: ihm zwei oder drei Fassungen
>   zum Vergleichen am Handy bauen, nicht für ihn festlegen. Bedenken ehrlich nennen: Im Raubzug stehen bis zu 18
>   Figuren zugleich auf dem Feld; den Anführer gibt es nur einmal, er darf deshalb am feinsten sein.
> - Später zu klären: Supabase-Konto und Schlüssel-Regel (Etappe Konto), Clan-Chat (Etappe Clans), eigener Name.
>
> **Gebaut (27.11.): der erste Probekampf** unter `https://almaz6380.github.io/Unleashed-Kingdom/vikings/`. Ein
> Raubzug auf ein Beispiel-Dorf, alles Sichtbare ist Platzhalter. Karte wählen, auf den Strand tippen, die Krieger
> kämpfen von selbst, der Anführer hat den Kriegsschrei. Regeln getrennt vom Bild (`vikings/js/sim.js`), wiederholbar
> und aus den aufgezeichneten Eingaben exakt nachrechenbar. Geprüft nur ohne Browser und im simulierten Handy.
> **Er hat ihn noch nicht gespielt:** als Erstes seine Rückmeldung holen (Macht das Losschicken Spaß? Zu leicht, zu
> schwer? Ist das Feld gut zu erkennen?).
>
> **Der Anführer ist da (27.11.):** Tripo-Export in höchster Qualität (4,95 Mio. Dreiecke, 4K-Texturen, 153 MB,
> per Drive-Link). Daraus gebaut: Master mit 1 Mio. Dreiecken (`vikings/eingang/`), drei Fassungen zum Vergleichen
> (80.000 / 250.000 / 600.000 Flächen, `vikings/modelle/`), die ZIP für Mixamo (`vikings/eingang/`) und die
> Ansichts-Seite `https://almaz6380.github.io/Unleashed-Kingdom/vikings/figur.html`. Die Figur sieht sehr gut aus.
> Im Raubzug von oben ist zwischen den Fassungen kein Unterschied zu sehen, ganz nah schon (Fell, Gesicht).
>
> **Der Anführer bewegt sich (27.11.):** Mixamo hat die ZIP angenommen. Der User hat sechs Bewegungen geschickt
> (Stehen, Laufen, Hieb von oben, Hieb seitlich, Kriegsschrei, Fallen). Sie sind in alle drei Feinheiten eingebaut,
> die Ansichts-Seite spielt sie ab, und **der Anführer läuft im Probekampf mit** (vorläufig in der mittleren Feinheit
> 250k, weil er noch nicht gewählt hat). Seit 29.11. hält er seine Axt (siehe unten).
>
> **Sein Tripo-Abo läuft bald aus (27.11.).** Er will alle Modelle vorher erzeugen und hat dafür **alle Bild-Prompts
> auf einmal** bekommen: [`vikings/FIGUREN.md`](vikings/FIGUREN.md), 37 Stück, nach Dringlichkeit: (1) alles für den
> Raubzug (Axtkämpfer, Schildträger, Bogenschützin, Dorfwache, fünf Waffen, vier Gebäude, Langschiff), (2) Gebäude
> fürs eigene Dorf, (3) weitere Krieger und Gegner, (4) Endgegner aus den Sagen. **Gruppen 2 bis 4 sind mein Vorschlag
> aus der Analyse, von ihm noch nicht entschieden.** Er fragte nach, wofür die Figuren genau gebraucht werden; die
> Antwort steht im Chat vom 27.11. (Gruppe 1 ersetzt die Platzhalter des Probekampfs, der Rest ist für spätere Etappen).
> Mixamo kostet nichts und läuft nicht ab, eilig sind nur die Tripo-Modelle.
>
> **Der Axtkämpfer ist da (28.11.):** erstes Modell aus der Liste, diesmal aus der **Tripo-App am Handy**
> (1,96 Mio. Dreiecke, 4K-Texturen, gepackt nur 17 MB). Die App liefert die Figur zur Seite gedreht und mit der Mitte
> im Ursprung; `vikings/werkzeug/figur-stufen.mjs` erkennt das jetzt und dreht sie nach vorn auf den Boden. Die Figur
> ist sauber (Finger einzeln, Lücke zwischen den Beinen, Rücken in Ordnung; Augen etwas blass, Stirn glänzt ganz nah).
> Im Repo: das Original (`vikings/eingang/axtkaempfer-original.glb`) und die ZIP für Mixamo
> (`vikings/eingang/axtkaempfer-fuer-mixamo.zip`, 180 cm). **Er hat die ZIP bekommen und lädt in Mixamo fünf
> Bewegungen** (wie beim Anführer, ohne Kriegsschrei) und schickt sie im Chat. Danach nach dem freigegebenen Plan:
> `baue-anfuehrer.mjs` für mehrere Figuren verallgemeinern, drei Feinheiten mit Skelett nach `vikings/modelle/`,
> im Probekampf die sechs Axtkämpfer ersetzen (vorläufig 80k, Anführer bleibt 250k, `?figur=` schaltet alle um),
> auf der Ansichts-Seite eine Auswahl der Figur. Die Fassungen ohne Skelett liegen nicht im Repo; sie entstehen in
> einer Minute aus dem Original.
>
> **Sein Urteil zum Axtkämpfer (28.11.):** Er fragte „nur in Ordnung oder gut?“. Ehrliche Antwort: Körper und
> Kleidung gut, Gesicht und Haare nur in Ordnung, klar schwächer als der Anführer; im Raubzug von oben sieht man es
> nicht. Er sagte „Ok nächste Figur“, **behält ihn also**. Er will solche klaren Urteile: bei jeder Figur sagen, ob
> sie gut ist oder nur in Ordnung, und mit dem Anführer vergleichen.
>
> **Die Bogenschützin ist da (28.11.), sie ist gut:** 1,93 Mio. Dreiecke, 4K, direkt im Chat geschickt (18 MB gehen
> also). Original und ZIP für Mixamo (170 cm) liegen in `vikings/eingang/`, die ZIP hat er. Sie braucht statt der
> Hiebe einen Bogenschuss; den Mixamo-Namen konnte ich nicht nachschlagen (aus dem Gedächtnis „Shooting Arrow“, Suche
> „arrow“). **Zwischenfall:** Drei Figuren hatte er in der Tripo-App versehentlich mit dem **Gitter** statt dem
> **Diamanten** erzeugt (graues grobes Netz ohne Farbe, unbrauchbar); erklärt, er erzeugt sie neu. Der Schildträger
> (1.2) kommt noch. Links auf die Tripo-Seite kann ich nicht öffnen (Sperre gegen Programme), er schickt die Dateien.
> Unter seinen Tripo-Figuren steht „Öffentlich“; darauf hingewiesen, seine Sache.
>
> **Schildträger und Dorfwache sind da (28.11.), beide gut:** Der Schildträger (Drive-Link) ist die beste Figur nach
> dem Anführer, kam aber in einem anderen Export (Tripo-Web-Seite, 61 MB, Texturen nur 2K statt 4K); im Repo liegt ein
> gepackter Master mit allen Dreiecken. Ihm gesagt, dass er ihn mit 4K neu exportieren kann, wenn er ihn groß zeigen
> will, sonst reicht es. Die Dorfwache (im Chat) hat ganz nah einen seltsamen hellen Streifen am Helm. Beide ZIPs für
> Mixamo hat er. **Damit sind alle vier Figuren des Raubzugs da; es fehlen Waffen, Gebäude und Langschiff.**
> `figur-stufen.mjs` legt jetzt doppelte Punkte zusammen (sonst ließ sich der Schildträger nicht vereinfachen).
>
> **Ablauf je Figur, von ihm als Plan freigegeben (28.11.):** Datei kommt → sofort ansehen (`figur-bilder.cjs`) →
> Bilder und Urteil an ihn → Original und ZIP für Mixamo ins Repo, ZIP an ihn → Notizen, Tests, Commit. Einbau ins
> Spiel, sobald die Mixamo-Bewegungen da sind. Bei Waffen und Gebäuden entfällt Mixamo. Seine App steht oft im
> Planungs-Modus: dann erst lesen, kurzen Plan schreiben, freigeben lassen.
>
> **Platz im Blick behalten:** Je Figur etwa 17 MB Original und 15 MB für drei Feinheiten. Für die Figuren des
> Raubzugs reicht das, bei allen 37 Modellen wird es eng (GitHub Pages: höchstens 1 GB, ausgeliefert wird alles auf
> `main`). Sobald er die Feinheit gewählt hat, fallen die übrigen Fassungen weg; für die Originale dann einen
> Vorschlag machen (zum Beispiel ein eigener Zweig, der nicht ausgeliefert wird). Ihm gesagt: **Originale im Drive
> nicht löschen.** Seine Tripo-Credits (28.11.): 2860, ein Modell kostet 55.
>
> **Die Axt des Anführers ist da und in seiner Hand (29.11.):** gut, im Probekampf und auf der Ansichts-Seite,
> geprüft in allen sechs Bewegungen (Bilder hat er bekommen). `figur-stufen.mjs --art=waffe|gebaeude`, `js/waffen.js`.
> Vorläufig 30.000 Flächen (`?waffe=10k|30k|100k`), er entscheidet. Details in `vikings/CLAUDE.md`, Abschnitt Waffen.
> Am selben Tag: **Die Schildmaid (3.3) sah ihm zu sehr nach einer Schauspielerin aus der Serie „Vikings“ aus.** Neuer
> Prompt (älter, stämmig, dunkles kurzes Haar, gewöhnliches Gesicht mit Narbe, Steppmantel, dazu der Satz „not
> resembling any actress, celebrity or character from films or TV series“) steht in `vikings/FIGUREN.md`. Bei jeder
> Figur darauf achten, dass sie keiner bekannten Person oder Figur ähnelt.
>
> **Der Rundschild ist da (29.11.), gut.** Original in `vikings/eingang/`, `figur-stufen.mjs --art=schild`. Seine
> Kratzer sind echte Form: ganz nah braucht er 100.000 Flächen, von oben reichen 30.000. Kommt an den linken Arm des
> Schildträgers, sobald dessen Mixamo-Bewegungen da sind.
>
> **Bogen, Schwert, Langhaus (29.11.):** Schwert gut, Langhaus sehr gut (Originale in `vikings/eingang/`). Der Bogen
> kam mit einer Sehne so dick wie ein Wurfarm und sichelförmigen Wurfarmen: Vorschlag an ihn, ihn **ohne Sehne** neu
> zu erzeugen (neuer Prompt in `vikings/FIGUREN.md`) und die Sehne im Spiel als dünne Linie zu zeichnen; er
> entscheidet, das erste Original liegt bis dahin nicht im Repo. Er fragte, ob kie.ai auch 3D kann: **nein** (Stand
> 29.11., ihre Modell-Liste hat nichts zu 3D). Vorgeschlagen: die 8 fehlenden Raubzug-Modelle und die Schildmaid noch
> mit dem Tripo-Abo machen, dann kann er kündigen; später einzeln bezahlen (z. B. Tripo über fal.ai) oder das Abo für
> einen Monat neu abschließen. Ob seine Credits beim Kündigen verfallen, weiß ich nicht, soll er bei Tripo prüfen.
> Danach Hütte (gut, aber der verlangte Rauch ist ein fester grauer Bogen am Dach; Prompt ohne Rauch neu, er
> entscheidet: behalten, neu erzeugen oder ich schneide den Bogen heraus) und Vorratshaus (sehr gut), beide per
> Drive-Link als 61-MB-Web-Export mit 2K-Texturen, im Repo als gepackte Master.
> Am selben Tag noch acht Modelle: **Wachturm und Langschiff (beide sehr gut)**, damit fehlt aus Gruppe 1 nur die
> einfache Axt; dazu sechs Figuren aus Gruppe 3 (Speerträger, Berserker, Seherin, feindlicher Bogenschütze,
> Hauptmann, Fürst; alle gut bis sehr gut, ZIPs für Mixamo hat er). **Platz:** `vikings/eingang` hat jetzt 358 MB,
> das Repo 385 MB. GitHub Pages liefert alles auf `main` aus und erlaubt höchstens 1 GB. Bevor es eng wird, ihm
> vorschlagen, die Vorlagen (`eingang/`) auf einen eigenen Zweig zu legen, der nicht ausgeliefert wird. Er entscheidet.
> Danach ein zweiter Stapel mit neun Modellen (Speer, Stab, Draugr, Frostriese, Seeschlange, Drache, Schmiede,
> Methalle, Trainingsplatz), alle gut bis sehr gut; Speer mit zu kurzem Schaft (Vorschlag: im Code strecken);
> Drache und Seeschlange brauchen für Bewegung ein Tripo-Rig, solange sein Abo läuft. `eingang/` jetzt 516 MB.
> Dritter Stapel: Runenstein, Holzfällerlager, Fischerhütte, Werft, Eisenmine, Palisade (alle gut bis sehr gut).
> Es fehlen nur noch Tor, einfache Axt und Schildmaid (Prompt hat er noch einmal bekommen).
> **Bogen entschieden (29.11.):** Der zweite Bogen (ohne Sehne, über Gemini erzeugt) wurde in Tripo ein dicker Keil.
> Er behält den ersten; ich habe die Sehne per Werkzeug dünn gemacht (`--sehne=0.2`), Bild hat er. **Offen:** Hütte
> (behalten, neu ohne Rauch oder herausschneiden), Feinheit des Anführers, Platz.
> **Seine Entscheidungen (29.11.):** „Zweites Repo machen. Feinheiten 250000, Hütte behalten.“
> - **Feinheit 250.000 Flächen** (der Anführer läuft im Probekampf schon so). „Feinheiten“ gilt vermutlich für alle
>   Figuren; ihm gesagt, dass 13 Figuren mit je 250.000 Flächen ein Handy bremsen können und ich das messe, sobald
>   die Raubzug-Figuren drin sind. Waffen bleiben vorläufig bei 30.000.
> - **Hütte bleibt**, wie sie ist (mit dem grauen Bogen am Dach).
> - **Zweites Repo für die Vorlagen:** Er legt es an (ich darf keine Repos anlegen), Vorschlag `vikings-vorlagen`,
>   privat, und gibt der Claude-App darauf Zugriff. Danach: mit `add_repo` (Zugriff „push“) hinzufügen, alle Dateien
>   aus `vikings/eingang/` dorthin schieben (je Datei unter 100 MB, also ohne Git LFS), hier aus `main` entfernen und
>   `vikings/eingang/LIESMICH.md` als Wegweiser stehen lassen. Die alten Dateien bleiben in der Geschichte dieses Repos;
>   das Repo wird also nicht kleiner, die Spielseite aber schon. Geschichte umschreiben nur mit seiner ausdrücklichen
>   Zustimmung.
> **Erledigt (29.11.):** Er hat das private Repo **`almaz6380/Unleashed2`** angelegt. Alle 60 Vorlagen (711 MB) liegen
> jetzt dort unter `vorlagen/` (in 6 Portionen hochgeladen, jede Datei gegen das Original geprüft) und sind aus
> `vikings/eingang/` entfernt; dort steht nur noch ein Wegweiser. Neue Vorlagen kommen direkt nach Unleashed2.
> Er fragte, warum ich das Repo nicht selbst anlegen darf: Mein GitHub-Zugriff ist auf die Repos dieser Sitzung
> beschränkt, ein neues Repo verändert sein ganzes Konto.
> **Dorf (29.11.):** Er fragte, ob man im Dorf Figuren beim Ausbauen und ein bewegtes Lagerfeuer sieht. Darauf
> 3D-Dorf statt Gemälde vorgeschlagen; er: **„Ich will beides als Vergleich“**. Gebaut: `vikings/dorf.html`
> (Knöpfe 3D / Gemälde). Das 3D-Dorf steht aus 57 seiner Modelle (Methalle in der Mitte, Lagerfeuer auf dem Platz,
> Palisade mit Tor, Werft und Fischerhütte am Strand, Langschiff im Wasser, Kiefern), 4 Figuren laufen bzw. hämmern
> an der Baustelle (der Anführer mit Axt, sonst noch Platzhalter). **Für das Gemälde fehlt noch sein Bild** (Prompt
> bekam er im Chat); danach `GEMAELDE.datei` und die Lage des Feuers (`GEMAELDE.feuer`) eintragen. Er entscheidet
> nach dem Vergleich. Baugerüst aus Tripo steht noch aus (sonst im Code bauen). Neue Werkzeug-Option
> `figur-stufen.mjs --stufen=8000` für leichte Kulissen-Modelle.
> **Boden im Dorf (30.11.):** Er fand Wiese und Boden „billig“. Er schickte vier Boden-Bilder aus Gemini, aber nur
> als **Bildschirmfotos** (runde Ecken, Knopf darauf). Urteil: Gras gut, Erde gut, Sand nur in Ordnung (feuchte
> Flecken im Raster), Weg neu erzeugen oder weglassen (sieht aus wie Plastik). Ihm die neuen Prompts für Sand und Weg
> gegeben und um die Bilder selbst gebeten. **Vorläufig gebaut aus den Bildschirmfotos** (Ausschnitt ohne Ecken und
> Knopf, `vikings/werkzeug/boden-kachel.py`: große Flecken je Farbe ausgleichen, Ränder überblenden, 3×3-Probe).
> Im 3D-Dorf jetzt: Gras, Erde (Platz und Wege, Wege etwas dunkler) und Sand (am Wasser nass) als Bilder, gemischt
> über eine gemalte Maske; zwei Lagen je Bild gegen das Wiederholen; große Flecken saftig/trocken/dunkel; leichte
> Hügel außerhalb der Palisade (Bäume stehen am Hang auf der tiefsten Stelle); 9.000 Grasbüschel und 400 mit Blumen
> im Wind, 450 kleine Steine (sparsam: 3.000/150/150). Sobald die Original-Bilder kommen: mit `boden-kachel.py`
> neu bauen (Ausschnitt dann nicht nötig) und `vikings/bilder/boden/` ersetzen. Danach dasselbe im Raubzug.
> **Nachtrag 30.11.:** Die Originale sind da (je 1024², in Unleashed2 `vorlagen/boden/`), dazu ein neuer Sand nach
> dem zweiten Prompt (gleichmäßig, Muscheln). Gras und Sand hat Gemini im Bild 2×2 wiederholt (Flecken werden
> ausgeglichen). Damit neu gebaut; das Gras im Spiel etwas gedämpfter (vorher zu knallgrün). Der Weg bleibt unbenutzt.
> Nächster Schritt: derselbe Boden im Raubzug (`maleBoden` in `vikings/js/spiel.js`).
> **Absturz am iPhone (30.11.):** Er öffnete `dorf.html` in Safari: „wiederholt ein Problem aufgetreten“ (Seite
> abgestürzt). Ursache: zu viel Grafikspeicher, die 19 Dorf-Modelle hatten je zwei 2048er-Bilder, zusammen fast
> 900 MB. Behoben: `vikings/werkzeug/texturen-klein.mjs` (Farbe 1024, Normal- und Rauheits-Karte 512; aus der Nähe
> kaum ein Unterschied, Dorf-Modelle 27 → 15 MB), Anführer und Axt im Dorf zur Laufzeit auf 1024 (`verkleinere`).
> Jetzt 221 MB; die Prüfung schlägt ab 300 MB an (`VD.info().texturMB`). **Ob es auf seinem iPhone jetzt läuft, ist
> ungeprüft.** Der Raubzug lädt den Anführer mit 4096er-Bild (zusammen gut 180 MB), dort bisher kein Absturz gemeldet.
> Er fragte, ob eine „richtige App“ das verhindert: nein, auch Apps haben Speichergrenzen; Antwort und Optionen im Chat.
> **Boden im Raubzug (30.11., er: „Ja mach das“):** derselbe Boden wie im Dorf, gemeinsamer Code in `vikings/js/boden.js`;
> Meer mit Schaum am Ufer, 1.500 Grasbüschel. Starttext sagt nur noch „Figuren und Häuser sind noch Platzhalter“.
> **Seine Häuser im Raubzug (30.11.):** Er fragte empört, warum im Raubzug noch die Klötze stehen statt seiner Tripo-
> Häuser. Ehrlich gesagt: die Modelle waren bisher nur im Dorf. Jetzt im Raubzug: Langhaus, 2 Vorratshäuser, 3 Hütten,
> 2 Wachtürme, Langschiff, 52 Kiefern aus seinen Modellen (Langhaus und Wachturm neu als 30k mit kleinen Bildern in
> `vikings/modelle/dorf/`). Grafikspeicher im Raubzug 79 MB. Platzhalter sind nur noch die Krieger außer dem Anführer.
> Er fand es weiter „billig“ und fragte, ob ich nicht „richtig 3D modellieren“ kann. Antwort: Modelle wie Tripo kann
> ich nicht von Hand bauen; billig wirkt es durch Kamera fast senkrecht von oben, zu kleine Häuser, leeres Dorf, flaches
> Licht, Platzhalter-Krieger. Er: „alles zusammen, mach das Probebild“. **Probebild hinter `?probe`** (Standard
> unverändert): Kamera 44° statt 61°, Feld füllt das Bild (vorn dürfen Strand-Ecken angeschnitten sein), Häuser 1,45×,
> Palisade, Lagerfeuer mit Licht, Holzfällerlager, Baumaterial, Truhe, Felsen, Runenstein (`DEKO_PLAN`, nur Bild),
> wärmere tiefere Sonne, leichter Dunst. 137 MB Grafikspeicher. Offen: seine Entscheidung; die Wachtürme verdecken
> das Langhaus teilweise (Lage aus `beispielDorf` in sim.js, Änderung wäre eine Regel-Änderung → Zahlen neu messen).
> **Übernommen (30.11., er: „Ja übernehmen und Türme woanders hin.. und eventuell die Mappe größer machen“):** Probebild
> ist Standard (`?alt` = früher). Feld 22 × 46 m, Dorf hinten, Wiese davor; Türme seitlich. Er wählte **Wischen und
> zoomen** (statt alles sichtbar oder Kamera folgt). Schwierigkeit neu abgestimmt: klug 3,0 Runen/97 s, ohne Schrei
> 2,1, Ecke 0,3 (Zahlen in `vikings/CLAUDE.md`). Ungeprüft auf seinem Handy: ob Wischen und Tippen sich gut anfühlen.
> **1.12.:** Er: „Wischen geht gut, aber die Krieger sehen billig aus.. man soll das Dorf seitlicher und nicht so frontal
> sehen und das Dorf von allen 4 Seiten angreifen können.“ Seine Wahl: Krieger „Ich versuche es selbst“ (Skelett des
> Anführers automatisch übertragen), Karte „Küste an einer Seite“, Palisade „Echte Mauer zum Zerstören“, Kamera
> „Schräg von der Ecke + drehen“. **Die automatische Übertragung fand er „Katastrophe“** (Bilder zeigten Gummi-Arme
> beim ersten Versuch; abgebrochen, Werkzeug verworfen): **Er macht Mixamo selbst** (Axtkämpfer zuerst; Anleitung und
> Bewegungsliste im Chat). Danach „Ja mach fertig“ für Karte/Mauer/Kamera: gebaut (Feld 40 × 50, Palisade aus
> 56 Stücken, Absetzen überall außerhalb, drehbare Kamera; Zahlen in `vikings/CLAUDE.md`). Ungeprüft am Handy:
> Drehen mit zwei Fingern (im Test nur über `VK.drehe`, die Geste selbst lässt sich im simulierten Handy nicht prüfen).
> Danach: „Die Bewegung vom Axtkämpfer sieht nicht flüssig aus“ (am Handy, im Raubzug). Gemessen: 1,55 Mio. Flächen je Bild
> (Kiefern, Palisade, Felsen voll). Leichte Fassungen für den Raubzug, jetzt etwa 0,6 Mio.; `?fps` zur Messung beim User.
> **Querformat (1.12.):** Er: „Map in den Querformat“, wählte „Nur quer“ und wollte für die Karten „verschiedene
> Varianten“ sehen: `?karten=unten|rechts|links`, Bilder geschickt, **seine Wahl steht aus** (danach die anderen
> Varianten entfernen). Seine Bilder-pro-Sekunde-Zahl (`?fps`) steht auch noch aus.
> **Danach (1.12.):** Er wählte **Karten unten**, „der Zaun ist nicht bündig“ (Stücke jetzt genau bis zur Ecke, 18 %
> überlappend, dicke Eckpfosten), und fragte nach Verbessern mit Holz/Stahl/Lehm und Goldmünzen. Seine Wahl: Rohstoffe
> **Holz, Lehm, Eisen, Gold**; **neue Tripo-Modelle je Stufe** (19 Prompts S.1–S.19 in `vikings/FIGUREN.md`, an ihn
> geschickt; bei knappen Credits zuerst Langhaus, Palisade, Wachturm, Lehmgrube); **das 3D-Dorf wird sein Dorf**;
> Gebäude **sammeln von selbst mit Lager-Grenze**. Gebaut: `js/wirtschaft.js`, Bauen im Dorf, Beute Holz/Lehm/Eisen/Gold
> fließt ins Dorf, Bonus (Schmiede/Trainingsplatz/Werft) wirkt im Raubzug. Offen: seine Modelle je Stufe einbauen,
> gegnerische Dörfer mit Stufen, Gemälde-Vergleich entscheiden, ob die Zahlen Spaß machen.
> Erstes Bild der Palisade Stufe 2: Wand sehr gut, aber der Wehrgang ragte seitlich als Steg heraus; er erzeugt neu
> mit „S.18 neu“ (ohne Wehrgang, Enden gerade, in `vikings/FIGUREN.md`).
> S.1 und S.2 (Langhaus Stufe 2 und 3) kamen, beide sehr gut. Stufen des Hauptgebäudes: schlichtes Langhaus → S.1 →
> S.2 (er hatte S.2 schon erzeugt, bevor ich die Methalle als Stufe 3 vorschlug); die Methalle wird ein eigenes Gebäude.
> Lehmgrube S.5–S.7 als Bilder gut (noch nicht als 3D da). S.19 als Bild: Brüstung mit Lücke, neuer Prompt „S.19 neu“.
> S.19 neu (Palisade Stufe 3) kam als 3D: sehr gut, Master in Unleashed2. Einbau, sobald S.18 da ist: dann Palisade als
> verbesserbares Gebäude im eigenen Dorf und Stufen der Mauer in gegnerischen Dörfern.
> S.18 neu kam auch (sehr gut). **Eingebaut:** Palisade ist im eigenen Dorf ein verbesserbares Gebäude (`palisade` in
> `DORF_GEBAEUDE`, Leben je Stück 300/450/650 – wirkt erst, wenn andere angreifen können), alle Stücke wechseln das
> Modell (`palisade` → `palisade-s2` → `palisade-s3`, je 6.000 Flächen). Offen: Stufen der Mauer in gegnerischen Dörfern.
> Mit seinen letzten Credits kamen S.16 (Wachturm 2, gut, aber Stufe 1 ähnlich) und S.17 (Wachturm 3, sehr gut). Eingebaut:
> zwei Wachtürme an den hinteren Ecken seines Dorfs, verbesserbar (`wachturm` in `DORF_GEBAEUDE`, Pfeil 11/15/20, wirkt erst
> mit Online). **Sein Tripo-Abo ist damit aufgebraucht.** Ohne eigenes Modell: Lehmgrube (Grundformen), höhere Stufen von
> Holzfäller, Mine, Vorratshaus, Schmiede, Trainingsplatz, Werft (nur größer).
> Danach kamen doch noch S.5–S.7 (Lehmgrube 1–3, alle sehr gut) und sind eingebaut (`lehmgrube-s1..s3`, Bilder
> Farbe 1024, Rest 256, weil der Grafikspeicher des Dorfs nah an 300 MB ist). Die Grundformen-Grube ist entfernt.
> **Freies Bauen (1.12., vom User entschieden):** „Bauplätze selbst wählen und alles verschiebbar“, auch Mauer und
> Tor; **ein neues Dorf beginnt leer** (nur das Langhaus), alles andere setzt er beim ersten Bauen selbst. Dazu: **jedes
> Gebäude belegt in allen Stufen denselben Platz** („damit sie sich vom Platz nicht verschieben“). Gebaut:
> `vikings/js/dorfplan.js` (Bauarten mit festem Platz, Überlappen, Bauland, Werft am Ufer, Mauerstücke rasten bündig
> an, alte Plätze für alte Spielstände), Stufe 0 = ungebaut in `wirtschaft.js` (Kosten und Bauzeit für den ersten
> Bau, Mauerstück 25 Holz, Turm, Tor), Knopf „Bauen“ mit Liste und Setzen mit dem Finger (Tipp holt das Gebäude
> hin, Ziehen schiebt, „Drehen“, grün/rot), „Verschieben“ in jedem Fenster, „Wegräumen“ für Schmuck und Mauerstücke.
> Boden, Wege, Gras, Feuer und Leute folgen den Plätzen. Langhaus jetzt in allen Stufen 16 m lang, Lehmgrube 9 m;
> Wachtürme haben einen festen Platz von 9 × 9 m, jede Stufe nutzt ihn anders, weil Stufe 2 sonst kleiner wirkte
> als Stufe 1. Modelle werden erst geladen, wenn sie gebraucht werden: Grafikspeicher alles auf Stufe 3 unter 300 MB.
> Nur im nachgebauten Handy geprüft; wie sich das Ziehen anfühlt, weiß nur er.
> **S.3 Holzfällerlager Stufe 2 (2.12.):** Bild in Gemini gut, 3D-Modell gut (Blockhütte, Holzschuppen, Karren,
> Sägebock). Eingebaut als `holzfaellerlager-s2` (Stufe 2 und, bis ein eigenes Modell kommt, auch Stufe 3), um 270°
> gedreht (Tür und Karren nach vorn). Gleicher Platz (10 m), aber niedriger als Stufe 1 (3,4 statt 4,7 m) und wirkt
> dadurch etwas kleiner. Ihm angeboten: so lassen oder dem Holzfällerlager einen größeren festen Platz geben.
> Master in Unleashed2 `vorlagen/holzfaellerlager-stufe2-master.glb`.
> **Web-App (2.12.):** „erstelle es als richtige webapp damit ich es auf meinem homescreen speichern kann!“ Er wählte:
> Symbol = Kopf seines Anführers, Start im Dorf. Gebaut: Manifest, Symbole, Offline-Speicher `vikings/sw.js`, Hinweis
> „Als App speichern“ im Dorf. Ihm gesagt: Die App auf dem iPhone hat einen eigenen Speicher, sein Dorf aus Safari
> ist dort nicht (angeboten: später ein Knopf zum Übertragen). Er fragte außerdem, ob ein „animierter“ (gezeichneter)
> Stil besser wäre als der echte; meine Einschätzung im Chat: beim echten bleiben (alle Modelle sind so), er entscheidet.
> Er: „gemischt ausprobieren. wie würde gezeichnet aussehen?“ Gebaut: `vikings/js/stil.js`, Umschalter im Dorf
> (Echt / Gemischt / Gezeichnet), Vergleichsbilder geschickt, dazu ein Gemini-Prompt für sein Dorf als Zeichentrick. Offen: seine Wahl.
> **Felder (2.12.):** Er will „Platzierungsvierecke“ und das Holzfällerlager Stufe 2 „etwas größer ohne mehr Platz“.
> Gewählt: 56 × 56 Felder zu 1 m (128 × 128 wären 44 cm, für den Daumen zu klein), Drehen nur in 90°-Schritten,
> beim Holzfällerlager die Erdplatte wegnehmen. Gebaut: Raster in `dorfplan.js`, Gitter beim Setzen, alte Dörfer einmal
> aufs Raster gelegt (schräge Häuser werden gerade gerückt), `werkzeug/platte-weg.mjs`, Holzfällerlager S.2 neu (etwa
> 12 % größer bei gleichem Platz), `sw.js` FASSUNG 2.
> **Erste Schritte (2.12.):** Er fragte, ob man zuerst Minen bauen muss, damit die Beute gesichert ist. Gewählt:
> geführter Start (Liste mit Belohnung, Raubzug gesperrt bis zum Vorratshaus). Belohnungen 20/20/20/40 Gold sind ein Vorschlag.
> **Stil im Menü (2.12.):** „wir können es ja auswählbar im menü machen“: Menü ⚙️ im Dorf (Stil, Grafik, Ansicht),
> Stil-Knopf im Startfenster des Raubzugs. Vorgabe für neue Spieler: „Echt“.
> **Entschieden (2.12.):** „belasse es standardmäßig in echt! die anderen beiden sind nur auswählbar.“
> **Axtkämpfer (4.12.):** Mixamo-Bewegungen kamen (ohne Namen, an der Textur erkannt). Er ist jetzt im Raubzug und im Dorf
> seine eigene Figur mit der einfachen Axt. Danach kamen Schildträger (im Raubzug mit Axt und Rundschild), Draugr und
> Frostriese (mit Keule) und Hauptmann (Schwert als Vorschlag), alle drei für später, nur auf der Ansichts-Seite.
> Offen (ZIPs am 4.12. noch einmal geschickt): Dorfwache, Bogenschützin, Berserker, Speerträger, Schildmaid, Seherin,
> feindlicher Bogenschütze, Fürst.
> **Schwerthiebe (4.12.):** Er: „Die schwerthiebe sehen komisch aus“. Grund: Die allgemeinen Mixamo-Hiebe halten das
> Handgelenk gerade, die Klinge zeigt beim Treffer nach oben. Vorläufig `neige` 1,1; ihm geraten, für Schwert-Figuren
> (Hauptmann, Dorfwache) die Schwert-Bewegungen aus Mixamo zu laden (Sword And Shield Slash / Attack).
> **5.12.:** Dorfwache mit Schwert-Bewegungen im Raubzug. Gekommen und gesichert (Unleashed2 `vorlagen/mixamo/`):
> Bogenschützin (Standing Draw Arrow), Berserker, Speerträger, Schildmaid, feindlicher Bogenschütze. Seherin, Fürst und
> Hauptmann (neu) scheitern im Mixamo-Auto-Rigger („Unknown error“); Hauptmann ging am 4.12. mit derselben Datei, also
> vermutlich Störung bei Mixamo. Seherin: Skelett der Schildmaid übernehmen, er lädt ihre Bewegungen auf der Schildmaid.
> **Spätabends am 8.12.:** „mach mit dem Wikinger-Spiel weiter“ → Auswahl: **Draugr und Frostriese**. Gebaut: Draugr
> (zäh, langsam, Pfeile nur halber Schaden) statt Wachen in den Schnee-Schlachten 3, 6, 8, 10; Frostriese (3,7 m, Keule
> trifft alle, die dicht beieinander stehen) als Endgegner in Schlacht 8 und 10. Werte sind ein Vorschlag; Schlacht 10 ist
> jetzt nur mit Kriegern aus der Kaserne zu gewinnen (Absicht, er kann umentscheiden). Zahlen in `vikings/CLAUDE.md`.
> Nur im nachgespielten Handy und mit dem Computer-Spieler geprüft.
> **Danach:** „Mach den Riesen auffälliger und lass ihn weiter vorn auftreten“ → er tritt jetzt in der Feldmitte auf,
> ist größer (4,3 m), leuchtet eisblau, mit Licht, pulsierendem Ring und Zeiger über dem Kopf.
> **Abends am 8.12.:** Gesperrte Schlachten und Dörfer ließen sich über die Adresse öffnen. Er wählte **abdichten**:
> mit eigenem Dorf zeigt das Startfenster dann „Noch gesperrt: hol zuerst eine Rune in …“ und „Zurück ins Dorf“.
> **Nachmittags am 8.12.:** „Was jetzt?“ → er wählte **Feldschlachten**: Gegner schickt auch los, Sieg wenn alle
> Gegner besiegt, eigene Reihe von 10 Schlachten auf der Karte, Feld je nach Schlacht Wiese oder Schnee. Gebaut (siehe
> `vikings/CLAUDE.md`). Nur im nachgespielten Handy und mit dem Computer-Spieler geprüft.
> **Mittags am 8.12. (2):** Er schickte die Kaserne aus Tripo (vorher Bild in Gemini) direkt im Chat → eingebaut, 11 m
> lang, Vordach nach vorn. Er hat bei Tripo nur noch Guthaben für 2 Modelle, morgen wieder eins.
> **Mittags am 8.12.:** „Kann man das Dorf als richtige Insel machen (nicht quadratisch)?“ → Insel hat jetzt eine
> natürliche Form mit Buchten und Landzunge (`inselHalb` in `vikings/js/dorf.js`), vorn Strand mit Langschiff wie bisher.
> **Vormittags am 8.12.:** „was kommt als nächstes?“ → er wählte **Neue Krieger**: freischalten über eine neue
> **Kaserne**, Truppe **selbst aufstellen** (14 Plätze, Trainingsplatz mehr), **Seherin heilt**, Kasernen-Modell kommt
> von ihm aus Tripo (Prompt S.20, bis dahin Hütte als Platzhalter). Gebaut: Berserker, Speerträger, Schildmaid, Seherin
> im Raubzug, Auswahl im Startfenster, Werte als Vorschlag (siehe `vikings/CLAUDE.md`). Kartenbilder vorläufig aus
> 3D, Gemini-Prompts K.5–K.8 an ihn. Nur im nachgespielten Handy geprüft; Schwierigkeit für Menschen ungeprüft.
> **Morgens am 8.12.:** Er hat `clans.sql` in Supabase ausgeführt („Success“). Von außen geprüft: `rpc/mein_clan`
> gibt es, ohne Anmeldung gesperrt. Offen: Test mit zwei echten Konten (gründen, beitreten, chatten, melden).
> **Nachts am 7.12.:** Er fragte „was kommt als nächstes?“; vorgeschlagen: Clans (vorher Test mit zwei Konten). Er:
> **„feste Sätze und freier chat“**. Gebaut: Clans mit Chat (`vikings/js/clan.js`, `vikings/supabase/clans.sql`), Knopf 🛡️
> unter ⚙️. Vorschläge, die er ändern kann: 30 Mitglieder, freier Beitritt, Anführer wirft hinaus und löscht, Filter
> für Links/Nummern/Schimpfwörter auf dem Server, 2 Meldungen blenden aus, Nachrichten 30 Tage, Clan-Mitglieder überfallen
> sich nicht. Datenschutz um Abschnitt 5 „Clans und Chat“ ergänzt. `clans.sql` ist seit 8.12. ausgeführt.
> Nur nachgespielt (zwei simulierte Handys, echtes Postgres im Container), nicht mit echten Konten.
>
> **Abends am 7.12.:** Antworten des Users: Spiel fühlt sich gut an, **Figuren schneller** (gewählt: Raubzug und Dorf) →
> Lauftempo ×1,25, kluger Plan im Test im gleichen Maß schneller (`LAUF`), Schwierigkeit fast wie vorher. Gruppen heißen
> **Clan** (noch nicht gebaut). **Methalle:** mein Vorschlag gilt (+10/20/30 % Beute, war schon gebaut). Hauptmann:
> erklärt, was nicht passt (Zacken an den Beinschienen, nur mit neuem Tripo-Modell zu beheben). **Impressum und
> Datenschutz** aus seiner Mahjong-App übernommen und angepasst (`vikings/impressum.html`, `datenschutz.html`; Supabase
> laut ihm in Frankfurt). Test mit zwei Konten: später.
>
> **Morgens am 7.12.:** Er schickte ein Bild aus einem bekannten Aufbau-Kampfspiel: „Aufbau mehr in diese Richtung, Bild
> der Figuren“. Gewählt: mögliche Beute sichtbar und Karten mit Bild samt Anzahl; Bilder malt er in Gemini (Prompts K.1–K.4
> in `vikings/FIGUREN.md`). Gebaut: Kasten „Mögliche Beute“ oben links (fällt, wenn Vorratshaus/Langhaus fallen), Zeit
> in der Mitte, Karten mit Brustbild und „×Anzahl“. Bis seine Bilder kommen: Brustbilder aus seinen 3D-Figuren.
> Abends schickte er die vier gemalten Bilder; eingebaut (`vikings/bilder/figuren/*.webp`, 384 × 480), live.
>
> **Nachts am 6.12.:** Oben links fehlte sein Name (vermutlich in der App vom Startbildschirm nicht angemeldet): dort
> jetzt „Anmelden ›“, Level beginnt bei 1, „Erste Schritte“ nur noch als kleine Zeile (Wunsch: „subtiler“, aufklappbar).
> Dann gewünscht: **Insel größer, ringsum Sand, dann Wiese.** Gebaut in `vikings/js/dorf.js`: Boden 240 × 240 m statt
> 140, Insel als abgerundetes Rechteck mit gewelltem Rand (`INSEL`, `inselRand`), etwa 8 m Strand ringsum, Meer rundherum
> (600 m), nasser Sand am Ufer nach Höhe (`nassHoehe` in `js/boden.js`), 44 statt 26 Kiefern. Bauland unverändert.
>
> **Spätabends am 6.12.:** Mails über Resend mit eigenem Absender eingerichtet (er hat es getestet: geht). Gewünscht und
> gebaut: Wikinger-Name Pflicht beim Registrieren, Anmelden mit Name oder E-Mail, Name + Level + Ruhm oben links.
> `vikings/supabase/namen.sql` hat er ausgeführt; von außen geprüft (`name_frei`, `email_fuer_name` antworten).
> Level = Summe der Gebäude-Stufen (Vorschlag). Direkter Link zum Registrieren: `vikings/dorf.html?konto=neu`.
>
> **Abends am 6.12.:** Er fragte, was zu einer richtigen App zum Zusammenspielen fehlt; gewählt: zuerst **andere Spieler
> überfallen** (Gruppen danach; Namensvorschläge Sippe, Gefolgschaft, Félag, seine Wahl steht aus). Gebaut: eigenes Dorf
> als Kampfplatz (`vikings/js/ziel.js`), „Eigenes Dorf testen“, „Gegner suchen“ mit Wikinger-Name, Berichte beim
> Überfallenen, Ruhm und 8 h Schutz. Vorschläge, die er ändern kann: Beute 20 %, Schutz 8 h, Ruhm +10/−5 je Rune.
> `vikings/supabase/ueberfall.sql` hat er am 6.12. in Supabase ausgeführt („Success“); von außen geprüft: Tabellen
> `spieler`, `ueberfall` und `gegner_suchen` gibt es, ohne Anmeldung gesperrt. Nur gegen nachgespielten Dienst und lokales
> Postgres geprüft; mit zwei echten Konten noch nicht.
>
> **Später am 6.12.:** Er wollte „Account anlegen“, „Dörfer von Bots“ und keine Bilder/s-Anzeige, aber so flüssig wie
> möglich. Gewählt: Konto online über Supabase mit E-Mail und Passwort; mehr feste Dörfer auf der Karte. Gebaut:
> 6 Nachbardörfer (7–12, gedreht aufgebaut, je so schwer wie ihr Partner), Konto im Spiel (sein Supabase-Projekt
> `vikings` ist eingetragen in `vikings/js/konto-einstellung.js`, nur der öffentliche Schlüssel), Anzeige weg, Bildschärfe
> passt sich an, Wasser im Grafik-Chip. Konto nur gegen einen nachgespielten Dienst geprüft. Offen: Datenschutzerklärung
> und Impressum, sobald Fremde Konten anlegen.
>
> **6.12.:** Kartenbild vom User (Gemini) als `vikings/bilder/karte.webp` eingebaut, Dorf-Punkte auf die Landstücke gesetzt, live.
>
> **Später am 5.12.:** Alle 14 Figuren haben Bewegungen. Er wählte dann per Auswahl: alle vier kleinen Punkte und als
> großen Schritt die **Karte mit mehreren Dörfern** (mit Tagesaufgaben). Gebaut:
> - Pfeil auf der Sehne der Bogenschützen (auch der feindlichen) beim Spannen.
> - **Hauptmann-Zacken:** Es sind die Riemen-Enden der Beinschienen im Modell selbst. Zweimal glätten versucht
>   (`werk/zacken-weg.mjs` im Scratchpad); die stärkere Fassung verbeulte die Knie und ließ die Zacken stehen. Daher
>   zurückgenommen, der Hauptmann bleibt so. Ehrlich so gesagt; Abhilfe nur über ein neues Tripo-Modell.
> - **Methalle** im eigenen Dorf: Vorschlag +10/20/30 % Beute je Raubzug (`mehrBeute`); er kann umentscheiden.
> - **Karte mit 6 Dörfern** (Moosbucht … Fürstenhof), stärkere Mauern und Türme, neue Gegner (feindliche Schützen,
>   Hauptmann, Fürst), Beute-Faktor ×1 bis ×3. Schwierigkeit mit dem Computer-Spieler gemessen (`vikings/CLAUDE.md`,
>   Abschnitt „Karte mit 6 Dörfern“), für Menschen ungeprüft. Knopf „Raubzug“ im Dorf öffnet die Karte; ein Dorf wird
>   frei mit mindestens 1 Rune im vorigen. Karte vorerst in CSS gemalt, ein Kartenbild von ihm kann sie ersetzen.
> - **Tagesaufgaben:** 3 je Tag (nach den Ersten Schritten oben links), Lohn 20–40 Gold, Tag nach Weltzeit (UTC,
>   in Deutschland Wechsel um 1 bzw. 2 Uhr nachts).
> - Bilder der Figuren und Waffen im Raubzug verkleinert, sonst 876 MB Grafikspeicher in Dorf 6.
> **Offene Entscheidung Platz (29.11. gefragt, inzwischen entschieden, siehe oben):** `vikings/eingang` 636 MB, `.git` 660 MB. GitHub Pages liefert alles
> auf `main` aus (Grenze 1 GB), und GitHub empfiehlt Repos unter 1 GB (Warnungen ab 5 GB). Mit den Spiel-Fassungen
> aller Figuren reicht es nicht. Vorgeschlagen: (a) ein zweites, privates Repo nur für die Vorlagen (er legt es an,
> ich darf keine Repos anlegen), Vorlagen dann aus diesem Repo entfernen; (b) Vorlagen auf einen eigenen Zweig hier
> (Spielseite klein, das Repo wächst trotzdem); (c) Vorlagen nur in seinem Drive und bei Tripo lassen, hier nur die
> Spiel-Fassungen (unsicher, wenn das Tripo-Abo endet). Er entscheidet.
> Danach das Tor (sehr gut) und die einfache Axt (gut; er dachte, er hätte sie schon geschickt, angekommen war nur
> die Axt des Anführers). Zuletzt die Schildmaid: sehr gut, aber nach dem alten Prompt (blonde Zöpfe,
> Schuppenweste), den er zuvor zu nah an einer Serien-Schauspielerin fand. Darauf hingewiesen; er: „Nein sie passt
> so.“ **Damit sind alle Modelle der Liste da (29.11.).** Er fragte „Was muss ich als nächstes tun“: Antwort war
> (1) Mixamo für die vier Raubzug-Figuren, (2) Probekampf am Handy spielen und Rückmeldung, (3) die offenen
> Entscheidungen (Bogen, Hütte, Feinheit, Platz), (4) Tripo-Abo kann danach weg (vorher Credits prüfen).
> **Wichtig (29.11.):** Er schrieb „Du sollst mir den Prompt hier reinschreiben, habe ich gesagt!!!!“. Den Prompt
> hatte ich vor den Werkzeug-Schritten geschrieben; das sieht er am Handy offenbar nicht. **Prompts und alles, was
> er lesen soll, immer in die letzte Nachricht am Ende der Antwort schreiben**, vollständig zum Kopieren.
> Ein Prüflauf wurde von ihm abgebrochen, als er neue Dateien schickte: Lange Prüfungen im Hintergrund laufen lassen
> und erst danach speichern.
>
> **Als Nächstes:** (1) Seine Mixamo-Dateien für Axtkämpfer, Bogenschützin, Schildträger und Dorfwache einbauen
> (siehe oben), danach ihre Waffen an die Hand. (2) Seine Wahl der Feinheit
> (er entscheidet, nicht vorgeben) und Rückmeldung zum Probekampf. (3) Weitere Modelle aus Tripo annehmen, sobald er
> Links schickt: je Figur zuerst ansehen und ihm Bilder schicken (bei Fehlern kann er neu erzeugen, solange das Abo
> läuft), dann `figur-stufen.mjs`, ZIP für Mixamo, Bewegungen einbauen (Schritte in `vikings/CLAUDE.md`); Waffen an
> die Hand hängen; Gebäude statt der Klötze einsetzen. (4) Danach Etappe 2 der Analyse: eigenes Dorf.
> Alles Weitere in dieser Datei beschreibt das alte Spiel (Königreich mit Rittern und Drachen).
> Name, Figuren und Aussehen aus der Serie „Vikings“ oder aus bekannten Wikinger-Spielen werden nicht übernommen.

## 1. Mit wem du arbeitest
- Der User ist **kein Programmierer**, schreibt **kurz und auf Deutsch** und arbeitet meist **am Handy**. Für
  Tripo und Mixamo nutzt er inzwischen auch einen Mac. Dateien schickt er direkt im Chat (18 MB gingen am 28.11.).
- Antworte auf Deutsch, ohne Fachbegriffe. Zeige Ergebnisse als **Bilder im Chat**.
- Sag immer ehrlich, was nur im simulierten Browser geprüft ist. **Auf einem echten Handy lief das Spiel noch nie.**
- Er ändert seine Meinung oft und schnell. Frag bei Richtungswechseln kurz nach, bevor du viel baust, und halte
  jede Entscheidung in dieser Datei fest.
- Er erzeugt Bilder mit Gemini oder kie.ai und 3D-Modelle mit Tripo. Du schreibst ihm dafür fertige Prompts
  (englisch, in Code-Blöcken zum Kopieren).
- Kein Geld ausgeben, keine Schlüssel, nichts aus bestehenden Spielen, Filmen oder Serien kopieren.

## 2. Was das Spiel werden soll (vom User festgelegt)
Ein **Kampf- und Aufbauspiel** fürs Handy, als Web-App, in einem **Königreich mit Rittern und Drachen** im
**Märchen-Stil** (seit 23.11., siehe Punkt 9):
1. **Kämpfe in Echtzeit** in einer Arena von schräg oben. Sie sind die Missionen: mal Duell eins gegen eins, mal
   Wellen von Gegnern. ← **gebaut**
2. **Eigenes Dorf mit festen Bauplätzen** als Zuhause. Missionen bringen Rohstoffe (Holz, Stein, Gold, Zutaten).
   Gebäude wachsen in drei Stufen und machen stärker: Trainingsplatz (Aufleveln), Schmiede (Schaden), Zauberküche
   (Spezial), Taverne (neue Charaktere), Arena (Online-Duelle). ← erste Fassung gebaut
3. **Gegner:** Computer in zehn Stufen ← gebaut; **online gegen Freunde** ← offen.
4. **Jeder Charakter hat eine Verwandlung als Spezialfähigkeit.** ← für zwei Charaktere gebaut
5. **Hauptfigur: der Junge aus Anigosha**, das **Mädchen aus Anigosha** ist der zweite Charakter. Anigosha ist die
   eigene Anime-Quiz-App des Users (Repo `almaz6380/anigosha`), die Figuren gehören ihm. Vorlagen:
   `figuren/vorlagen/`. Junge: dunkelgrüne Stachelfrisur, Orange als Hauptfarbe. Mädchen: lila Pferdeschwanz,
   Olivgrün. Seit 23.11. tragen beide Fantasy-Kleidung (Punkt 9).
6. **Look:** Orte als Miniatur-Schaukasten (wie handgebaute Modell-Landschaften im Abendlicht), Figuren im
   gezeichneten Märchen-Stil (weich, verspielt, wie ein Bilderbuch).
7. Später gewünscht: Der Junge **wächst in drei Stufen** (**Knappe → Ritter → Drachenritter**), Tagesaufgaben,
   weitere Charaktere über die Taverne.

8. **Figurenwahl (entschieden 22.11.):** Alle starten **immer mit dem Jungen**. Das **Mädchen** kommt früh dazu:
   Sie tritt nach den ersten paar Missionen als Gegnerin auf und schließt sich nach dem Sieg an. **Weitere Figuren**
   gibt es später über die **Taverne**. Umbauen erst zusammen mit Dorf und Missionen; bis dahin
   bleibt die freie Wahl im Menü. ← mit dem Dorf umgesetzt (Mission 2)
9. **Richtung (entschieden 23.11.):** Auf seine Frage „passen Anime-Figuren, oder eher Ritter und Drachen?“
   wählte er die **Mischung**: Junge und Mädchen aus Anigosha bleiben die Helden, aber der Junge als
   Knappe/Ritter, das Mädchen als **junge Sturm-Magierin**. Die Welt ist ein Königreich mit Rittern, Raben-Armee
   und **Drachen als Endgegnern**. Stil: **Märchen-Fantasy**. Verwandlungen: Junge **Drachenpanzer** (im Code
   weiter `stein`), Mädchen **Sturm**. Alle Prompts in `FIGUREN.md` sind darauf umgeschrieben. Eine
   Drachen-Mission kommt, sobald ein Drachen-Modell da ist.

10. **Zwei Fassungen (Test, 23.11.):** Der User will die Figuren später vielleicht in einem Ego-Shooter nutzen.
   Deshalb wird der Knappe zweimal gebaut: **niedlich** (großer Kopf, für dieses Spiel) und mit **normalen
   Körpermaßen** (für spätere Spiele, fertige Bewegungen passen dann besser). Er glaubt, Tripo baut die zweite
   Fassung kostenlos; das prüft er selbst. Alle Bilder und GLB-Dateien werden in `eingang/` aufgehoben. Beide
   Fassungen in der Arena zeigen, dann entscheidet er, welche dieses Spiel bekommt.

## 3. Der Weg hierher – bitte nicht erneut vorschlagen
| Versuch | Ergebnis |
| --- | --- |
| Große frei begehbare 3D-Welt aus kostenlosen Bausteinen | „viel zu schlecht“. Im Handy-Browser sieht eine große Welt billig aus |
| Gemaltes Bild als Map, 3D-Figur läuft darin (Antippen = hinlaufen) | Technik gefiel. Der Miniatur-Schaukasten-Look stammt von hier |
| Ruhiges Abenteuer: Zutaten sammeln, Tränke brauen, verwandeln | gebaut, dann auf Eis gelegt: Der User wollte ein richtiges Kampfspiel |
| Affe als Hauptfigur (Zauberlehrling, viele Design-Runden) | verworfen zugunsten der eigenen Anigosha-Figuren. Affen nur noch als Nebenfiguren |
| Figuren als Miniatur- oder Sammelfiguren | verworfen, er will gezeichneten Anime-Stil |
| Kampf Zug um Zug, Seitenansicht mit Kombos, Kampf der von selbst läuft | zur Wahl gestellt, er wählte **Echtzeit von schräg oben** |
| Frei platzierbare Gebäude auf einem Raster | zur Wahl gestellt, er wählte **feste Bauplätze** |
| Anigosha-Figuren in Alltagskleidung (Pulli), Anime-Look, Wachstum Pulli → Abenteurer → Magier | ersetzt durch Helden in Ritter-/Magier-Kleidung im Märchen-Stil (23.11.) |

Die alten Prototypen liegen im privaten Repo `almaz6380/brainstorm`, Branch `claude/admiring-faraday-vea7ur`,
Ordner `welt-3d/` und `kulisse/`. Von dort stammt auch dieses Spiel (Ordner `arena/`). Seit 22.11.2026 liegt es in der Wurzel des Repos
`almaz6380/Unleashed-Kingdom` und wird nur noch hier weiterentwickelt.

## 4. Was fertig ist
- **Kampf:** Laufen (Steuerkreis links), Angriff als Dreier-Folge, Ausweichrolle (unverwundbar), Spezial
  (Verwandlung für 5 s bei voller Leiste), Zielhilfe, Schonfrist nach einer Schlagfolge.
- **Charaktere:** Junge (Drachenpanzer) und Mädchen (Sturm). Gegner: Rabenritter, Schergen, Hauptmann.
- **Modi:** Duell (2 Siege) und Wellen (3 Angriffe mit einem Leben).
- **Computer-Gegner** in zehn Stufen (Stufe kommt jetzt aus der Mission).
- **Dorf, erste Fassung (22.11.):** Startbild ist das Dorf mit fünf festen Bauplätzen und Rohstoff-Leiste
  (Holz, Stein, Gold, Zutaten). Trainingsplatz (+8 Leben je Stufe), Schmiede (+6 % Schaden), Zauberküche
  (Spezial-Leiste +12 % schneller), je drei Stufen. Taverne und Arena stehen da, sind als „bald“ markiert.
- **Zehn Missionen** nacheinander (Duelle und Wellen, Stufe 1 bis 7), jede öffnet die nächste; Wiederholen gibt
  die halbe Belohnung. Mission 2 ist das Duell gegen das Mädchen, danach ist sie wählbar. Stand wird gespeichert.
  Alle Missionen einmal geschafft reichen für etwa 65 % des vollen Ausbaus.
- **Wucht:** Funken, Schlagbogen, Schadenszahlen, Treffer-Stopp, Zeitlupe beim K. o., Töne, Vibration.
- **Tests:** `tests/sim.test.js` (Regeln, Balance) und `tests/arena.test.js` (simuliertes Handy), beide grün.
- **Gemessen**, Bot gegen Bot, je 200 Runden: Stufe 10 schlägt Stufe 1 in 100 %, Stufe 5 schlägt Stufe 1 in 99 %,
  gleiche Stufe 51 % bei etwa 16 s je Runde, Junge gegen Mädchen 52 %.

### Erste Rückmeldung vom echten Handy (22.11.2026)
- „Kampf fühlt sich gut an.“ „Stufe 1 zu leicht“ → Stufe 1 ist jetzt so stark wie die frühere Stufe 3 (er wählte
  „deutlich schwerer“). Stufe 10 blieb gleich.
- „Könnte flüssiger sein“, gemeint: **Figuren wirken steif**. Geändert: weiche Drehung, längeres Überblenden
  zwischen Stehen und Laufen, kein Rücksprung beim dritten Schlag, Bewegung zwischen den Rechenschritten
  eingeblendet. Noch nicht auf dem echten Handy bestätigt; nachfragen.

### Knappe aus Tripo (23.11.)
- Bild A ohne Umhang → Tripo → Retopo (Quad, 10.000) → als FBX per Google-Drive-Link geschickt. **Noch ohne
  Skelett.** Umgewandelt nach `modelle/knappe.glb` (18.600 Dreiecke, 0,9 MB). Test-Link: `?figur=knappe`, dort
  bewegt er sich mit einfachen Ersatz-Bewegungen (wippen, neigen, Überschlag, umfallen).
- Der User wollte die große Fassung (1,9 Mio. Flächen) auch testen; sie war zu groß für Chat und GitHub-Upload.
  **Er entscheidet selbst**, nicht für ihn mitentscheiden (er hat sich darüber geärgert). Große Dateien: Link über
  Google Drive, Dropbox oder WeTransfer, alle drei sind von hier erreichbar.
- Danach schickte er die große Fassung doch per Drive-Link: GLB, 16 MB (Tripo packt mit Meshopt), 1,88 Mio.
  Dreiecke, ohne Skelett. Unverändert eingebaut als `?figur=knappe-gross`, damit er auf dem Handy vergleicht
  (Anzeige: Ladezeit und Bilder/s). Im simulierten Browser ohne Grafikkarte: klein 5 Bilder/s, groß 1 Bild/s,
  also etwa fünfmal langsamer; echte Handy-Werte fehlen noch. Sie wirkt schlanker, eventuell Fassung B: nachfragen.
- **Ergebnis vom echten Handy (23.11.):** beide Fassungen gleich flüssig. Er nimmt auf Empfehlung die **kleine**
  (kürzere Ladezeit übers Handynetz, mehrere Figuren gleichzeitig, Rig in Tripo zuverlässiger). Seine Kritik: Die
  Figur „schwebt“ und ist starr, weil das Skelett fehlt. Ersatz-Bewegungen können keine Beine bewegen.
- **Rig geschafft (23.11.):** schlanke Fassung, Retopo (Quad 10.000, 40 Credits) + Rig Humanoid/Mixamo (20 Credits).
  Tripo bot ihm keine Bewegungen an. FBX hatte Skelett, aber keine Farb-Textur (aus dem Retopo-GLB übernommen).
  Bewegungen jetzt selbst im Code (`knochenBewegung`). Test-Link `?figur=knappe`. Wenn er zufrieden ist: zum
  normalen Jungen machen (`AUSSEHEN.junge`). Für schönere Bewegungen später mixamo.com (kostenloses Adobe-Konto).
- Rückmeldung: „schlägt nicht mit der Faust, Laufen nicht flüssig“. Er wählte **beides**: (A) ich verbessere selbst
  (Faust, Kampfstellung, Laufen nach echter Strecke ohne Rutschen, gerade Schläge, Aufwärtshaken) – erledigt;
  (B) er holt echte Bewegungen von mixamo.com (Anleitung im Chat: Fighting Idle, Running, Jab Cross/Punching,
  Hook/Uppercut, Hit Reaction, Dying, Sprinting Forward Roll; FBX Binary, Without Skin, 30 fps, In Place; alles als
  ZIP per Drive-Datei-Link). Dann Bewegungen in `modelle/knappe.glb` einfügen wie `werkzeug/baue-figuren.mjs`.
- **Mixamo geschafft (24.11.):** Tripo-FBX lehnte Mixamo ab, die von mir gebaute OBJ-ZIP nahm es an. Der User hat
  7 Bewegungen geladen und im Chat geschickt. `modelle/knappe.glb` hat jetzt echte Bewegungen (Kampfstellung,
  Laufen, Jab, Cross, Uppercut, Treffer, Umfallen, Rolle). Test-Link `?figur=knappe`. Offen: Rückmeldung vom Handy,
  dann zum festen Jungen machen (`AUSSEHEN.junge`).
- **24.11.: Knappe ist fest der Junge.** Spezial auf seinen Wunsch: **Verwandlung mit Schwert** (Drachenpanzer, orange
  glühend, leuchtendes Schwert aus Grundformen in der rechten Hand, Hiebe weiter und im Halbkreis). Er wählte das
  Schwert „im Spiel gebaut“ statt aus Tripo; ein echtes Schwert-Modell kann später ersetzen. Balance unverändert
  (Junge–Rabenritter 45 %). Offen: Rückmeldung zum Schwert vom Handy; schönere Schwerthiebe gäbe es auf Mixamo
  („Great Sword Slash“) für dieselbe Figur.
- **25.11.:** Das Schwert aus Grundformen fand er „sehr schlecht“ → entfernt. Er macht das Schwert in Tripo
  (Prompt im Chat und in `FIGUREN.md`, ohne Rig, Retopo ~3.000 Flächen, Datei im Chat). Bis dahin Verwandlung ohne
  sichtbares Schwert, Regeln (Reichweite ×1,5, Halbkreis) bleiben. Danach: `SCHWERT.datei` setzen, Lage prüfen,
  fragen, ob die Hiebe passen (sonst Mixamo-Schwerthiebe).
- **25.11.: Qualität.** Er fragte, ob ein iPhone 15 nicht mehr schafft (ja: sein Test zeigte 2 Mio. Flächen flüssig).
  Entscheidung: **mittlere Qualität** (Figuren ~80.000 Dreiecke, Texturen 2K) plus **Grafik-Stufen** hoch/sparsam
  mit automatischer Messung und Schalter im Dorf. Knappe ist jetzt fein (aus seinem großen Export, Skelett
  übertragen, er musste nichts tun). Schwert: Retopo auf 10.000, GLB 2K, Datei im Chat – steht noch aus.
- **25.11.: Schwert aus Tripo ist drin** (`eingang/schwert.glb` → `modelle/schwert.glb`, Retopo Quad 10.000, Farben 2K).
  Liegt in der rechten Faust, erscheint bei der Verwandlung. Offen: Gefällt es ihm, passen die Hiebe (sonst
  Mixamo-Schwerthiebe)?
- **25.11.:** Schwert passt ihm. „Nach dem Sieg bewegt er sich komisch“ → behoben: am Rundenende kommen Überlebende
  zur Ruhe (kein Weiterlaufen/eingefrorener Schlag, Verwandlung endet), Sieger dreht sich zur Kamera. Angeboten:
  Jubel-Bewegung von Mixamo („Victory“) als `jubel`.
- Alter nächster Schritt: in Tripo **Rig** (Humanoid) mit Stehen, Laufen, Schlag, Getroffen, Umfallen, dann fest einbauen.

## 5. Was noch Platzhalter ist
- **Dorf:** Das gemalte Dorf-Bild des Users ist drin (`bilder/dorf.webp`, 23.11.). Die Gebäude sind noch Emoji auf
  Holzschildern. Das Bild hat nur vier Bauplätze, die Arena steht deshalb unten auf dem Weg. Es ist nur 687 px breit
  und auf scharfen Handy-Bildschirmen leicht weich: falls es eine größere Fassung gibt, gleich ersetzen.
- **Figuren:** einfache freie Figuren (Quaternius, gemeinfrei) statt Junge und Mädchen.
- **Arena:** Boden, Steine und Feuerschein sind im Code gemalt, kein Schaukasten-Bild.
- **Töne:** einfache Pieptöne aus dem Code.
- **Verwandlungen:** nur größer und umgefärbt, keine eigenen Modelle.

## 6. Was der User noch liefern muss
1. **Junge und Mädchen als 3D-Modell (GLB) aus Tripo.** Erst ein Bild in neutraler Haltung erzeugen (Prompts in
   `FIGUREN.md`, Charakterblatt als Vorlage hochladen), dann in Tripo: Skelett und die Bewegungen **Stehen,
   Laufen, ein Schlag, Getroffen-werden, Umfallen**, möglichst auch eine Rolle. Fehlt eine Bewegung, im Code eine
   einfache ersetzen. Einsetzen: Tabelle `AUSSEHEN` in `index.html`.
2. **Arena-Bild** von oben im Schaukasten-Stil (runder Kampfplatz), als Datei in voller Größe.
3. Später: **Dorf-Bild** mit acht bis zehn leeren Bauplätzen und je Gebäude drei Bilder (Ausbaustufen).
Lässt sich eine GLB-Datei nicht im Chat schicken, kann er sie über die GitHub-Seite ins Repo hochladen
(Ordner `eingang/` vorschlagen).

## 7. Nächste Schritte, in dieser Reihenfolge
**Seit 27.11. gilt die Liste oben im Kasten** (Rückmeldung zum Probekampf, Anführer aus Tripo, dann das eigene
Dorf). Die Liste darunter ist der Plan des alten Spiels und gilt nicht mehr.
1. **Rückmeldung vom echten Handy einholen:** Fühlt sich der Kampf gut an? Sitzen die Knöpfe? Ist Stufe 1 zu
   leicht oder zu schwer? Ruckelt es? Danach an `K`, `TYPEN` und `Bot` nachstellen (Zahlen vorher und nachher
   vergleichen).
2. **Eigene Figuren einsetzen**, sobald die GLB-Dateien da sind.
3. ~~Dorf mit festen Bauplätzen~~ und ~~Missionen mit Belohnungen~~: erste Fassung steht. Rückmeldung holen:
   Machen Bauen und Missionen Spaß? Sind die Missionen zu schwer (Wellen sind für mittlere Bots hart, siehe
   `sim.test.js`)? Danach Dorf-Bild einsetzen (Lage der Plätze in `PLÄTZE`), Taverne mit weiteren Figuren.
4. **Aufleveln der Figur** (Erfahrung aus Missionen), eventuell Tagesaufgaben.
5. **Wachstumsstufen** des Jungen, weitere Charaktere.
6. **Online-Duell gegen Freunde.** Vorlage ist das fertige Spiel des Users `almaz6380/Worm-Attack` (PeerJS,
   Gastgeber rechnet, Gast bekommt Spielstände). Die Simulation hier ist dafür schon wiederholbar gebaut.

## 8. Offene Fragen an den User
- Wie soll das Spiel heißen? („Arena“ ist nur ein Arbeitsname.)
- Rolle des Mädchens: Freischaltung ist entschieden (siehe 2.8). Offen: auch Begleiterin im Kampf?
- Sollen die Computer-Stufen sanfter ansteigen? (Für Bots liegen sie sehr weit auseinander.)
- Tränke: Er wählte „als Spezialfähigkeit je Charakter“. Tränke zum Einsammeln in der Arena sind damit nicht geplant.

## 9. So wird gearbeitet
- Vor jedem Commit: `node tests/sim.test.js`, dann `python3 -m http.server 8766 &` im Ordner des Spiels und
  `node tests/arena.test.js` (dauert ohne Grafikkarte einige Minuten). Danach die Bilder in `tests/screenshots/`
  ansehen und dem User die besten schicken.
- Kleine Commits auf Deutsch. Nach grünen Tests auf `main` pushen (GitHub Pages liefert `main` aus), dann prüfen,
  dass der Link die neue Fassung zeigt.
- Nach jeder größeren Änderung diese Datei und `CLAUDE.md` nachführen.
- Neues Spiel: `node vikings/tests/sim.test.mjs`, dann mit laufendem Server (im Repo-Ordner gestartet)
  `node vikings/tests/raubzug.test.cjs`, Bilder in `vikings/tests/screenshots/`.
