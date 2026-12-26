# CLAUDE.md – „Vikings“ (Arbeitstitel): der erste Probekampf

Das neue Spiel des Users. Es liegt in diesem Ordner, das alte Spiel („Arena“) liegt unverändert in der Wurzel und
ist nur noch Vorlage. **Lies zuerst [`../UEBERGABE.md`](../UEBERGABE.md)** (Kasten oben: Entscheidungen, Stand,
nächste Schritte), für das große Bild [`../VIKINGS-ANALYSE.md`](../VIKINGS-ANALYSE.md).

Der User ist kein Programmierer, schreibt kurz auf Deutsch und arbeitet meist am Handy. Antworten auf Deutsch, ohne
Fachbegriffe. Er entscheidet selbst: Alternativen nennen, nicht für ihn festlegen. Prompts immer vollständig zum
Kopieren. Immer ehrlich sagen, was nur simuliert geprüft ist.

Link: `https://almaz6380.github.io/Unleashed-Kingdom/vikings/`

## Was der Probekampf ist
Ein Raubzug auf ein Beispiel-Dorf, damit der User spürt, wie sich „Krieger einzeln losschicken“ spielt.
Häuser, Langschiff, Kiefern und Boden sind seit 30.11. die Modelle und Bilder des Users; **Platzhalter sind nur noch die Krieger** außer dem Anführer (freie Figuren aus `../modelle/`).
- Seit 1.12.: das fremde Dorf mit **Palisade als echter Mauer** in der Mitte einer Wiese, vorn Strand und Meer mit dem
  Langschiff. Angriff von allen vier Seiten. Kamera schräg von der Ecke, Wischen schiebt, zwei Finger zoomen und drehen.
- Karte wählen, irgendwo außerhalb der Palisade tippen (nicht dichter als 2,5 m, leuchtendes Band): ein Krieger.
  Finger halten: alle 0,2 s ein weiterer. Steht die Palisade im Weg, reißen die Krieger zuerst ein Stück ein.
- Die Krieger kämpfen von selbst. Zwei Wachtürme schießen, fünf Wachen verteidigen.
- Steht der Anführer auf dem Feld, erscheint der Knopf „Kriegsschrei“: einmal je Raubzug, alle eigenen Krieger im
  Umkreis von 7 m schlagen und laufen 6 s lang 1,5-mal so schnell.
- Ende nach 120 s, wenn alles zerstört ist, wenn alle Krieger gefallen sind oder über „Beenden“.
  Runen: 1 für die Hälfte zerstört, 1 für das Langhaus, 1 für alles. Beute aus Vorratshäusern und Langhaus.

Seit 8.12. gibt es auch Feldschlachten, seit 9.12. Kapitel 2 „Eisküste“ und das App-Paket für die Stores (Abschnitte unten). Seit 9.12. abends Musik und Geräusche (Abschnitt „Ton“), seit 10.12. Kapitel 3 mit Seeschlange und Drache. Reihenfolge: Etappen in der Analyse.

## Feste Regeln
- **Tripo (Konnektor seit 21.12.): nichts erzeugen, exportieren oder ändern ohne ausdrückliche Anweisung des Users.**
- Kein Build-Tool. Mehrere Dateien sind hier erlaubt (anders als im alten Spiel). three.js kommt aus `../lib/` (r170).
- **`js/sim.js` bleibt reine Rechnung:** kein `Math.random`, kein `Date`, kein `document`, kein `window`. Zufall nur
  aus `mulberry32(seed)`. Gleiche Startzahl und gleiche Eingaben ergeben denselben Kampf, und ein gespielter Kampf
  lässt sich aus `raubzug.eingaben` exakt nachrechnen (`Raubzug.wiederhole`). Darauf bauen später Kampfberichte und
  die Prüfung auf dem Server auf. `tests/sim.test.mjs` bricht bei Verstößen ab.
- Keine Kosten ohne seine Entscheidung. Sobald Online kommt: nur der öffentliche Supabase-Schlüssel im Spiel, der
  geheime (`service_role`) nie im Repo oder im Chat.
- Nichts aus bestehenden Spielen, Filmen oder Serien (auch nicht aus der Serie „Vikings“). Herkunft fremder
  Bausteine in `../LIZENZEN.md`.
- Deutsch für Texte, Kommentare, Commits. Handy zuerst, **seit 1.12. nur Querformat** (Wunsch des User: „Map in den
  Querformat“, „Nur quer“; hochkant erscheint `#drehen` „Bitte dreh dein Handy quer“, Tippen gesperrt; eigenes
  `manifest.webmanifest` mit `orientation: landscape`). `localStorage` mit Präfix `vk_` in try/catch.
- Karten im Querformat **unten** (vom User am 1.12. gewählt; rechts/links waren Varianten und sind entfernt).

## Dateien
| Datei | Inhalt |
| --- | --- |
| `index.html` | Seite, Aussehen der Anzeige, Karten, Fenster. Gibt es einen Dorf-Spielstand (`vk_dorf`), bringt der Raubzug den Bonus des Dorfs mit (`dorfBonus`, `truppeMit`) und verbucht die Beute dort (Knopf „Zurück ins Dorf“); ohne Spielstand, mit `?auto` (außer `?auto&dorf`) oder `?neu` bleibt es der Probekampf |
| `werkzeug/platte-weg.mjs` | entfernt die flache Erdplatte unter Tripo-Gebäuden (`--dicke=0.05` = unterste 5 % der Höhe), damit die Gebäude ihren Platz füllen; seit 2.12. für `holzfaellerlager-s2` (Wunsch: „größer, ohne mehr Platz“). Am Bild prüfen |
| `manifest.webmanifest`, `sw.js`, `icons/` | **Web-App für den Startbildschirm** (seit 2.12., Wunsch des Users): startet im Dorf (`dorf.html`), quer, Symbol = Kopf des Anführers (gemacht auf `figur.html?ansicht=nah&still&fassung=600k&waffe=ohne&dreh=-0.5&ohneboden`, 180/192/512 + maskable). Alle drei Seiten: `apple-touch-icon`, Apple-Titel, Anmeldung von `sw.js`. `sw.js`: Seiten und Code zuerst aus dem Netz, Modelle/Bilder/three.js beim ersten Laden gespeichert und danach aus dem Speicher. **Wer ein Modell oder Bild unter gleichem Namen ersetzt, muss `FASSUNG` in `sw.js` hochzählen**, sonst sieht der User in der App das alte. `dorf.html`: einmaliger Hinweis `#alsApp` (nur Finger-Geräte im Browser, `vk_hinweisApp`). Achtung iPhone: Die App vom Startbildschirm hat einen eigenen Speicher, der Spielstand aus Safari ist dort nicht |
| `js/stil.js` | **Stil zum Vergleichen** (seit 2.12., Wunsch des Users: „gemischt ausprobieren. wie würde gezeichnet aussehen?“): `?stil=echt|gemischt|gezeichnet`, gemerkt in `vk_stil`, seit 2.12. abends im **Menü „Einstellungen“** (Knopf ⚙️ `#einst` oben rechts im Dorf, `zeigeEinstellungen`: Stil, Grafik `vk_grafik`, Ansicht 3D/Gemälde; ersetzt `#stilWahl` und `#umschalter`; Wunsch des Users: jeder Spieler wählt selbst) und im Startfenster des Raubzugs (`#sStil`, schaltet weiter). `wendeStilAn` (Licht, Himmel, Dunst; Farbabstimmung über `CustomToneMapping` = ACES plus Sättigung/Kontrast), `stilFuer(obj, { umriss })` (Umriss als Rückseiten-Hülle mit eigener Verschiebung im Bild, auch für Figuren mit Skelett; bei „gezeichnet“ Toon-Material mit 3 Licht-Stufen; Bäume ohne Umriss, sonst schwarze Kleckse). Umrisse verdoppeln die Flächen im Bild (Dorf 1,56 → 2,77 Mio.). **Vorgabe „echt“, vom User am 2.12. so entschieden; Gemischt und Gezeichnet nur wählbar** |
| `js/sim.js` | Regeln: Werte, Beispiel-Dorf, Klasse `Raubzug`, Computer-Spieler `botEingaben`; seit 8.12. `Feldschlacht`, `SCHLACHTEN`, `botSchlacht`, Gegner `draugr` und `frostriese` |
| `js/spiel.js` | Bild, Ton, Bedienung, Ablauf. Test-Zugriff `window.VK` |
| `package.json` | nur `"type": "module"`, damit Node `js/sim.js` lesen kann (die Browser-Prüfung heißt deshalb `.cjs`) |
| `figur.html` | Ansichts-Seite: der Anführer in drei Feinheiten zum Vergleichen (siehe unten) |
| `FIGUREN.md` | alle Bild-Prompts für Tripo: Krieger, Waffen, Gebäude, Gegner, Endgegner |
| `js/licht.js` | Umgebungslicht für die eigenen Figuren (Probekampf und Ansichts-Seite) |
| `js/wirtschaft.js` | **Wirtschaft des eigenen Dorfs** (seit 1.12., reine Rechnung wie sim.js, Zeit wird übergeben): Rohstoffe Holz, Lehm, Eisen, Gold (`ROHSTOFFE`), `DORF_GEBAEUDE` (Langhaus, Holzfällerlager, Lehmgrube, Eisenmine, Vorratshaus, Schmiede, Trainingsplatz, Werft; je 3 Stufen mit Kosten, Bauzeit in Minuten, Wirkung), `neuerSpielstand`, `aktualisiere` (Sammeln bis `LAGER_STUNDEN` = 6 h, Bau fertig), `sammle`, `kannVerbessern` (ein Bau je Bauarbeiter, Abschnitt „Shop“; andere Gebäude höchstens eine Stufe über dem Langhaus), `verbessere`, `sofort` (2 Gold je Minute), `bonus` (Schaden, Leben, Truppe, Schrei für den Raubzug), `verbucheBeute` (bis zur Lager-Grenze des Vorratshauses), `wirkung` (Text). Prüfung `tests/wirtschaft.test.mjs`. Zahlen sind ein erster Vorschlag (Schmiede Stufe 2 nach 2 klugen Raubzügen) |
| (Erste Schritte) | **Geführter Start** (seit 2.12., vom User gewählt): `ERSTE_SCHRITTE` in `wirtschaft.js` (Holzfällerlager, Lehmgrube, Eisenmine je 20 Gold, Vorratshaus 40 Gold), `ersteSchritte`, `holeLohn` (einmal je Schritt), `raubzugFrei` (Vorratshaus ≥ 1), `stand.schritte`. Dorf: Liste `#schritte` oben links mit „abholen“, Knopf „Raubzug“ gesperrt (`.gesperrt`, Hinweis `#raubzugHinweis`), Bauliste markiert „★ Erste Schritte“. Raubzug direkt geöffnet ohne Vorratshaus: `app.ohneVorrat`, nur Probekampf. Alte Dörfer: alles erledigt, kein Gold geschenkt |
| `js/dorfplan.js` | **Vorratshaus seit 11.12. auf 8 × 8 m** (Wunsch des Users: „Größerer Platz“ für das lange Stufe-3-Modell `vorratshaus-s3`; Stufe 1 und 2 bleiben 6 m groß gezeichnet über `g`). Stößt ein altes Vorratshaus dadurch an einen Nachbarn, rückt es in `ergaenze` (`js/wirtschaft.js`) auf den nächsten freien Platz; `REGELN` 2. **Lage der Gebäude** (seit 1.12., reine Rechnung): **seit 2.12. auf Feldern** (Wunsch des Users: „Platzierungsvierecke“, gewählt 56 × 56 Felder zu 1 m, Drehen nur 90°): `RASTER`, `rasterOrt` (Drehung auf Viertel, Fläche auf Feldgrenzen), `ausmass`, Grundflächen in ganzen Feldern, Mauerstück 6 × 2 (liegt auf dem Raster von selbst bündig, `schnappe` entfällt), alte Spielstände werden einmal aufs Raster gelegt (`ergaenze`, `v: 3`); Gitter `gitter` in dorf.js nur beim Setzen sichtbar. Davor: `BAUARTEN` (Modell, Drehung und Maße je Stufe, `groesse` = längste Seite, in allen Stufen gleich; Wachturm: fester Platz 9 m, Stufen mit eigener Seite `g`), `grundflaeche` (Platz = Vereinigung aller Stufen), `passt` (gedrehte Rechtecke, 0,5 m Abstand, Bauland `LAND`, Werft am Ufer, Langschiff; Mauer/Türme/Tor dürfen aneinander stoßen), `schnappe` (Mauerstücke rasten bündig an), `freierPlatz`, `startOrte` (nur Langhaus), `alteOrte` (Plätze bis 1.12. für alte Spielstände). Spielstand `orte: [{id, art, x, z, r}]`. Prüfung `tests/dorfplan.test.mjs` |
| `dorf.html`, `js/dorf.js` | **Dein Dorf** (seit 1.12. mit Bauen): **Seit 1.12. abends: frei bauen** – neues Dorf leer (Stufe 0 = ungebaut), Knopf „Bauen“ (`zeigeBauListe`, `bauListe`), Setzen/Verschieben (`starteSetzen`, `bewegeSetz`, `dreheSetz`, `setzFertig`, `setzAbbrechen`; Tipp holt hin, Finger auf dem Gebäude zieht, Rahmen grün/rot), je Ort eine Gruppe (`objekte`, `zeigeOrt`, Modelle je Stufe erst bei Bedarf geladen), nach Änderungen `orteGeaendert` (Maske/Wege, Gras neu streuen, Feuer an der Feuerstelle, Wege der Leute). Test-Zugriff zusätzlich `VD.masse(id)`, `VD.setz()`, `VD.zeigeAlle()`. Ältere Beschreibung: Rohstoff-Leiste oben (`#roh`), Gebäude antippen (`tippe`, Raycast auf `bauwerk`) öffnet ein Fenster (`zeigeFenster`: Wirkung jetzt/nächste Stufe, Kosten, Verbessern, Einsammeln, Sofort mit Gold), Schilder über Gebäuden (Stufe, bereit zum Sammeln), Gerüst neben dem Gebäude im Bau, Bauzeit unten links (`#baut`), Knopf „Raubzug“ → `index.html`. Spielstand `localStorage` `vk_dorf`, `?neu` beginnt leer, `VD.spule(ms)` spult für Tests vor. Höhere Stufen bis zu den Tripo-Modellen (Prompts S.1–S.19 in `FIGUREN.md`) nur größer (1,12/1,25). **Eigene Modelle je Stufe** über `stufen` im `PLAN`-Eintrag (je Stufe Modell, Größe, Drehung; nur die aktuelle ist sichtbar): seit 1.12. das Langhaus (`langhaus` → `langhaus-s2` (S.1) → `langhaus-s3` (S.2), vom User so entschieden; die Methalle ist dafür aus dem Dorf genommen und wird später ein eigenes Gebäude). Lehmgrube aus Grundformen (`baueLehmgrube`). Querformat, hochkant `#drehen`. Früher nur zum Vergleich (Wunsch des Users 29.11.: „Ich will beides als Vergleich“): Knopf „3D“ zeigt das Dorf aus seinen Tripo-Modellen mit Lagerfeuer (Flammen, Funken, Rauch, zuckendes Licht aus dem Code), laufenden Figuren und einer Baustelle; Knopf „Gemälde“ zeigt das gemalte Bild (`GEMAELDE.datei`, noch leer) mit flackerndem Feuer darüber. Noch ohne Bauen und Spielstand. Schalter `?ansicht=3d\|bild`, `?still`, `?ohneui`, `?dreh=`, `?neigung=`, `?abstand=`. Test-Zugriff `window.VD` |
| `bilder/boden/` | Boden-Bilder des Users aus Gemini (Gras, Erde, Sand), nahtlos gemacht mit `werkzeug/boden-kachel.py <bild> <ziel.webp> [--ausschnitt=x,y,breite] [--weich=30] [--flach=0.9]` (gleicht große Flecken je Farbe aus, überblendet die Ränder, legt eine 3×3-Probe daneben). Seit 30.11. aus seinen Originalen (Unleashed2 `vorlagen/boden/`); der Weg-Entwurf ist unbenutzt, Wege nehmen das Erde-Bild. Gemeinsam für Dorf und Raubzug in **`js/boden.js`**: `maskeAus(canvas, breite, tiefe)` (Maske als Textur plus `grund(x, z)` = gras/erde/sand/wasser), `bodenMaterial({ maske, blau: 'weg'|'wasser', nass, wasser, gras, erde, sand })` (Mischung im Shader, zwei Lagen je Bild, große Flecken), `streue(scene, {...})` für Grasbüschel, Blumen (Wind im Vertex-Shader, `wind.value` = Zeit) und Steine. Jede Seite malt ihre Maske selbst (rot Erde, grün Sand, blau Weg bzw. Meer): Dorf `maleMaske()` mit Hügeln `hoehe(x, z)`; Raubzug `maleBoden(bauten)` (Wege aus der Lage der Gebäude, Meer mit Schaum, 1.500 Büschel, sparsam 500; `VK.info().boden`). Weniger Büschel bei `?grafik=sparsam` |
| `modelle/dorf/*-leicht.glb` | leichte Fassungen für den Raubzug (1.12., weil es auf dem Handy des Users ruckelte: vorher 1,55 Mio. Flächen je Bild, jetzt etwa 0,6 Mio.): Kiefer 1.350, Palisade 3.200, Felsen 2.900, Hütte/Vorratshaus/Langschiff 15.000, Kleinkram 3.000–11.000; Bilder 512. Gebaut mit `werkzeug/grob.mjs <ein> <aus> <flächen>` (vereinfacht auch über Ränder, sonst grob). Der Wachturm bleibt voll (leicht hatte er Löcher im Dach). `?fps` zeigt Bilder pro Sekunde und Flächen im Bild |
| `modelle/dorf/*-s2/-s3` (21.12.) | Gebäudestufen aus Tripo über den Konnektor (30.000 Flächen, `wz/figur-stufen.mjs --art=gebaeude --stufen=30000` im Scratchpad): Holzfällerlager, Eisenmine, Schmiede, Trainingsplatz Stufe 3; Kaserne, Methalle, Werft Stufe 2 und 3. Grundflächen bleiben gleich; `S(…, g, eng)`: eine Stufe mit `eng` zählt für den Platz nur mit ihrer Länge `g` (Werft St. 3). Drehung: Seite, die auf `figur.html?dreh=0/1.57/3.14/4.71` vorn ist → `r` 0/90/180/270. Originale in Unleashed2 |
| `modelle/dorf/` | leichte Fassungen der Dorf-Modelle (30.000 Flächen, Kiefer 8.000, Palisade 7.000; zusammen 15 MB), aus den Vorlagen in Unleashed2. Seit 30.11. Bilder klein (`werkzeug/texturen-klein.mjs`: Farbe 1024, Normal/Rauheit 512), weil Safari am iPhone bei fast 900 MB Grafikspeicher abstürzte. **Grenze für eine Seite: unter 300 MB Bilder** (`VD.info().texturMB`, geprüft) |
| `js/nachladen.js` | **Laden mit zweitem Versuch** (seit 11.12., nach Klötzen statt Hütten beim User): `mitWiederholung(fn, 2, 1500 ms)` für alle Modelle in Raubzug (`ladeBauten`, `ladeVorlagen`) und Dorf (`lade`), Boden-Bilder in `js/boden.js` ebenso; was danach fehlt, zeigt `zeigeFehlt(n)` oben als Hinweis „Einige Modelle fehlen“ mit „Neu laden“ (nicht bei `?ohne=modelle`). `VK.info().fehlt`, `VD.info().fehlend`. Prüfung `tests/nachladen.test.cjs` (Playwright sperrt Abrufe; Service Worker dort aus, sonst holt `sw.js` den zweiten Versuch an der Sperre vorbei) |
| `js/waffen.js` | `WAFFEN` und `haengeAn()`: Waffe an den Hand-Knochen einer Mixamo-Figur (Probekampf und Ansichts-Seite) |
| `modelle/` | eigene Figuren des neuen Spiels (bisher: Anführer in drei Feinheiten, mit Mixamo-Skelett) |
| `eingang/` | nur noch ein Wegweiser: **Die Vorlagen liegen seit 29.11. im Repo `almaz6380/Unleashed2` unter `vorlagen/`** (gleiche Dateinamen, Liste in `vorlagen/LIESMICH.md`). Wo in dieser Datei `eingang/<datei>` steht, ist `Unleashed2/vorlagen/<datei>` gemeint. Neue Vorlagen kommen direkt dorthin. |
| `werkzeug/figur-stufen.mjs` | macht aus einem großen Tripo-Export die Spiel-Fassungen und die Hilfsfigur für Mixamo (und einen Master, wenn das Original zu groß für GitHub ist); dreht die Figur nach vorn und stellt sie auf den Boden |
| `werkzeug/figur-bilder.cjs` | Bilder einer neuen Figur zum Prüfen: vorn, Seite, hinten, ganz nah, Hände, Beine, Rücken, Collage für den User |
| `werkzeug/baue-anfuehrer.mjs` | setzt Mixamo-Skelett und Bewegungen mit der feinen Fassung zusammen |
| `bilder/roh/`, `werkzeug/roh-bilder.py` | **Rohstoff-Bilder** (seit 9.12., vom User in Gemini gemalt, Prompts R.1–R.4 in `FIGUREN.md`): `holz/lehm/eisen/gold-64/128/256.webp` mit durchsichtigem Grund. Das Skript stellt den grünen Grund frei (Saum entfärbt), schneidet auf das Motiv und verkleinert: `python3 werkzeug/roh-bilder.py holz=<bild> …`. Im HTML über `rohBild(k)` (`js/wirtschaft.js`, `<img class="roh">`, alt = Zeichen); `ROH_BILD` (Zeichen) bleibt für reinen Text. Schilder über Gebäuden (Zeichenfläche) malen das Bild (`ROH_IMG`, `schild(text, farbe, roh)` in `js/dorf.js`), schwebende Beute im Raubzug über `schweb(…, html)`. `FASSUNG` 'vikings-6' |
| `bilder/karte2.webp`, `nutzungsbedingungen.html`, `konto-loeschen.html`, `supabase/loeschen.sql` | Kapitel 2 und Store (Abschnitte unten) |
| `ton/`, `js/ton.js` | Musik und Geräusche (Abschnitt „Ton“) |
| `js/bots.js`, `supabase/bots.sql`, `tests/bots.test.mjs` | Computer-Dörfer und Angriffe von Computer-Wikingern (Abschnitt unten) |
| `tests/sim.test.mjs` | Regeln ohne Browser: Wiederholbarkeit, Absetzen, Ende, Schwierigkeit des Beispiel-Dorfs, neue Krieger |
| `tests/raubzug.test.cjs` | Simuliertes Handy: laden, absetzen, halten, Kriegsschrei, ganzer Raubzug, Nachrechnen, Handy-Größen, Grafik-Stufen, Ersatzfiguren, Ansichts-Seite, Bilder |

## Werte (in `js/sim.js`: `K`, `EINHEITEN`, `BAUTEN`, `TRUPPE`, `beispielDorf`)
Feld **seit 1.12. 40 × 50 m** (x −20…20, z −25 hinten bis 25 vorn am Wasser; davor 22 × 46, ganz am Anfang 18 × 32),
Strand 5,5 m tief, 30 Rechenschritte je Sekunde. Palisade (`beispielDorf().mauer`) x −11…11, z −16…6, aus 56 Stücken
(`palisade()`, je `STUECK` 1,6 m, Typ `palisade`: 300 Leben, Kreis 0,85 m, `mauer: true`, zählt nicht zu Prozent,
Runen und „alles zerstört“, `haeuser()`). Absetzen: `darfAbsetzen(x, z, mauer)` = im Feld und außerhalb der Palisade
plus `ABSTAND` 2,5 m. Ziel eines Kriegers: wie bisher (Wache in 5 m, sonst nächstes Haus); liegt auf der Strecke ein
heiles Palisaden-Stück (`mauerImWeg`), wird zuerst das eingerissen. Kluger Computer-Spieler: alle links neben der
Palisade auf Höhe des linken Turms (`ANGRIFF`), Kriegsschrei nach 10 s (`SCHREI_NACH`); planlos: alle vorn mitten.

| Krieger | Anzahl | Leben | Tempo | Schaden | Takt | Reichweite |
| --- | --- | --- | --- | --- | --- | --- |
| Schildträger | 2 | 190 | 3,12 | 7 | 1,0 s | 0,9 |
| Axtkämpfer | 6 | 70 | 3,88 | 14 | 0,9 s | 0,9 |
| Anführer | 1 | 260 | 4,0 | 30 | 0,8 s | 1,1, Kriegsschrei |
| Bogenschütze | 4 | 36 | 3,75 | 10 | 1,1 s | 6,0 (Pfeil) |
| Dorfwache (Gegner) | 5 | 90 | 3,5 | 12 | 1,0 s | 0,9 |

**Tempo seit 7.12. ×1,25** (Wunsch des Users: „Figuren könnten sich etwas schneller bewegen“, gewählt: alle im Raubzug
und im Dorf): alle `EINHEITEN` (auch Feind-Bogen, Hauptmann 3,5, Fürst 3,62), Dorfleute 1,9/1,6 (`js/dorf.js`). Damit die
Messungen vergleichbar bleiben, schickt der kluge Plan seine Reihen im gleichen Verhältnis schneller los (`LAUF` in
`js/sim.js`, auch `SCHREI_NACH` = 8 s). Ohne das verschob sich die Schwierigkeit stark (Dorf 2 nur noch 0,9 Runen);
mit nur ×1,15 und alten Zeiten war es ebenso unruhig. Gemessen danach (ohne Ausbau): Dorf 1–6 2,6 / 2,7 / 2,0 / 1,0 /
0,2 / 0,0 Runen, Nachbardörfer 3,0 / 2,0 / 2,0 / 1,3 / 0,3 / 0,0; klug mit Schrei 2,6, ohne 2,5, planlos 0,2. Die
Prüfung „Dorf für Dorf schwerer“ erlaubt seitdem 0,2 Runen Spielraum zwischen Nachbarn. Tabellen unten sind von davor.

| Gebäude | Anzahl | Leben | Besonderes |
| --- | --- | --- | --- |
| Langhaus | 1 | 2640 | Hauptgebäude, 40 Gold (seit 1.12. statt Silber) |
| Vorratshaus | 2 | 1100 | je 150 Holz, 120 Lehm, 60 Eisen |
| Hütte | 3 | 715 | – |
| Wachturm | 2 | 935 | schießt alle 0,8 s mit 11 Schaden, 8 m weit, auf den nächsten Krieger |

Verhalten: Eigene Krieger greifen zuerst Wachen im Umkreis von 5 m an, sonst das nächste Gebäude; alle 10 Schritte
wird neu gezielt. Wachen greifen an, was näher als 6,5 m kommt, entfernen sich höchstens 9 m vom Posten und gehen
danach zurück. Nahkampf-Treffer sitzen 0,25 s nach dem Ausholen, Pfeile fliegen 16 m/s. Schaden schwankt um ±10 %.
Niemand steht in einem Gebäude oder in einem anderen Krieger (`schiebe`), beim Laufen gleiten Krieger an Gebäuden
vorbei (`laufe`).

**Gemessen** (`sim.test.mjs`, je 20 Raubzüge, Computer-Spieler):
| Plan | Runen | zerstört | Dauer | überleben |
| --- | --- | --- | --- | --- |
| klug (von der Seite, Schildträger zuerst, Kriegsschrei nach 10 s) | 3,0 | 100 % | 97 s | 6,7 von 13 |
| klug, ohne Kriegsschrei | 2,1 | 86 % | 114 s | 4,2 |
| alle auf einmal vorn mitten | 0,1 | 38 % | 120 s | 1,8 |

(Karte mit Palisade, 1.12.; gefunden mit einer Suche über Palisaden-Leben 150/220/300, Angriffsstelle und Zeitpunkt
des Schreis. Davor, 30.11. ohne Mauer: 3,0/97 s, 2,1/79 %, 0,3/35 %.)

Das Gleichgewicht steht auf Messers Schneide: Entscheidend ist, ob die Türme fallen, bevor die Truppe aufgerieben
ist. Kleine Änderungen an Turm-Schaden oder Gebäude-Leben kippen das Ergebnis stark. **Wer an den Werten dreht:
Zahlen vorher und nachher vergleichen. Ob die Schwierigkeit für Menschen passt, ist ungeprüft.**

### Karte mit 6 Dörfern (seit 5.12., vom User gewählt)
`DOERFER` und `dorfNr(n)` in `js/sim.js`: Dorf 1 ist genau `beispielDorf()`. Spätere Dörfer haben Mauer-Stufe
(`MAUER_LEBEN` 300/450/650 je Stück) und Turm-Stufe (`TURM_SCHADEN` 11/15/20 je Pfeil), wie im eigenen Dorf. Ab Dorf 3
kommt ein dritter Turm hinten rechts dazu (7,8 / −12,6). Neue Gegner (`EINHEITEN`, Wachen mit `typ`):
feindlicher Bogenschütze (40 Leben, 9 Schaden, 5,5 m), Hauptmann (240 / 18), Fürst (480 / 26). Beute ×`faktor`.
Kartenbild `bilder/karte.webp` (6.12., vom User in Gemini gemalt, 1584×672); Lage der Dörfer in `KARTE_ORTE` (`js/dorf.js`, Prozent des Bildes).
| Dorf | Mauer | Türme | dazu | Beute | klug ohne Ausbau | klug voll ausgebaut |
| --- | --- | --- | --- | --- | --- | --- |
| 1 Moosbucht | 1 | 2 × St. 1 | – | ×1 | 3,0 Runen | 3,0 |
| 2 Birkenstrand | 2 | 2 × St. 1 | 2 Schützen | ×1,3 | 2,5 | 3,0 |
| 3 Graufels | 2 | 3 × St. 1 | 3 Schützen | ×1,6 | 2,0 | 3,0 |
| 4 Rabenhain | 2 | 3 × St. 2 | 3 Schützen, Hauptmann | ×2 | 1,2 (60 % mit Rune) | 3,0 |
| 5 Eisenwacht | 3 | 3 × St. 2 | wie 4 | ×2,5 | 0,4 (20 %) | 2,5 |
| 6 Fürstenhof | 3 | 3 × St. 3 | 3 Schützen, Hauptmann, Fürst | ×3 | 0,0 | 2,0 (100 % mit Rune) |
| 7 Nebelfjord (zu 1) | 1 | 2 × St. 1 | 1 Schütze | ×1,2 | 3,0 | 3,0 |
| 8 Salzklippe (zu 2) | 2 | 2 × St. 1 | 2 Schützen | ×1,5 | 1,9 | 3,0 |
| 9 Wolfsgrund (zu 3) | 2 | 3 × St. 1 | 2 Schützen | ×1,8 | 2,0 | 3,0 |
| 10 Aschenhang (zu 4) | 2 | 3 × St. 2 | wie 4 | ×2,2 | 0,8 (40 %) | 2,4 |
| 11 Frostmark (zu 5) | 3 | 3 × St. 2 | wie 5 | ×2,7 | 0,1 (5 %) | 2,0 |
| 12 Goldbucht (zu 6) | 3 | 3 × St. 3 | wie 6 | ×3,3 | 0,0 | 2,0 |

**Nachbardörfer 7–12 (seit 6.12., Wunsch des Users „Dörfer von Bots“, gewählt: mehr feste Dörfer):** je eins zu Dorf
1–6 (`nach`), frei mit einer Rune dort (`dorfVorher`, `dorfFrei`). `plan: 'gedreht'`: alles um die Mitte der Palisade
um 180° gedreht (`drehePunkt`: x → −x, z → −10 − z), das Langhaus steht vorn am Strand; der dritte Turm wird vor dem
Drehen links gesetzt (landet vorn rechts), sonst stand er am linken Angriff des klugen Plans und Dorf 9–12 waren kaum
zu schaffen. Kleinkram im Dorf dreht mit (`DEKO_HIER` in spiel.js). Karte: `KARTE_ORTE` hat 12 Punkte (je Landstück ein
zweiter), Punkte 27 px. Prüfung: Nachbardorf höchstens 0,8 Runen vom Partner entfernt (`sim.test.mjs`).
Erster Versuch (dritter Turm hinten links, Dorf 3 schon Turm-Stufe 2) war viel zu steil: ab Dorf 3 ohne Ausbau 0 Runen,
Dorf 5 und 6 auch voll ausgebaut 0. Gemessen nur mit dem klugen Computer-Spieler (greift immer links an).
Im Spiel: `?dorf=<n>` (`DORF_NR`, `FEIND`), Palisade und Türme mit dem Modell der Stufe (`palisade-s2/-s3`,
`wachturm-s2/-s3`), geladen werden nur die Figuren, die im Dorf vorkommen (`BRAUCHT`). **Grafikspeicher:** mit allen
8 Figuren wären es 876 MB gewesen; deshalb verkleinert `ladeVorlagen` die Bilder (Farbe 1024, sonst 512, Anführer
2048/1024, Waffen 512): Dorf 6 im Kampf 251 MB, Dorf 1 220 MB.

## Konto (seit 6.12., Wunsch des Users, gewählt: Supabase mit E-Mail und Passwort)
`js/konto.js` ohne Bibliothek, nur `fetch` auf Supabase (`/auth/v1/signup|token|recover|user|logout`,
`/rest/v1/spielstand`). Adresse und **öffentlicher** Schlüssel in `js/konto-einstellung.js`; leer = Einstellungen zeigen
„Kommt bald“, alles läuft ohne Konto. Anmeldung in `vk_konto`. Rückkehr aus Mails (Bestätigen, Passwort vergessen)
über `#access_token=…&type=…` (`ausLink`, löscht die Daten aus der Adresse); Rücksprung = `dorf.html`.
Dorf (`js/dorf.js`): Einstellungen → Abschnitt Konto (`zeigeKonto('neu'|'an'|'vergessen'|'passwort')`, `zeigeHinweis`).
**Seit 10.12. entfallen** (Dorf auf dem Server, Abschnitt unten), nur noch Vorgeschichte: **Abgleich** (`abgleich`, nach Anmelden und bei jedem Öffnen): keine Zeile im Netz → dieses Dorf hochladen; Handy schon
verbunden (`dorf.konto` = Nutzer-ID) → Stand aus dem Netz nur, wenn er später gespeichert wurde als zuletzt hier
(`dorf.gespeichert`, `zuletztHier`); Handy leer → Netz übernehmen; sonst Frage „Welches Dorf?“. Hochladen höchstens
alle 30 s nach `speicher.schreib` und sofort beim Verlassen (`visibilitychange`, `keepalive`). `uebernimm` sperrt das
Speichern (`kontoTakt.weg`), sonst schreibt das Verlassen der Seite den alten Stand zurück.
**Eingerichtet am 6.12.:** Projekt `vikings` (Frankfurt, kostenloser Tarif) mit der Adresse und dem öffentlichen Schlüssel in `js/konto-einstellung.js`; E-Mail-Bestätigung ist an, ohne Anmeldung ist die Tabelle gesperrt (geprüft). Damals: Website-Adresse eintragen, SQL ausführen (Tabelle
`spielstand`: `nutzer` uuid Schlüssel = `auth.uid()`, `daten` jsonb, `geaendert`; Zeilen-Schutz: nur die eigene Zeile
lesen/anlegen/ändern), dann Adresse und öffentlichen Schlüssel schicken. Anlegen, Mail und Abgleich mit echtem Supabase noch nicht durchgespielt (braucht eine echte E-Mail; das testet der User).
Direkter Link zum Anlegen: `dorf.html?konto=neu`. Prüfung `tests/konto.test.cjs` spielt Supabase nach (`?konto=test`, Adresse `https://konto.test`).

## Überfälle auf andere Spieler (seit 6.12., Wunsch des User: „richtige App zum Zusammenspielen“, gewählt: zuerst Überfälle)
- **Kampfplatz aus dem eigenen Dorf:** `js/ziel.js` `alsZiel(stand, name)` (reine Rechnung). Alles auf halbe Größe
  (`MASS` 0,5); Langhaus → `langhaus`, Vorratshaus → `vorrat`, Wachturm → `turm` (`TURM_SCHADEN`), Mauerstück/Tor →
  2 Palisaden-Stücke (Tor ×1,5 Leben), übrige Gebäude → neuer Typ `haus` (`BAUTEN.haus`, Leben nach Fläche), Schmuck nur
  Bild. Leben ×1/1,3/1,7 je Stufe, Wachen 3/4/5 je Langhaus-Stufe. Beute `BEUTE_ANTEIL` 20 % des Lagers (Gold im
  Langhaus, sonst im Vorratshaus). Feld wächst mit dem Dorf (`dorf.feld`), `mauer` = Rechteck um alle Gebäude
  (dort kein Absetzen). `angriffsOrt` für den Computer-Spieler. `js/sim.js` nimmt Feld, Radius und Beute je Gebäude.
  Gemessen (`tests/ziel.test.mjs`, kluger Computer): neues Dorf 3 Runen, halb ausgebaut 3, voll ausgebaut 1,0
  (Angreifer ohne Ausbau) bzw. 2,0 (voll ausgebaut).
- **Bild:** `js/spiel.js` mit `?ziel=probe` (eigenes Dorf, nichts wird verbucht; Knopf „Eigenes Dorf testen“ auf der
  Karte) oder `?ziel=gegner` (aus `localStorage vk_gegner`). Gebäude mit den Modellen des eigenen Dorfs (`dorfModell`),
  Palisade und Türme wie in den festen Dörfern. Voll ausgebaut etwa 1,6 Mio. Dreiecke (festes Dorf 1,1 Mio.), 211 MB.
- **Online:** `supabase/ueberfall.sql` (vom User im SQL Editor auszuführen): Tabelle `spieler` (Name eindeutig, Ruhm,
  `dorf` = Orte und Stufen, `lager`, `schutz_bis`, Sperre während eines Angriffs), Tabelle `ueberfall`, Funktionen
  `gegner_suchen(ausser)` (ähnlicher Ruhm, ohne Schutz, sperrt 6 Minuten) und `melde_ueberfall` (Beute höchstens 20 %,
  Ruhm +10/−5 je Rune, Schutz 8 h bei mindestens 1 Rune). Ruhm und Schutz kann kein Spieler selbst setzen
  (Spalten-Rechte). Mit echtem Postgres 16 geprüft (nachgebaute Anmeldung). `js/konto.js`: `ladeSpieler`,
  `waehleName`, `zeigeDorf`, `sucheGegner`, `meldeUeberfall`, `neueBerichte`, `gesehen`.
  Dorf: Karte → „⚔️ Gegner suchen“ (Name wählen, Gegner mit Beute, Angreifen/Nächster), Berichte beim Öffnen
  (`ladeWikinger`, Beute vom Lager, jede Bericht-ID nur einmal über `dorf.berichte`), Dorf und Lager gehen mit dem
  Konto-Takt hoch. Prüfung `tests/ueberfall.test.cjs` (nachgespielter Dienst).
- **Name schon beim Registrieren, Anmelden mit Name oder E-Mail** (seit 6.12., Wunsch des Users; `supabase/namen.sql`):
  `name_frei(n)` (auch ohne Anmeldung), der Name reist beim Registrieren als `data.name` mit und ein Trigger auf
  `auth.users` legt daraus den `spieler` an (vergeben → Registrieren scheitert mit 500). Namen ohne Rücksicht auf
  Groß-/Kleinschreibung eindeutig. `email_fuer_name(n, passwort)` gibt die E-Mail nur bei richtigem Passwort heraus
  (bcrypt aus `auth.users`), 5 Fehlversuche → 15 Minuten gesperrt (`anmelde_versuche`). Konten ohne Namen werden beim
  Öffnen gefragt. Oben links: Name (ohne Konto „Dein Dorf“), darunter `⭐ Level` (`dorfLevel`: Summe aller
  Gebäude-Stufen, Vorschlag) und Ruhm. Mit Postgres 16 geprüft. Mails gehen seit 6.12. über Resend (eigene Domain des
  Users, Absender „Unleashed Kingdom: Vikings“), in Supabase vom User eingetragen.
- **Schutz vor Schummeln:** seit 10.12. Teil des Abschnitts „Das Dorf auf dem Server“ unten. Der erste Schritt
  (nur Überfälle nachrechnen, `pruefung.sql`, Funktion `pruefe-ueberfall`) ist dadurch ersetzt und gelöscht;
  `js/pruefung.js` (`pruefeUeberfall`, `truppeErlaubt`, `MAX_EINGABEN`) nutzt der Server weiter.

## Das Dorf auf dem Server (seit 10.12., Wunsch des Users: „Dann machen wir halt alles auf den server damit es klappt!“)
Seine Wahl: **Konto ist Pflicht ab dem Start**, und **er kopiert den Server-Text selbst** ins Supabase-Dashboard (kein
Zugang für mich). Der Server ist die einzige Wahrheit für Rohstoffe, Gebäude, Lage, Aufgaben, Runen, Kämpfe und Beute.
- **`js/dorfserver.js`** (reine Rechnung, läuft gleich in Node, Browser und Deno): `REGELN` (Fassung, bei jeder
  Regeländerung hochzählen und die Funktion neu einfügen lassen), `neuesDorf`, `bereinige` (Umzug: Stufen 0–3 und höchstens
  Langhaus + 1, Rohstoffe bis zur Lager-Grenze, nur passende Orte, ganz alte Dörfer ohne `schritte` haben den Start-Lohn
  schon), `zieheAb`, `abbild`, `lagerVon`, **`fuehreAus(stand, { name, daten }, { jetzt, wurf, schutzOnline, gegner,
  erlaubt })`** → `{ ok, stand, antwort }` oder `{ ok: false, fehler }` (verändert die Eingabe nie). Aktionen: `laden`
  (dabei Angriffe der Computer-Wikinger mit dem Zufall des Servers), `setzen`, `verschieben`, `entfernen` (nur Schmuck und
  Palisade), `verbessern`, `sofort`, `sammeln`, `lohn`, `aufgabe`, `woche`, `aufstellung`, `gesehen` (Kapitel-Hinweise,
  Berichte, Blockierte), `kampfStart` (prüft frei/gesperrt/Schutz, **der Server wählt die Startzahl**, merkt Truppe, Bonus,
  Ziel in `stand.laufend`), `kampfEnde { eingaben }` (rechnet mit `Raubzug.wiederhole`/`Feldschlacht` nach, verbucht
  Runen, Beute, Freischalten, Aufgaben; nach `KAMPF_MINUTEN` 10 zählt er als verloren; zweites Ende abgewiesen).
  Gemessen in Node: Dorf 1 67 ms, Schlacht 20 56 ms, Jarlsfeste 129 ms, Drachenwacht 123 ms je Nachrechnen.
- **Edge Function `supabase/functions/dorf/index.ts`** (ersetzt `pruefe-ueberfall`): Anmeldung über `/auth/v1/user`,
  Stand laden, Umzug (`erster`: Zeile ohne `server` einmal über `bereinige`; ein Dorf nur auf dem Handy kommt als `alt`
  mit, nur bis `UMZUG_BIS` 1.1.2027), `fuehreAus`, speichern über `nimm_stand` mit Versionsnummer (bis zu 3 Versuche, wenn
  ein zweites Gerät schneller war; ein Überfall wird trotzdem nur einmal gemeldet). Überfall: `melde_ueberfall_geprueft`,
  dann Beute vom Stand des Opfers abziehen. Bot-Sieg: `melde_bot_sieg_geprueft`. „Verify JWT“ aus.
  **Seit 11.12. eine einzige Datei:** Supabase lädt beim Deploy nichts von fremden Seiten (Fehler „Cannot import from
  almaz6380.github.io“, als der User sie anlegen wollte). Quelle ist `quelle.ts` (importiert `../../../js/dorfserver.js`);
  `ESBUILD=<esbuild> node vikings/werkzeug/funktion-buendeln.mjs` packt sie samt allen Regeln in `index.ts` (etwa 100 KB,
  esbuild im Scratchpad: `npm i esbuild`). **Nach jeder Änderung an `js/dorfserver.js`, `sim.js`, `wirtschaft.js`,
  `dorfplan.js`, `ziel.js`, `bots.js`, `pruefung.js` neu bündeln** und den User die Funktion neu einfügen lassen
  (Link zum Kopieren: `https://raw.githubusercontent.com/almaz6380/Unleashed-Kingdom/main/vikings/supabase/functions/dorf/index.ts`).
  `dorfserver.test.mjs` prüft, dass `index.ts` keinen Abruf von außen hat und die aktuelle `REGELN`-Fassung trägt.
- **`supabase/server.sql`** (nach der Funktion ausführen; ersetzt `pruefung.sql`): `spielstand` für Handys nur noch
  lesbar, Spalte `version`; `spieler.dorf`/`lager` schreibt nur der Server (Handys: `insert (id, name)`, `update (name,
  geaendert)`); `ziel_abbild` + Trigger `merke_ziel`; `nimm_stand`, `melde_ueberfall_geprueft`,
  `melde_bot_sieg_geprueft` nur für `service_role`; `melde_ueberfall` und `melde_bot_sieg` für Handys gesperrt.
  **Wer `ueberfall.sql`, `bots.sql` oder `clans.sql` erneut ausführt, muss danach `server.sql` wieder ausführen.**
- **Handy `js/server.js`:** `aktion(name, daten, { sofort })` rechnet sofort mit derselben Regel (fühlt sich flott an),
  schickt die Aktion an die Funktion, die Antwort ersetzt den Stand (Unbestätigtes wird darüber erneut angewandt; bei
  Abweisung/Fehler zurück zum letzten Server-Stand, Hinweis `#netz`). `vk_dorf` ist nur noch Anzeige-Kopie.
  **Lokal** (`localStorage vk_server = 'lokal'` oder ohne eingerichtetes Konto): rechnet alles im Handy, nur für Prüfungen.
  `js/dorf.js`: alle Änderungen über `tu(name, daten)`, `vomServer()` beim Öffnen, nach dem Anmelden und jede Minute;
  Anmelde-Fenster ohne Ausweg (`mussAnmelden`), mit Impressum/Datenschutz; Abgleich „Welches Dorf?“ ist weg.
  `js/spiel.js`: `starte()` holt `kampfStart`, `verbucheAmServer` schickt `kampfEnde` und zeigt Runen und Beute des Servers
  („Nachgerechnet“). Probekampf und „Eigenes Dorf testen“ bleiben ohne Server.
- **Prüfungen:** `tests/dorfserver.test.mjs` (jede Aktion erlaubt/unerlaubt, Kampf einmal, ehrliche Kämpfe = Handy,
  Rechenzeit), `DENO=<deno> bash vikings/tests/funktion.test.sh` (die echte Funktion in Deno gegen nachgebautes Supabase,
  `tests/funktion/`), `datenbank.test.sh` Abschnitt „Das Dorf auf dem Server“. Browser-Tests nutzen den nachgespielten
  Server `tests/hilfe/server.cjs` (`konto`, `ueberfall`, `clan`) bzw. den lokalen Modus (`raubzug`).
- **Ehrlich offen:** alles nur simuliert geprüft, nicht mit echtem Supabase. Ohne Netz geht nichts. Die Rechenzeit der
  Funktion bei Supabase ist geschätzt (Grenze etwa 2 s, gemessen lokal höchstens 0,13 s je Kampf). Ein Dorf, das nur auf
  dem Handy lag, wird einmal ungeprüft übernommen (begrenzt durch `bereinige`). Die E-Mail-Bestätigung bremst den Start.

## Einführung für Neue (seit 11.12., vom User gewählt)
Leicht und nicht blockierend (die Erste-Schritte-Liste fand er am 6.12. „zu penetrant“): eine Sprechblase mit dem Bild
des Anführers und ein pulsierender Ring um das Ziel. Welcher Tipp dran ist, wird **aus dem Spielstand abgelesen** (keine
Server-Änderung); nur „gesehen“ merkt sich das Handy (`vk_tippsGesehen`, aus: `vk_tipps = 'aus'`). Wer schon einen
Raubzug hat und die Einführung nicht mitgemacht hat, sieht nichts.
- **`js/einfuehrung.js`** (reine Rechnung): `TIPPS` der Reihe nach willkommen (Fenster), lohn, bauen, liste, setzen,
  bauzeit (nur beim ersten Bau), sammeln, einsammeln, raubzug, karte, start, schrei, halten, geschafft (Fenster, nur wer
  „karte“ gesehen hat). `naechsterTipp(stand, ort, gesehen, zusatz)` → `{ id, fenster, merkt, titel, text, ziel }` oder
  null. `ort`: dorf, liste, setzen, karte, `fenster:<geb>`, raubzug-start, raubzug. `merkt` = ids, die beim Erscheinen
  als erledigt gelten (Fenster mit „Einsammeln“ hakt „sammeln“ ab, die Karte „mitgemacht“).
- **Aussehen seit 22.12. abends** (Wunsch des Users: „Tipps erst schöner machen“): Anführer groß links in der Blase; `#zeiger` ist bei Knöpfen ein
  Rahmen in Knopfform (6 px Abstand), bei Gebäuden ein Kreis. `waehle()` sucht den Platz mit der kleinsten Überdeckung (`SPERRE` = Krieger-Karten,
  Knöpfe, Anzeigen); neue Knöpfe dort eintragen. Anfang und Ende über `zeigeGruss` in `dorf.js`. `lage()` in der Prüfung misst beides.
- **`js/tipp.js`, `tipp.css`**: `tippAnzeige({ zielPunkt })` legt `#tipp` und `#zeiger` an, Ziel = Knopf (Selektor) oder
  Gebäude (`zielPunkt` rechnet die Lage im Bild), Blase über bzw. unter dem Ziel. „×“ merkt den Tipp als gesehen.
  `tippsAn()`, `setzeTipps(an)`. Dorf: `pruefeTipp()` alle 0,3 s, Einstellungen „Tipps für Neue“ (aus / an / nochmal
  zeigen), Fenster-Tipps über `zeigeHinweis` mit Knopf „Ohne Tipps spielen“. Raubzug (`js/spiel.js`): nur mit Dorf,
  ohne `?auto`, nicht gesperrt. `VD.tipp()`, `VK.tipp()` für Tests.
- In Tests aus (`navigator.webdriver`), außer mit `?tipps` oder `localStorage vk_tippsPruefung = '1'`; `?ohneui`, `?still`
  blenden sie aus. Prüfungen `tests/einfuehrung.test.mjs` (ohne Browser), `tests/einfuehrung.test.cjs` (etwa 5 Minuten,
  Bilder 54–61). Nur im nachgebauten Handy geprüft; ob die Texte verständlich sind, beurteilt der User.

## Clans mit Chat (seit 7.12., Wunsch des Users: „feste Sätze und freier Chat“)
- **Online:** `supabase/clans.sql` (braucht `ueberfall.sql` und `namen.sql`; am 8.12. vom User ausgeführt und von außen geprüft; ändert
  `gegner_suchen`, also nach einem erneuten `ueberfall.sql` auch `clans.sql` wieder ausführen). Tabellen `clan`,
  `clan_nachricht`, `clan_meldung` (nur Betreiber), Spalten `spieler.clan`/`clan_seit` (nur über Funktionen änderbar).
  Funktionen `mein_clan`, `clan_liste(suche)`, `clan_gruenden(n, z)`, `clan_beitreten(c)`, `clan_verlassen`,
  `clan_rauswerfen(wer)`, `clan_senden(art, inhalt)`, `clan_melden(nachricht, grund)`, `clan_loeschen(nachricht)`.
- **Regeln (Vorschläge, der User kann ändern):** höchstens 30 Mitglieder, freier Beitritt, Anführer wirft hinaus und
  löscht Nachrichten; geht er, wird das älteste Mitglied Anführer; geht der Letzte, ist der Clan samt Chat weg.
  Clan-Ruhm = Summe des Ruhms. Clan-Mitglieder findet „Gegner suchen“ nicht. Zeichen aus 10 festen Emojis.
- **Chat:** Text höchstens 200 Zeichen. `sauber()` in der Datenbank ersetzt Links, E-Mails, Telefonnummern (ab 8 Ziffern)
  und Schimpfwörter (Liste, Wortanfang) durch ★★★; auch Clan-Namen werden damit geprüft. Höchstens 1 Nachricht je 2 s
  und 20 je Minute. Nach 30 Tagen gelöscht. Zwei Meldungen verschiedener Spieler blenden aus; Meldungen sieht der User
  im Supabase Table Editor (`clan_meldung`). Feste Sätze (`SAETZE` in `js/clan.js`) speichert die Datenbank nur als
  Nummer: **nur hinten anfügen, nie umstellen**, höchstens 30. Blockieren nur für einen selbst (`dorf.blockiert`).
- **Spiel:** `js/clan.js` (`clanTeil`), Knopf 🛡️ unter ⚙️ mit roter Zahl neuer Nachrichten (alle 60 s geprüft,
  `vk_clanGelesen`), Chat holt alle 4 s Neues, alle 16 s „noch im Clan?“. Oben links steht der Clan neben dem Ruhm.
  `js/konto.js`: `meinClan`, `clanListe`, `clanGruenden` … `clanNachrichten(nach)`.
- **Prüfungen:** `tests/clan.test.cjs` (zwei Handys, nachgespielter Dienst, etwa 4 Minuten) und
  `bash vikings/tests/datenbank.test.sh` (echtes Postgres 16 im Container mit nachgebauter Anmeldung; prüft
  `ueberfall.sql`, `namen.sql`, `clans.sql`). Nur geprüft, nicht mit echten Konten.

## Neue Krieger, Kaserne, Truppe selbst aufstellen (seit 8.12., Wunsch des Users: „Neue Krieger“)
Seine Wahl: freischalten über ein **neues Gebäude „Kaserne“**, Truppe **selbst aufstellen**, **Seherin heilt**, für die
Kaserne schreibe ich einen Tripo-Prompt (S.20 in `FIGUREN.md`). **Modell seit 8.12. mittags:** der User malte erst ein
Bild in Gemini, dann Tripo (Original 1,9 Mio. Dreiecke, 23 MB, `eingang/kaserne-original.glb`, nicht im Repo) →
`modelle/dorf/kaserne.glb` (36.000 Dreiecke, Boden auf y 0, Bilder 1024/512, 0,8 MB), `S('kaserne', 0.54, 0.98, 270)`
(Vordach nach vorn), `SENK` 0,04, 11 m lang. Im Raubzug kommt die Kaserne nicht vor.
- **Regeln (`js/sim.js`):** `EINHEITEN` haben `platz` (Schild 2, Axt 1, Bogen 1, Anführer 0). Neu (Vorschlag):
  | Typ | Leben | Tempo | Schaden | Takt | Reichweite | Platz | Besonderes |
  | --- | --- | --- | --- | --- | --- | --- | --- |
  | `berserker` | 95 | 4,4 | 20 | 0,8 | 0,9 | 2 | schnell und hart |
  | `speer` | 80 | 3,6 | 13 | 1,0 | 1,8 | 1 | trifft aus der zweiten Reihe |
  | `schildmaid` | 150 | 3,6 | 11 | 0,9 | 0,9 | 2 | `pfeilfest`: Pfeile von Türmen und Schützen halber Schaden (`offen[].pfeil`) |
  | `seherin` | 60 | 3,4 | – | 2,0 | 4 (Heilkreis) | 2 | `heilt` 15: greift nie an, geht zum nächsten verwundeten Eigenen (`heile`), Ereignis `heil` |
  `KARTEN` hat alle 8 (neue nur hinten anfügen, `plump` geht die Reihenfolge durch). `plaetzeVon`, `GRUND_PLAETZE` = 14.
  Heilen verbraucht keinen Zufall: Kämpfe ohne neue Krieger rechnen genau wie vorher (alle Messwerte gleich).
  Der kluge Plan setzt Schildmaiden zu den Schildträgern, Berserker und Speere hinter die Äxte, die Seherin nach hinten.
  Erste Werte (Berserker 110/24, Seherin 3 Plätze, Heilung 12) waren schief: Berserker schaffte Dorf 5 mit 1,8 Runen.
- **Gemessen** (`sim.test.mjs`, je 10 Raubzüge, kluger Plan, 14 Plätze, Dorf 1–6 in Runen): bisherige Truppe 2,6 / 2,6 /
  2,0 / 1,2 / 0,0 / 0,0; 5 Berserker 2,0 / 1,8 / 1,0 / 0,6 / 0,3 / 0,0; 10 Speere 3,0 / 2,8 / 2,0 / 0,0 / 1,0 / 0,0;
  4 Schildmaiden + 6 Äxte 2,9 / 0,9 / 2,0 / 2,0 / 0,7 / 0,1; mit Seherin 3,0 / 2,3 / 0,4 / 1,3 / 0,7 / 0,0; gemischt 3,0 /
  2,9 / 2,0 / 0,2 / 0,7 / 0,0. Geprüft: keine Aufstellung ist überall klar besser, jede ist irgendwo mindestens so gut.
  Für Menschen ungeprüft.
- **Dorf (`js/wirtschaft.js`):** `DORF_GEBAEUDE.kaserne` (Stufe 1 Berserker, 2 Speerträger + Schildmaid, 3 Seherin;
  `krieger`, Kosten 300/150/80 … 1400/900/800, Bauzeit 4/10/35 Min.). `freieKrieger`, `kriegerAb`, `plaetze` (14 + Plätze
  der Trainingsplatz-Krieger: 14/14/17/22), `standardAufstellung` (bisherige Truppe samt Trainingsplatz, also ohne
  eigenes Zutun genau wie vorher), `aufstellung(stand)` (eigene, falls gültig; neue Plätze füllen Axtkämpfer; gesperrte
  Krieger fallen weg), `stelleAuf(stand, truppe)` (prüft Plätze und Freischaltung). Gespeichert in `stand.aufstellung`
  (`{ truppe, max }`), geht mit dem Konto hoch. Trainingsplatz-Text „n Plätze für Krieger“.
- **Raubzug (`js/spiel.js`, `index.html`):** Im Startfenster `#aufstellung` (`zeigeAufstellung`, Karte `.breit`, der
  lange Probekampf-Text ist dann aus): je Krieger Bild, Plätze, − / Zahl / +, gesperrte grau mit „Kaserne Stufe n“, „Wie
  vorgeschlagen“ löscht die eigene Aufstellung. Nur mit Dorf und Vorratshaus. `starte` nimmt `aufstellung(dorf)`
  (`app.truppe`), Karten unten nur für Mitgenommene. `BRAUCHT` lädt nur Figuren der Aufstellung; `losGehts` lädt neu
  hinzugenommene vor dem Start nach. `AUSSEHEN` für die vier (80k, Waffen wie auf `figur.html`). `fx('heil')`: grüner Ring
  und Funken, `app.heilungen` für Tests. Kartenbilder vorläufig Brustbilder aus 3D (Seherin mit `waffe=ohne`, sonst
  verdeckt der Stab das Gesicht); Gemini-Prompts K.5–K.8 in `FIGUREN.md`.
- **Prüfungen:** `sim.test.mjs` (Plätze, Wiederholbarkeit gemischt, Heilen, pfeilfest, Gleichgewicht),
  `wirtschaft.test.mjs` (Kaserne, Aufstellung), `raubzug.test.cjs` Abschnitt „Kaserne und Truppe selbst aufstellen“
  (Bilder 34-truppe, 35-neue-krieger).

## Feldschlachten (seit 8.12., Wunsch des Users: „Feldschlachten“)
Seine Wahl: der Gegner **schickt auch los** (Wellen vom fernen Rand), **Sieg, wenn alle Gegner besiegt sind** (nach
3 Minuten gewinnt, wer anteilig mehr Leben übrig hat), **eigene Reihe von 10 Schlachten auf der Karte** mit Lohn und
Runen, Feld **je nach Schlacht Wiese mit Wald und Felsen oder Schnee**.
- **Regeln (`js/sim.js`):** `class Feldschlacht extends Raubzug` (gleiche Schnittstelle, `static dauer` =
  `K.SCHLACHT_ZEIT` 180 s, `wiederhole` gilt für beide). Raubzüge rechnen genau wie vorher (72 Abdrücke vor/nach
  verglichen); dafür nur umgestellt: `setze` fragt `this.darfAbsetzen`, Ende in `pruefeEnde()`, Gegnerschaden
  `f.staerke ?? 1`. `SCHLACHTEN` (Name, `gelaende`, `licht` morgen/tag/abend/nebel, `staerke` = Leben und Schaden der
  Gegner, `wellen` = [Sekunde, {Typ: Anzahl}], `beute` = 220/180/80/15 × (1 + 0,3 · (n − 1))). `heerVon` stellt jede Welle
  am fernen Rand auf (z −22, Schützen 1,6 m dahinter, 1,5 m Abstand). Gegner sind `frei` (ohne Leine) und haben als
  `posten` die eigene Hälfte (z 12): ohne Ziel marschieren sie dorthin. Beide Seiten greifen den nächsten Gegner auf
  dem ganzen Feld an. Absetzen nur ab `K.FRONT` (z ≥ 3). `feindeUebrig`, `lebenAnteil`, `ueberlebt` (nicht
  abgesetzte zählen als überlebt), Runen: Sieg 1, mit 50 % der Truppe 2, mit 80 % 3. `prozent` = besiegter Anteil.
  `botSchlacht(truppe)`: Reihen quer über das Feld (z 4 … 8), Kriegsschrei nach 7,5 s.
- **Gemessen** (`sim.test.mjs`, je 10 Schlachten, kluger Computer, Runen Schlacht 1–10): ohne Ausbau 3,0 / 3,0 / 2,0 /
  2,0 / 0,7 / 0 / 0 / 0 / 0 / 0; voll ausgebaut (22 Plätze, Standard-Truppe) 3,0 / 3,0 / 3,0 / 3,0 / 3,0 / 2,7 / 3,0 /
  2,0 / 1,0 / 0,3 (Schlacht 10 in 50 % gewonnen, gemischt mit Kaserne-Kriegern 75 %). Dauer 30–55 s. Erster Entwurf
  (2 Wellen) war zu kurz (13–30 s) und Schlacht 10 auch voll ausgebaut unschaffbar. Für Menschen ungeprüft.
- **Dorf (`js/wirtschaft.js`):** `stand.karte.schlachten[n]` (beste Runen), `schlachtFrei` (Schlacht 1 mit dem
  Vorratshaus, sonst 1 Rune in der vorigen), `schlachtLohn` (erster Sieg voll, danach halb, Methalle-Zuschlag),
  `meldeSchlacht` (Runen, Tagesaufgaben Schrei und Holz). Lohn über `verbucheBeute` (zählt `raubzuege` mit, das braucht
  der Abgleich zwischen Tabs in `dorf.js`). Karte (`zeigeKarte` in `js/dorf.js`): unter den Dörfern `#schlachten`,
  quer wischbar, grün = Wiese, blaugrau = Schnee, Link `index.html?schlacht=n`.
- **Bild (`js/spiel.js`):** `SCHLACHT`, `SCHNEE`, `neuerKampf`; Feind ohne Gebäude. `maleSchlachtfeld` (Erdflecken und
  eine zertretene Spur quer über das Feld, kein Strand, kein Meer; im Schnee keine Grasbüschel), `bodenMaterial({
  schnee })` in `js/boden.js` (Schnee aus der Helligkeit des Gras-Bilds, Erde wird zertretener Schnee, kein neues
  Bild), `baueSchlachtKulisse` (Kiefern rundum, im Schnee mit hellem Schimmer = Raureif, Felsen an den Seiten),
  `lichtDerSchlacht` (Sonne, Himmel, Nebel je `licht`, Schnee kühler). Absetz-Band quer an der Front. Oben links „Lohn
  für den Sieg“ (`#beuteTitel`), oben Mitte „Feinde übrig n“. Ergebnis: Sieg/Schlacht verloren, „x von y Gegnern
  besiegt“, halber Lohn beim Wiederholen, „Neue Schlacht frei“. `BRAUCHT` lädt die Typen des Heers. `VK.info()`:
  `schlacht`, `gelaende`, `feindeUebrig`, `sieg`. Grafikspeicher 142 MB.
- **Prüfungen:** `sim.test.mjs` und `wirtschaft.test.mjs` Abschnitt „Feldschlachten“, `raubzug.test.cjs` Abschnitt
  „Feldschlachten“ (Bilder 36-schlachten-karte, 37-schlacht-wiese, 38-schlacht-ergebnis, 39-schlacht-schnee).
- **Gesperrt bleibt gesperrt (seit 8.12., Wunsch des Users „abdichten“):** `gesperrt()` in `js/spiel.js` – mit eigenem
  Dorf samt Vorratshaus lassen sich eine gesperrte Schlacht (`schlachtFrei`) oder ein gesperrtes Dorf (`dorfFrei`) nicht
  über die Adresse spielen: Startfenster „Noch gesperrt: hol zuerst eine Rune in <Vorgänger>.“, `#los` versteckt, Knopf
  `#gesperrtZurueck` → `dorf.html`, `starte()` bricht ab (auch bei `?start`/`?auto`), `app.gesperrt`. Ohne Dorf bleibt es
  der Probekampf (nichts wird verbucht). Prüfung im `raubzug.test.cjs` (Dorf 3, Schlacht 5; Bilder 40, 41).
- **Draugr und Frostriese (seit 8.12. spätabends, vom User gewählt):** In den Schnee-Schlachten (3, 6, 8, 10) kämpfen
  Draugr statt Wachen, in Schlacht 8 und 10 der Frostriese statt des Fürsten (letzte Welle nach 45 s). Werte ein Vorschlag:
  | Typ | Leben | Tempo | Schaden | Takt | Reichweite | Besonderes |
  | --- | --- | --- | --- | --- | --- | --- |
  | `draugr` | 100 | 3,0 | 12 | 1,1 | 0,9 | `pfeilfest` (Pfeile halber Schaden), zäh und langsam |
  | `frostriese` | 1400 | 2,9 | 30 | 1,5 | 1,4 | Radius 0,75; `wucht` 1,8: die Keule trifft auch alle aus derselben Mannschaft im Umkreis von 1,8 m um den Getroffenen mit halbem Schaden (`trifft`, Ereignis `wucht`, ohne Zufall) |
  Schlacht 10 hat dafür `staerke` 1,2 statt 1,25. **Gemessen** (je 10, kluger Computer): ohne Ausbau 3,0 / 3,0 / 2,1 / 2,0 /
  0,7 / 0 …; voll ausgebaut mit Standard-Truppe (6 Schützen) 3,0 / 3,0 / 3,0 / 3,0 / 3,0 / 2,2 / 3,0 / 1,0 / 1,0 / **0,0**;
  voll ausgebaut mit gemischter Truppe (2 Schild, 2 Berserker, 3 Speer, 1 Seherin, 3 Äxte, 2 Schildmaiden, 2 Bogen)
  Schlacht 6 / 8 / 10: 3,0 / 2,6 / 1,9. **Schlacht 10 ist also nur mit Kriegern aus der Kaserne zu gewinnen** (Pfeile
  richten gegen Draugr wenig aus); das ist Absicht, aber ein Vorschlag. Das Gleichgewicht ist sprunghaft: mit `staerke`
  1,3 gewann die gemischte Truppe nur 30 %, mit einem Riesen von 600 Leben fiel er in 5 s. Für Menschen ungeprüft.
  Wer schwach ist, verliert Schlacht 8/10 schon vor der letzten Welle und sieht den Riesen nie.
  **Seit 9.12. (Wunsch des Users: „Mach den Riesen auffälliger und lass ihn weiter vorn auftreten“):** Die Welle mit dem
  Riesen tritt bei z −7 auf (`RIESE_VORN`, drittes Feld in `WL`), nicht am fernen Rand. Er ist 4,3 m groß, leuchtet
  eisblau (`emissive` 0x3f8cff, 0,55), hat ein eigenes blaues Licht, einen pulsierenden blauen Ring und einen drehenden
  Zeiger über dem Kopf (`s.zeiger`, `s.puls`). Schlacht 8 dafür `staerke` 1,1 statt 1,15. Neu gemessen: voll ausgebaut
  Standard 3,0 / 3,0 / 3,0 / 3,0 / 3,0 / 2,2 / 3,0 / 0,9 / 1,0 / 0,0; gemischt Schlacht 6 / 8 / 10: 3,0 / 2,2 / 1,9; ohne
  Ausbau unverändert. Die Zahlen im Absatz darüber sind von davor.
  **Bild (`js/spiel.js`):** `AUSSEHEN.draugr` (ohne Waffe, 2,2 m), `AUSSEHEN.frostriese` (3,7 m, Keule, `riese`: großer Ring,
  breiter Lebensbalken), Banner „Der Frostriese kommt!“, `fx('wucht')` eisblaue Welle und Beben (`app.wuchten` für Tests),
  `GEGNER_HINWEIS` im Startfenster (bei eigener Truppe `#aGegner` unter der Aufstellung), Knopf heißt in Schlachten
  „Schlacht starten“. Karte im Dorf: 🧊 bei Schlachten mit Frostriese. Prüfung: `sim.test.mjs` (Draugr nur im Schnee, Riese
  in 8 und 10, Wucht, pfeilfest), `raubzug.test.cjs` (Schlacht 6 mit Draugr, Schlacht 8 voll ausgebaut bis zum Riesen,
  Bild 42-frostriese). Im Getümmel am fernen Rand ist der Riese schwer zu erkennen: die eigenen Krieger laufen ihm bis
  zum Aufstellungsort entgegen (war beim Fürsten genauso).

## Computer-Dörfer und Angriffe von Computer-Wikingern (seit 9.12., Wunsch des Users: „ohne viele Spieler spielbar“)
Er wollte: Bot-Dörfer in „Gegner suchen“ mit **normalen Spieler-Namen** („damit man nicht merkt, dass es Bots sind“),
Bots greifen auch an, ein überfallenes Dorf **verliert Rohstoffe aus den Lagern**, Rache-Knopf. Zahlen sind mein
Vorschlag, nur simuliert geprüft.
- **`js/bots.js`** (reine Rechnung wie `ziel.js`, Zeit und Zufallswert werden übergeben): `BOT_ZAHL` 400 feste Dörfer,
  `botName(n)` (eindeutig, aus Wortlisten `VOR`/`NACH`/`TIER` in 8 Mustern wie „Ragnvald77“, „thora_k“, „bjorn.h“;
  nie „Bot“ o. ä.), `botLevel(n, jetzt)` (Start 1–30, +1 alle 2 Tage ab `BOT_START` 1.12.2026, höchstens 38),
  `botStand(n, jetzt)` (Gebäudestufen passen zum Level, nichts mehr als eine Stufe über dem Langhaus; Lage aus `alteOrte`,
  jede zweite gespiegelt, alles über `freierPlatz`; Mauer erst ab Level 6, ein Turm unter Level 10; Lager 30–90 % voll,
  alle 12 h neu), `alsGegner(n, jetzt)` (`id: 'bot-'+n`), `botGegner(level, jetzt, wurf, ausser, geschuetzt)` (Level-Spanne
  wächst, bis 8 Kandidaten da sind).
- **Gegner suchen** (`gegnerSuchen` in `dorf.js`): mit Konto zuerst echte Spieler vom Server, sonst und ohne Konto ein
  Computer-Dorf. Fenster `zeigeGegner` (Angreifen / Nächster / Zurück), gekämpft über `vk_gegner` und `?ziel=gegner`
  wie bei echten Spielern. Danach in `spiel.js` `meldeBot`: Beute ins eigene Lager, der Bot hat 8 h Ruhe
  (`stand.botSchutz`), mit Konto Ruhm über `melde_bot_sieg`.
- **`supabase/bots.sql`** (vom User im SQL Editor auszuführen, braucht `ueberfall.sql`): Tabelle `bot_sieg`,
  `melde_bot_sieg(bot, runen)` gibt +10 Ruhm je Rune (höchstens 3), höchstens 10 Siege am Tag. Ohne die Datei gibt es
  für Siege gegen Computer-Dörfer nur keinen Ruhm, sonst geht alles.
- **Angriffe auf dich** (`botAngriffFaellig`, `planeBotAngriff`, `botUeberfall`; im Dorf `pruefeBotAngriff`, beim Laden und
  alle 10 Speicher-Takte): erst nach Vorratshaus, allen Ersten Schritten und dem ersten eigenen Raubzug; danach alle
  `BOT_PAUSE` 10–20 h, nicht während Schutz (eigener 8 h nach einem Verlust oder Server-Schutz). Ausgang wird
  ausgerechnet: `Raubzug.wiederhole` auf `alsZiel(eigenes Dorf)` mit der Truppe des Bots und `botEingaben('klug')`
  (etwa 90 ms). Verlust wie bei echten Überfällen (höchstens 20 % aus zerstörten Lagern). Bericht „Überfall!“ bzw.
  „Angriff abgewehrt!“ mit Knopf **Rache** (öffnet genau diesen Bot), gespeichert in `stand.botBerichte` (letzte 20).
  `?botangriff` erzwingt einen Angriff (Test). Mauern helfen: gemessen 2,0 statt 3,0 Runen.
- **Ehrlich:** In Nutzungsbedingungen und Store-Texten muss stehen, dass Gegner auch vom Computer gesteuert sein können.
  Bots chatten nie und treten keinem Clan bei.
- Prüfung: `tests/bots.test.mjs` (Namen, Level, Lage gültig, Wiederholbarkeit, Suche, Schutz, Angriff, Verlust ≤ 20 %),
  `raubzug.test.cjs` Abschnitt „Computer-Dörfer“ (Bilder 43–46), `datenbank.test.sh` (Ruhm und Tagesgrenze).

## Kapitel 2 „Eisküste“ und Wochenaufgaben (seit 9.12., Store-Plan: „mehr Inhalt allein“, „mach einfach alles fertig“)
- **Regeln (`js/sim.js`):** `DOERFER` 13–18 (`kapitel: 2`, `gelaende: 'schnee'`, `staerke`), `KAPITEL` (`ab: 6` = Rune in
  Fürstenhof macht Kapitel 2 frei), `kapitelVon(n)`. `staerke` (nur Kapitel 2) erhöht Leben und Schaden der Wachen sowie
  Mauer-Leben und Turm-Schaden; ohne `staerke` rechnet alles wie vorher (Kapitel-1-Zahlen unverändert gemessen).
  Wachen mit Draugr, Hauptmann, Fürst; Dorf 18 „Jarlsfeste“ mit dem Frostriesen als Wache. `SCHLACHTEN` 11–15
  (`kapitel: 2`), Schlacht 15 „Eisthron“ mit zwei Riesen (t 30 und 45, beide `RIESE_VORN`).
  | Dorf | Stärke | voll ausgebaut, Standard | voll ausgebaut, gemischt |
  | --- | --- | --- | --- |
  | 13 Reifhafen | 1,1 | 2,0 | 2,8 |
  | 14 Kaltwasser (gedreht) | 1,15 | 2,0 | 2,1 |
  | 15 Eisbruch | 1,2 | 2,0 | 2,2 |
  | 16 Sturmklippe (gedreht) | 1,2 | 2,0 | 0,9 |
  | 17 Weißfjord | 1,25 | 1,2 | 1,1 |
  | 18 Jarlsfeste (gedreht, Riese) | 1,0 | 0,1 | 0,8 (70 % mit Rune) |
  Ohne Ausbau überall 0. Gemischt = 2 Schild, 2 Berserker, 3 Speer, 1 Seherin, 3 Axt, 2 Schildmaid, 2 Bogen. Schlachten
  11–15 voll ausgebaut gemischt: 2,2 / 1,2 / 1,3 / 0,9 / 0,6 Runen (100/90/100/80/50 % Sieg), Standard-Truppe 0,7 / 0 / 0 /
  0 / 0. Erster Entwurf ohne `staerke` war so leicht wie Fürstenhof; mit 1,3 in der Jarlsfeste war sie unschaffbar.
  Für Menschen ungeprüft.
- **Freischalten (`js/wirtschaft.js`):** `kapitelFrei(stand, k)`; `schlachtFrei`: die erste Schlacht eines Kapitels ist
  mit dem Kapitel frei (nicht mit Schlacht 10, die zu schwer ist), danach wie gehabt.
- **Wochenaufgaben:** `WOCHEN_AUFGABEN` (raubzug, sieg, gegner, bauen, holz, turm, runen3), `wochenAufgaben` (3 je Woche
  aus `wocheNr`, Woche beginnt Montag 0 Uhr UTC), Lohn 80–150 Gold plus Holz ×4, Lehm ×3, Eisen ×2, `holeWochenAufgabe`,
  `stand.woche`. `meldeAufgabe` zählt Tages- und Wochenliste; neu gemeldet: `sieg` (Schlacht gewonnen), `gegner` (Überfall
  auf Spieler oder Computer-Dorf mit Rune).
- **Dorf (`js/dorf.js`):** `zeigeKarte(kap)` mit Reitern `#kapitelReiter` (gesperrt: Hinweis `#kapitelZu`), gemerkt in
  `vk_kapitel`; wird Kapitel 2 frei, öffnet die Karte einmal von selbst dort (`.neuKapitel`, `dorf.kapitel2Gesehen`).
  `KARTE_ORTE2` (Prozent auf `bilder/karte2.webp`). `karte2.webp` seit 10.12. vom User in Gemini gemalt (Prompt K2 in
  `FIGUREN.md`, 1584 × 672), `FASSUNG` 'vikings-11'.
  Aufgaben-Leiste: Block „🗓️ Diese Woche“ (`data-woche`).
- **Raubzug (`js/spiel.js`):** `SCHNEE` gilt auch für Dörfer mit `gelaende: 'schnee'`: Schnee-Boden (Strand und Meer
  bleiben), keine Büschel, Raureif auf allen Kiefern (in `modell()`), `lichtImSchnee()`. Startfenster „Kapitel 2 ·
  Eisküste, Dorf n von 6“ samt Gegner-Hinweis, Ergebnis „Neu frei: …“ bzw. „Kapitel 2 ist frei!“, `gesperrt()` nennt für
  Schlacht 11 Fürstenhof. `VK.info().schnee`.
- **Prüfungen:** `sim.test.mjs` (Abschnitt Kapitel 2, Schlachten 11–15), `wirtschaft.test.mjs` (Freischalten,
  Wochenaufgaben), `raubzug.test.cjs` Abschnitt „Kapitel 2“ (Bilder 47–50). Grafikspeicher Dorf 13: 205 MB, Jarlsfeste 209.

## App für die Stores (seit 9.12., Store-Plan Schritt 5)
- **`../vikings-app/`** (eigener Ordner neben dem Spiel, Anleitung und Store-Texte in `../vikings-app/STORE.md`):
  Capacitor 9 (braucht Node 24; im Container: Node 24 über `npm i node@24` im Scratchpad), `capacitor.config.json`
  (Name **„Vikings: Unleashed Kingdom“**, Kennung **`app.wellapps.vikings`**, beides vom User am 11.12. gewählt), `baue-www.mjs` kopiert `vikings/`,
  `lib/` und `modelle/krieger.glb`, `schurkin.glb` nach `www/` (ohne Tests, Vorlagen, Werkzeuge, 600k, 100k und 250k
  außer Anführer; 75 MB) und schaltet dort den Service Worker ab. `android/`, `ios/` (Querformat, Vollbild, nur iPhone,
  `ITSAppUsesNonExemptEncryption` false). `baue-bilder.py` macht Symbole und Startbilder aus `quellbilder/`.
  `werkzeug/store-bilder.cjs` macht Bildschirmfotos (`store-assets/play/de`, `store-assets/ios/de`).
- **Bauen und Hochladen auf GitHub (seit 11.12., Wunsch des Users: „wie meine Planeten-App“):** vier Abläufe in
  `../.github/workflows/` (`vikings-android.yml`, `vikings-ios.yml`, `vikings-appstore.yml`, `vikings-play.yml`), nur
  von Hand gestartet, Vorgabe ohne Hochladen bzw. Trockenlauf; übernommen aus `almaz6380/planeten` ohne Werbung und
  Kauf. Skripte `scripts/asc.py` (Kategorie Strategie, Altersfreigabe mit Fantasie-Gewalt und Chat, Prüf-Notiz mit
  Test-Konto aus `VIKINGS_TEST_EMAIL`/`VIKINGS_TEST_PASSWORT`), `scripts/play-upload.py`, `scripts/profil-holen.py`
  (legt App-ID und Profil „vikings AppStore“ selbst an). Texte `store-assets/texte/de.json`, Vorstellungsgrafik
  `werkzeug/vorstellungsgrafik.py`. Android signiert aus `android/keystore.properties` (schreibt der Ablauf, nie im
  Repo), iOS Release manuell (Team JU8STVD4SJ). Ablauf und was nur der User tut: `../vikings-app/STORE.md`.
  Nie gelaufen, nie auf einem Gerät gestartet.
- **In der App:** `window.Capacitor` ist gesetzt; dann kein Hinweis „Als App speichern“ (`dorf.html`) und Links aus Mails
  zeigen auf die Seite im Netz (`zurueck` in `js/konto.js`).
- **Konto löschen** (Pflicht in beiden Stores): `supabase/loeschen.sql` (`konto_loeschen()`: verlässt den Clan, löscht
  eigene Nachrichten, Spielstand, Anmelde-Sperren, Spieler samt Berichten und Siegen, `auth.users`), `konto.loescheKonto()`,
  Einstellungen → Konto → „Konto löschen“ (`zeigeLoeschen`, zweite Frage). Das Dorf auf dem Handy bleibt.
  `datenbank.test.sh` prüft es. Seiten `konto-loeschen.html` (Google verlangt eine Seite außerhalb der App) und
  `nutzungsbedingungen.html` (Satz: Gegner können vom Computer gesteuert sein), verlinkt in `RECHTLICHES`, beim
  Konto-Anlegen, in Impressum und Datenschutz (dort neu: Löschen in der App, Abschnitt 8a zur App).

## Ton (seit 9.12. abends, Wunsch des Users: „beim Start der App eine Wikingermusik und im Spiel ein Wikinger-Ton“, mit kie.ai)
Seine Wahl: **Musik + Geräusche**, Musik läuft **im Dorf leise weiter**.
- **Erzeugt bei kie.ai** (Schlüssel `KIE_API_KEY` nur in der Umgebung, nie im Repo): Musik mit Suno (`ai-music-api/generate`,
  `custom_mode`, `instrumental`, V6, 120 s), Geräusche mit Suno Sounds (`ai-music-api/sounds`, V6); Abfrage über
  `/api/v1/jobs/recordInfo`. Je Auftrag 2 Fassungen, etwa 9 Credits (Musik) bzw. 2,5 Credits (Geräusch); zusammen 64 Credits.
  Skripte im Scratchpad (`kie.mjs` mit Auftragsliste als JSON, `schneide.py`): Geräusche ausgewählt nach Messung (ein
  Schlag statt mehrerer, wenig Stille), zugeschnitten, Spitze -1 dB, Mono 96k; Musik 128k mit Ein-/Ausblenden. Gehört
  habe ich nichts (kein Lautsprecher): **Urteil über den Klang hat nur der User.**
  | Datei | Wofür | Prompt (gekürzt) |
  | --- | --- | --- |
  | `dorf.mp3` | Dorf und Startfenster, Schleife | calm nordic folk instrumental, bowed lyre, frame drum, flute, low cello, wordless humming |
  | `kampf.mp3` | Raubzug und Schlacht, Schleife | epic nordic battle instrumental, war drums, war horn, low strings, wordless chant |
  | `horn` | Kampfbeginn, Riese erscheint | deep viking war horn blast |
  | `absetzen`, `axt`, `schwert`, `pfeil`, `treffer`, `fall` | Absetzen, Treffer (Gebäude = Axt, sonst Axt/Schwert je Figur), Pfeil, Fallen | je ein kurzer Schlag |
  | `einsturz`, `schrei`, `riese`, `heil` | Gebäude fällt, Kriegsschrei, Riese/Wucht, Seherin | |
  | `sieg`, `niederlage` | Ergebnis | kurze Fanfare / tiefes Horn |
  | `klick`, `bauen`, `muenzen` | jeder Knopf im Dorf, Bauen/Verbessern, Einsammeln/Lohn abholen | |
- **`js/ton.js`**: ein `AudioContext`, `entsperren()` (Ton erst nach dem ersten Tippen, so verlangen es iPhone und
  Android; Seite im Hintergrund → Ton aus), `spiele(name, {laut, tonhoehe})` (leicht wechselnde Tonhöhe, Mindestabstand
  je Geräusch `ABSTAND`, Lautstärke `LAUT`), `musik('dorf'|'kampf'|null)` (Schleife, weich überblenden, `MUSIK_LAUT`),
  `setzeMusik`, `setzeGeraeusch` (`vk_musik`, `vk_geraeusch`; altes `vk_ton` ist die Vorgabe), `tonInfo()`.
  In `spiel.js` und `dorf.js` als `klang` eingebunden (dort gibt es schon `spiele` für Bewegungen). Die alten Piepser
  (`ton()` in `spiel.js`) klingen nur noch, wenn keine Ton-Datei geladen ist.
- Raubzug: Startfenster Dorfmusik, `starte()` → Kampfmusik und Horn, Ergebnis → Musik aus, Fanfare/Horn, nach 5 s
  wieder Dorfmusik. Knopf „Ton: an/aus“ im Startfenster schaltet beides. Dorf: Einstellungen → Ton → Musik / Geräusche.
- `sw.js` speichert `.mp3` wie Bilder (`FASSUNG` 'vikings-8'; Dorfmusik = zweite Suno-Fassung, vom User gewählt). Neue Ton-Datei unter gleichem Namen → `FASSUNG` hochzählen.
- Prüfung: `konto.test.cjs` Abschnitt „Ton“ (still vor dem ersten Tippen, danach Musik und 17 Dateien, Schalter gemerkt),
  `VD.info().ton` / `VK.info().ton`. Gemessen im nachgespielten Handy: ein Kampf spielt etwa 60 Geräusche in 25 s.
- Rechte: kie.ai-Bedingungen regeln die Rechte an erzeugten Stücken nicht ausdrücklich (Stand 9.12.); siehe `LIZENZEN.md`.

## Kapitel 3 „Drachenküste“ mit Seeschlange und Drache (seit 10.12., vom User gewählt: „Bewegung im Code“, „Kapitel 3“)
Seine Tripo-Modelle vom 29.11. (Unleashed2 `vorlagen/drache-original.glb`, `seeschlange-master.glb`), gebaut mit
`figur-stufen.mjs --art=gebaeude --stufen=60000` und `--dreh=-90` (Drache) bzw. `--dreh=90` (Schlange): `modelle/drache-60k.glb`,
`seeschlange-60k.glb` (je etwa 1 MB, Bilder 1024, Kopf nach +z). Ohne Skelett; Mixamo kann keine Tiere.
- **Bewegung (`js/tierbewegung.js`, `macheTier(modell, art)` → `bewege(t, zustand)`):** Punkte jedes Bild auf dem Prozessor
  verschoben (Kopie der Lage, Gewichte je Punkt in Modell-Maßen). Drache: Flügel |x| > 0,17 drehen um den Ansatz (x ±0,17,
  y 0,12), Ausschlag 0,12 + 0,46 · Flug, (1,1 + 1,1 · Flug) Schläge/s; Schwanz (z < −0,2) wogt, Kopf (z > 0,55) nickt und
  streckt sich beim Feuer. Schlange: Welle über den flachen Leib (y < −0,15), Hals (z ≈ 0,7) wiegt und schnappt.
- **Regeln (`js/sim.js`, Kapitel 1–2 rechnen genau wie vorher, 66 Abdrücke verglichen):**
  | Typ | Leben | Schaden | Takt | Reichweite | Besonderes |
  | --- | --- | --- | --- | --- | --- |
  | `seeschlange` | 1600 | 34 | 1,6 | 3,2 | `fest` (liegt vor dem Strand, wird nicht geschoben, dreht in gedrehten Dörfern nicht mit), `wucht` 1,6, `tauchen` [12, 3]: alle 12 s für 3 s unter Wasser (`unten`, nicht treffbar, Ereignis `tauch`) |
  | `drache` | 3000 | 32 | 1,3 | 1,6 | `flug`: 5 s fliegen (Tempo 6, auf das nächste Ziel bis 3 m), dann Feueratem (Kegel 6 m, ±0,5 rad, 25 Schaden an alle darin, Ereignis `feuer`), landet (`landung`) 4,5 s, hebt ab (`abheben`). Im Flug (`fliegt`) treffen nur Pfeile und Waffen mit Reichweite ≥ 1,5 (Speer), sonst Ereignis `daneben` |
  `trifftBar(f, g)` gilt beim Zielen beider Seiten. `DOERFER` 19–24 (`kapitel: 3`, Licht abend/nebel, `staerke` 1,25–1,35),
  Schlangen vor Dorf 20–24 (23 und 24 je zwei). `SCHLACHTEN` 16–20, Schlacht 20 „Drachenhort“: Drache in der letzten Welle
  (45 s, `RIESE_VORN`). `KAPITEL[2]` = `{ nr: 3, name: 'Drachenküste', ab: 18 }` (Rune in der Jarlsfeste).
- **Gemessen** (je 10, kluger Computer, voll ausgebaut; Runen Standard-/gemischte Truppe): Dorf 19–24 2,0/1,7, 2,0/0,6,
  0,2/1,6, 1,4/0,2, 1,2/0,7, 0,8/0,2; ohne Ausbau 0. Schlachten 16–20 gemischt 1,4 / 1,2 / 0,7 / 0,9 / 0,7 Runen (100 / 90 /
  70 / 60 / 60 % Sieg). Im Drachenhort kämpft der Drache etwa 50 s und speit 5–8-mal Feuer. Für Menschen ungeprüft.
- **Bild (`js/spiel.js`):** `AUSSEHEN.drache` (4,5 m, orange Glut, Licht, `maul` für den Feuerstrahl) und `.seeschlange`
  (4,2 m, türkis, `insMeer` 3,2 m seewärts, sinkt beim Tauchen, schaut immer zum Land), `zeigeTier` (Flughöhe `FLUG_HOEHE`
  5,2 m, Neigen, Umfallen), `feuerStoss` (Strahl aus Leuchtpunkten vom Maul zum Boden), Banner „Der Drache greift an!“,
  Wellen und Spritzer beim Tauchen, „in der Luft!“ / „abgetaucht!“ bei Fehlschlägen, Abendlicht über `LICHT`.
  `GEGNER_HINWEIS` für beide. `app.feuerstoesse`, `app.taucher` für Tests.
- **Karte (`js/dorf.js`):** dritter Reiter, `KARTE_ORTE3`, Hinweis „🐉 Kapitel 3 ist frei!“ (`dorf.kapitel3Gesehen`), 🐉 an
  Schlachten mit Drache. `bilder/karte3.webp` seit 10.12. vom User in Gemini gemalt (Prompt K3 in `FIGUREN.md`, 1584 × 672), `FASSUNG` 'vikings-10'.
- **Ton:** neu bei kie.ai (Suno Sounds, etwa 12 Credits) `drache`, `feuer`, `fluegel`, `platsch`, `zischen` (in `js/ton.js`).
  `sw.js` `FASSUNG` 'vikings-9'.
- **Prüfungen:** `sim.test.mjs` Abschnitt „Kapitel 3“ (Schlange bleibt liegen, taucht, Drache: Flug, Feuer, Landung,
  Wiederholbarkeit, Schwierigkeit), `wirtschaft.test.mjs` (Freischalten), `raubzug.test.cjs` Abschnitt „Kapitel 3“
  (Bilder 51-kapitel3-karte, 52-seeschlange, 53-drache; Grafikspeicher unter 300 MB).

## Sprachen (seit 14.12., Wunsch des Users: „in jeder größeren Sprache“)
21 Sprachen (`SPRACHEN` in `js/sprache.js`). Der **deutsche Text ist der Schlüssel**; Übersetzungen in `sprachen/<code>.js`
(`export default { 'Deutsch': 'Übersetzung' }`), geladen mit top-level await vor allem anderen.
- `T('…')` feste Texte, ``T`… ${x} …` `` Texte mit Werten (Schlüssel „… {0} …“), `TF(text)` für fertige Texte aus den
  reinen Regel-Dateien und vom Server (ganz gleich oder nach Muster mit {0}; eingesetzte Teile werden mit übersetzt).
  **Nie** auf Spielernamen, Clan-Namen, Chat oder Namen der Computer-Dörfer. `uebersetzeSeite()` übersetzt statisches HTML
  (Textstücke, placeholder/title/aria-label/alt, Elemente mit `data-t` als Ganzes). `zahlText`, `uhrzeitText`, `datumText`,
  `rechtSeite(name)` (deutsch oder `-en.html`).
- Wahl: `?sprache=xx`, sonst `vk_sprache` (Einstellungen → Sprache, lädt neu), sonst Gerät, sonst Englisch. Unter Playwright
  (`navigator.webdriver`) ohne `?sprache` immer Deutsch, damit die Prüfungen gleich bleiben. Arabisch: Anzeige bleibt wie
  sie ist, jeder Absatz läuft rechts nach links (`unicode-bidi: plaintext`).
- `js/sim.js`, `wirtschaft.js`, `dorfplan.js`, `dorfserver.js`, `ziel.js`, `bots.js`, `pruefung.js` bleiben ohne `T` (Server).
- **Neue oder geänderte Texte:** `NODE_PATH=<ordner mit acorn, acorn-walk, parse5>/node_modules node vikings/werkzeug/texte.mjs`
  schreibt `sprachen/texte.json`; dann die neuen Schlüssel in allen 20 Dateien ergänzen; `node vikings/tests/sprache.test.mjs`
  prüft Vollständigkeit, Platzhalter und Tags. Clan-Meldungen der Datenbank übersetzt `infoText` in `js/clan.js`.
- Übersetzt von Claude (Begriffe einheitlich, Ortsnamen sinngemäß), **nicht von Muttersprachlern gelesen**; Knopflängen nur
  in Stichproben (en, ar, ja) angesehen.

## Shop mit echtem Geld (seit 15.12., Update 1.1; Wunsch des Users: „ok dann jetzt den Shop bauen“)
Seine Wahl: feste Pakete, keine Zufallspakete; 2. Bauarbeiter für Gold, 3. für Geld und dauerhaft; Gekauftes darf über die
Lager-Grenze; **ohne RevenueCat**. Nur in der App (im Browser kein 🛒). Echte Käufe nie geprüft, alles nur nachgebaut.
- **Regeln (`js/wirtschaft.js`):** mehrere Bauten gleichzeitig: erster Bau in `stand.bau`, weitere in `stand.neben[]`;
  `arbeiter(stand)` = 1 + `arbeiter2` + `arbeiter3`, `baustellen`, `imBau`, `kannVerbessern` („Alle Bauarbeiter sind
  beschäftigt“, dasselbe Gebäude nie doppelt), `sofort(stand, jetzt, geb)`, `ARBEITER2_GOLD` 1.500, `kaufeArbeiter2`.
  `SHOP` (IDs `vikings.gold1–4`, `kiste1–2`, `arbeiter3`; Inhalt, Preis in €, `dauerhaft`) ist die **einzige Liste** der
  Pakete: Spiel, Server, `asc.py` und `play-upload.py` (über `vikings-app/scripts/kauf_texte.py`) lesen sie. `schreibeGut`
  schreibt ohne Lager-Grenze gut; Sammeln und Beute füllen danach nichts mehr dazu, bis wieder Platz ist.
- **Server (`js/dorfserver.js`, `REGELN` 3):** Aktion `arbeiter` (2. für Gold), `gutschrift { produkt, transaktion }` nur mit
  `erlaubt.kauf` aus der Funktion, jede Transaktion einmal (`stand.kaeufe`, letzte 200).
- **Kaufprüfung (`supabase/functions/dorf/kauf.js`, Aktion `kauf { plattform, produkt, beleg }` in `quelle.ts`):**
  Apple: StoreKit-2-JWS, Kette bis zur fest eingetragenen Apple Root CA G3 (SHA-256 geprüft), OIDs von Blatt und
  Zwischenzertifikat, Signatur (WebCrypto), Bundle-ID, Produkt, `appAccountToken` = Konto. Google: Dienstkonto aus dem
  Supabase-Secret `PLAY_DIENSTKONTO` (kopiert der Ablauf `vikings-supabase-secret.yml` aus dem GitHub-Secret `PLAY_SERVICE_ACCOUNT_JSON`; **den User nie nach Schlüsseldateien fragen**, er behält sie nicht), `purchases.products.get`, danach `consume` bzw. für den
  Bauarbeiter `acknowledge`; `obfuscatedExternalAccountId` = Konto. Tabelle `kauf` (`supabase/kauf.sql`, nur
  `service_role`) verhindert dieselbe Transaktion auf zwei Konten; `loeschen.sql` löscht sie mit.
- **Spiel (`js/kauf.js`):** Plugin `@capgo/native-purchases` (in `vikings-app`, `autoFinishTransactions: false`,
  `baue-www.mjs` kopiert `capacitor.js` dazu), `kaufMoeglich`, `preise` (Landeswährung aus dem Store), `kaufe`, `nachholen`
  (offene Käufe beim Öffnen erneut melden), `wiederherstellen`. Abschließen (iOS `finishTransaction`) erst nach der
  Gutschrift. `?kaufvorschau`: Schein-Store für Tests und das Prüfungsbild (lokal gutgeschrieben über `js/server.js`).
  Dorf: Knopf 🛒 `#shopKnopf`, `zeigeShop` (Bauarbeiter, Gold-Säcke, Kisten, Hinweis mit Nutzungsbedingungen, „Käufe
  wiederherstellen“), Gold-Anzeige und `#baut` öffnen ihn; `#baut` zeigt alle Bauten und „🔨 Bauarbeiter n/m“.
- **Stores:** `asc.py --kaeufe` (legt die 7 Produkte an, Texte in allen Store-Sprachen, Preis Basis Österreich, alle
  Länder, Prüfungsbild `store-assets/ios/kauf-pruefung.png` aus `vikings-app/werkzeug/kauf-bild.cjs`), `play-upload.py
  --kaeufe` (onetimeproducts, Nettopreis = brutto/1,2, umgerechnet je Region, aktivieren). In den Abläufen als Schritt
  `kaeufe`. Google legt Produkte erst an, wenn ein Build mit Billing hochgeladen ist.
- **Prüfungen:** `wirtschaft.test.mjs`, `dorfserver.test.mjs` (Bauarbeiter, Gutschrift), `kauf.test.mjs` (Apple-Kette mit
  openssl erzeugt, echte Apple-Wurzel), `funktion.test.sh` (Deno: Gutschrift, doppelt, fremdes Konto, gefälschter Beleg,
  Google), `datenbank.test.sh` (`kauf.sql`), `shop.test.cjs` (Bilder 62-shop, 63-zwei-bauten).
- **Ehrlich offen:** Erstattete Käufe werden nicht zurückgebucht (Nutzungsbedingungen behalten es sich vor). Gekaufte
  Rohstoffe können bei Überfällen erbeutet werden (20 % des Lagers), so steht es in den Nutzungsbedingungen.

## Impressum und Datenschutz (seit 7.12., Wunsch des Users: „übernimm einfach von meiner Mahjong-App“)
`impressum.html`, `datenschutz.html` (Aufbau und Angaben aus `almaz6380/mahjong-app` `public/impressum.html` und
`privacy.html`, angepasst: Konto bei Supabase in Frankfurt, Mails über Resend, Auslieferung über GitHub Pages, keine
Werbung, keine Messung). Verlinkt unten im Menü „Einstellungen“ (`RECHTLICHES` in `js/dorf.js`) und beim „Konto
anlegen“. Neue Dienste oder Daten (Clans, Chat …) → beide Seiten nachführen. Keine Rechtsberatung, der User liest sie.

## Insel des eigenen Dorfs (seit 6.12., Wunsch des Users: „Insel größer, von allen Seiten Sand und dann Wiese“; seit 8.12. „eine richtige Insel, nicht quadratisch“)
`js/dorf.js`: Boden `B` 240 m (200 × 200 Felder), Maske 1536 Punkte. `INSEL` (Mitte z −28, Halbmesser 74) mit
`inselHalb(w)` = Halbmesser je Richtung aus wenigen Sinus-Wellen plus Landzunge hinten rechts und zwei Buchten (etwa
58 … 104 m); `inselRand(x, z)` = ungefähr Meter bis zum Ufer, weich verbunden (`weichMin`) mit dem Strand vorn (z 32,
zu den Seiten zurückgebogen; Küste `KUESTE` 24, Langschiff und Werft unverändert). Vorher abgerundetes Rechteck.
Sand bis etwa 8 m landeinwärts (`sandBild`, ein Mal gerechnet), Hügel
erst ab 9 m, unter Wasser fällt der Boden ab. Meer 600 × 600 m auf `WASSER_Y` −0,4 (die Wellen heben es um bis zu 0,14 m, bei −0,1 stachen sie durch die Wiese). Nasser Sand nach Höhe
(`bodenMaterial({ nassHoehe })` in `js/boden.js`). 44 Kiefern, nicht näher als 13 m am Ufer.

## Raubzug-Anzeige (seit 7.12., Wunsch des Users: „mehr in diese Richtung, Bild der Figuren“)
Oben links `#beuteKasten`: Name des Ziels und „Mögliche Beute“ (`moeglicheBeute` in `js/spiel.js`: Beute der noch
stehenden Gebäude, mit `mehrBeute` wie die Gutschrift; `zeigeBeute`, Zeile leuchtet kurz, wenn sie fällt;
`info().moeglich`). Zeit oben in der Mitte über „Zerstört“. Karten (`zeichneKarten`): Bild `bilder/figuren/<typ>.webp`
(4:5), Anzahl „×n“ oben links, Name unten; fehlt das Bild, das Zeichen. Seit 7.12. abends die vom User in Gemini
gemalten Bilder (Prompts K.1–K.4 in `FIGUREN.md`; Original 928 × 1152, oben bündig auf 4:5 geschnitten, 384 × 480 WebP 82,
`FASSUNG` 'vikings-4'). Vorher Brustbilder aus den 3D-Figuren (`figur.html?wer=…&ansicht=nah&portraet&still&ohneboden&
bewegung=steh&zeit=1&grund=<farbe>`). Neue Bilder unter gleichem Namen → `FASSUNG` in `sw.js` hochzählen.

## Tempo (seit 6.12., Wunsch des Users: keine Anzeige „Bilder pro Sekunde“, aber so flüssig wie möglich)
Dorf zeigt die Messung nur noch mit `?fps` (wie der Raubzug). `js/tempo.js` `tempoRegler`: unter 50 Bilder/s für 2 s →
Bildschärfe eine Stufe runter (2/1,75/1,5/1,25/1), über 57 für 5 s → hoch, höchstens bis zur Grafik-Stufe (sparsam
1,25); gemerkt in `vk_schaerfe`; aus bei `?grafik=` und `?still` (Tests). `info().schaerfe`. Wasser im Dorf wellt im
Shader (`welle`, vorher jedes Bild 2.500 Punkte auf dem Prozessor).

## Aufbau
`Raubzug(seed, dorf, truppe)`: `setze(typ, x, z)` (nur am Strand, sonst `null`), `schreie()`, `gibAuf()`, `step()`,
`runen()`, `prozent()`, `eigene()`, `rest()`, `abdruck()`, `static wiederhole(seed, dorf, truppe, eingaben)`.
Was in einem Schritt passiert, steht danach in `ereignisse` (`gesetzt, pfeil, schlag, treffer, tod, einsturz, schrei,
ende`). `step()` leert die Liste am Anfang: Ereignisse aus `setze()` und `schreie()` holt das Spiel deshalb sofort ab
(`nimmEreignisse`).

| Baustein in `js/spiel.js` | Aufgabe |
| --- | --- |
| `maleBoden(bauten)`, `baueKulisse`, `zone` | Boden aus den Bildern des Users (`js/boden.js`, seit 30.11.): Wiese, Wege (aus der Lage der Gebäude), Strand, Meer; Langschiff, Bäume; leuchtende Absetz-Zone |
| `GEBAEUDE`, `KULISSE`, `DEKO`, `DEKO_PLAN`, `ladeBauten`, `modell`, `baueDeko` | Häuser im Bild größer als ihre Grundfläche im Kampf (`gross` 1,25–1,45). Palisaden-Stück: sein Modell auf 1,95 m Breite und 2,6 m Höhe gestreckt (`hoch`), entlang der Mauer gedreht. Kleinkram nur Bild (Krieger laufen hindurch): Lagerfeuer mit Licht, Holzfällerlager, Baumaterial, Truhe, Runenstein, Felsen, Kiefern auf der Wiese. Licht wärmer und tiefer, leichter Dunst. |
| (Modelle) | Tripo-Modelle aus `modelle/dorf/` (Langhaus, Vorratshaus, Hütte, Wachturm, Langschiff, Kiefer): `breite` bzw. `hoehe`, Drehung `r`, `senk`. Fehlt eine Datei oder `?ohne=modelle`: Klötze bzw. Kegel als Ersatz. `VK.info()`: `gebaeudeModelle`, `kulisse`, `baeume`, `texturMB` (etwa 140 MB) |
| `baueBau`, `zeigeBau`, `dach`, `kasten` | Haus aus Modell (sonst Klötze), Wackeln bei Treffern, Einsturz (dunkel, sackt zusammen) |
| `AUSSEHEN`, `ladeVorlagen`, `baueFigur`, `zeigeFigur`, `spiele` | Figur je Typ (Datei, Höhe, Farbton, `glut` = Eigenleuchten). Nur `koerper` dreht sich, Ring und Lebensbalken bleiben gerade. Lage zwischen zwei Rechenschritten eingeblendet (`px/pz`) |
| `fx(e)` | Ereignisse ⇒ Funken, Pfeile, Welle des Kriegsschreis, Banner, Töne, Wackeln |
| `passeAn`, `setzeKamera`, `zoome`, `schiebe`, `drehe`, `NEIGUNG`, `kam` | Kamera 44° geneigt, seit 1.12. drehbar (`kam.dreh`, Start 32° = von der vorderen rechten Ecke), schaut auf (`kam.x`, `kam.s`) im Feld. Start: 0,36 × des Abstands, bei dem die ganze Karte passt (`kam.dMax`). Ein Finger wischt, zwei Finger zoomen (0,3 … 0,85 × `dMax`) und drehen (Winkel der Verbindungslinie), Mausrad zoomt. Dunst wächst mit dem Abstand. Kurzer Tipp setzt ab (beim Loslassen), Halten setzt nach 0,2 s und dann alle 0,2 s ab, Wischen setzt nichts ab. `?auto` startet herausgezoomt. `?alt` gibt es nicht mehr |
| `absetzen`, `absetzenWelt`, `schreie`, `zeichneKarten` | Bedienung |
| `starte`, `schritt`, `bild`, `zeigeErgebnis` | Ablauf, fester Zeitschritt, Ergebnis-Fenster |
| `grafik`, `setzeGrafik` | Stufen 'hoch' / 'sparsam' wie im alten Spiel, 'auto' misst 4 s im ersten Kampf (`vk_grafikAuto`) |
| `window.VK` | Für Tests: `bereit`, `app`, `info()`, `starte()`, `absetzenWelt()`, `schreie()`, `weltZuBild()`, `K`, `EINHEITEN`, `BAUTEN`, `TRUPPE`, `Raubzug` |

Schalter: `?start`, `?auto` (kluger Computer-Spieler), `?auto=plump`, `?tempo=8`, `?seed=`, `?grafik=hoch|sparsam|auto`,
`?ohne=modelle` (Ersatzfiguren aus Grundformen), `?figur=80k|250k|600k` (Feinheit des Anführers),
`?waffe=10k|30k|100k|ohne` (Feinheit der Waffen, auch auf `figur.html`).

## Eigene Figuren: der Anführer (in Arbeit seit 27.11.)
Der User will bessere Qualität als „10.000 Flächen, 2K“ und exportiert aus Tripo nur noch einmal in der höchsten
Qualität. Sein Anführer kam am 27.11. als GLB mit 4,95 Mio. Dreiecken und 4K-Texturen (153 MB, per Drive-Link).
`werkzeug/figur-stufen.mjs` macht daraus (Aufruf: `<gross.glb> <zielordner> <name>`):
- `eingang/anfuehrer-master.glb`: 1 Mio. Dreiecke, Texturen unverändert. Quelle für alles Weitere.
- Fassungen mit 80.000, 250.000 und 600.000 Flächen zum Vergleichen, mit Farb-, Normal- und Rauheits-Karte (WebP),
  Meshopt-gepackt, zunächst ohne Skelett (Zwischenstand im Scratchpad, nicht im Repo).
- die Hilfsfigur für Mixamo (24.000 Dreiecke), aus der `../werkzeug/obj-fuer-mixamo.mjs` die ZIP baut
  (`eingang/anfuehrer-fuer-mixamo.zip`, 185 cm). Ohne das Flag `Permissive` vereinfachen: sonst verschmiert die
  Textur, und der User sieht die Figur in Mixamo.

**`figur.html`** ist die Ansichts-Seite dazu: dieselbe Figur in den drei Feinheiten, Ansichten „Ganze Figur“,
„Ganz nah“ und „Wie im Raubzug“ (18 Figuren von oben), mit Bildern pro Sekunde. Der User entscheidet damit am
Handy, wie fein die Figur wird. Licht dort: `MeshStandardMaterial` mit Umgebungslicht aus einem gemalten Raum, so
kommen Fell, Leder und Tattoos zur Geltung (`js/licht.js`, auch vom Probekampf benutzt). Gibt es mehr als eine
Bewegung, erscheint eine Leiste zum Umschalten.
Schalter: `?fassung=80k|250k|600k`, `?ansicht=ganz|nah|raubzug`, `?bewegung=steh|lauf|schlag1|schlag2|schrei|tod`,
`?zeit=<s>` (Bewegung an einer Stelle anhalten), `?still`, `?dreh=<Winkel>`, `?datei=<pfad>.glb` (beliebige Datei
dieses Ordners ansehen). Test-Zugriff `window.VF`.

**Skelett und Bewegungen (`werkzeug/baue-anfuehrer.mjs`, Aufruf: `<ordner mit Mixamo-GLB> <feine Fassung.glb> <ziel.glb>`):**
Mixamo hat die ZIP angenommen (Marker wie beim Knappen, „Standard Skeleton (65)“). Die FBX des Users liegen in
`eingang/mixamo/anfuehrer/` (je Figur ein Unterordner) und werden je Datei mit `FBX2glTF --binary` umgewandelt. Das Werkzeug nimmt Skelett und grobes Netz
aus `breathing-idle` (mit „With Skin“ geladen), schneidet die Bewegungen zu (`TEILE`: Datei, Name im Spiel, von/bis,
`ort` = Hüfte bleibt an Ort und Stelle) und ersetzt das grobe Netz durch die feine Fassung: Jeder feine Punkt
übernimmt die Gewichte der 4 nächsten groben Punkte (mittlerer Abstand 4 bis 6 mm, beide Figuren schauen nach +z,
keine Drehung nötig). Ergebnis: `modelle/anfuehrer-80k.glb`, `-250k.glb`, `-600k.glb` (2,2 / 4,5 / 7,9 MB) mit
Skelett. Fehlende Bewegungs-Dateien werden ausgelassen.

**Alle sechs Bewegungen sind da (27.11., Mixamo liefert 24 Bilder pro Sekunde):**
| Name im Spiel | Mixamo-Datei in `eingang/mixamo/anfuehrer/` | Schnitt | Besonderes |
| --- | --- | --- | --- |
| `steh` | `breathing-idle` (Breathing Idle, mit Figur) | ganz, 9,9 s | – |
| `lauf` | `running` (Running, In Place) | ganz, 0,67 s | – |
| `schlag1` | `attack-downward` (Standing Melee Attack Downward) | 0,5–1,2 s | Treffer 0,33 s nach Beginn |
| `schlag2` | `attack-horizontal` (Standing Melee Attack Horizontal) | 0,55–1,25 s | Treffer 0,33 s nach Beginn |
| `schrei` | `battlecry` (Standing Taunt Battlecry) | 0,1–2,2 s | `nur: 'oben'`: nur Oberkörper, Arme, Kopf |
| `tod` | `walking-to-dying` (Walking To Dying, statt „Dying“) | 1,0–2,6 s | `ort: 'start'`: fällt von der Stelle aus etwa 1,2 m nach vorn |

Wie eine Bewegung verläuft, zeigt `werkzeug/ana-anim.mjs <datei.glb>` (Lage von Hüfte, Kopf, Händen, Füßen je Bild)
oder die Ansichts-Seite mit `?bewegung=…&zeit=…`.

**Im Probekampf (`js/spiel.js`):** `AUSSEHEN.anfuehrer` zeigt auf `modelle/anfuehrer-<Feinheit>.glb` mit `eigen: true`
(die Figur behält ihr eigenes Material samt Normal- und Rauheits-Karte; das Umgebungslicht aus `js/licht.js` wirkt nur
auf solche Figuren), `lauf: 4.0` (Tempo, bei dem die Lauf-Bewegung in echter Geschwindigkeit passt) und `tod: 1.3`
(Dauer des Fallens). Die Hiebe wechseln sich ab (`schlag1`, `schlag2`). Beim Kriegsschrei legt `rufe()` die
Schrei-Bewegung mit hohem Gewicht über das, was die Figur gerade tut: Die Beine laufen oder stehen weiter.
**Feinheit: 250k, vom User am 29.11. so entschieden („Feinheiten 250000“, vermutlich für alle Figuren; auf dem Handy messen)** (`FEINHEIT`, umschaltbar mit `?figur=80k|250k|600k`).

## Weitere Figuren: der Axtkämpfer (in Arbeit seit 28.11.)
Erstes Modell aus [`FIGUREN.md`](FIGUREN.md), vom User in der **Tripo-App am Handy** erzeugt und als Drive-Link
geschickt: 1,96 Mio. Dreiecke, Farbe/ORM/Normal in 4K, mit gltfpack gepackt nur 17 MB. Weil die Datei unter der
GitHub-Grenze liegt, wird **das Original selbst** aufgehoben (`eingang/axtkaempfer-original.glb`), kein Master.

**Die App liefert anders als die Web-Seite:** Die Figur schaut nach +x (Arme entlang z) und hat die Mitte im
Ursprung. `werkzeug/figur-stufen.mjs` gleicht das seit 28.11. aus: Blickrichtung erkennen (Arme = breitere
waagerechte Achse, vorn = wohin die Fußspitzen zeigen), um y drehen, Füße auf y = 0. Vorgeben mit `--dreh=<Grad>`.
Ein Master entsteht nur noch, wenn das Original über 90 MB hat (oder mit `--master`). **Jede neue Figur zuerst
ansehen** und dem User die Bilder mit einem ehrlichen Urteil schicken (gut / nur in Ordnung / neu erzeugen, verglichen
mit dem Anführer): Bei Fehlern kann er neu erzeugen, solange das Abo läuft. Dafür die Fassungen kurz nach
`modelle/_probe/` legen, Prüf-Server starten und
`NODE_PATH=$(npm root -g) node figur-bilder.cjs modelle/_probe/<name>-600k.glb <zielordner> <name>` aufrufen (macht
alle Ansichten, Ausschnitte von Händen, Beinen und Rücken und eine Collage); `_probe` vor dem Commit wieder entfernen.
Die Werkzeuge brauchen ihre Pakete (`@gltf-transform/*`, `meshoptimizer`, `sharp`, `fbx2gltf`): in einem Ordner im
Scratchpad installieren und die Werkzeuge dorthin kopieren.

**Ablauf je Figur, vom User am 28.11. freigegeben:** Er schickt die GLB (direkt im Chat, 18 MB gingen, oder als
Drive-Link; Links auf die Tripo-Seite sind gesperrt). Ansehen und urteilen, Original nach `eingang/<name>-original.glb`,
ZIP für Mixamo nach `eingang/<name>-fuer-mixamo.zip` und an ihn, Notizen, Tests, Commit. Einbau ins Spiel erst, wenn
die Mixamo-Bewegungen da sind. In der Tripo-App muss der **Diamant** gewählt sein (fein, mit Farbe); das **Gitter**
liefert ein grobes graues Netz, das wir nicht brauchen können (ist ihm am 28.11. bei drei Figuren passiert).

Stand: Figur geprüft und in Ordnung, drei Feinheiten ohne Skelett gebaut (1,0 / 2,5 / 4,9 MB, nicht im Repo, in
einer Minute neu gebaut), ZIP für Mixamo (`eingang/axtkaempfer-fuer-mixamo.zip`, 180 cm) an den User geschickt.
Er lädt fünf Bewegungen (Breathing Idle „With Skin“, Running In Place, Standing Melee Attack Downward, Standing
Melee Attack Horizontal, Walking To Dying) und schickt sie im Chat; sie kommen nach `eingang/mixamo/axtkaempfer/`.

**Eingebaut am 4.12.:** Der User schickte die fünf Bewegungen (erkannt an `axtkaempfer.jpg` in der FBX). Gleiche Zeiten
wie beim Anführer, deshalb baut `werkzeug/baue-anfuehrer.mjs` auch ihn (fehlende Bewegungen wie `schrei` lässt es aus).
`modelle/axtkaempfer-80k.glb` (1,5 MB) und `-250k.glb` (3,2 MB), FBX in Unleashed2 `vorlagen/mixamo/axtkaempfer/`.
Einfache Axt `modelle/axt-einfach-10k/30k/100k.glb` (aus `axt-einfach-master.glb`, `--art=waffe`), `WAFFEN.axtEinfach`
(anteil 0,34). Im Raubzug `AUSSEHEN.axt`: eigene Figur, Höhe 2,2, `lauf` 3,5, Vorgabe 80k (`FEINHEIT_AXT`, `?figur=`
schaltet um), im Dorf läuft er statt eines Platzhalters herum, `figur.html?wer=axtkaempfer`.
**Ebenfalls am 4.12.:** Schildträger (`AUSSEHEN.schild`: eigene Figur, Höhe 2,3, Axt rechts, `rundschild` links über
`haengeAn(…, 'Left')` mit `art: 'schild'`, `kehre: true` = bemalte Seite außen), Draugr (ohne Waffe, wie im Prompt) und
Frostriese (`keule`) als `modelle/<name>-80k/250k.glb`; Draugr und Frostriese sind noch nicht im Spiel, nur auf
`figur.html?wer=draugr|frostriese`. Schildträger und Frostriese haben bei Mixamo nur einen Finger-Knochen je Hand
(„Fäustling“): `haengeAn` nimmt dann die Fingerlage, die bei allen vollen Mixamo-Händen gleich ist. Erkennen, welche
Figur der User schickt: Textur-Name in der Breathing-Idle-FBX (`grep -a .jpg`). Danach Hauptmann (`figur.html?wer=hauptmann`, mit dem Schwert 1.9 als Vorschlag, `WAFFEN.schwert`; an den Beinschienen stehen kleine Zacken ab: das sind die Riemen-Enden im Modell selbst, Glätten am 5.12. verbeulte die Knie und ist zurückgenommen; seit 5.12. Gegner ab Dorf 4).
**Dorfwache (5.12.):** mit den Schwert-Bewegungen „Sword And Shield Slash/Attack“ aus Mixamo; eigene Schnitte in
`schnitte.json` im Bewegungs-Ordner (liest `baue-anfuehrer.mjs` statt der Tabelle `TEILE`). Im Raubzug `AUSSEHEN.wache`,
80k, Schwert 1.9 (`neige` 1,1 passt hier: hängt beim Stehen nach unten, Hieb von oben, Stoß nach vorn).
**Bogenschützin (5.12.):** im Raubzug `AUSSEHEN.bogen` (80k), Bogen 1.8 links (`links: 'bogen'`, `WAFFEN.bogen`, früher hieß
das Feld `schild`). Bewegung „Standing Draw Arrow“ (1 s: Pfeil aus dem Köcher, auflegen, spannen, endet gespannt) ist
`schlag1`; mit `schuss: true` läuft sie nach jedem Schuss über 0,85 × Takt und bleibt gespannt bis zum nächsten. Das
Pfeil-Ereignis trägt die `id` der Schützin, der Pfeil startet am Bogen. Noch kein Pfeil auf der Sehne sichtbar.
**Ansichts-Seite (5.12.):** Berserker (einfache Axt), Speerträger (Speer, Schaft mit `werkzeug/speer-strecken.mjs`
×5 gestreckt; Hiebe sind noch die Axt-Hiebe), Schildmaid (Schwert, Rundschild), feindlicher Bogenschütze (Bogen).
Seherin, Fürst, Hauptmann (neu): Mixamo-Auto-Rigger scheitert („Unknown error“).
**Fremdes Skelett (5.12.), Seherin und Fürst:** Der User lädt ihre Bewegungen **auf der Schildmaid** (Textur in der FBX
heißt dann `schildmaid.jpg`!). `baue-anfuehrer.mjs` bringt die feine Figur ohnehin auf die Größe der groben und nimmt
die Gewichte der nächsten groben Punkte; die Maße passen (Hüfte 0,51, Kopf 0,87, Hände ±0,22–0,24 der Höhe). Punkte
werden jetzt bis 45 cm weit gesucht (vorher 18 cm: Umhang-Punkte bekamen nur die Hüfte und zogen sich zu Spitzen).
Seherin: Standing 1H Magic Attack 01 (`schlag1`, 0,62–1,32 s), Stab `WAFFEN.stab` (`neige` −1,1: Schädel immer oben).
Fürst: Schwert-Bewegungen wie die Dorfwache. Beide nur auf der Ansichts-Seite.
Auf demselben Weg neu gebaut (5.12.): **Hauptmann** (Schwert-Hiebe statt Axt-Hiebe) und **Speerträger** (nur der Stoß
nach vorn aus „Sword And Shield Attack“ als `schlag1`, Speer `neige` −1,0: Spitze immer nach vorn oben).
Vorher geplant: 
1. `werkzeug/baue-anfuehrer.mjs` wird `baue-figur.mjs`: Aufruf `<figur> <ordner mit Mixamo-GLB> <feine Fassung.glb>
   <ziel.glb>`, Schnitt-Tabelle je Figur. Schnitte für den Axtkämpfer mit `ana-anim.mjs` neu messen (Treffer 0,33 s
   nach Beginn), ohne `schrei`.
2. `modelle/axtkaempfer-80k.glb`, `-250k.glb`, `-600k.glb`.
3. `js/spiel.js`: `AUSSEHEN.axt` auf die eigene Figur (`eigen: true`, `lauf`, `tod`, Höhe etwa 2,1). Feinheit je
   Figur mit Vorgabe: **vorläufig Axtkämpfer 80k, Anführer 250k**, `?figur=` schaltet alle um. Der User entscheidet.
4. `figur.html`: Auswahl der Figur (`?wer=anfuehrer|axtkaempfer`), Überschrift und Fassungen je Figur.
5. `tests/raubzug.test.cjs`: Axtkämpfer ist die eigene Figur mit fünf Bewegungen; Ansichts-Seite für beide.

## Bogenschützin (in Arbeit seit 28.11.)
Zweites Modell aus der Liste: 1,93 Mio. Dreiecke, 4K, 19 MB (`eingang/bogenschuetzin-original.glb`). **Gut**, klar
besser als der Axtkämpfer: Umhang mit Kapuze, Lederweste, Armschienen, Köcher mit Pfeilen und Zopf sind sauber, das
Gesicht ist scharf, die Finger einzeln. Zu erwarten: Der Umhang liegt über den Oberarmen und wird sich beim Heben
der Arme (Bogenschuss) verziehen; der Zopf liegt auf der Brust und der Köcher am Rücken, beide bewegen sich mit dem
Oberkörper. Nach Mixamo am Bild prüfen. ZIP für Mixamo (`eingang/bogenschuetzin-fuer-mixamo.zip`, 170 cm) ist beim
User. Bewegungen: Breathing Idle („With Skin“), Running (In Place), **ein Bogenschuss**, Walking To Dying. Den Namen
des Bogenschusses in Mixamo konnte ich nicht nachschlagen (aus dem Gedächtnis: „Shooting Arrow“; Suche „arrow“,
Ausholen und Schuss in einer Bewegung). Im Spiel ist sie der Typ `bogen`; der Schuss wird `schlag1`, der Pfeil
fliegt los, wenn die Sehne losgelassen wird (Schnitt mit `ana-anim.mjs` messen). Der Bogen kommt als eigenes Modell
(1.8) an die linke Hand.

## Schildträger und Dorfwache (in Arbeit seit 28.11.)
- **Schildträger:** sehr gut, die beste Figur nach dem Anführer (Helm mit Nieten, Kettenhemd, geflochtener Bart,
  Armschienen). Kam als Drive-Link in einem **anderen Export**: von der Tripo-Web-Seite, 61 MB ungepackt, Texturen nur
  2048 Pixel (ganz nah wirkt das Kettenhemd etwas grob, von oben nicht zu sehen). Dieser Export legt an harten Kanten
  Punkte doppelt an (90.000, nur die Normale unterscheidet sich); das sperrte das Vereinfachen bei 138.000 Dreiecken.
  `figur-stufen.mjs` legt solche Punkte jetzt zusammen (gleicher Ort und gleiche Textur-Koordinate, Normalen
  gemittelt) und nimmt nie eine größere Textur als die Vorlage. Im Repo liegt statt des Originals ein **gepackter
  Master mit allen Dreiecken** (`eingang/schildtraeger-master.glb`, 15 MB; Regel: Master ab 30 MB Original).
  ZIP für Mixamo 185 cm.
- **Dorfwache (Gegner):** gut (roter Steppwams, Eisenhut, Gürteltasche, Gesicht und Hände in Ordnung). Ganz nah
  hängt vor der Nase ein heller Streifen am Helm, das sieht etwas seltsam aus. Original 18 MB
  (`eingang/dorfwache-original.glb`), ZIP für Mixamo 178 cm.
- Beide brauchen dieselben fünf Bewegungen wie der Axtkämpfer. Im Spiel sind es die Typen `schild` und `wache`.

**Platz:** Je Figur etwa 17 MB Original und 15 MB für drei Feinheiten. GitHub Pages liefert alles auf `main` aus und
erlaubt höchstens 1 GB. Für die Figuren des Raubzugs reicht das; bei allen 37 Modellen nicht. Sobald der User die
Feinheit gewählt hat, die übrigen Fassungen entfernen, und für die Originale einen Vorschlag machen.

## Waffen: die Axt des Anführers (seit 29.11. in seiner Hand)
Erste Waffe aus Tripo (1.5): 1,93 Mio. Dreiecke, 4K, **gut** (Knotenmuster auf der Klinge scharf, Lederwicklung,
Eisenkappe). Original `eingang/axt-anfuehrer-original.glb` (22 MB).
- **Werkzeug:** `figur-stufen.mjs … --art=waffe` richtet Waffen selbst aus: lange Achse nach oben, das breitere Ende
  (Klinge) oben, Klinge nach +z (Richtung, in der der Kopf am weitesten von der Linie des Schafts absteht; der Schaft
  ist oft leicht schräg), Griff mittig auf y = 0. Fassungen 100k/30k/10k, keine Hilfsfigur. Zwischen 100k und 30k ist
  selbst ganz nah kaum ein Unterschied. `--art=gebaeude` (für später): nur auf den Boden und mittig, 300k/100k/30k.
- **In der Hand:** `js/waffen.js` `haengeAn(figur, vorlage, WAFFEN[name], hoehe)` hängt die Waffe an `RightHand`:
  Schaft quer durch die Faust (`RightHandPinky1 → RightHandIndex1`), Klinge in Richtung der Finger (`Middle1`), Faust
  bei `griff` = 0,16 der Länge, Länge `anteil` = 0,38 × Körpergröße, `neige` = 0,45 (Kopf kippt zu den
  Fingerspitzen; ohne Neigung hält er die Axt im Stehen steif waagerecht nach vorn). Geprüft in allen sechs
  Bewegungen: Stehen (hängt locker), Laufen (aufrecht), beide Hiebe, Schrei, Fallen. Im Probekampf leuchtet die Axt
  beim Kriegsschrei mit (`s.mats`). **Vorläufig 30k**, umschaltbar mit `?waffe=`; der User entscheidet.
- Bilder je Haltung: `werkzeug/figur-posen.cjs` (Ansichts-Seite mit `?bewegung=…&zeit=…&dreh=…&still`).

**Schwert (1.9, seit 29.11. da):** gut, schlicht wie verlangt (Hohlkehle, Lederwicklung mit Schnur, runder Knauf).
`figur-stufen.mjs --art=schwert`: Bei Schwertern ist das breite Ende (Parierstange) unten, deshalb eine eigene Regel:
die breiteste Stelle kommt nach unten, die Schneiden zeigen nach ±z, Griff mittig auf y = 0. Für die Dorfwache.

**Langhaus (1.10, seit 29.11. da):** sehr gut (Schindeldach mit Moos, Drachenköpfe an den Giebeln, Doppeltür mit zwei
bemalten Schilden, Steinsockel, Rauchhäuschen). Kein „umgedrehtes Boot“, eher eine Halle mit Quergiebel; passt.
`figur-stufen.mjs --art=gebaeude` (300k/100k/30k): Selbst ganz nah ist 30k fast so gut wie 300k. Ansehen auf
`figur.html?datei=…&hoehe=0.62` (neuer Schalter `?hoehe=` für breite Dinge). Ersetzt im Probekampf den Platzhalter
(`baueBau` in `js/spiel.js`, Grundfläche aus `BAUTEN.langhaus`); Einbau noch offen.

**Hütte (1.11) und Vorratshaus (1.12), seit 29.11. da** (beide per Drive-Link, Web-Export mit 2K-Texturen, im Repo
als gepackte Master): Das **Vorratshaus ist sehr gut** (auf Pfosten, Schindeldach, Tür mit Eisenbeschlägen, Treppe,
Fässer und Säcke; selbst 30k ist ganz nah sauber). Die **Hütte ist gut** (Strohdach, Flechtwände, Brennholz,
Steinsockel), aber der verlangte „dünne Rauch aus dem Dach“ ist ein **fester grauer Bogen** geworden, der aus dem
Rauchloch ragt. Vorschlag an den User: behalten (von oben klein), neu erzeugen ohne Rauch, oder ich versuche, den Bogen
herauszuschneiden. Er entscheidet. Lehre für alle Prompts: **keinen Rauch, kein Feuer, keine Flüssigkeit** verlangen,
Tripo macht daraus feste Körper. Beide stehen auf einer quadratischen Erdplatte; beim Einbau in den Boden einlassen
oder abschneiden.

**Wachturm (1.13) und Langschiff (1.14), seit 29.11. da, beide sehr gut.** Wachturm: Leiter, Plattform mit Brüstung,
Schindeldach, Signalhorn, Steinfüße (neben einem Fuß liegt eine flache helle Platte, kaum zu sehen). Langschiff:
Drachenkopf, eingerollter Achtersteven, Schilde an der Seite, gerefftes rot-weißes Segel, Takelage; liegt auf dem
Kiel, keine Erdplatte. Damit ist **Gruppe 1 bis auf die einfache Axt (1.6) da**; Bogen und Hütte wartet auf seine
Entscheidung.

**Gruppe 3 (spätere Etappen), seit 29.11. da:** Speerträger (gut), Berserker (sehr gut; die Tätowierungen auf der Brust
sind helle erhabene Muster statt dunkelblauer Farbe), Seherin (sehr gut), feindlicher Bogenschütze (gut), feindlicher
Hauptmann (sehr gut), feindlicher Fürst (sehr gut). ZIPs für Mixamo hat er. **Achtung beim Rig:** Seherin (langes
Kleid, Federumhang an den Armen) und Fürst (langer Mantel) werden sich beim Laufen und bei Armbewegungen verziehen;
Mixamo kann Stoff nicht frei schwingen lassen. Am Bild prüfen; notfalls Bewegungen mit wenig Beinarbeit wählen.
Die Figuren werden erst gebraucht, wenn er Feldschlachten oder weitere Inseln beschließt.

**Zweiter Stapel (29.11.): Gruppe 2 bis 4 fast vollständig.**
- Draugr (sehr gut), Frostriese (sehr gut; Glatze und geflochtener Eisbart, durch die blaue Eishaut keine Ähnlichkeit
  mit bekannten Figuren, dem User trotzdem gesagt), Seeschlange (sehr gut), Drache (gut; Flügel nur halb gespreizt).
  **Drache und Seeschlange kann Mixamo nicht.** Für Bewegung bräuchten sie ein Skelett aus Tripo („Rig“, nur solange
  sein Abo läuft) oder einfache Bewegungen im Code. Er entscheidet.
- Schmiede (sehr gut), Methalle (sehr gut; geschnitzter Türrahmen, Trinkhörner, Bänke, Fässer), Trainingsplatz (gut).
- Stab der Seherin (sehr gut; Rabenschädel, Federn, Bernstein). Speer: Spitze gut, aber der **Schaft ist viel zu kurz**
  (die Spitze ist fast halb so lang wie der ganze Speer). Vorschlag: den glatten Schaft beim Bauen der Fassungen
  strecken (alle Punkte unterhalb der Lederbindung in y dehnen), statt neu zu erzeugen.
- ZIPs für Mixamo: Draugr 180 cm, Frostriese 220 cm.
- **Platz:** `eingang/` hat jetzt 516 MB. Ihm noch einmal vorschlagen, die Vorlagen auf einen eigenen Zweig zu legen.

**Dritter Stapel (29.11.), Gruppe 2:** Runenstein, Holzfällerlager, Fischerhütte, Werft (alle sehr gut), Eisenmine
(gut bis sehr gut; von hinten nur Fels), Palisade (gut, aber eher ein Zaun: Lücken zwischen den Pfählen statt einer
dichten Wand). Es fehlen nur noch 2.10 Tor, 1.6 einfache Axt und 3.3 Schildmaid. **Platz:** `eingang/` 636 MB,
`.git` 660 MB; mit den Spiel-Fassungen aller Figuren wird die 1-GB-Grenze von GitHub Pages überschritten. Ihm die
Wahl vorgelegt (Abschnitt in `../UEBERGABE.md`).

**Bogen, Entscheidung (29.11.):** Ein zweiter Versuch ohne Sehne wurde in Tripo ein dicker Keil mit Loch (dünne
Dinge kann Tripo nicht). Der User behält den ersten Bogen und fragte, ob ich die Sehne dünner machen kann:
`figur-stufen.mjs --art=bogen --sehne=0.2` zieht sie auf ein Fünftel ihres Querschnitts zusammen. Erkannt wird sie an
der Lücke zum Wurfarm (je Höhen-Scheibe die größte Lücke in z) und, wo sie an den Spitzen anliegt, an ihren
zusammenhängenden Netz-Stücken (Stücke, die im freien Teil zu über 80 % Sehne sind, zählen ganz). Die Mittellinie wird
zwischen den Scheiben stetig eingeblendet (sonst Treppen). Ergebnis: dünne Schnur mit erhaltener Wicklung, an der
oberen Spitze ein winziger Rest. Original jetzt in `eingang/bogen-original.glb`. Die Sichel-Form bleibt.

**Bogen (1.8, erste Fassung 29.11.):** nur in Ordnung. Holz, Lederwicklung und Wicklungen an den Spitzen sind sauber,
aber die Form stimmt nicht: Die Wurfarme sind von der Seite sehr tief (wie eine Sichel), von vorn dünn, also genau
umgekehrt wie bei einem echten Bogen; die **Sehne ist ein dickes flaches Band** mit Wicklung, so dick wie ein
Wurfarm. Tripo kann dünne Sehnen offenbar nicht. Vorschlag an den User: neu erzeugen **ohne Sehne** (Prompt unten in
`FIGUREN.md`, 1.8 neu) und die Sehne im Spiel als dünne Linie zwischen den Spitzen zeichnen; dann lässt sie sich
beim Schuss auch nach hinten ziehen. Er entscheidet. Die Datei liegt nur im Scratchpad und in seinen Uploads, nicht
im Repo, bis er entschieden hat. `figur-stufen.mjs --art=bogen`: lange Achse nach oben, Krümmung nach z, Sehne hinten
(die Spitzen liegen auf der Seite der Sehne), Griff in der Mitte im Ursprung. 30k und 100k sehen gleich aus.

**Rundschild (1.7, seit 29.11. da):** gut (Planken hell und dunkel geviertelt, Buckel mit Nieten, Rand mit Klammern,
hinten Eisenkreuz und Griffplatte). Original `eingang/rundschild-original.glb`. `figur-stufen.mjs --art=schild` stellt
ihn aufrecht, Buckel nach +z, Mitte im Ursprung. **Anders als bei der Axt** sind die vielen Kratzer echte Form, keine
Farbe: Mit 30.000 Flächen werden sie ganz nah fleckig, mit 100.000 bleiben sie sauber (die 10k-Fassung kommt nur auf
16.000). Von oben im Raubzug sieht man das nicht. Er kommt an den **linken Unterarm** des Schildträgers, sobald dessen
Mixamo-Bewegungen da sind; die Lage dafür in `js/waffen.js` neu einstellen (nicht quer durch die Faust wie die Axt,
sondern Griff in der Faust, Scheibe vor dem Unterarm).

**Nächste Schritte:** (1) Mixamo-Dateien des Axtkämpfers einbauen (oben). (2) Der User wählt die Feinheit auf
`figur.html`. (3) Die übrigen Waffen an die Hand: einfache Axt (Axtkämpfer), Schwert (Wache), Rundschild an die
**linke** Hand (Schildträger), Bogen an die linke Hand (Bogenschützin); dafür in `WAFFEN` je Eintrag `seite` und
für Schild und Bogen eigene Lage am Bild einstellen. (4) Die übrigen Krieger, Waffen
und Gebäude: alle Bild-Prompts stehen in [`FIGUREN.md`](FIGUREN.md), nach Dringlichkeit geordnet. **Das Tripo-Abo
des Users läuft bald aus**, er erzeugt die Modelle jetzt auf Vorrat; Mixamo ist nicht eilig.

## Arbeitsweise
- Vor jedem Commit: `node vikings/tests/sim.test.mjs`, dann im Repo-Ordner `python3 -m http.server 8766` im
  Hintergrund und `node vikings/tests/raubzug.test.cjs` (etwa 40 Minuten, im Hintergrund mit langer Zeitgrenze) sowie
  `node vikings/tests/konto.test.cjs` (Konto, Bildschärfe, Dorf 7; etwa 10 Minuten).
  `node vikings/tests/ziel.test.mjs`, `node vikings/tests/bots.test.mjs`, `node vikings/tests/pruefung.test.mjs` und `node vikings/tests/dorfserver.test.mjs`, `node vikings/tests/einfuehrung.test.mjs` (ohne Browser), `node vikings/tests/einfuehrung.test.cjs` (Tipps, etwa 5 Minuten), `node vikings/tests/nachladen.test.cjs` (zweiter Versuch beim Laden, etwa 3 Minuten) und `node vikings/tests/ueberfall.test.cjs` (Überfälle, etwa 15 Minuten).
  `node vikings/tests/clan.test.cjs` (Clans, etwa 4 Minuten), bei Änderungen an `supabase/` `bash vikings/tests/datenbank.test.sh` und `DENO=<deno> bash vikings/tests/funktion.test.sh`. Bilder in `tests/screenshots/` ansehen.
  Das alte Spiel muss grün bleiben: `node tests/sim.test.js`.
- Nach grünen Tests auf `main` pushen; GitHub Pages liefert `main` aus. Danach prüfen, dass der Link antwortet.
- Nach jeder größeren Änderung diese Datei und `../UEBERGABE.md` nachführen.

## Gebäude bis Stufe 10 (seit 22.12., Plan vom User bestätigt; erscheint mit Version 1.1)
- **Regeln:** `MAX_STUFE` 10 in `js/wirtschaft.js`; Stufe 1–3 unverändert, Kosten ab 4 je Stufe × 1,5, Bauzeit seit 26.12. 2/4/8/16/24/36/48 Std. (`REGELN` 9, Wunsch des Users: „Langsamer“; vorher halb so lang; Sofort-Gold blieb bei 40 je Stunde, Stufe 10 also 2.000)
  `goldFuerSofort`: 2 Gold je Minute, ab der zweiten Stunde 40 je Stunde. Kaserne ab 4: +5 % Leben und Schaden je Stufe nur für ihre vier Krieger.
  Dritter Wachturm ab Stufe 6 (`hoechstens` in `js/dorfplan.js`).
- **Gegner wachsen mit:** `kampfkraft(stand)` (3…10, Mittel aus Schmiede, Trainingsplatz, Kaserne) → `staerkerDorf`, `staerkereSchlacht`
  in `js/sim.js`. Der Server merkt sich `kraft` bei `kampfStart` und rechnet damit nach; `js/spiel.js` benutzt `KRAFT`.
  Bis 3 genau wie vorher. Werte gemessen mit gemischter **und** vorgeschlagener Truppe (`tests/stufen.test.mjs`).
- **`REGELN` 4:** App 1.0 (Fassung < 4) bekommt `kraft` 3 und Gegner-Dörfer höchstens auf Stufe 3; ein eigenes Dorf über 3 bittet dort um
  das Update. `server.netz.veraltet` zeigt ab 1.1 einen Hinweis (12 s, einmal je Laden).
- **Aussehen:** eigene Modelle auf 1, 2, 3, 4, 7, 10 (`modellStufe`); 5/6 und 8/9 bekommen Schmuck aus `js/schmuck.js`
  (`modelle/dorf/teil-*.glb`). Diese Datei baut `werkzeug/stufen/schmuck-bauen.cjs` (misst die Wand mit Strahlen), Bilder:
  `stufenbild.cjs` (Reihen je Gebäude), `dorfbild.cjs` (ganzes Dorf). Fackeln teilen ein Flammen-Material (`flackere`). Im Kampf kein Schmuck.
- **`keinMetall`** (`js/nachladen.js`): Tripo-Modelle ohne Metall-Karte gelten in der Datei als ganz aus Metall und wurden fast schwarz.
- Ganzes Dorf auf Stufe 9: 211 MB Grafikspeicher, etwa 1 Mio. Dreiecke (Stufe 3: 0,68 Mio.). Auf einem echten Handy nicht geprüft.

## Startbild, Anmeldung und Begrüßung (seit 22.12., Wunsch des Users: „erst ein Ladebildschirm … das Onboarding ist nicht schön“)
- **`#lade` in `dorf.html`** ist das Startbild (`bilder/start.webp`, Titel per CSS, Balken mit Prozent). `start` / `pruefeStart` in
  `js/dorf.js`: es bleibt, bis Modelle, Bilder (`THREE.DefaultLoadingManager`) und der erste Stand vom Server samt dessen Häusern da sind;
  antwortet der Server nicht, nach 12 s trotzdem weiter. In Prüfungen (`navigator.webdriver`) sofort weg, außer mit `?startbild`.
- **Ohne Anmeldung** liegt alles auf dem Startbild (`body.imStart`): `zeigeKonto('start')` (zwei Knöpfe `#kStartNeu`, `#kStartAn`), `'neu'`
  (Schritt 1: Name, gleich mit `nameFrei` geprüft), `'neu2'` (E-Mail, Passwort), `'an'`. Die 3D-Szene ruht dahinter.
- Begrüßung „Willkommen, Jarl!“: Klasse `gruss`, gemalter Anführer groß links.
- **Bild:** seit 22.12. vom User mit Muse gemalt (2000 × 843, unverändert). Ausschnitt `25% 60%`, Schriftzug nur so breit, dass die Axt des
  Anführers frei bleibt (geprüft bei 640 × 360, 844 × 390, 932 × 430). Neues Bild unter gleichem Namen → `FASSUNG` in `sw.js` hochzählen.
- Prüfung: `konto.test.cjs` (Schritte, Abschnitt „Startbild“, Bild 64), `clan`, `ueberfall`, `einfuehrung`.
- **Leiste im Dorf (seit 22.12. abends, Wunsch des Users: „das stern mit level sieht nicht schön aus, auch das einstellungssymbol“):** `#oben` ist ein Schild mit dem
  Kopf des Anführers, Name, Level im gemalten Abzeichen, Trinkhorn mit Ruhm und Clan in eigener Zeile;
  `#roh` steht rechtsbündig. `#einst`, `#clanKnopf`, `#shopKnopf`, Aufgabenleiste und Shop-Titel nutzen die gemalten Zeichen des Users (Muse): `bilder/zeichen/`, gebaut mit
  `python3 werkzeug/zeichen-bilder.py <bild>` (grüner Grund, 3 × 2). Neues Bild unter gleichem Namen → `FASSUNG` hochzählen. Die Bedien-Zeile `#hinweis` blendet sich nach 12 s aus.
- **Bauen im Shop (seit 22.12. abends, Wunsch des Users: „die gebäude die man noch nicht hat, sollen im shop erwerbbar sein … dann kann der bauen button verschwinden“):**
  `#bauen` und `zeigeBauListe` gibt es nicht mehr. `zeigeShop(reiter)` in `js/dorf.js` mit Reitern haus / mauer / schmuck (für Rohstoffe, `bauKarten`, überall) und gold
  (Bauarbeiter, dazu nur in der App Gold und Kisten für Geld); `#shopKnopf` ist deshalb immer zu sehen. Gebäude, die stehen oder gebaut werden, fehlen im Shop, ausgebaut wird
  am Gebäude selbst. `#baut`, Gold-Anzeige und „Mehr Bauarbeiter“ öffnen den Reiter gold. Aussehen: von
  Muse gemalte Tafel, Karten, Knöpfe, Gebäude und Pakete des Users (seine Reaktion auf die erste Fassung mit dunkelblauen Kästen und Emojis: „sieht schrecklich aus“).
  `bilder/shop/*.webp` baut `python3 werkzeug/shop-bilder.py <tafel> <bauteile> <gebaeude> <schmuck> <pakete>` (grüner Grund); Tafel, Karten und Plaketten sind
  dehnbare Rahmen (`border-image`, Schnittlinien im CSS von `dorf.html`, `--m` = Maßstab der Tafel), `karte-gold` für das größte Paket. Alles passt bei 640 × 360 und 844 × 390 ohne Wischen. Tipps und Hinweise zeigen auf den Shop.

## Wofür Gold da ist (seit 22.12. abends, Wunsch des Users: „Ja bau beides aus“ und „Gold für den erstmaligen Bau, Weiterbau ohne Gold“)
Alle Preise sind mein Vorschlag. `REGELN` 5.
- **Erster Bau:** `ERSTBAU_GOLD` (`js/wirtschaft.js`) legt Gold auf `kosten[1]`; Wachturm auch je weiterem Stück (`stueck` in `js/dorfplan.js`). Ausbau nie Gold.
  Immer `preisFuer(stand, geb, stufe)` statt `kosten` benutzen: Die vier Ersten Schritte kosten höchstens das vorhandene Gold, damit niemand steckenbleibt
  (ohne Vorratshaus kein Raubzug, ohne Raubzug kein Gold). Das Startgold 50 reicht genau für sie.
- **Auffüllen:** Aktion `auffuellen { geb }` oder `{ art }`; `FUER_1_GOLD` 10 Holz / 8 Lehm / 4 Eisen. Geht nur, wenn danach auch das Gold für den Bau reicht
  (`kannFuellen`). Dorf: Knopf `#fFuellen` im Fenster des Gebäudes, im Shop fragt `baueNeu` nach (rotes „+ n“ auf der Karte).
- **Schmuck für Gold:** `BAUARTEN` mit `gold`: Kriegsbanner 80, Brunnen 150, Goldener Drache 600. `stand.besitz[art]` zählt Gekauftes, Wegräumen und wieder
  Aufstellen ist frei. Keine Wirkung im Kampf. Modelle ohne neue Tripo-Kosten: `werkzeug/goldschmuck.mjs` (Brunnen des Users, vergoldeter `drache-60k`,
  `teil-banner`), Shop-Bilder `werkzeug/shop-bild-3d.cjs`. Netze brauchen einen Index, sonst stürzt `schatten()` ab.
- **Ältere Apps** (Regeln < 5) kennen weder das Gold noch den Schmuck: `ohneGold` (nur während `fuehreAus`) erlässt es, `fuerAlte` blendet den Schmuck aus.
- Prüfungen: `dorfserver.test.mjs` letzter Abschnitt, `shop.test.cjs` (Bilder 65, 66).

## Modus „Dorf anpassen“ (seit 22.12. nachts, Wunsch des Users: „ein modi, dorf anpassen, damit alles dort individuell angepasst werden kann“)
Knopf `#anpassKnopf` (gemalter Hammer) unter dem Shop. `js/dorf.js`: `anpassen` = `{ zurueck, geaendert }` oder null, `starteAnpassen`, `beendeAnpassen`, `waehleOderHole`
(Tipp wählt aus oder holt hin), `speichereSetz` (nach Loslassen, Tippen, Drehen sofort `verschieben` an den Server), `nimmZurueck`, `zeigeLeiste` (welche Knöpfe in `#setz`
stehen, auch beim normalen Setzen). Steht etwas auf Rot, wird nichts gespeichert und es springt beim Abwählen zurück. Wegräumen nur Schmuck und Palisade (ohne Rückgängig).
„Schmuck“ öffnet den Shop, danach geht es im Modus weiter. Wege und Gras werden erst bei „Fertig“ neu gerechnet. Keine neuen Regeln für den Server.
Prüfung `tests/anpassen.test.cjs` (etwa 1 Minute, Bilder 67–69).
Dazu: `registriere` in `js/konto.js` erkennt eine schon benutzte E-Mail an der leeren Liste `identities` (Supabase meldet sonst „ok“ und schickt keine Mail).

## Größere Insel (seit 23.12., Wunsch des Users: „die insel könnte ruhig größer sein“)
`RASTER` 80 × 80 Felder (x −40…40, z −55…25) statt 56 × 56; vorn bleibt die Küste, alte Dörfer stehen unverändert (Verschiebung um ganze Felder). `js/dorf.js`: Boden `B` 330 m,
`INSEL` Mitte z −40, Halbmesser 99, flach auf dem ganzen `LAND`, mehr Gras und Bäume, Schatten- und Nebelbereich mitgewachsen. Zwei Finger zoomen **und schieben** (`schiebeKamera`).
Gehört zu `REGELN` 5. Gemessen: weit verteiltes Dorf 1,1 Runen, mittel verteilt (so weit wie früher möglich) 1,0. Ältere Abschnitte mit 56 × 56 und 240 m sind überholt.
Die E-Mail-Bestätigung bei Supabase **bleibt an** (User, 23.12.: wegen Tippfehlern in der Adresse).

## Hilfe bei falscher E-Mail (seit 23.12., vom User gewählt)
Die Bestätigung bleibt an; wer sich vertippt, hilft sich selbst. `zeigeBestaetigen({ email, name, pw, frisch })` in `js/dorf.js` („Fast fertig“): „Ich habe bestätigt“, „Mail nochmal schicken“
(`konto.nochmalSenden`, 60 s Sperre), „E-Mail war falsch“ (`konto.verwirf`). Erscheint nach dem Registrieren und beim Anmelden mit unbestätigtem Konto (`meldeAn` → `unbestaetigt`, `email`);
mit der E-Mail angemeldet fehlt der dritte Knopf. Passwort nur im Speicher. **`supabase/verwerfen.sql`** (User führt sie einmal aus): `konto_verwerfen(n, passwort)` prüft über
`email_fuer_name` (samt Sperre nach 5 Fehlern) und löscht nur nie bestätigte Konten. Ohne die Datei geht nur der dritte Knopf nicht. Prüfungen: `datenbank.test.sh`, `konto.test.cjs` (Bilder 70).

## Mails (seit 23.12., Anlass: Bestätigungs-Mail lag beim User (GMX) im Spam)
Versand: Supabase → Resend, Absender `konto@wellapps.app` (SPF, DKIM, DMARC sind richtig gesetzt, von außen geprüft). Vorlagen baut
`werkzeug/mail-vorlagen.mjs` (Texte in 21 Sprachen darin) nach `supabase/mails/`; eingespielt über `vikings-supabase-secret.yml` mit
`"supabase": { "modus": "mails" }` im Auftrag, zurück zum Standard mit `"mails-standard"`. Sprache: `registriere` schickt `sprache` mit
(`user_metadata`); ohne sie (alte App) Deutsch + Englisch. **Das äußere `{{ if .Data.sprache }}` nie entfernen**: Ein Vorlagenfehler verhindert jedes Registrieren.
Der Knopf führt auf `konto.wellapps.app` (Cloudflare-Worker `vikings-konto`, Quelle `supabase/mails/umleitung.js`), der nur zu Supabase
weiterleitet. **Worker oder Route löschen macht alle Mail-Links kaputt.** Ob GMX die Mail in den Posteingang legt, entscheidet GMX.

**Kein Supabase-Zugang für mich (User, 23.12.: „nein das ist ja nicht dsgvo (Avv) konform“):** nie einen Supabase-Schlüssel erfragen und die Abläufe
`mails` / `mails-standard` nicht mehr benutzen. Server-Text und Mail-Vorlagen fügt er selbst im Dashboard ein. Die neuen Mails sind noch **nicht** eingespielt.

## Kauf ohne Gutschrift (23.12., beim Probekauf in TestFlight kam kein Gold an)
`quelle.ts` verglich die Konto-Nummer aus Apples Beleg genau; iOS schreibt solche Nummern groß, Supabase klein. Jetzt ohne Groß-/Kleinschreibung,
geprüft in `funktion.test.sh`. **Ob das die Ursache war, ist nicht bestätigt.** Abgelehnte Käufe schreibt die Funktion jetzt mit Grund ins Protokoll
(„Kauf abgelehnt: …“, ohne Konto). Offene Käufe meldet `nachholen()` beim nächsten Öffnen erneut.
**In der App (Nummer 9, Anlass: „es passiert nichts wenn ich kaufe“):** Vorher schwieg sie, wenn der Store keine Preise lieferte (dabei fragte `zeigeShop` endlos nach), bei Abbruch
und bei hängendem Kauffenster. Jetzt kommt sofort „Einen Moment …“, danach immer Danke, „Kauf abgebrochen“ oder der Grund; fehlende Preise stehen mit `storeFehler` im Shop.
`nachholen()` gibt `{ n, fehler }` und versucht es jede Minute wieder, `transactionUpdated` fängt nachträgliche Käufe auf, jede Anfrage in `konto.js` endet nach 25 s.
Prüfung `tests/kaufapp.test.cjs` (nachgebaute App und nachgebauter Apple-Store, etwa 1 Minute, Bilder 71, 72).
**Probekauf mit Nummer 9 (23.12.):** Sein iPhone hat iOS 26.6. „Einen Moment …“, 7 s später „Kauf abgebrochen“ (StoreKit meldet `userCancelled`), jedes Mal. App-Code durchgesehen, kein
Fehler gefunden. Wahrscheinlichste Ursache, nicht bewiesen: Apple verbindet das Apple-Konto des Entwicklers nicht mit dem Test-Store (im Geräteprotokoll „Authenticate failed for testflight“, -5000).
Bei anderen Entwicklern seit November gleich, mit dem Apple-Konto einer anderen Person klappte derselbe Build sofort, Apple hat die App trotzdem freigegeben
(community.revenuecat.com, Thema 7907). Nächster Schritt: Probekauf mit dem zweiten Tester der Gruppe „Vikings Tester“. Die ersten Fehlversuche waren also vermutlich nie echte Käufe.
**Nummer 10 (23.12., User: „Du sollst es reparieren“):** eigener Kauf-Baustein `VikingsKauf` in `vikings-app/ios/App/App/CapacitorView.swift` (angemeldet in `VikingsViewController`), in `js/kauf.js` als `EK`:
`kaufe` (StoreKit 2 mit `purchase(confirmIn:)`, Fenster ausdrücklich in der Szene des Spiels) und `kaufeAlt` (ältere Schnittstelle, liefert Apples Fehlernummern). Schlägt es fehl, zeigt nur die
Testversion (Sandbox-Beleg) den Bericht und den Knopf „Weg 2 testen“; im Store bleibt es bei „Kauf abgebrochen“. Abschließen weiter über `@capgo/native-purchases`. Swift hier nicht übersetzbar, erst der Bau zeigt Fehler.
`asc.py --status` zeigt jetzt Rechte der App-ID und Zustand der Kauf-Pakete. Prüfung: `kaufapp.test.cjs` Abschnitt „Eigener Kauf-Baustein“ (Bild 73).
**Befund mit Nummer 10 (24.12.):** Apple fragt nach dem Passwort, dann Weg 1 `SK2 userCancelled` (14,9 s), Weg 2 `SKErrorDomain 0 > ASDErrorDomain 530 > AMSErrorDomain 100` („Authentication Failed“),
Storefront USA (Ersatz ohne Konto), iOS 26.6, unter „Medien & Käufe“ angemeldet. Kauf-Recht der App-ID und alle 7 Pakete (`READY_TO_SUBMIT`) bei Apple in Ordnung. Also lehnt Apples Test-Store
die Anmeldung seines Apple-Kontos ab; warum, sieht nur Apple. Er testet mit seinem zweiten Apple-Konto (trägt es selbst in App Store Connect ein: die E-Mail darf nicht durch das öffentliche Repo).
Ob nach einem echten Kauf Gold ankommt, ist weiter ungeprüft; vorher nichts einreichen. Bericht und „Weg 2 testen“ bleiben in der Testversion.
**Kauf am iPhone geglückt (24.12.):** Mit seinem zweiten Apple-Konto klappte der Testkauf in Nummer 10 („kauf hat funktioniert“). Das Hauptkonto scheitert weiter an Apples Anmeldung.
**Gold kommt an (User, 24.12.):** Testkauf am iPhone bis zur Gutschrift bestätigt. Android-Kauf nie echt geprüft.
Nummer 11: Reiter im Shop heißt „Ressourcen“ statt „Gold“ (sein Wunsch; Schlüssel `gold` und `data-reiter="gold"` bleiben). Danach Formulare und Einreichen.

## Dorf näher dran und mehr Mauern (seit 24.12., Wunsch des Users: „leicht in Richtung Clash of Clans, aber nicht kopieren“)
Gewählt: „Größer und näher“ und „Mehr Mauern“; „Heller und bunter“ und „Ruhigeres Bild“ nicht. Beides noch in 1.1 (Nummer 12).
- **Ansicht:** `zentriere()` in `js/dorf.js`: Mitte der eigenen Gebäude, Neigung 50°, Abstand 50–73 je nach Größe des Dorfs (vorher 38° und 80). Beim Bauen des Dorfs und nach dem
  ersten Stand vom Server, bis jemand die Ansicht anfasst (`kamFrei`); mit `?abstand`, `?neigung` oder `?dreh` nie.
- **Mauern:** 60 Stücke, ab Mauer Stufe 4 80 (`mehrAb` in `js/dorfplan.js`). Nach jedem Stück liegt das nächste bereit (`weiterMauern`: Verlängerung, um die Ecke, sonst freier Platz), „Abbrechen“ beendet.
- **Gleichgewicht:** `mauerTeil(n)` in `js/ziel.js`: ab dem 41. Stück wird jedes schwächer, bei 80 noch 60 % Leben. Ohne das waren zwei Ringe auf Stufe 10 unbesiegbar (0,0 Runen), so 1,1.
  `REGELN` 6: Das Handy rechnet das Ziel selbst aus, deshalb schickt der Server Apps mit Regeln < 6 `altMauer: true` im Ziel und rechnet dann selbst auch mit voller Mauer.
- **Rechenzeit:** `heileListe()` in `js/sim.js` (nur was noch steht, dazu grobe Vorprüfung ohne Wurzel): etwa fünfmal so schnell, 108 Kämpfe mit der alten Fassung verglichen, alle gleich.
  Wer `zerstoert` setzt, muss `heileListe()` aufrufen.
- **Modelle:** seit Nummer 13 `palisade*-mauer.glb` (Abschnitt unten); die ersten leichten (`-klein`, mit `grob.mjs`) waren aus der Nähe verschmiert und sind entfernt.
- Prüfung: `tests/mauer.test.cjs` (Bild 74), Abschnitt „Zwei Mauerringe“ in `ziel.test.mjs`, `stufen.test.mjs`.

## Scharfe Schilder, Mauerstücke einzeln, freie Bauarbeiter (24.12., Nummer 13, Rückmeldungen des Users zu Nummer 12)
- **„Die Zahl ist nicht scharf“:** Schilder über den Häusern sind HTML (`#schilder`, `schild`, `legeSchilder` in `js/dorf.js`) statt Bilder in der 3D-Szene (die rechnet höchstens 2-fach, das
  iPhone zeigt 3-fach). Größe über `font-size`, Lage auf ganze Gerätepunkte, **nie `scale()`**. `unterTipp` prüft zuerst die Rechtecke der Schilder.
- **„Es soll jedes einzeln verbessert werden“:** Jedes Mauerstück hat `s` am Ort (`stueckStufe` in `js/dorfplan.js`), neue fangen bei 1 an, bisherige behielten die Stufe der ganzen Mauer.
  Aktion `verbessern { id }` / `auffuellen { id }`: sofort fertig, ohne Bauarbeiter, höchstens Langhaus + 1, `mauerPreis` = 1/25 des früheren Preises der ganzen Mauer (**mein Vorschlag**, der User
  hat auf die Frage „sofort oder kurze Bauzeit“ nicht geantwortet). `stufe.palisade` = höchste Stufe, die je ein Stück hatte (für 80 Stücke ab 4, Level, Tor).
- **`REGELN` 7:** Apps vor 7 sehen über `fuerAlte` die Stufe des schwächsten Stücks und kein `s` (auch beim Gegner im Kampf, sonst rechnen Handy und Server verschieden); bauen sie die ganze Mauer aus,
  hebt `aktualisiere` nur die schwächeren Stücke.
- **Lücken:** Die Pfähle enden vor der Erdplatte (gemessen 0,2 bis 0,4 m je Fuge); `lang` je Stufe in `BAUARTEN.palisade` streckt das Modell in der Länge.
- **Mauer-Modelle:** `palisade*-mauer.glb`, etwa 4.000 Flächen (Stufe 7: 5.000), gebaut mit `werkzeug/mauer.mjs <ein> <aus> <flächen> [naht]`: Lage im Bild zählt beim Vereinfachen mit. `grob.mjs` nur für
  Dinge, die man nie nah sieht. Volles Dorf Stufe 10 mit 80 Stücken 1,05 Mio. Dreiecke (Nummer 12: 0,91), 195 MB. Auf einem echten Handy nicht geprüft.
- **„Man sieht nicht, wie viele Bauarbeiter frei sind“:** `#arbeiterFrei` unter den Rohstoffen, immer zu sehen („2/3 frei“, orange bei 0), Tipp öffnet den Shop. `#baut` zeigt nur noch die laufenden Bauten.
- Prüfung: `tests/schilder.test.cjs` (Bilder 77, 78), `mauer.test.cjs` (75, 76), letzter Abschnitt in `dorfserver.test.mjs`.

## Dorf des Users zum Prüfen voll ausbauen (seit 25.12., sein Wunsch: „dass mein dorf ausgemaxt ist, damit ich alles prüfen kann“, „aber nur mein dorf“)
`supabase/testdorf-an.sql` und `testdorf-zurueck.sql`, gebaut mit `node vikings/werkzeug/testdorf.mjs` (nach Änderungen an Regeln neu bauen). Er trägt in `DEIN-NAME` seinen Namen ein und führt sie selbst im
SQL Editor aus. Trifft der Name nicht genau ein Konto, ändert sich nichts. Sicherung in `public.testdorf_sicherung`; „an“ zweimal überschreibt sie nicht. Zurück behält `kaeufe` und einen gekauften 3. Bauarbeiter.
In der Testzeit gekauftes Gold ginge verloren: vorher sagen. Prüfung: letzter Abschnitt in `tests/datenbank.test.sh`. Kein neuer Server-Text, keine neue App.

## Version 1.2: eigene Dorfwache, wachsendes Land, Bäume wegräumen (seit 25.12., Plan vom User bestätigt)
Seine Wünsche: „haben die dörfer dann auch truppen als dorfverteidigung? und das dorf könnte ruhig größer sein“ und „bäume etc entfernen können. wachsen aber an freien
flächen nach“. **Krieger-Arten einzeln ausbauen kommt später, mit neuem Aussehen** (nicht zwingend 10 Stufen; für neue Rüstung braucht es Tripo, vorher fragen). `REGELN` 8.
- **Land** (`js/dorfplan.js`): `landFuer(stand)` nach Langhaus-Stufe: 60, 66, 72, 80, 86, 92, 98, 106, 112, 120 Felder je Seite, mindestens `stand.landMin` (Dörfer von vor 1.2: 80).
  Kein Gebäude wird verschoben, was außerhalb steht, bleibt stehen.
- **Wildwuchs** (`js/wirtschaft.js`): `stand.wild = { liste, naechster, nr }`, getrennt von `orte` (gekaufter Schmuck bleibt unberührt). Alle 8 Stunden ein Stück, höchstens 12, Zufall nur aus
  `mulberry32`. Aktion `raeumen { id }`: Baum 40 Holz, Felsen 40 Lehm und 10 Eisen. Beim Überfall kein Hindernis.
- **Dorfwache:** Aktion `dorfwache { truppe }`, 6 bis 16 Plätze. `js/ziel.js` macht daraus Wachen mit den Boni der Gebäude und `WACHE_TEIL` 0,65. Gemessen: mit voller Stärke
  waren gleich starke Dörfer kaum zu schlagen, mit 0,65 holt ein gleich starker Angreifer im Schnitt 1,1 bis 2,6 Runen (Computer gegen Computer; bei Menschen ungeprüft).
- **Alte Apps** (Regeln < 8) sehen über `fuerAlte` weder Dorfwache noch Wildwuchs und haben 80 × 80; der Server rechnet ihre Kämpfe genauso. Setzen sie etwas auf ein Stück, verschwindet es ohne Lohn.
- **Dorf** (`js/dorf.js`): Boden `B` 400, `INSEL` halb 122, Maske 2048 (sparsam 1536). Wald auf gesperrtem Land als Instanzen: `kiefer-wald.glb` (3.000 Dreiecke) nah am eigenen Land, `kiefer-leicht.glb` fern.
  Dorfwache: höchstens 8 Figuren zu sehen (sparsam 4) aus `modelle/klein/` (16.000 Dreiecke, Bild 512, nur „steh“), gebaut mit `werkzeug/klein.mjs`.
- **Fenster „Truppe“** (`js/truppe.js`): `zeigeKarten` für Raubzug und Dorfwache, auch vor dem Kampf in `js/spiel.js`. Darunter jeder Wert mit Gebäude, Tipp öffnet das Gebäude. Passt bei 640 × 360 ohne Rollen.
- Gemessen (nur hier, ohne Grafikkarte): neues Dorf 150 MB, volles Dorf 120 × 120 mit 8 Wachen 277 MB Grafikspeicher (Grenze 300). Wie flüssig es läuft, zeigt nur das echte Handy.
- Prüfung: `land.test.mjs`, `wild.test.cjs` (Bilder 70 bis 72), `truppe.test.cjs` (73 bis 76). Ältere Abschnitte mit 80 × 80 fest und Insel 330 m sind überholt.

## Version 1.3: Krieger ausbauen und ausbilden (seit 26.12., Pläne vom User bestätigt; `REGELN` 10)
Seine Wahl: jede Figur einzeln und vergleichbar („Jetzt“ / „Nach dem Ausbau“), Anführer auch, Aussehen ohne Tripo, Kaserne bildet aus, **alle abgesetzten Krieger sind weg**, Kosten Zeit und Rohstoffe,
sofort fertig mit Gold. Zahlen sind mein Vorschlag, nur mit Computer-Spielern gemessen.
- **Regeln** (`js/sim.js` `AUSBAU`, `werteVon`; `js/wirtschaft.js`): `stand.krieger = { stufen, bau, fertig, wache, reihe }`. Höchste Stufe: Anführer 10, Schild/Axt/Bogen 6, Berserker/Speer/Schildmaid 5, Seherin 4.
  Immer nur ein Ausbau. `aufstellung` / `wacheWunsch` = gewünscht, `bereiteTruppe` / `dorfwache` = wirklich bereit. Aktionen `kriegerAusbau`, `ausbilden`, `kriegerSofort`. Prüfung `krieger.test.mjs`.
- **Alte Apps** (Regeln < 10): volle Truppe ohne Ausbau, niemand geht verloren, `bonus.altWeg` (Krieger kennen den Weg durch Lücken nicht).
- **Aussehen** `js/stufenlook.js`: färbt Stoff, Rüstung und Waffen je Stufe im Shader (gleiche Modelle), im Kampf, an der Dorfwache, bei Leuten im Dorf. Kartenbilder `bilder/figuren/stufen/`:
  `werkzeug/krieger-bilder.cjs`, dann `.py`. Ansehen: `werkzeug/krieger-ansicht.html`. Neue Bilder unter gleichem Namen → `FASSUNG` hochzählen.
- **Fenster** `js/truppe.js`: `zeigeKarten` (bereit / gewünscht, auffüllen), `zeigeAusbau`, `zeigeNachschub` (Ergebnis). `ticke` schreibt nur Zeiten und Goldpreise; `baue` erneuert das Fenster nur bei Änderungen.
  Passt bei 640 × 360 ohne Rollen, auch das Startfenster vor dem Kampf.
- **Abgebrochener Kampf:** Das Handy merkt sich Startzahl und Eingaben (`vk_kampf`), `meldeNach()` in `js/server.js` meldet sie beim nächsten Öffnen nach.
- **Mauerlücken** (Rückmeldung des Users: „Die Krieger sind ein bisschen dumm … statt durch die Lücke durchzulaufen“): `durchLuecke` in `js/sim.js`: Ist ein Stück im Umkreis von `K.UMWEG` 9 m schon offen, gehen sie hindurch.
  Gemessen: 1 bis 2 statt 4 bis 5 zerstörte Stücke je Raubzug. Ohne Ausbau sind Dorf 4 und 5 leichter (2,0 und 1,2 Runen statt 1,0 und 0,2), Dorf 11 schwerer (0); voll ausgebaut fast gleich.
  Zwei Grenzen in `sim.test.mjs` sind deshalb weiter. **Werte der Dörfer nicht nachstellen, ohne ältere Apps zu trennen:** sie rechnen mit ihrer eigenen Tabelle.
- Seit 26.12. auf `main` und bei beiden Stores eingereicht (Nummer 16).
- Prüfung `tests/krieger.test.cjs [fenster|kampf|sprachen]` (Bilder 90 bis 99).

## Version 1.4: vier Verteidigungen (seit 26.12., Plan vom User bestätigt; `REGELN` 11, Nummer 17)
Seine Wahl: Katapult, Speerschleuder, Fallgruben, Pechkessel; „Vier Modelle je Stück“; „Überall, auch auf der Karte“. Zahlen sind mein Vorschlag, nur mit Computer-Spielern gemessen.
- **Regeln** (`js/sim.js` `BAUTEN` mit `wehr`, `WEHR_SCHADEN` je Stufe): Katapult ab Langhaus 4 (Stein trifft den Ort, `mind` = nicht direkt daneben), Speerschleuder ab 3 (stärkster Krieger in Reichweite), Pechkessel ab 5
  (alle im Umkreis), Fallgruben ab 2 (unsichtbar, einmal, halten 2,5 s fest, zählen nicht zu Prozent und Runen). Eine Stufe je Art für alle Stücke. Ausgelöst = `aus` am Ort, Aktion `scharf`, `scharfPreis` Holz je Grube.
  Karte: Feld `wehr` in `DOERFER` (Dorf 4–6 und 10–24). Dorf 20 und 24 vertragen keine stärkeren, sonst sind sie unschaffbar. Computer-Dörfer nach Level.
- **Alte Apps** (Regeln < 11) sehen sie nicht und rechnen genau wie vorher (`wehr.test.mjs` vergleicht 108 Kämpfe).
- **Aussehen:** `BAUARTEN` mit `wehr` haben vier Modelle (`MODELL_WEHR`: 1, 4, 7, 10), dazwischen Schmuck. Drehung `r` so, dass die Schussrichtung nach vorn zeigt; `dehn` staucht zu hohe Pfähle der Gruben.
  Gebaut mit `figur-stufen.mjs --art=gebaeude --stufen=…` (7.000 bis 18.000 Flächen) und `texturen-klein.mjs`. Prompts und Nummern: `werkzeug/stufen/tripo-texte.json`. Die Modelle sind starr: Rückstoß als Ganzes, Stein und Speer sind eigene Teile.
- **Dorf:** Shop-Reiter `wehr`; Fenster schmal an der Seite (`seitlich`, das Bild rückt solange mit `setViewOffset`), `zeigeKreis` = Reichweite (roter Kreis = zu nah fürs Katapult), Schild „Ausgelöst“, ein Knopf macht alle scharf.
- **Schmuckteile `teil-*`** sind seitdem leichter (1.100 bis 2.600 Flächen): Mauern auf Stufe 9 hatten fast 600.000 Flächen nur für Schmuck. `FASSUNG` 'vikings-22'.
- Gemessen (nur hier): volles Dorf mit allem 274 MB (Stufe 10) und 271 MB (Stufe 9), 5 Wachen zu sehen; Kampf 269 MB; 1,25 bzw. 1,83 Mio. Flächen. Wie flüssig es läuft, zeigt nur das echte Handy.
- Prüfung `tests/wehr.test.mjs`, `tests/wehr.test.cjs [dorf|kampf|karte|sprachen]` (Bilder 80 bis 88).
