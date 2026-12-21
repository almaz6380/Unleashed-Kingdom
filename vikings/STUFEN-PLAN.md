# Plan: Gebäude bis Stufe 10 (Entwurf vom 19.12.2026)

**Entscheidungen des Users (19.12.):**
- „Zwischen den Leveln sollen Unterschiede sichtbar sein, eventuell mit Fell, Fackeln, roter Farbe“. Vorschlag dazu:
  neue Tripo-Modelle auf Stufe 4, 7, 10 (36), dazwischen kommen **Zusatz-Teile** ans Gebäude, die für alle Gebäude
  gleich sind (Tabelle „Zusatz-Teile“ unten, etwa 8 kleine Modelle). So sieht jede Stufe anders aus.
- **Keine neuen Kapitel: die alten Kapitel werden schwerer** (Gegner wachsen mit dem eigenen Dorf). Wie genau, ist noch
  offen; die Runen-Rekorde bleiben.

Wunsch des Users: „Plan bis Stufe 10“. Heute hat jedes Gebäude 3 Stufen (`MAX_STUFE` 3 in `js/wirtschaft.js`).
Alle Zahlen hier sind ein Vorschlag; vor dem Einbau mit den Prüfungen nachrechnen.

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
