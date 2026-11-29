# Eingang (Vikings): Ausgangsdateien des Users

Hier liegen die Vorlagen, aus denen die Figuren des Wikinger-Spiels entstehen. Alles wird aufgehoben.
Die Fassungen fürs Spiel entstehen daraus mit `../werkzeug/figur-stufen.mjs` (schauen nach +z, stehen auf y = 0).

## Anführer
- `anfuehrer-master.glb` (19 MB): **1 Mio. Dreiecke**, Texturen unverändert in 4K (Farbe, Normal, Rauheit/Metall),
  Meshopt-gepackt, ohne Skelett. Gebaut am 27.11.2026 aus dem Tripo-Export des Users: 4,95 Mio. Dreiecke, 153 MB,
  ohne Retopo. **Das Original ist zu groß für GitHub (Grenze 100 MB) und liegt nur im Google Drive des Users.** Für
  alle Fassungen bis 600.000 Dreiecke reicht diese Datei als Quelle. Die Figur ist 1 Einheit hoch, steht auf y = 0
  und schaut nach +z.
- `anfuehrer-fuer-mixamo.zip` (1,5 MB): grobe Hilfsfigur für Mixamo, 24.000 Dreiecke, als OBJ mit Farb-Textur,
  185 cm. Gebaut mit `../werkzeug/figur-stufen.mjs` und `../../werkzeug/obj-fuer-mixamo.mjs`. Sie ist im Spiel nie zu
  sehen: Mixamo setzt das Skelett ein, die Gewichte werden danach auf die feine Figur übertragen.
- `mixamo/anfuehrer/`: die sechs Bewegungen aus Mixamo als FBX: `breathing-idle.fbx` (mit Figur und Skelett, „With
  Skin“), `running`, `attack-downward`, `attack-horizontal`, `battlecry`, `walking-to-dying` (alle „Without Skin“).

## Axtkämpfer
- `axtkaempfer-original.glb` (17 MB): **das Original aus Tripo, unverändert** (28.11.2026, aus der Tripo-App am
  Handy): 1,96 Mio. Dreiecke, Farbe/ORM/Normal in 4K, mit gltfpack gepackt (Meshopt), ohne Skelett. Die Figur schaut
  hier nach +x und hat die Mitte im Ursprung; `figur-stufen.mjs` dreht sie nach vorn und stellt sie auf den Boden.
- `axtkaempfer-fuer-mixamo.zip` (0,9 MB): Hilfsfigur für Mixamo, 24.000 Dreiecke, 180 cm.
- `mixamo/axtkaempfer/` (kommt noch): Breathing Idle („With Skin“), Running (In Place), Standing Melee Attack
  Downward, Standing Melee Attack Horizontal, Walking To Dying (alle „Without Skin“).

## Bogenschützin
- `bogenschuetzin-original.glb` (19 MB): **das Original aus Tripo, unverändert** (28.11.2026, Tripo-App, direkt im
  Chat geschickt): 1,93 Mio. Dreiecke, Farbe/ORM/Normal in 4K, gltfpack/Meshopt, ohne Skelett, schaut nach +x.
  Köcher mit Pfeilen auf dem Rücken und Zopf über der Schulter sind Teil der Figur.
- `bogenschuetzin-fuer-mixamo.zip` (1,1 MB): Hilfsfigur für Mixamo, 24.000 Dreiecke, 170 cm.
- `mixamo/bogenschuetzin/` (kommt noch): Breathing Idle („With Skin“), Running (In Place), ein Bogenschuss (Suche
  „arrow“, Ausholen und Schuss in einer Bewegung), Walking To Dying (alle „Without Skin“).

## Schildträger
- `schildtraeger-master.glb` (15 MB): **alle 1,95 Mio. Dreiecke, gepackt** (Meshopt, fein gerastert), Texturen
  unverändert. Gebaut am 28.11.2026 aus dem Export des Users per Drive-Link: 61 MB, ungepackt, von der Tripo-Web-Seite
  (Erzeuger „Tripo“), **Texturen nur 2048 Pixel** (alle anderen Figuren haben 4096). Das Original liegt nur in seinem
  Drive. Der Master schaut nach +z, steht auf y = 0, doppelte Punkte an harten Kanten sind zusammengelegt.
- `schildtraeger-fuer-mixamo.zip` (1,6 MB): Hilfsfigur für Mixamo, 24.000 Dreiecke, 185 cm.
- `mixamo/schildtraeger/` (kommt noch): wie beim Axtkämpfer.

## Axt des Anführers (Waffe 1.5)
- `axt-anfuehrer-original.glb` (22 MB): **das Original aus Tripo, unverändert** (29.11.2026, direkt im Chat):
  1,93 Mio. Dreiecke, Farbe/ORM/Normal in 4K, gltfpack/Meshopt. Steht senkrecht, Klinge nach −x. Die Spiel-Fassungen
  (`../modelle/axt-anfuehrer-10k/30k/100k.glb`) baut `figur-stufen.mjs … axt-anfuehrer --art=waffe`.

## Rundschild (Waffe 1.7, für die Schildträger)
- `rundschild-original.glb` (20 MB): **das Original aus Tripo, unverändert** (29.11.2026, direkt im Chat):
  1,91 Mio. Dreiecke, Farbe/ORM/Normal in 4K, gltfpack/Meshopt. Liegt in der Datei auf der Seite (Scheibe in der
  y-z-Ebene). Fassungen mit `figur-stufen.mjs … rundschild --art=schild` (aufrecht, Buckel nach +z, Mitte im
  Ursprung); sie kommen erst ins Repo, wenn der Schildträger sein Skelett hat.

## Schwert (Waffe 1.9, für die Dorfwache)
- `schwert-original.glb` (17 MB): **das Original aus Tripo, unverändert** (29.11.2026, direkt im Chat): 1,61 Mio.
  Dreiecke, 4K. Fassungen mit `figur-stufen.mjs … schwert --art=schwert` (Parierstange unten, Schneiden nach ±z).

## Langhaus (Gebäude 1.10)
- `langhaus-original.glb` (24 MB): **das Original aus Tripo, unverändert** (29.11.2026, direkt im Chat): 1,94 Mio.
  Dreiecke, 4K. Grundfläche 0,72 × 0,98, Höhe 0,42 (Einheiten der Datei; die Tür liegt an einer Langseite).
  Fassungen mit `figur-stufen.mjs … langhaus --art=gebaeude`.

## Hütte (Gebäude 1.11) und Vorratshaus (Gebäude 1.12)
- `huette-master.glb` (15 MB) und `vorratshaus-master.glb` (15 MB): **alle Dreiecke (1,92 und 1,88 Mio.), gepackt**,
  Texturen unverändert. Gebaut am 29.11.2026 aus den Exporten des Users per Drive-Link (je 61 MB, ungepackt, von der
  Tripo-Web-Seite, **Texturen nur 2048 Pixel**). Die Originale liegen nur in seinem Drive. Auf den Boden gestellt und
  mittig, doppelte Punkte zusammengelegt. Beide stehen auf einer quadratischen Erdplatte (so verlangte es der Prompt).

## Wachturm (1.13) und Langschiff (1.14), 29.11.2026, direkt im Chat
- `wachturm-original.glb` (19 MB, 1,89 Mio. Dreiecke, 4K) und `langschiff-original.glb` (19 MB, 1,96 Mio., 4K):
  Originale aus Tripo, unverändert. Fassungen mit `figur-stufen.mjs … --art=gebaeude`.

## Gruppe 3 (Figuren für spätere Etappen), 29.11.2026
Je Figur das Original bzw. der Master und die ZIP für Mixamo (`<name>-fuer-mixamo.zip`, 24.000 Dreiecke):
- `speertraeger-original.glb` (21 MB, 1,95 Mio., 4K, im Chat), ZIP 182 cm.
- `berserker-original.glb` (20 MB, 1,94 Mio., 4K, im Chat), ZIP 195 cm.
- `seherin-original.glb` (19 MB, 1,87 Mio., 4K, im Chat), ZIP 165 cm.
- `bogenschuetze-feind-master.glb`, `hauptmann-master.glb`, `fuerst-master.glb` (je 15 MB, alle Dreiecke, gepackt):
  aus Drive-Links, 57–59 MB ungepackt, Texturen 2K; Originale nur im Drive des Users. ZIPs 175 / 185 / 180 cm.

## Zweiter Stapel vom 29.11.2026 (Gruppen 2, 3 und 4)
Originale (direkt im Chat, 4K): `stab-seherin-original.glb`, `draugr-original.glb` (+ ZIP 180 cm), `drache-original.glb`,
`trainingsplatz-original.glb`. Gepackte Master mit allen Dreiecken (Drive-Exporte, 2K, Originale nur im Drive):
`speer-master.glb`, `frostriese-master.glb` (+ ZIP 220 cm), `seeschlange-master.glb`, `schmiede-master.glb`,
`methalle-master.glb`. Waffen mit `--art=waffe`, Gebäude und die zwei Tiere (Drache, Seeschlange) mit `--art=gebaeude`.

## Dritter Stapel vom 29.11.2026 (Gruppe 2)
Originale (direkt im Chat, 4K): `runenstein-original.glb`, `holzfaellerlager-original.glb`, `fischerhuette-original.glb`.
Gepackte Master (Drive-Exporte, 2K, Originale nur im Drive): `werft-master.glb`, `eisenmine-master.glb`,
`palisade-master.glb`. Alle mit `--art=gebaeude`.

## Einfache Axt (1.6, für die Axtkämpfer)
- `axt-einfach-master.glb` (13 MB, alle 1,95 Mio. Dreiecke, gepackt): aus dem Drive-Export des Users (62 MB, 2K), Original
  nur in seinem Drive. Fassungen mit `figur-stufen.mjs … axt-einfach --art=waffe --dreh=89`: Ohne `--dreh` zeigte die
  Klinge nach hinten, weil die lose Lederschnur am Griff die Linie des Schafts verschiebt.

## Bogen (1.8, für die Bogenschützin)
- `bogen-original.glb` (19 MB, 1,69 Mio. Dreiecke, 4K, direkt im Chat, 29.11.2026). Tripo machte die Sehne als dickes
  Band. Der User behält ihn trotzdem (ein zweiter Versuch ohne Sehne wurde in Tripo ein dicker Keil mit Loch).
  Fassungen deshalb immer mit `figur-stufen.mjs … bogen --art=bogen --sehne=0.2`: zieht die Sehne auf ein Fünftel
  ihres Querschnitts zusammen (erkannt an der Lücke zum Wurfarm und an ihren zusammenhängenden Netz-Stücken).

## Schildmaid (3.3)
- `schildmaid-original.glb` (22 MB, 1,93 Mio. Dreiecke, 4K, direkt im Chat, 29.11.2026) und
  `schildmaid-fuer-mixamo.zip` (170 cm).

## Tor der Palisade (2.10)
- `tor-original.glb` (21 MB, 1,93 Mio. Dreiecke, 4K, direkt im Chat, 29.11.2026). `--art=gebaeude`.

## Dorfwache (Gegner)
- `dorfwache-original.glb` (18 MB): **das Original aus Tripo, unverändert** (28.11.2026, Tripo-App, direkt im Chat):
  1,88 Mio. Dreiecke, Farbe/ORM/Normal in 4K, gltfpack/Meshopt, ohne Skelett, schaut nach +x.
- `dorfwache-fuer-mixamo.zip` (1,0 MB): Hilfsfigur für Mixamo, 24.000 Dreiecke, 178 cm.
- `mixamo/dorfwache/` (kommt noch): wie beim Axtkämpfer.
