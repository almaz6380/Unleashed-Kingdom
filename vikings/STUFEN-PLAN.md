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
Je Gebäude ein Bild mit Stufe 4, 7 und 10 nebeneinander (nur zum Ansehen; für Tripo später je Stufe ein eigener
Prompt). Anfang immer: „Three upgrade stages of the same Viking building shown side by side on a plain light grey
background, left to right getting larger and more impressive, same three-quarter view from slightly above.“ Ende immer:
„Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors with accents of deep red and gold,
cold overcast light, no people, no animals, no text.“ Die Mitte je Gebäude steht im Chat vom 21.12. (unten wiederholt
nur die Liste): Langhaus, Holzfällerlager, Lehmgrube, Eisenmine, Vorratshaus, Schmiede, Trainingsplatz, Wachturm,
Palisade, Werft, Methalle, Kaserne, dazu ein Bogen mit den 8 Zusatz-Teilen.
