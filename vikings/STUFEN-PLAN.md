# Plan: Gebäude bis Stufe 10 (Entwurf vom 19.12.2026)

**Entscheidungen des Users (19.12.):**
- „Zwischen den Leveln sollen Unterschiede sichtbar sein, eventuell mit Fell, Fackeln, roter Farbe“. Vorschlag dazu:
  neue Tripo-Modelle auf Stufe 4, 7, 10 (36), dazwischen kommen **Zusatz-Teile** ans Gebäude, die für alle Gebäude
  gleich sind (Tabelle „Zusatz-Teile“ unten, etwa 8 kleine Modelle). So sieht jede Stufe anders aus.
- **Keine neuen Kapitel: die alten Kapitel werden schwerer** (Gegner wachsen mit dem eigenen Dorf). Wie genau, ist noch
  offen; die Runen-Rekorde bleiben.

Wunsch des Users: „Plan bis Stufe 10“. Heute hat jedes Gebäude 3 Stufen (`MAX_STUFE` 3 in `js/wirtschaft.js`).
Alle Zahlen hier sind ein Vorschlag; vor dem Einbau mit den Prüfungen nachrechnen.

## STAND TRIPO (22.12.2026, 14:45) – hier geht es im neuen Chat weiter
**Erlaubnis des Users (22.12.):** „du hast die erlaubnis alle figuren zu erstellen. du musst nicht für jede figur erneut fragen“.
Gilt für die 44 geplanten Modelle. Zweitversuche und Modelle darüber hinaus vorher fragen. Die App zeigte im alten Chat
trotzdem bei jedem Tripo-Aufruf eine Freigabe-Karte (nervt ihn sehr); darum der neue Chat. Kommt sie wieder: nicht weiter
Aufrufe stapeln, sondern in einem Satz sagen, dass die Einstellung nicht greift, und mit ihm entscheiden.

14 von 44 in Auftrag gegeben (560 Credits), **31 fehlen** (Texte: `werkzeug/stufen/tripo-texte.json`, Abschnitt `offen`,
wörtlich nehmen). Einstellungen: `tripo_text_to_model`, hd, `v3.5-20261108`, texture true, pbr false, texture_quality standard,
Schlüssel `vikings-<name>-1` (z. B. `vikings-schmiede-s7-1`; gleicher Schlüssel berechnet nichts doppelt). 4 auf einmal gingen.

| Modell | Tripo | Stand |
| --- | --- | --- |
| langhaus-s4 | Modell `01a29dea-e706-75e4-a98c-bf3ec71304d2` | geladen; recht niedrig |
| langhaus-s7 | Modell `01a29def-f7b7-767e-a395-e004eab8f488` | geladen; recht niedrig |
| langhaus-s10 | Modell `01a29df0-4510-7a92-a4fe-c9c127d98870` | geladen; gut |
| holzfaeller-s4 | Modell `01a29df8-dfa0-7849-bd11-97931ae53026` | geladen; gut |
| schmiede-s4 | Modell `01a29df8-bb83-7b47-868a-511771f44425` | geladen; gut, aber schon viel Rot |
| wachturm-s4 | Modell `01a29df8-7c93-7b65-8183-3fdd4fde3014` | geladen; gut, aber schon viel Rot |
| lehmgrube-s4 | Modell `01a29dfc-6887-7925-aff1-1cf9dee658ee` | fertig auf Tripo, noch nicht geladen/angesehen |
| eisenmine-s4 | Modell `01a29dfd-3e16-753d-bd56-58ca7f864617` | fertig auf Tripo, noch nicht geladen/angesehen |
| trainingsplatz-s4 | Modell `01a29dfd-1b44-7866-936d-75e303d3c18d` | fertig auf Tripo, noch nicht geladen/angesehen |
| palisade-s4 | Modell `01a29dfd-2bad-76f4-b5cf-9d748f3259ca` | fertig auf Tripo, noch nicht geladen/angesehen |
| vorratshaus-s4 | Aufgabe `01a29dfd-b143-7093-83e7-ac3dd2075f6f` | in Arbeit, Modellnummer über die Aufgabe holen |
| werft-s4 | Aufgabe `01a29dfd-df8e-7ca7-8365-f8843181d199` | in Arbeit, Modellnummer über die Aufgabe holen |
| methalle-s4 | Aufgabe `01a29dfe-610f-75ad-b309-84c61d15ac08` | in Arbeit, Modellnummer über die Aufgabe holen |
| kaserne-s4 | Aufgabe `01a29dfe-6ad5-7a65-ac32-30ff4adc02b5` | in Arbeit, Modellnummer über die Aufgabe holen |

Geladene Originale: Modell-Repo `Unleashed2`, `vorlagen/<name>-original.glb`. Verkleinern:
`werkzeug/figur-stufen.mjs … --art=gebaeude --stufen=30000`. Ansehen von vier Seiten: `werkzeug/stufen/` (`szene.html`,
`vier.cjs`, `vblatt.py`; Pfade darin zeigen noch auf den alten Arbeitsordner). „accents of deep red“ färbt ganze Wände rot,
darum bei Stufe 4 weggelassen. Noch nichts davon ist im Spiel eingebaut.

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
