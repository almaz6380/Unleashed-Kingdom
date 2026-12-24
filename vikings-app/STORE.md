# Vikings in Google Play und im App Store (Stand 11.12.2026)

Das App-Paket ist mit **Capacitor** gebaut: Die App zeigt genau das Spiel aus `../vikings`, nur ohne Internet-Adresse
und ohne Browser-Leiste. Alle Dateien liegen in der App (etwa 75 MB). Für Konto, Dorf, Clans und Überfälle braucht
die App Internet (Supabase).

**Seit 11.12. wie bei der Planeten-App:** GitHub baut, signiert und lädt hoch. Du brauchst keinen Mac, kein Android
Studio und kein Xcode. Du startest alles unter **github.com/almaz6380/Unleashed-Kingdom → Actions → Ablauf wählen →
„Run workflow“** (geht auch am Handy).

| Name | Kennung | Kategorie |
| --- | --- | --- |
| **Vikings: Unleashed Kingdom** (vom User am 11.12. gewählt) | **`app.wellapps.vikings`** (gewählt: „wellapps vikings“; nach dem ersten Hochladen nicht mehr änderbar) | Spiele → Strategie |

## Die vier Abläufe (`.github/workflows/`)
**Starten ohne Klicken:** Ein Push von `vikings-app/auftrag.json` auf `main` startet alle vier Abläufe; jeder nimmt
seinen Abschnitt (`android`, `ios` als Objekt mit den Eingaben; `appstore`, `play` als Liste von Schritten, die
nacheinander laufen, z. B. `[{"mode":"texte"},{"mode":"build","nummer":"1"}]`). Bei Aufträgen ist der Trockenlauf aus.
Fehlt ein Abschnitt, tut der Ablauf nichts. Von Hand starten geht weiter wie unten.

| Ablauf | Was er tut | Vorgabe |
| --- | --- | --- |
| **Vikings Android** (`vikings-android.yml`) | prüft die Spielregeln, packt das Spiel ein, baut das AAB, signiert es, lädt es zu Google Play (Track `internal` oder `production`) | nur bauen (`upload` aus), Entwurf an |
| **Vikings iOS** (`vikings-ios.yml`) | dasselbe auf einem Mac von GitHub: App-ID und Profil „vikings AppStore“ holt bzw. legt er selbst an, lädt zu App Store Connect | nur bauen (`upload` aus) |
| **Vikings App Store** (`vikings-appstore.yml`, Skript `scripts/asc.py`) | `status`, `version-anlegen`, `profil`, `texte`, `screenshots`, `build <Nr>`, `pflicht` (Exportfrage, Inhaberrechte, Altersfreigabe, Copyright, Kategorie, Prüf-Kontakt mit Test-Konto und Prüf-Notiz, kostenlos, alle Länder), `einreichen`, `aufraeumen` | Trockenlauf an |
| **Vikings Play-Eintrag** (`vikings-play.yml`, Skript `scripts/play-upload.py`) | `texte`, `screenshots`, `grafiken` (Symbol und Vorstellungsgrafik), `produktion` (vom internen Test an alle) | Trockenlauf an |

Quellen für die Einträge: `store-assets/texte/de.json` (Texte beider Stores), `store-assets/ios/de/` (2868 × 1320),
`store-assets/play/de/` (1920 × 1080), `store-assets/icon/icon-512.png`, `store-assets/play/feature.png` (1024 × 500,
gebaut mit `python3 werkzeug/vorstellungsgrafik.py` aus dem Dorf-Bild). Bildschirmfotos neu: `werkzeug/store-bilder.cjs`.
Vor jeder weiteren Fassung die Nummern erhöhen: `versionCode` in `android/app/build.gradle`,
`CURRENT_PROJECT_VERSION` (2 Stellen) in `ios/App/App.xcodeproj/project.pbxproj`.

**Schlüssel (GitHub-Secrets im Repo Unleashed-Kingdom),** dieselben wie bei Planeten:
`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`,
`PLAY_SERVICE_ACCOUNT_JSON`, `IOS_CERT_P12_BASE64`, `IOS_CERT_PASSWORD`, `ASC_KEY_ID`, `ASC_ISSUER_ID`,
`ASC_KEY_P8_BASE64`; neu für Vikings `VIKINGS_TEST_EMAIL` und `VIKINGS_TEST_PASSWORT` (Test-Konto für Apples Prüfer).
Sie kommen wie bei Planeten aus dem Repo `anigosha` hierher: dort Ablauf **„Schluessel nach vikings“**
(`schluessel-nach-vikings.yml`, seit 11.12.), braucht dort das Secret `VIKINGS_TOKEN` (fein granulares Token nur für
`Unleashed-Kingdom`, Recht „Secrets: Read and write“). Die beiden Test-Konto-Secrets trägt der User direkt hier ein.

**Ehrlich:** Noch nie gelaufen. Ob der Bau auf GitHubs Rechnern durchläuft und ob Apple und Google die App annehmen,
zeigt erst der erste echte Lauf. Die Abläufe sind aus Planeten übernommen, wo sie funktionieren.

## Was schon fertig ist (im Repo)
| Teil | Wo |
| --- | --- |
| Android-Projekt (Querformat, Vollbild, Symbol, Startbild, Signieren aus `keystore.properties`) | `android/` |
| iPhone-Projekt (Querformat, ohne Statusleiste, nur iPhone; Release signiert mit Team JU8STVD4SJ, Profil „vikings AppStore“) | `ios/` |
| Spiel in die App kopieren | `node baue-www.mjs` (lässt Tests, Vorlagen und ungenutzte Feinheiten weg) |
| Symbole und Startbilder neu bauen | `python3 baue-bilder.py` (aus `quellbilder/symbol.png` 1024 und `symbol-maskable.png`) |
| Konto löschen im Spiel (Pflicht bei beiden Stores) | ⚙️ → Konto → „Konto löschen“; Datenbank: `../vikings/supabase/loeschen.sql` |
| Seite zum Konto-Löschen außerhalb der App (Pflicht bei Google) | `https://almaz6380.github.io/Unleashed-Kingdom/vikings/konto-loeschen.html` |
| Nutzungsbedingungen (mit dem Satz zu Computer-Gegnern) | `https://almaz6380.github.io/Unleashed-Kingdom/vikings/nutzungsbedingungen.html` |
| Datenschutzerklärung | `https://almaz6380.github.io/Unleashed-Kingdom/vikings/datenschutz.html` |

## Was nur du machen kannst (einmal)
1. **Schlüssel ins Repo:** Token anlegen, als `VIKINGS_TOKEN` in `anigosha` eintragen, dort „Schluessel nach vikings“ starten.
2. **Test-Konto für Apple:** im Spiel ein Konto anlegen (Name „Pruefer“, E-Mail als Gmail-Zusatzadresse
   „deinname+vikings-review@gmail.com“, landet im normalen Postfach), E-Mail bestätigen, E-Mail und Passwort
   als Secrets `VIKINGS_TEST_EMAIL` / `VIKINGS_TEST_PASSWORT` eintragen.
3. **Apple:** appstoreconnect.apple.com → Apps → „+“ → Neue App: iOS, Name „Vikings: Unleashed Kingdom“, Sprache
   Deutsch, Bundle-ID `app.wellapps.vikings` (die legt der Ablauf „Vikings App Store“ mit `profil` vorher selbst an),
   SKU `vikings`, Zugriff „Uneingeschränkt“. Danach **App-Datenschutz** von Hand (Antworten unten; geht nicht per API).
4. **Google:** Play Console → „App erstellen“ (Name, Deutsch, Spiel, kostenlos). Unter Nutzer und Berechtigungen dem
   Dienstkonto `play-upload@wellbooked-501311.iam.gserviceaccount.com` die App freigeben (Admin), wie bei Planeten.
   Fragebögen (Inhaltseinstufung, Datensicherheit, Zielgruppe, Werbung: nein, Link zum Konto-Löschen) mit den
   Antworten unten. Falls dein Konto die Regel „12 Tester, 14 Tage“ hat, gilt sie auch hier.
5. **`loeschen.sql`** muss in Supabase ausgeführt sein (Konto löschen), sonst lehnt Apple ab.

## Reihenfolge der Läufe
1. „Vikings App Store“ mit `profil` (legt App-ID und Profil an), dann in App Store Connect die App anlegen (oben).
2. „Vikings iOS“ mit `upload` an → nach etwa 15 Minuten liegt Build 1 in App Store Connect (TestFlight).
3. „Vikings App Store“ ohne Trockenlauf: `texte`, `screenshots`, `pflicht`, `build` mit Nummer 1, dann `einreichen`.
4. „Vikings Android“ mit `upload` an (Track `internal`, Entwurf an), dann in der Play Console den Entwurf freigeben.
5. „Vikings Play-Eintrag“ ohne Trockenlauf: `texte`, `screenshots`, `grafiken`; später `produktion`.

## Store-Texte (für die Abläufe in `store-assets/texte/de.json`; dort ändern)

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
Setze Langhaus, Holzfällerlager, Lehmgrube, Eisenmine, Vorratshaus, Schmiede, Trainingsplatz, Kaserne, Mauern und Wachtürme, wohin du willst. Sammle Holz, Lehm, Eisen und Gold und verbessere jedes Gebäude.

SCHICKE DEINE KRIEGER LOS
Wähle eine Karte und tippe aufs Feld: Jeder Krieger kämpft von selbst. Schildträger, Axtkämpfer, Bogenschützinnen, Berserker, Speerträger, Schildmaiden und die heilende Seherin. Dein Anführer ruft im richtigen Moment den Kriegsschrei.

RAUBZÜGE UND FELDSCHLACHTEN
24 Dörfer an drei Küsten und 20 Feldschlachten auf Wiese und im Schnee. Draugr, Hauptmänner, Fürsten, der riesige Frostriese, eine Seeschlange und ein feuerspeiender Drache stellen sich dir entgegen.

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
24 villages on three coasts and 20 field battles on meadows and in the snow. Draugr, captains, lords, the mighty frost giant, a sea serpent and a fire-breathing dragon stand in your way.

AGAINST OTHER VIKINGS
Raid other Vikings' villages and defend your own. Found a clan and chat with your clan. Opponents can be real players or computer-controlled.

Free, no ads, no in-game purchases. A free account is required. Language: German.
```

**Stichwörter (Apple, höchstens 100 Zeichen)**
```
wikinger,strategie,dorf,aufbau,raubzug,krieger,clan,schlacht,mittelalter,drache
```

## Antworten für die Fragebögen
**Altersfreigabe (Google IARC / Apple):** Gewalt: ja, Fantasie-Kampf mit Waffen ohne Blut (keine realistische
Gewalt, keine Verletzungen sichtbar). Sex, Drogen, Glücksspiel, Schimpfwörter: nein. **Spieler können frei
miteinander schreiben (Clan-Chat): ja** — mit Filter für Links, Telefonnummern und Schimpfwörter, Meldefunktion.
**Käufe im Spiel: ja** (seit 1.1: Gold, Rohstoff-Kisten, 3. Bauarbeiter; keine Zufallspakete). Standort: nein. Erwartet: Google etwa „USK 12 / PEGI 12“, Apple „12+“.

**Datensicherheit (Google) / App-Datenschutz (Apple)** (Konto ist Pflicht):
| Daten | erhoben | Zweck | mit Person verknüpft | Tracking |
| --- | --- | --- | --- | --- |
| E-Mail-Adresse | ja | Konto | ja | nein |
| Benutzer-ID (Wikinger-Name) | ja | Spielfunktion | ja | nein |
| Spielstand, Spielverlauf | ja | Spielfunktion | ja | nein |
| Nachrichten (Clan-Chat) | ja | Spielfunktion | ja | nein |
| Kaufverlauf (seit 1.1: welche Pakete ein Konto gekauft hat) | ja | Spielfunktion | ja | nein |
Keine Werbung, keine Analyse, kein Standort, keine Kontakte, keine Weitergabe an Dritte zu Werbezwecken.
Übertragung verschlüsselt: ja. Löschen möglich: ja (in der App und über die Seite oben).

## Bild-Prompts für Gemini (freiwillig)

**Vorstellungsgrafik für Google Play (1024 × 500; es gibt schon eine aus dem Dorf-Bild, gemalt wäre schöner)**
```
Wide painted banner for a Viking strategy game, 1024 x 500 pixels. A young blond Viking chieftain with an undercut, a long braid, a braided beard and tattooed forearms stands on a hill on the left, holding an axe, looking over a small Viking village with longhouses, a wooden palisade and watchtowers on a green island coast; a longship with a red and white sail on the sea at the right, dramatic golden evening light, warriors with round shields marching below. Hand-painted digital illustration with visible brush strokes, rich saturated colors, soft shadows. Keep the right third calm for the game title. No text, no letters, no frame, no border, no logo.
```

**App-Symbol (1024 × 1024, schärfer als das jetzige)**
```
Painted square app icon of the head and shoulders of a young blond Viking chieftain, undercut hairstyle with the hair combed back, a long braid over his shoulder, short braided beard, determined look, thick grey fur collar over a blue tunic, three-quarter view, filling the whole image edge to edge. Hand-painted digital illustration with visible brush strokes, rich saturated colors, strong warm rim light, plain dark blue-grey background. Square 1:1. No text, no letters, no frame, no border, no rounded corners, no logo.
```
Neues Symbol nach `quellbilder/symbol.png` (und eine Fassung mit mehr Rand nach `symbol-maskable.png`) legen und
`python3 baue-bilder.py` ausführen.

## Käufe zusammen mit der Version einreichen (seit 25.12.)
`einreichen` („Vikings App Store“) legt die offene Version **und** jedes noch nicht freigegebene Kauf-Paket (`inAppPurchaseVersion`) in eine Einreichung und schickt nur ab, wenn alles drin ist.
Apple verlangt das bei den ersten Käufen einer App. Vorher immer mit Trockenlauf ansehen. Einträge nie wieder löschen: Kauf-Fassungen können sonst hängen bleiben. Nur nach ausdrücklichem Ja des Users.
