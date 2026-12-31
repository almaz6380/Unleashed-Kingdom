# Herkunft und Lizenzen

| Datei | Inhalt | Quelle | Urheber | Lizenz |
| --- | --- | --- | --- | --- |
| `modelle/moench.glb`, `schurkin.glb`, `krieger.glb` | Platzhalter-Kämpfer mit Kampfbewegungen (auch im Probekampf `vikings/`) | „RPG Characters – Nov 2020“, opengameart.org/content/lowpoly-rpg-characters | Quaternius (quaternius.com) | CC0 1.0 (gemeinfrei) |
| `lib/` | three.js r170 | npm-Paket `three@0.170.0` | three.js-Autoren | MIT |

| `figuren/vorlagen/` | Charakterblatt, Junge, Mädchen | eigene App Anigosha des Users (`almaz6380/anigosha`) | der User | eigene Figuren |

Die Platzhalter werden durch die eigenen Figuren des Users ersetzt (Junge und Mädchen aus seiner App Anigosha).
Arena-Boden, Steine, Feuerschein, Effekte und Töne entstehen im Code.

## Bilder
- `bilder/dorf.webp`: Dorf-Bild, vom User selbst mit einem Bild-Werkzeug erzeugt (23.11.2026). Gehört dem User.
- `modelle/knappe.glb`: feines Netz und Farben aus `eingang/knappe-gross.glb` (Tripo, vom User), Skelett und Bewegungen von Mixamo (siehe unten). Früher aus `eingang/knappe-niedlich.fbx`: Knappe, vom User aus seinem eigenen Bild mit Tripo erzeugt (23.11.2026). Gehört dem User.
- `modelle/knappe-gross.glb`: dasselbe, unverkleinerter Tripo-Export (Vergleichstest). Gehört dem User.
- `lib/jsm/libs/meshopt_decoder.module.js`: aus three.js r170 (MIT-Lizenz), entpackt Meshopt-gepackte Modelle.
- Bewegungen des Knappen (`modelle/knappe.glb`): Adobe Mixamo (mixamo.com), vom User mit seinem Adobe-Konto geladen. Mixamo-Bewegungen dürfen laut Adobe kostenlos in eigenen Spielen genutzt werden (nicht als Einzeldateien weiterverteilt).
- `modelle/schwert.glb` (aus `eingang/schwert.glb`): Schwert, vom User mit Tripo aus seinem eigenen Bild erzeugt (25.11.2026). Gehört dem User.
- `vikings/bilder/figuren/schild.webp`, `axt.webp`, `anfuehrer.webp`, `bogen.webp`: Kartenbilder für den Raubzug, vom User mit Gemini gemalt (7.12.2026, Prompts K.1–K.4 in `vikings/FIGUREN.md`), von uns zugeschnitten und verkleinert. Gehören dem User.
- `vikings/bilder/start.webp`: Bild des Ladebildschirms, vom User mit der KI Muse gemalt (22.12.2026). Gehört dem User.
- `vikings/bilder/zeichen/*.webp`: Zahnrad, Schild, Beutel, Level-Abzeichen, Trinkhorn, Pergamentrolle, vom User mit der KI Muse gemalt (22.12.2026). Gehören dem User.
- `vikings/bilder/shop/*.webp`: Tafel, Karten, Knöpfe, Gebäude, Schmuck, Bauarbeiter und Gold-Pakete im Shop, vom User mit der KI Muse gemalt (22.12.2026). Gehören dem User.
- `vikings-app/quellbilder/symbol.png`, `symbol-maskable.png` und alle daraus gebauten App-Symbole und Startbilder (`vikings/icons/`, `vikings-app/android/…/res/`, `vikings-app/ios/…/Assets.xcassets/`, `vikings-app/store-assets/icon/`): Bild vom User selbst mit einer KI gemalt (31.12.2026), von uns zugeschnitten und verkleinert. Gehört dem User.
- `vikings/bilder/boden/gras.webp`, `erde.webp`, `sand.webp`: Boden-Bilder, vom User mit Gemini erzeugt (30.11.2026), von uns nahtlos gemacht. Gehören dem User.
- `vikings/bilder/roh/` (Holz, Lehm, Eisen, Gold): Rohstoff-Bilder, vom User mit Gemini gemalt (9.12.2026, Prompts R.1–R.4 in `vikings/FIGUREN.md`), von uns freigestellt und verkleinert. Gehören dem User.
- `vikings-app/` (seit 9.12.2026): Capacitor 9 (`@capacitor/core`, `cli`, `android`, `ios`) von Ionic, MIT-Lizenz; nur das App-Gerüst, wird mit npm geholt. `vikings/bilder/karte2.webp`: vorläufig aus der Karte des Users gespiegelt und eingefärbt.
- `vikings/eingang/anfuehrer-master.glb`, `vikings/modelle/anfuehrer-*.glb`, `vikings/eingang/anfuehrer-fuer-mixamo.zip`: der Anführer des Wikinger-Spiels, vom User aus seinem eigenen Bild mit Tripo erzeugt (27.11.2026). Gehört dem User.

## Musik und Geräusche des Wikinger-Spiels (`vikings/ton/`, seit 9.12.2026)
Vom User über sein bezahltes kie.ai-Konto erzeugt (Musik: Suno über `ai-music-api/generate`, Geräusche: Suno Sounds über
`ai-music-api/sounds`), eigene Beschreibungen ohne Namen von Bands, Spielen oder Serien, ohne Gesang. Die
Nutzungsbedingungen von kie.ai (kie.ai/terms-of-use, gelesen am 9.12.2026) regeln die Rechte an erzeugten Ergebnissen nicht
ausdrücklich; vor dem Store-Start beim Anbieter nachfragen, ob kommerzielle Nutzung erlaubt ist.
- Seit 10.12.2026 dazu (Kapitel 3, gleicher Weg über Suno Sounds bei kie.ai, eigene Beschreibungen): `drache.mp3`
  (Brüllen), `feuer.mp3` (Feueratem), `fluegel.mp3` (Flügelschlag), `platsch.mp3` (Auftauchen), `zischen.mp3` (Zischen).
- Seit 30.12.2026 dazu (gleicher Weg über Suno bei kie.ai, eigene Beschreibungen, ohne Gesang): `start.mp3` (Startbild),
  `dorf-abend.mp3` (Dorf am Abend), `karte.mp3` (Karte), `kampf2.mp3` (zweite Kampfmusik), `endgegner.mp3` (Endgegner),
  `sieg-lang.mp3` (nach einem Sieg).
- `vikings/modelle/dorf/katapult-s*.glb`, `speerschleuder-s*.glb`, `falle-s*.glb`, `pechkessel-s*.glb` (26.12.2026): mit dem Tripo-Konto des Users aus Text erzeugt. Gehören dem User.
- `vikings/modelle/dorf/brunnen.glb`, `golddrache.glb` (22.12.2026): Brunnen vom User mit Tripo erzeugt; Goldener Drache aus seinem Drachen,
  Sockel aus eigenen Grundformen (`vikings/werkzeug/goldschmuck.mjs`).
- `vikings/modelle/reiter-80k.glb`, `vikings/modelle/klein/reiter.glb`, `vikings/bilder/figuren/reiter.webp` (31.12.2026): Reiter, mit dem Tripo-Konto des Users aus Text erzeugt, Skelett und Schritt-Bewegung von Tripo; Stehen, Aufbäumen und Umfallen selbst ergänzt. Gehört dem User.
- `vikings/modelle/drache-60k.glb`, `seeschlange-60k.glb`: Drache und Seeschlange, vom User mit Tripo erzeugt (29.11.2026,
  Vorlagen in `almaz6380/Unleashed2`), auf 60.000 Dreiecke verkleinert. Gehören dem User. Bewegung aus dem Code.
