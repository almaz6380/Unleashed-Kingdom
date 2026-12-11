# Vikings in Google Play und im App Store (Stand 9.12.2026)

Das App-Paket ist mit **Capacitor** gebaut: Die App zeigt genau das Spiel aus `../vikings`, nur ohne Internet-Adresse
und ohne Browser-Leiste. Alle Dateien liegen in der App (etwa 75 MB). Für Konto, Clans und Überfälle braucht die App
Internet (Supabase), sonst nicht.

## Was schon fertig ist (im Repo)
| Teil | Wo |
| --- | --- |
| Android-Projekt (Querformat, Vollbild, Symbol, Startbild) | `android/` |
| iPhone-Projekt (Querformat, ohne Statusleiste, nur iPhone, Symbol, Startbild) | `ios/` |
| App-Name **„Unleashed Kingdom: Vikings“** (Vorschlag, du entscheidest) | `capacitor.config.json` → `appName` |
| App-Kennung **`at.wellbooked.vikings`** (Vorschlag, nach deiner Domain; **nach dem ersten Hochladen nicht mehr änderbar**) | `capacitor.config.json` → `appId`, dazu `android/app/build.gradle` und `ios/App/App.xcodeproj` |
| Spiel in die App kopieren | `node baue-www.mjs` (lässt Tests, Vorlagen und ungenutzte Feinheiten weg) |
| Symbole und Startbilder neu bauen | `python3 baue-bilder.py` (aus `quellbilder/symbol.png` 1024 und `symbol-maskable.png`) |
| Bildschirmfotos für die Stores | `store-bilder/google/` (1920 × 1080), `store-bilder/apple/` (2868 × 1320); neu mit `werkzeug/store-bilder.cjs` |
| Konto löschen im Spiel (Pflicht bei beiden Stores) | ⚙️ → Konto → „Konto löschen“; Datenbank: `../vikings/supabase/loeschen.sql` |
| Seite zum Konto-Löschen außerhalb der App (Pflicht bei Google) | `https://almaz6380.github.io/Unleashed-Kingdom/vikings/konto-loeschen.html` |
| Nutzungsbedingungen (mit dem Satz zu Computer-Gegnern) | `https://almaz6380.github.io/Unleashed-Kingdom/vikings/nutzungsbedingungen.html` |
| Datenschutzerklärung | `https://almaz6380.github.io/Unleashed-Kingdom/vikings/datenschutz.html` |

**Ehrlich:** Gebaut und auf einem echten Handy gestartet wurde die App noch nie. Das geht nur bei dir am Mac
(Android Studio und Xcode); im Container gibt es beides nicht. Das Symbol ist das 512er-Symbol der Web-App, auf 1024
vergrößert (leicht weich); ein gemaltes Symbol aus Gemini wäre schärfer (Prompt unten).

## Deine Schritte

### 0. Einmalig vorher
1. **`loeschen.sql` ausführen:** Supabase → SQL Editor → Inhalt von `vikings/supabase/loeschen.sql` einfügen → Run.
   (Falls noch nicht geschehen, auch `bots.sql`.) Ohne das geht „Konto löschen“ nicht, und Apple lehnt die App ab.
2. **App-Name entscheiden.** „Vikings“ allein ist in beiden Stores vergeben. Vorschlag: „Unleashed Kingdom: Vikings“.
   Höchstens 30 Zeichen.
3. **Konten:** Google Play Console (einmalig 25 $), Apple Developer Program (99 $ im Jahr). Bei Google als
   Privatperson: Identität bestätigen; **neue private Konten müssen die App 14 Tage mit mindestens 12 Testern**
   testen lassen, bevor sie öffentlich erscheinen darf.
4. **Auf dem Mac:** Node 24 (nodejs.org, „LTS“), Android Studio, Xcode (App Store). Das Repo herunterladen
   (GitHub Desktop oder `git clone https://github.com/almaz6380/Unleashed-Kingdom.git`).

### 1. App bauen (jedes Mal, wenn sich das Spiel geändert hat)
Im Terminal im Ordner `vikings-app`:
```bash
npm install
```
```bash
npm run sync
```
Danach für Android `npm run android` (öffnet Android Studio), für iPhone `npm run ios` (öffnet Xcode).
Bei jeder neuen Fassung die Nummer erhöhen: Android `versionCode` in `android/app/build.gradle` (1, 2, 3 …),
iPhone „Build“ in Xcode (Target App → General).

### 2. Google Play
1. Android Studio: Menü **Build → Generate Signed App Bundle / APK → Android App Bundle**. Beim ersten Mal einen
   neuen Schlüssel anlegen („Create new…“). **Die Schlüsseldatei und das Passwort gut aufheben** (nicht ins Repo):
   ohne sie gibt es keine Updates mehr.
2. Play Console → App erstellen (Name, Sprache Deutsch, Spiel, kostenlos).
3. **Test → Geschlossener Test**: die `.aab`-Datei hochladen, 12 Tester per E-Mail einladen, 14 Tage laufen lassen.
4. Store-Eintrag mit den Texten unten, Symbol (512 × 512: `../vikings/icons/icon-512.png`), Vorstellungsgrafik
   1024 × 500 (fehlt noch, Prompt unten), Bildschirmfotos aus `store-bilder/google/`.
5. Fragebögen ausfüllen (Antworten unten): Inhaltseinstufung, Datensicherheit, Zielgruppe (ab 13/16), Werbung: nein,
   Link zum Konto-Löschen.
6. Danach **Produktion** → Freigabe zur Prüfung.

### 3. App Store
1. App Store Connect → Meine Apps → + → Neue App (Plattform iOS, Name, Sprache Deutsch, Bundle-ID
   `at.wellbooked.vikings`, SKU z. B. `vikings1`).
2. Xcode: Target **App → Signing & Capabilities → Team** wählen. Oben als Ziel „Any iOS Device“, dann
   **Product → Archive → Distribute App → App Store Connect**.
3. In App Store Connect: Texte, Bildschirmfotos aus `store-bilder/apple/`, Datenschutz-Angaben, Altersfreigabe,
   Kategorie „Spiele → Strategie“, Preis „kostenlos“.
4. **Hinweise für die Prüfung** (App Review Information): ein Test-Konto angeben (eigens anlegen, z. B. mit Name
   „Pruefer“) und diesen Satz: *„An account is required (e-mail and password); please use the test account above. Account deletion: Settings (gear icon, top right) → Konto →
   Konto löschen. Opponents in ‘Gegner suchen’ can be real players or computer-controlled.“*
5. Zuerst über **TestFlight** selbst auf dem iPhone ausprobieren, dann „Zur Prüfung einreichen“.

## Store-Texte

**Kurzbeschreibung (Google, höchstens 80 Zeichen)**
```
Baue dein Wikingerdorf, schicke Krieger auf Raubzug und schlage Feldschlachten.
```

**Untertitel (Apple, höchstens 30 Zeichen)**
```
Raubzüge, Dorf und Schlachten
```

**Beschreibung (Deutsch)**
```
Werde Anführer eines Wikingerdorfs auf einer eigenen Insel.

BAUE DEIN DORF
Setze Langhaus, Holzfällerlager, Lehmgrube, Eisenmine, Schmiede, Kaserne, Mauern und Wachtürme, wohin du willst. Sammle Holz, Lehm, Eisen und Gold und verbessere jedes Gebäude.

SCHICKE DEINE KRIEGER LOS
Wähle eine Karte und tippe aufs Feld: Jeder Krieger kämpft von selbst. Schildträger, Axtkämpfer, Bogenschützinnen, Berserker, Speerträger, Schildmaiden und die heilende Seherin. Dein Anführer ruft im richtigen Moment den Kriegsschrei.

RAUBZÜGE UND FELDSCHLACHTEN
18 Dörfer an zwei Küsten, 15 Feldschlachten auf Wiese und im Schnee. Draugr, Hauptmänner, Fürsten und der riesige Frostriese stellen sich dir entgegen.

GEGEN ANDERE WIKINGER
Überfalle die Dörfer anderer Wikinger und verteidige dein eigenes. Gründe einen Clan und schreibe mit deinen Clan-Brüdern. Gegner können echte Spieler oder vom Computer gesteuert sein.

JEDEN TAG NEUES
Tages- und Wochenaufgaben mit Gold und Rohstoffen als Lohn.

Kostenlos, ohne Werbung, ohne Käufe im Spiel. Zum Spielen braucht es ein kostenloses Konto (dein Dorf liegt auf dem Server, damit niemand schummeln kann).
```

**Beschreibung (Englisch, falls du auch englisch anbieten willst; das Spiel selbst ist nur deutsch)**
```
Lead a Viking village on your own island.

BUILD YOUR VILLAGE
Place your longhouse, lumber camp, clay pit, iron mine, forge, barracks, walls and watchtowers wherever you like. Gather wood, clay, iron and gold and upgrade every building.

SEND YOUR WARRIORS
Pick a card and tap the field: every warrior fights on his own. Shield bearers, axe fighters, archers, berserkers, spearmen, shieldmaidens and the healing seeress. Your chieftain sounds the war cry at the right moment.

RAIDS AND FIELD BATTLES
18 villages on two coasts, 15 field battles on meadows and in the snow. Draugr, captains, lords and the mighty frost giant stand in your way.

AGAINST OTHER VIKINGS
Raid other Vikings' villages and defend your own. Found a clan and chat with your clan. Opponents can be real players or computer-controlled.

Free, no ads, no in-game purchases. An account is optional. Language: German.
```

**Stichwörter (Apple, höchstens 100 Zeichen)**
```
wikinger,strategie,dorf,aufbau,raubzug,krieger,clan,schlacht,mittelalter,nordmann
```

## Antworten für die Fragebögen
**Altersfreigabe (Google IARC / Apple):** Gewalt: ja, Fantasie-Kampf mit Waffen ohne Blut (keine realistische
Gewalt, keine Verletzungen sichtbar). Sex, Drogen, Glücksspiel, Schimpfwörter: nein. **Spieler können frei
miteinander schreiben (Clan-Chat): ja** — mit Filter für Links, Telefonnummern und Schimpfwörter, Meldefunktion.
Käufe im Spiel: nein. Standort: nein. Erwartet: Google etwa „USK 12 / PEGI 12“, Apple „12+“.

**Datensicherheit (Google) / App-Datenschutz (Apple)**, nur mit Konto:
| Daten | erhoben | Zweck | mit Person verknüpft | Tracking |
| --- | --- | --- | --- | --- |
| E-Mail-Adresse | ja | Konto | ja | nein |
| Benutzer-ID (Wikinger-Name) | ja | Spielfunktion | ja | nein |
| Spielstand, Spielverlauf | ja | Spielfunktion | ja | nein |
| Nachrichten (Clan-Chat) | ja | Spielfunktion | ja | nein |
Keine Werbung, keine Analyse, kein Standort, keine Kontakte, keine Weitergabe an Dritte zu Werbezwecken.
Übertragung verschlüsselt: ja. Löschen möglich: ja (in der App und über die Seite oben).

## Bild-Prompts für Gemini (freiwillig)

**Vorstellungsgrafik für Google Play (1024 × 500)**
```
Wide painted banner for a Viking strategy game, 1024 x 500 pixels. A young blond Viking chieftain with an undercut, a long braid, a braided beard and tattooed forearms stands on a hill on the left, holding an axe, looking over a small Viking village with longhouses, a wooden palisade and watchtowers on a green island coast; a longship with a red and white sail on the sea at the right, dramatic golden evening light, warriors with round shields marching below. Hand-painted digital illustration with visible brush strokes, rich saturated colors, soft shadows. Keep the right third calm for the game title. No text, no letters, no frame, no border, no logo.
```

**App-Symbol (1024 × 1024, schärfer als das jetzige)**
```
Painted square app icon of the head and shoulders of a young blond Viking chieftain, undercut hairstyle with the hair combed back, a long braid over his shoulder, short braided beard, determined look, thick grey fur collar over a blue tunic, three-quarter view, filling the whole image edge to edge. Hand-painted digital illustration with visible brush strokes, rich saturated colors, strong warm rim light, plain dark blue-grey background. Square 1:1. No text, no letters, no frame, no border, no rounded corners, no logo.
```
Neues Symbol nach `quellbilder/symbol.png` (und eine Fassung mit mehr Rand nach `symbol-maskable.png`) legen und
`python3 baue-bilder.py` ausführen.
