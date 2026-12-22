# Plan: Gebäude bis Stufe 10 (Entwurf vom 19.12.2026)

**Entscheidungen des Users (19.12.):**
- „Zwischen den Leveln sollen Unterschiede sichtbar sein, eventuell mit Fell, Fackeln, roter Farbe“. Vorschlag dazu:
  neue Tripo-Modelle auf Stufe 4, 7, 10 (36), dazwischen kommen **Zusatz-Teile** ans Gebäude, die für alle Gebäude
  gleich sind (Tabelle „Zusatz-Teile“ unten, etwa 8 kleine Modelle). So sieht jede Stufe anders aus.
- **Keine neuen Kapitel: die alten Kapitel werden schwerer** (Gegner wachsen mit dem eigenen Dorf). Wie genau, ist noch
  offen; die Runen-Rekorde bleiben.

Wunsch des Users: „Plan bis Stufe 10“. Heute hat jedes Gebäude 3 Stufen (`MAX_STUFE` 3 in `js/wirtschaft.js`).
Alle Zahlen hier sind ein Vorschlag; vor dem Einbau mit den Prüfungen nachrechnen.

## STAND TRIPO (22.12.2026, abends): alle 44 Modelle fertig
Alle 36 Gebäude (Stufe 4, 7, 10) und 8 Schmuck-Teile sind erzeugt, von vier Seiten angesehen und gesichert: Modell-Repo
`Unleashed2`, `vorlagen/<name>-original.glb`. Dazu 3 Zweitversuche (sein Ja: „Drei neu erstellen“).
Verbraucht 47 × 40 = 1.880 Credits, Rest gerechnet etwa 875 (nicht abgelesen).
**Eingebaut am 22.12.** (Einzelheiten: `CLAUDE.md`, Abschnitt „Gebäude bis Stufe 10“). Bilder aller Stufen gingen an den User.

**Erlaubnis:** galt für diese 44 und ist damit aufgebraucht. Zweitversuche (je 40 Credits) nur nach seinem Ja. Langhaus 4/7 und Wachturm 4 bleiben („Nein wir nehmen es so“).

Texte und Modellnummern: `werkzeug/stufen/tripo-texte.json` (`erzeugt`). Verkleinern: `werkzeug/figur-stufen.mjs …
--art=gebaeude --stufen=30000`. Ansehen: `werkzeug/stufen/` (Pfade zeigen auf den damaligen Arbeitsordner).
„Vorn“ = Drehung, die die Schauseite nach vorn bringt (`vorn.json`).

**Lehren für Texte:** „accents of deep red“ färbt bei Stufe 4 ganze Wände. „long hall“ wird flach, besser „massive compact
three-storey building, high walls“. Goldener First mit Drachenköpfen ergibt geschwungene Dächer, besser „simple steep Norse
two-sided gable roof with straight flat slopes, no curved eaves, no pagoda“.

| Modell | Tripo-Modell | vorn | Urteil |
| --- | --- | --- | --- |
| langhaus-s4 | `01a29dea-e706-75e4-a98c-bf3ec71304d2` | 0 | niedrig, vom User angenommen |
| langhaus-s7 | `01a29def-f7b7-767e-a395-e004eab8f488` | 0 | niedrig, vom User angenommen |
| langhaus-s10 | `01a29df0-4510-7a92-a4fe-c9c127d98870` | 180 | gut |
| holzfaeller-s4 | `01a29df8-dfa0-7849-bd11-97931ae53026` | 90 | gut |
| holzfaeller-s7 | `01a29e05-fbe0-7c03-8642-b04fdc1a3377` | 0 | gut |
| holzfaeller-s10 | `01a29e51-693e-7477-b22e-0717ff30b316` | 270 | gut; im Vergleich kleiner als Stufe 7, beim Einbau vergrößern |
| lehmgrube-s4 | `01a29dfc-6887-7925-aff1-1cf9dee658ee` | 270 | gut |
| lehmgrube-s7 | `01a29e4a-6aa3-753f-b249-c89e723460ae` | 270 | gut |
| lehmgrube-s10 | `01a29e58-fe3a-7bf5-ada6-cba02e58e83b` | 270 | Dach leicht geschwungen, sonst sehr gut |
| eisenmine-s4 | `01a29dfd-3e16-753d-bd56-58ca7f864617` | 270 | gut |
| eisenmine-s7 | `01a29e4d-4a27-732c-9569-db2437353ad6` | 270 | gut |
| eisenmine-s10 | `01a29e55-8e33-7329-820b-aa90a10342e3` | 270 | gut; im Vergleich kleiner als Stufe 7, beim Einbau vergrößern |
| vorratshaus-s4 | `01a29e00-1d70-7eb1-9920-9995f589773d` | 180 | gut |
| vorratshaus-s7 | `01a29e46-bd43-7ea9-90a8-7717fc69cdf7` | 270 | gut |
| vorratshaus-s10 | `01a29e51-3b3b-7b46-8273-cf20a6fc27cc` | 270 | gut |
| schmiede-s4 | `01a29df8-bb83-7b47-868a-511771f44425` | 270 | gut |
| schmiede-s7 | `01a29e46-a05f-7c60-bcd4-d169e3a849b6` | 0 | gut |
| schmiede-s10 | `01a29e4f-e639-72e6-bf6e-e3e53174ced3` | 270 | gut; im Vergleich kleiner als Stufe 7, beim Einbau vergrößern |
| trainingsplatz-s4 | `01a29dfd-1b44-7866-936d-75e303d3c18d` | 270 | gut |
| trainingsplatz-s7 | `01a29e4d-8810-72cf-a371-908045ecac44` | 270 | etwas leer |
| trainingsplatz-s10 | `01a29e55-5dc4-754a-a090-d27c9c614d58` | 270 | gut |
| wachturm-s4 | `01a29df8-7c93-7b65-8183-3fdd4fde3014` | 270 | viel Rot, vom User angenommen |
| wachturm-s7 | `01a29e49-9b44-7db4-a54d-0bceeef5924e` | 270 | gut |
| wachturm-s10 | `01a29e55-67c1-7549-b0fe-66f1eb2168de` | 270 | gut; niedriger als Stufe 4, beim Einbau anpassen |
| palisade-s4 | `01a29dfd-2bad-76f4-b5cf-9d748f3259ca` | 0 | gut |
| palisade-s7 | `01a29e49-cde8-7209-9ac9-d0331ec0869e` | 270 | Brettdach steht etwas über |
| palisade-s10 | `01a29e55-1885-7c95-94b4-dd2cb73b6c16` | 0 | gut, kleine Türme an beiden Enden; niedriger als Stufe 7, beim Einbau anpassen |
| werft-s4 | `01a29e00-2bea-7d1e-a683-75374c3662a9` | 0 | ersetzt: nur Boot mit Dach |
| **werft-s4-2 (nehmen)** | `01a29e61-6d92-7b69-9d8a-6d44b624888c` | 270 | zweiter Versuch, gut; Tor an der Giebelseite |
| werft-s7 | `01a29e46-a680-7c48-8528-1918116c73d6` | 0 | gut |
| werft-s10 | `01a29e4d-15a6-700b-b277-8eeb1adf7cc5` | 270 | Dach leicht geschwungen |
| methalle-s4 | `01a29e00-7b61-7eeb-b24a-95c215c49bd7` | 270 | ersetzt: flach, kaum mehr als Stufe 3 |
| **methalle-s4-2 (nehmen)** | `01a29e61-1b80-7cb2-b28e-ba9984c91a63` | 270 | zweiter Versuch, gut; Tür an der Giebelseite, recht dunkel |
| methalle-s7 | `01a29e46-63ce-7bb9-8d52-eef00737e8b0` | 270 | gut |
| methalle-s10 | `01a29e4d-4b1a-76b0-8c99-6f71307cb074` | 0 | gut |
| kaserne-s4 | `01a29e00-b097-77ed-a907-5ded7f8f3a64` | 180 | gut |
| kaserne-s7 | `01a29e49-ca3b-70b1-9500-8871d08adeef` | 180 | gut |
| kaserne-s10 | `01a29e50-b9b9-7307-9edb-ebd6d1603586` | 0 | ersetzt: flach und schmal, Stufe 7 wirkt größer |
| **kaserne-s10-2 (nehmen)** | `01a29e62-495d-76e2-bd89-aee928197aef` | 270 | zweiter Versuch, sehr gut; Modell ohne Rückseite, darum mit `doppelt.mjs … -1 0.33` zweimal Rücken an Rücken gesetzt |
| teil-fackel | `01a29e57-ce10-7ddc-b1c3-b09ce5c932a5` | – | gut |
| teil-fellbuendel | `01a29e59-b1c3-7ac6-904e-ffe11bc1d0eb` | – | hoher Stapel, klein einsetzen |
| teil-fellstange | `01a29e57-f1e2-7127-959e-2193d36cddcc` | – | gut |
| teil-geweih | `01a29e5b-1dee-7192-a556-05493ea0f368` | – | ganzer Hirschkopf statt nur Geweih |
| teil-schild-rot | `01a29e59-9a0f-7b45-9881-9c9f29e61801` | – | gut |
| teil-stoffbahn | `01a29e59-c7b1-7d68-855d-c801e78e3abd` | – | gut |
| teil-banner | `01a29e5a-a86a-78c5-9ada-ff24b0448d5f` | – | gut |
| teil-schild-gold | `01a29e5b-b482-77e7-b9e5-064a5e284011` | – | gut |

## Entscheidung des Users (22.12.2026): „mach mit Schmuck“
Neue Tripo-Gebäude auf Stufe 4, 7 und 10, dazwischen Schmuck-Teile (5, 6, 8, 9); Aussehen Stein → Rot → Gold wie in
der Übersicht, die er am 22.12. bekam und mit „passt“ beantwortet hat. 44 Modelle × 40 = 1.760 Credits von rund 2.600.
Zuerst Langhaus 4/7/10 als Probe (120 Credits), **erst nach seinem ausdrücklichen Ja**. Schwach in den heutigen Stufen:
Wachturm St. 2, Eisenmine St. 2, Methalle St. 3, Holzfällerlager St. 3 (Neuversuch wäre 160 Credits, noch nicht entschieden).
Bauzeiten (unten unter „Regeln“) sind weiter ein Vorschlag.

**L.4 Langhaus Stufe 4 (Tripo)**
```
A single very long rectangular Viking longhouse, about two and a half times as long as wide, one straight ridge with a steep dark grey shingle roof and a carved dragon head at each gable end, no curved or upturned eaves, no tower, no pagoda, dark grey fitted stone ground floor and a timber upper floor, a row of round wooden shields under the eaves, a heavy double door with iron fittings in the middle of the long front side, a low stone base with a few steps. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors with accents of deep red, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone, plain light grey background, even lighting, no ground plate, no smoke, no fire, no water, no people, no animals, no text.
```
**L.7 Langhaus Stufe 7 (Tripo)**
```
A single very long rectangular Viking longhouse, about two and a half times as long as wide, one straight ridge with a steep dark grey shingle roof and a carved dragon head at each gable end, no curved or upturned eaves, no tower, no pagoda, high dark grey stone walls with thick carved timber beams, a large carved entrance porch in the middle of the long front side with two tall carved wooden warrior figures beside the door, plain deep red cloth banners without symbols, a row of red shields under the eaves, the dragon heads on the gables gilded, a raised stone base with steps. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors with accents of deep red and a little gold, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone, plain light grey background, even lighting, no ground plate, no smoke, no fire, no water, no people, no animals, no text.
```
**L.10 Langhaus Stufe 10 (Tripo)**
```
A single very long rectangular Viking longhouse, about two and a half times as long as wide, one straight ridge with a steep dark grey shingle roof and a carved dragon head at each gable end, no curved or upturned eaves, no tower, no pagoda, the grandest royal great hall, massive walls of large dressed dark grey stones and dark carved timber, a golden ridge along the whole roof, big golden dragon heads on both gables, a grand entrance porch in the middle of the long front side with golden carved pillars and two tall golden statues of bearded Norse kings beside the door, long plain deep red banners with gold trim without symbols, a row of red and gold shields under the eaves, a high stone base with wide steps. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors with accents of deep red and gold, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone, plain light grey background, even lighting, no ground plate, no smoke, no fire, no water, no people, no animals, no text.
```

## Was dafür alles geändert werden muss
- `js/wirtschaft.js`: `MAX_STUFE` 10, Kosten, Bauzeit und Wirkung je Stufe für alle 12 Gebäude.
- `js/dorfserver.js` (`REGELN` hochzählen, Funktion neu bündeln, der User fügt sie neu ein).
- `js/dorfplan.js` / `js/dorf.js`: Modelle je Stufe (`stufen`), Grundfläche bleibt in allen Stufen gleich.
- Schwierigkeit: Kapitel 1–3 sind auf „voll ausgebaut = Stufe 3“ eingestellt. Mit Stufe 10 wären sie zu leicht,
  deshalb braucht es ein **Kapitel 4** mit stärkeren Dörfern und Schlachten. Computer-Dörfer (`js/bots.js`)
  und Überfälle (`js/ziel.js`, Wachen je Langhaus-Stufe) wachsen mit.
- Texte in 21 Sprachen, Prüfungen, Bilder.

## Regeln (Vorschlag)
- Langhaus bis 10; andere Gebäude wie bisher höchstens eine Stufe über dem Langhaus.
- Kosten je Stufe etwa ×1,6, das Lager im Vorratshaus wächst so mit, dass jede Stufe hineinpasst.
- Bauzeit: St. 4 1 h, 5 2 h, 6 4 h, 7 8 h, 8 12 h, 9 18 h, 10 24 h (der 3. Bauarbeiter aus dem Shop lohnt sich mehr).

| Gebäude | Stufe 3 heute | Stufe 10 (Vorschlag) |
| --- | --- | --- |
| Langhaus | andere bis St. 3 | andere bis St. 10, mehr Wachen bei Überfällen |
| Holzfällerlager / Lehmgrube / Eisenmine | 200 / 170 / 100 je h | etwa ×8 (1.600 / 1.400 / 800 je h) |
| Vorratshaus | Lager 5.000, Gold 4.000 | Lager etwa 60.000, Gold 40.000 |
| Schmiede | +20 % Schaden | +50 % |
| Trainingsplatz | 22 Plätze, +10 % Leben | 34 Plätze, +25 % Leben |
| Wachturm | 20 Schaden je Pfeil | 40, ab St. 6 ein dritter Turm |
| Palisade | 650 Leben je Stück | 1.600 |
| Werft | Kriegsschrei 8 s | 12 s |
| Methalle | +30 % Beute | +60 % |
| Kaserne | alle 4 neuen Krieger frei | Kaserne-Krieger je Stufe stärker; neue Krieger auf St. 5, 7, 9 (brauchen neue Figuren) |

## Aussehen je Stufe (für Gemini und Tripo)
| Stufe | Leitbild |
| --- | --- |
| 1–3 | da (Holz → Holz auf Stein → Stein und Holz) |
| 4 | ausgebaut: zweites Stockwerk, mehr Stein, Eisenbeschläge |
| 5 | Wohlstand: bemalte Schnitzereien, farbige Schilde, Stoffbahnen |
| 6 | Festung: Steintürme, schwere Eisentore |
| 7 | Jarlshof: große Schnitzfiguren, Banner, erste Goldverzierung |
| 8 | Königshof: mächtiger Steinbau, vergoldete Drachenköpfe |
| 9 | Sagenhalle: riesige geschnitzte Säulen, Bronze und Gold |
| 10 | prachtvollste Stufe: goldener Dachfirst, Götterstatuen am Eingang |

## Wie viele Modelle (Möglichkeiten vor seiner Antwort)
12 Gebäude × 7 Stufen = 84 Modelle. Möglichkeiten:
- **A:** jede Stufe eigenes Modell: 84 Modelle.
- **B:** neues Modell auf Stufe 4, 6, 8, 10 (dazwischen das vorige Modell mit Zusätzen aus dem Spiel, z. B. Banner,
  Fackelständer, Schilde): 48 Modelle.
- **C:** neues Modell auf Stufe 4, 7, 10: 36 Modelle.

## Zusatz-Teile (Vorschlag, für die Stufen zwischen den neuen Modellen)
Kleine Tripo-Modelle, die das Spiel rund um jedes Gebäude stellt. Jede Stufe bringt etwas dazu, nichts verschwindet.
| Stufe | kommt dazu |
| --- | --- |
| 5 | Fackelständer an der Tür (Flamme aus dem Spiel, wie am Lagerfeuer) und Felle über dem Geländer |
| 6 | rote Stoffbahnen und rot bemalte Schilde |
| 8 | Geweih über der Tür, Fellbündel, mehr Fackeln |
| 9 | große rote Banner auf Stangen, goldene Schilde |
Modelle dafür: Fackelständer, Fellbündel, Fell über einem Balken, rote Stoffbahn, rotes Schild, Geweih, Banner auf Stange,
goldenes Schild. Das ganze Gebäude rot einfärben geht im Spiel auch, sieht aber grob aus (es färbt alles, auch Stein).


## Vorschau-Prompts für Bild-KIs (Muse, Gemini), 21.12.
Je Gebäude ein Bild mit Stufe 4, 7 und 10 nebeneinander, nur zum Ansehen. Für Tripo später je Stufe ein eigener Prompt.

**V.1 Langhaus**
```
Three upgrade stages of the same Viking building shown side by side on a plain light grey background, left to right getting larger and more impressive, same three-quarter view from slightly above. Left: a Viking longhouse grown to two storeys, timber upper floor on a stone ground floor, iron-bound double door, furs over the railing. Middle: a jarl's hall, longer and taller, huge carved wooden warrior figures at the entrance, deep red cloth banners without symbols, first gilded details on the carved dragon heads, torches at the door. Right: the grandest royal great hall, massive fitted stone and dark timber, a golden roof ridge, gilded dragon heads on all gables, two tall carved statues of Norse gods flanking the entrance, red and gold banners, rows of red and gold shields. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors with accents of deep red and gold, cold overcast light, no people, no animals, no text.
```
**V.2 Holzfällerlager**
```
Three upgrade stages of the same Viking building shown side by side on a plain light grey background, left to right getting larger and more impressive, same three-quarter view from slightly above. Left: a lumber yard with a two-storey workshop, a wooden crane, long sheds full of planks, furs hanging on a rail. Middle: a large timber works with a big wooden sawmill wheel without water, several cranes, carved posts, red cloth awnings over the log stacks, torches. Right: a huge royal timber yard, tall stone and timber hall, giant stacks of planks and logs, a heavy crane with iron fittings, gilded carvings on the gables, red banners. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors with accents of deep red and gold, cold overcast light, no people, no animals, no text.
```
**V.3 Lehmgrube**
```
Three upgrade stages of the same Viking building shown side by side on a plain light grey background, left to right getting larger and more impressive, same three-quarter view from slightly above. Left: a brickworks with a deep timber-lined clay pit, a domed brick kiln with a closed iron door, roofed drying racks. Middle: a larger brickworks with two kilns, a wooden hoist, a red-painted storehouse, neat stacks of bricks, torches. Right: a grand brick and pottery works, three kilns, a stone hall with a red tiled roof, rows of clay jars, red banners and gilded roof ends. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors with accents of deep red and gold, cold overcast light, no people, no animals, no text.
```
**V.4 Eisenmine**
```
Three upgrade stages of the same Viking building shown side by side on a plain light grey background, left to right getting larger and more impressive, same three-quarter view from slightly above. Left: an iron mine with two tunnels in a rocky hill, a wooden headframe with a winch, ore carts on rails. Middle: a bigger mine with a stone tower over the shaft, iron-bound gates, red cloth over the storehouse door, torches at the tunnels. Right: a mighty royal mine, a fortified stone gatehouse in front of the tunnel, a huge winch wheel, many ore carts, stacks of iron bars, gilded carvings and red banners. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors with accents of deep red and gold, cold overcast light, no people, no animals, no text.
```
**V.5 Vorratshaus**
```
Three upgrade stages of the same Viking building shown side by side on a plain light grey background, left to right getting larger and more impressive, same three-quarter view from slightly above. Left: a long two-storey warehouse on a stone ground floor with a hoist beam, barrels and sacks. Middle: a larger storehouse complex, two buildings joined by a covered walkway, red-painted doors, furs and torches. Right: a royal treasury storehouse, massive stone and timber, heavy iron-bound doors, chests of gold and silver visible at the entrance, gilded roof ends, red banners. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors with accents of deep red and gold, cold overcast light, no people, no animals, no text.
```
**V.6 Schmiede**
```
Three upgrade stages of the same Viking building shown side by side on a plain light grey background, left to right getting larger and more impressive, same three-quarter view from slightly above. Left: a stone weapon forge with a tall chimney, an open workshop with anvils and weapon racks. Middle: a bigger smithy with two chimneys, red cloth over the racks, polished helmets and shields on display, torches. Right: a royal armory forge, a great stone hall, three forges without fire, walls full of gleaming swords, axes, mail shirts and gold-trimmed shields, gilded dragon heads, red banners. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors with accents of deep red and gold, cold overcast light, no people, no animals, no text.
```
**V.7 Trainingsplatz**
```
Three upgrade stages of the same Viking building shown side by side on a plain light grey background, left to right getting larger and more impressive, same three-quarter view from slightly above. Left: a warrior training yard with a sturdy fence, straw dummies, weapon racks, a small barracks. Middle: a larger yard with a raised wooden judge's platform, red shields on the fence, furs, torches on posts. Right: a grand arena of stone and timber with a round tiered wooden stand, many dummies and targets, carved gilded posts, red banners. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors with accents of deep red and gold, cold overcast light, no people, no animals, no text.
```
**V.8 Wachturm**
```
Three upgrade stages of the same Viking building shown side by side on a plain light grey background, left to right getting larger and more impressive, same three-quarter view from slightly above. Left: a tall Viking defense tower, stone base two storeys high, timber fighting platform, shingle roof. Middle: a taller tower, stone up to the platform, iron-bound shutters, red shields along the railing, torches, a big signal horn. Right: a mighty royal watchtower, three storeys of stone, a wide timber top with a gilded dragon head on the roof, red banners, stacks of spears. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors with accents of deep red and gold, cold overcast light, no people, no animals, no text.
```
**V.9 Palisade**
```
Three upgrade stages of the same Viking building shown side by side on a plain light grey background, left to right getting larger and more impressive, same three-quarter view from slightly above. Each one a single straight wall section about three times as wide as tall with flat cut ends. Left: a fitted stone wall with a parapet of sharpened logs. Middle: a higher stone wall with a timber walkway roof, red shields hanging on the front, torches. Right: a massive royal fortress wall of large dressed stones with iron-capped wooden battlements, red banners and gilded spikes. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors with accents of deep red and gold, cold overcast light, no people, no animals, no text.
```
**V.10 Werft**
```
Three upgrade stages of the same Viking building shown side by side on a plain light grey background, left to right getting larger and more impressive, same three-quarter view from slightly above. Left: a huge timber boat hall with a complete longship inside and a tall crane. Middle: a larger shipyard with two longships, red and white sails, carved posts, torches. Right: a royal shipyard, a grand stone and timber hall, a magnificent longship with a gilded dragon head and red sail, rows of shields, red banners. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors with accents of deep red and gold, cold overcast light, no people, no animals, no text.
```
**V.11 Methalle**
```
Three upgrade stages of the same Viking building shown side by side on a plain light grey background, left to right getting larger and more impressive, same three-quarter view from slightly above. Left: a grand king's mead hall with tall carved pillars and a covered terrace with tables and barrels. Middle: an even larger feasting hall, red cloth hangings, furs on the benches, rows of drinking horns, torches. Right: a legendary golden mead hall, massive dark timber with a golden roof ridge, gilded carved pillars, golden drinking horns, red and gold banners. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors with accents of deep red and gold, cold overcast light, no people, no animals, no text.
```
**V.12 Kaserne**
```
Three upgrade stages of the same Viking building shown side by side on a plain light grey background, left to right getting larger and more impressive, same three-quarter view from slightly above. Left: a two-storey warriors' hall with a lookout balcony and a fenced practice yard. Middle: a larger barracks with a stone ground floor, red shields along the whole porch, furs, torches. Right: a royal warrior fortress hall, stone and timber, carved warrior statues at the gate, gilded dragon heads, red banners, weapon racks full of gleaming weapons. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors with accents of deep red and gold, cold overcast light, no people, no animals, no text.
```
**V.13 Zusatz-Teile (Stufe 5, 6, 8, 9)**
```
A sheet of eight separate Viking decoration props on a plain light grey background, evenly spaced: an iron torch stand, a bundle of furs, a fur draped over a wooden beam, a long deep red cloth hanging, a round shield painted deep red, a pair of large deer antlers on a wooden plaque, a tall pole with a red banner without symbols, a round shield with gold fittings. Gritty semi-realistic style, muted earthy colors with accents of deep red and gold, even lighting, no people, no animals, no text.
```
