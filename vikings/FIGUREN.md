# Vikings: Bild-Prompts für Tripo

**Schon da (Stand 28.11.2026):** 1.1 Axtkämpfer (Körper und Kleidung gut, Gesicht und Haare nur in Ordnung; der User
behält ihn), 1.2 Schildträger (sehr gut, aber nur mit 2K-Texturen exportiert), 1.3 Bogenschützin (gut), 1.4 Dorfwache
(gut). **Damit sind alle vier Figuren des Raubzugs da.** Seit 29.11.: 1.5 Axt des Anführers (gut, hängt schon in
seiner Hand), 1.7 Rundschild (gut), 1.9 Schwert (gut), 1.10 Langhaus (sehr gut). 1.8 Bogen kam mit dicker Sehne und
Sichel-Form; der zweite Versuch ohne Sehne wurde in Tripo unbrauchbar, der User behält den ersten, die Sehne macht
das Werkzeug dünn (`--sehne=0.2`). 1.11 Hütte (gut, aber der Rauch wurde ein
fester grauer Bogen; Prompt jetzt ohne Rauch, der User entscheidet), 1.12 Vorratshaus (sehr gut), 1.13 Wachturm (sehr
gut), 1.14 Langschiff (sehr gut). **Aus Gruppe 1 fehlt nur noch 1.6 einfache Axt.**
Gruppe 3 (29.11.): 3.1 Speerträger (gut), 3.2 Berserker (sehr gut), 3.4 Seherin (sehr gut), 3.5 feindlicher
Bogenschütze (gut), 3.6 Hauptmann (sehr gut), 3.7 Fürst (sehr gut), 3.8 Speer (Spitze gut, Schaft zu kurz), 3.9 Stab
(sehr gut). Gruppe 2: 2.1 Schmiede, 2.2 Methalle (beide sehr gut), 2.3 Trainingsplatz (gut). Gruppe 4: 4.1 Draugr,
4.2 Frostriese, 4.3 Seeschlange (alle sehr gut), 4.4 Drache (gut).
Gruppe 2 (29.11., dritter Stapel): 2.4 Werft, 2.5 Runenstein, 2.6 Holzfällerlager, 2.8 Fischerhütte (alle sehr gut),
2.7 Eisenmine (gut bis sehr gut), 2.9 Palisade (gut, eher ein Zaun mit Lücken).
2.10 Tor (29.11., sehr gut: zwei Tortürme, Doppeltor mit Eisenbändern, dichte Palisade an den Seiten).
1.6 einfache Axt (29.11., gut: raue, narbige Klinge, heller Holzstiel, Lederwicklung mit loser Schnur).
3.3 Schildmaid (29.11., sehr gut; nach dem ALTEN Prompt mit blonden Zöpfen und Schuppenweste erzeugt. Darauf
hingewiesen, der User behält sie: „Nein sie passt so“).
**Damit sind alle Modelle der Liste da.** 10.12. (Abo-Ende): S.8 Eisenmine, S.10 Vorratshaus, S.12 Schmiede je Stufe 2 erzeugt und eingebaut; ohne eigenes
Modell bleiben S.4, S.9, S.11, S.13, S.15. 11.12.: S.14 Trainingsplatz Stufe 2 (`trainingsplatz-s2`, gleicher Platz,
auch für Stufe 3); S.11 Vorratshaus Stufe 3 (`vorratshaus-s3`, Platz dafür auf 8 m vergrößert). Dazu seine Entscheidungen zu Bogen und Hütte.

**Kulisse (29.11., Zusatz, im Chat vorgeschlagen):** Kiefer, Felsen, Schatztruhe (gut), Keule des Frostriesen (sehr gut), Birke (schwach: kahl, Vorschlag nur Kiefern; er entscheidet). Alle in Unleashed2. Früher offen: Birke, Schatztruhe,
Keule des Frostriesen, eventuell Tripo-Rig für Drache und Seeschlange. Prompts dafür stehen im Chat vom 29.11.

**Kein Rauch, kein Feuer, kein Wasser in die Prompts:** Tripo macht daraus feste Körper.

**In der Tripo-App am Handy:** Unter dem Bild liegen zwei Zeichen. **Diamant** = feine Stufe mit Farbe (richtig).
**Gitter** = grobes graues Netz ohne Farbe (unbrauchbar). Vor „Generieren“ muss der Diamant hell hinterlegt sein,
keine Stilvorlage antippen. Die fertige GLB direkt im Chat schicken (geht bis etwa 20 MB) oder als Drive-Link; Links
auf die Tripo-Seite lassen sich nicht öffnen.

Seit 28.11. steht in allen Figuren-Prompts zusätzlich „sharp detailed face with clearly visible eyes“ und ein
Hochformat, das die Figur fast ausfüllt (das Gesicht des Axtkämpfers war schwach). Ob das hilft, ist offen: Die
Bogenschützin wurde noch ohne die Zusätze gut.

Stand 27.11.2026. Alle Bilder im selben rauen, fast echten Stil wie der Anführer. Der User erzeugt die Bilder (Gemini oder
kie.ai), macht daraus in Tripo 3D-Modelle und schickt sie als Drive-Link. **Sein Tripo-Abo läuft bald aus**, deshalb
stehen hier alle Prompts auf einmal, nach Dringlichkeit geordnet.

So geht es weiter wie beim Anführer:
- In Tripo aus dem Bild das Modell erzeugen, **höchste Qualität, ohne Retopo, als GLB** exportieren.
- Den Link zur Datei schicken (nicht zum Ordner).
- Figuren stehen mit leeren Händen da, Waffen sind eigene Modelle und kommen im Spiel an die Hand.
- Vor Tripo prüfen: Arme stehen vom Körper ab, Hände und Füße sind ganz zu sehen, der Hintergrund ist leer.
- Mixamo kostet nichts und läuft nicht ab. Eilig sind nur die Modelle aus Tripo.
- Die Gebäude und der Inhalt des eigenen Dorfs (Abschnitt 2) sind ein Vorschlag aus der Analyse, noch keine Entscheidung.

Der Anführer selbst ist fertig (Prompts in `../VIKINGS-ANALYSE.md`, Abschnitt 10).

## 1. Zuerst: alles für den Raubzug
Diese 14 braucht der Probekampf, damit kein Platzhalter mehr zu sehen ist.

**1.1 Axtkämpfer**
```
A single young Viking raider in his late twenties, lean and wiry, shoulder-length brown hair with two thin braids at the temples, a short brown beard, a rust-red wool tunic with the sleeves torn off at the shoulders, bare muscular arms with a few simple dark blue tattoos, a brown leather belt, dark grey trousers, wrapped leg bindings and leather boots, no helmet, no weapons. Gritty semi-realistic style, realistic body proportions, weathered skin, worn and patched clothing, muted earthy colors, cold overcast light, grim serious expression, sharp detailed face with clearly visible eyes. Full body from head to feet, front view, standing upright in a clear A-pose with both arms held about 40 degrees away from the body, hands open and empty, legs slightly apart with a gap between them, tall portrait image, the whole figure fits inside the frame with only a small margin above the head and below the feet, plain light grey background, even lighting, no ground shadow, no text.
```

**1.2 Schildträger**
```
A single big heavy-set Viking warrior in his forties with very broad shoulders, a thick red-brown beard braided into two plaits, a plain iron helmet with a nose guard, a knee-length chainmail shirt over a dark green wool tunic, thick leather bracers, a wide leather belt, dark trousers, wrapped leg bindings and heavy boots, no shield, no weapons. Gritty semi-realistic style, realistic body proportions, weathered skin, worn and patched clothing, muted earthy colors, cold overcast light, grim serious expression, sharp detailed face with clearly visible eyes. Full body from head to feet, front view, standing upright in a clear A-pose with both arms held about 40 degrees away from the body, hands open and empty, legs slightly apart with a gap between them, tall portrait image, the whole figure fits inside the frame with only a small margin above the head and below the feet, plain light grey background, even lighting, no ground shadow, no text.
```

**1.3 Bogenschützin**
```
A single young Viking woman archer in her mid twenties, athletic and slim, long copper-red hair in one tight braid over the shoulder, a moss-green short cloak with the hood down, a fitted brown leather jerkin over a grey linen shirt, a leather bracer on the left forearm, a leather quiver with arrows strapped to the back, dark trousers and soft leather boots, no helmet, no bow, no weapons. Gritty semi-realistic style, realistic body proportions, weathered skin, worn and patched clothing, muted earthy colors, cold overcast light, grim serious expression, sharp detailed face with clearly visible eyes. Full body from head to feet, front view, standing upright in a clear A-pose with both arms held about 40 degrees away from the body, hands open and empty, legs slightly apart with a gap between them, tall portrait image, the whole figure fits inside the frame with only a small margin above the head and below the feet, plain light grey background, even lighting, no ground shadow, no text.
```

**1.4 Dorfwache (Gegner)**
```
A single village guard of a foreign coastal kingdom, a man in his thirties, short dark hair, clean-shaven with a short dark moustache, a simple conical iron helmet, a padded dark red gambeson reaching to the thighs, a leather belt with a small pouch, brown trousers and plain leather shoes, no shield, no weapons. Gritty semi-realistic style, realistic body proportions, weathered skin, worn and patched clothing, muted earthy colors, cold overcast light, grim serious expression, sharp detailed face with clearly visible eyes. Full body from head to feet, front view, standing upright in a clear A-pose with both arms held about 40 degrees away from the body, hands open and empty, legs slightly apart with a gap between them, tall portrait image, the whole figure fits inside the frame with only a small margin above the head and below the feet, plain light grey background, even lighting, no ground shadow, no text.
```

**1.5 Axt des Anführers**
```
A single large Viking bearded battle axe for one hand, a long ash-wood shaft with leather wrapping at the grip, a broad iron bearded blade engraved with fine knotwork, a small iron cap at the end of the shaft. Gritty semi-realistic style, worn and used, muted earthy colors, cold overcast light. The object stands perfectly vertical with the blade at the top and the grip at the bottom, seen flat from the side, shown alone, whole object visible, plain light grey background, even lighting, no hand, no person, no ground shadow, no text.
```

**1.6 Einfache Axt (für die Axtkämpfer)**
```
A single simple Viking hand axe, a plain wooden shaft darkened by use, a small rough iron blade with nicks and scratches, no decoration. Gritty semi-realistic style, worn and used, muted earthy colors, cold overcast light. The object stands perfectly vertical with the blade at the top and the grip at the bottom, seen flat from the side, shown alone, whole object visible, plain light grey background, even lighting, no hand, no person, no ground shadow, no text.
```

**1.7 Rundschild**
```
A single round wooden Viking shield made of planks, painted in faded dark blue and off-white quarters, a domed iron boss in the centre, a rawhide rim with iron clamps, scratches and dents. Gritty semi-realistic style, worn and used, muted earthy colors, cold overcast light. The shield stands upright and is seen exactly from the front, shown alone, whole object visible, plain light grey background, even lighting, no hand, no person, no ground shadow, no text.
```

**1.8 Bogen** (neu am 29.11.: Mit dem ersten Prompt kam die Sehne als dickes Band, und die Wurfarme waren sichelförmig.
Jetzt ohne Sehne, die zeichnet das Spiel selbst als dünne Linie.)
```
A single slender Viking longbow carved from one piece of yew wood, about as tall as a man, narrow thin limbs that taper evenly towards both tips, a gentle even curve like a strung bow, a short leather-wrapped grip in the middle, small notches at both tips, no bowstring, no string at all, no arrow. Gritty semi-realistic style, worn and used, muted earthy colors, cold overcast light. The bow stands perfectly vertical and is seen flat from the side so that the curve is clearly visible, shown alone, whole object visible, plain light grey background, even lighting, no hand, no person, no ground shadow, no text.
```

**1.9 Schwert (für die Wache)**
```
A single plain early medieval one-handed sword, a straight double-edged iron blade with a shallow groove, a short straight crossguard, a leather-wrapped grip and a small round pommel. Gritty semi-realistic style, worn and used, muted earthy colors, cold overcast light. The object stands perfectly vertical with the blade at the top and the grip at the bottom, seen flat from the side, shown alone, whole object visible, plain light grey background, even lighting, no hand, no person, no ground shadow, no text.
```

**1.10 Langhaus**
```
A single large Viking longhouse, the hall of a chieftain, long and low with a steep turf-and-shingle roof that curves slightly like an upturned boat, carved dragon heads on the crossed gable beams, thick timber walls, a heavy double door at the front with two round painted shields beside it, a smoke hole in the roof. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```

**1.11 Hütte** (geändert am 29.11.: „thin smoke rising from the roof“ wurde bei Tripo ein fester grauer Bogen. Jetzt ohne Rauch.)
```
A single small Viking dwelling hut, low wattle-and-daub walls, a steep thatched roof reaching almost to the ground, a small plank door, a stack of firewood beside the door, a small smoke hole in the roof, no smoke, no fire. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```

**1.12 Vorratshaus**
```
A single small Viking storehouse raised on short thick wooden posts to keep out mice, plank walls, a shingle roof, a sturdy locked door reached by three wooden steps, two barrels and a few sacks stacked beside the steps. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```

**1.13 Wachturm**
```
A single tall wooden Viking watchtower, four heavy corner posts braced with crossed beams, a ladder leading up to a covered lookout platform with a low wooden parapet and a small shingle roof, a signal horn hanging on a post. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```

**1.14 Langschiff**
```
A single Viking longship pulled up on land, a long slender clinker-built hull of dark oak, a carved dragon head at the bow and a curled tail at the stern, a single mast with a furled red-and-white striped sail, a row of round painted shields along the side, oars stowed inside. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```

## 2. Danach: Gebäude für dein eigenes Dorf
Vorschlag aus der Analyse. Lass weg, was du nicht willst. Ausbaustufen brauchst du in Tripo nicht.

**2.1 Schmiede**
```
A single Viking smithy, an open-fronted timber shed with a shingle roof, a stone forge with glowing coals and a leather bellows, an anvil on a tree stump, tongs and hammers hanging on the wall, a water trough. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```

**2.2 Methalle**
```
A single Viking mead hall, a wide timber feasting hall with a high shingle roof, carved door posts, a big open double door, long benches and stacked mead barrels under a porch roof, drinking horns hanging beside the door. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```

**2.3 Trainingsplatz**
```
A single Viking training yard, a small square of trampled earth enclosed by a low log fence, three straw training dummies on posts with old shields, a wooden weapon rack with spears and round shields, an archery target made of straw. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```

**2.4 Werft**
```
A single Viking boat shed and shipyard, a long open timber roof on posts, underneath it a half-built longship hull on wooden supports with exposed ribs, stacks of planks, coils of rope, a tar barrel. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```

**2.5 Runenstein**
```
A single tall standing Viking runestone, a rough grey granite slab taller than a man, carved with a winding serpent band filled with runes and traces of red paint, moss at the base, a ring of small stones around it. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```

**2.6 Holzfällerlager**
```
A single Viking woodcutter camp, a small log cabin with a turf roof, beside it a large pile of stacked logs, a sawhorse with a half-sawn trunk, an axe stuck in a chopping block, a handcart. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```

**2.7 Eisenmine**
```
A single small Viking iron mine, a timber-framed tunnel entrance set into a rocky mound, a wooden cart filled with dark ore on short rails, pickaxes leaning against the frame, an oil lamp hanging at the entrance. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```

**2.8 Fischerhütte**
```
A single Viking fisher hut, a small plank hut with a turf roof, wooden racks beside it with rows of fish hung up to dry, nets draped over poles, a small rowing boat lying upside down, baskets. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```

**2.9 Palisade**
```
A single straight section of a Viking palisade wall, a row of thick upright logs sharpened to points at the top, bound together with rope and crossbeams, about three times as wide as it is high. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```

**2.10 Tor der Palisade**
```
A single Viking palisade gate, two tall square timber gate towers with small roofs, between them a heavy double gate of planks with iron bands standing closed, short sections of sharpened log wall on both sides. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```

## 3. Später: weitere Krieger und Gegner
Für Feldschlachten und spätere Inseln.

**3.1 Speerträger**
```
A single tall young Viking spearman about 20 years old, long blond hair tied in a topknot, light stubble, a sleeveless sheepskin vest over a pale blue wool tunic, a leather belt with a seax knife in its sheath, grey trousers, wrapped leg bindings and leather boots, no helmet, no spear, no weapons. Gritty semi-realistic style, realistic body proportions, weathered skin, worn and patched clothing, muted earthy colors, cold overcast light, grim serious expression, sharp detailed face with clearly visible eyes. Full body from head to feet, front view, standing upright in a clear A-pose with both arms held about 40 degrees away from the body, hands open and empty, legs slightly apart with a gap between them, tall portrait image, the whole figure fits inside the frame with only a small margin above the head and below the feet, plain light grey background, even lighting, no ground shadow, no text.
```

**3.2 Berserker**
```
A single huge Viking berserker in his thirties, a bare chest covered in dark blue tattoos and old scars, a brown bear pelt worn as a cloak with the bear's head as a hood, a wild black beard, a wide belt with iron rings, fur-trimmed trousers, leather wraps around the wrists, heavy boots, no weapons. Gritty semi-realistic style, realistic body proportions, weathered skin, worn and patched clothing, muted earthy colors, cold overcast light, grim serious expression, sharp detailed face with clearly visible eyes. Full body from head to feet, front view, standing upright in a clear A-pose with both arms held about 40 degrees away from the body, hands open and empty, legs slightly apart with a gap between them, tall portrait image, the whole figure fits inside the frame with only a small margin above the head and below the feet, plain light grey background, even lighting, no ground shadow, no text.
```

**3.3 Schildmaid** (neu am 29.11.: die erste Fassung mit blonden Zöpfen und Lederrüstung sah dem User zu sehr nach
einer Schauspielerin aus der Serie „Vikings“ aus. Deshalb jetzt älter, stämmig, dunkles kurzes Haar, gewöhnliches
Gesicht, Steppmantel.)
```
A single Viking shieldmaiden in her late thirties, short and stocky with broad shoulders and strong arms, dark brown hair cut short at the jaw and tied back with a leather cord, a round weathered face with freckles, a crooked nose that was once broken, a pale scar through the left eyebrow, an ordinary unglamorous face, a thick moss-green quilted wool coat reaching to the knees with leather patches on the shoulders, a brown wool hood lying back on the shoulders, a wide leather belt with a small knife in a sheath, grey wool trousers, wrapped leg bindings and worn leather boots, no helmet, no shield, no weapons. An original character, not resembling any actress, celebrity or character from films or TV series. Gritty semi-realistic style, realistic body proportions, weathered skin, worn and patched clothing, muted earthy colors, cold overcast light, grim serious expression, sharp detailed face with clearly visible eyes. Full body from head to feet, front view, standing upright in a clear A-pose with both arms held about 40 degrees away from the body, hands open and empty, legs slightly apart with a gap between them, tall portrait image, the whole figure fits inside the frame with only a small margin above the head and below the feet, plain light grey background, even lighting, no ground shadow, no text.
```

**3.4 Seherin**
```
A single elderly Viking seer woman about 60 years old, long grey-white hair with small bone beads, a long dark blue-grey woollen dress, a cloak of black raven feathers over the shoulders, a necklace of amber and small bones, a belt with hanging pouches, no staff, no weapons. Gritty semi-realistic style, realistic body proportions, weathered skin, worn and patched clothing, muted earthy colors, cold overcast light, grim serious expression, sharp detailed face with clearly visible eyes. Full body from head to feet, front view, standing upright in a clear A-pose with both arms held about 40 degrees away from the body, hands open and empty, legs slightly apart with a gap between them, tall portrait image, the whole figure fits inside the frame with only a small margin above the head and below the feet, plain light grey background, even lighting, no ground shadow, no text.
```

**3.5 Feindlicher Bogenschütze**
```
A single archer of a foreign coastal kingdom, a slim young man with a short dark beard, a dark red hood covering head and shoulders, a brown quilted jacket, a leather quiver with arrows on the hip, a leather bracer on the left forearm, grey trousers and ankle boots, no bow, no weapons. Gritty semi-realistic style, realistic body proportions, weathered skin, worn and patched clothing, muted earthy colors, cold overcast light, grim serious expression, sharp detailed face with clearly visible eyes. Full body from head to feet, front view, standing upright in a clear A-pose with both arms held about 40 degrees away from the body, hands open and empty, legs slightly apart with a gap between them, tall portrait image, the whole figure fits inside the frame with only a small margin above the head and below the feet, plain light grey background, even lighting, no ground shadow, no text.
```

**3.6 Feindlicher Hauptmann**
```
A single captain of the guard of a foreign coastal kingdom, a tall strong man in his forties with a greying beard, an iron helmet with cheek plates, a long chainmail hauberk under a plain dark red surcoat without any emblem, a broad sword belt, leather gloves, iron greaves over leather boots, no shield, no weapons. Gritty semi-realistic style, realistic body proportions, weathered skin, worn and patched clothing, muted earthy colors, cold overcast light, grim serious expression, sharp detailed face with clearly visible eyes. Full body from head to feet, front view, standing upright in a clear A-pose with both arms held about 40 degrees away from the body, hands open and empty, legs slightly apart with a gap between them, tall portrait image, the whole figure fits inside the frame with only a small margin above the head and below the feet, plain light grey background, even lighting, no ground shadow, no text.
```

**3.7 Feindlicher Fürst (Endgegner einer Insel)**
```
A single lord of a foreign coastal kingdom, a proud broad man in his fifties with a trimmed grey beard, a simple golden circlet, a heavy dark red cloak with a grey fur collar, a gilded scale armour over a black tunic, a jewelled belt, tall boots, no shield, no weapons. Gritty semi-realistic style, realistic body proportions, weathered skin, worn and patched clothing, muted earthy colors, cold overcast light, grim serious expression, sharp detailed face with clearly visible eyes. Full body from head to feet, front view, standing upright in a clear A-pose with both arms held about 40 degrees away from the body, hands open and empty, legs slightly apart with a gap between them, tall portrait image, the whole figure fits inside the frame with only a small margin above the head and below the feet, plain light grey background, even lighting, no ground shadow, no text.
```

**3.8 Speer**
```
A single Viking spear, a long straight ash-wood shaft, a leaf-shaped iron spearhead with a short socket, a strip of leather tied below the head. Gritty semi-realistic style, worn and used, muted earthy colors, cold overcast light. The spear stands perfectly vertical with the point at the top, seen flat from the side, shown alone, whole object visible, plain light grey background, even lighting, no hand, no person, no ground shadow, no text.
```

**3.9 Stab der Seherin**
```
A single Viking seer's staff, a long gnarled wooden staff with carved runes along the shaft, a raven skull, feathers and small amber beads tied to the top with leather cords. Gritty semi-realistic style, worn and used, muted earthy colors, cold overcast light. The staff stands perfectly vertical with the decorated end at the top, seen flat from the side, shown alone, whole object visible, plain light grey background, even lighting, no hand, no person, no ground shadow, no text.
```

## 4. Viel später: Endgegner aus den Sagen
Draugr und Frostriese sind menschenähnlich, das kann Mixamo. Seeschlange und Drache kann Mixamo nicht: bei diesen beiden in Tripo gleich auch „Rig“ ausprobieren und mit exportieren.

**4.1 Draugr (untoter Krieger)**
```
A single draugr, an undead Viking warrior risen from a burial mound, grey-blue withered skin stretched over bones, glowing pale eyes, a long tangled white beard, a rusted and broken chainmail shirt, a cracked iron helmet, rotting dark cloth and torn leather, bare bony forearms, no weapons. Gritty semi-realistic style, realistic body proportions, weathered skin, worn and patched clothing, muted earthy colors, cold overcast light, grim serious expression, sharp detailed face with clearly visible eyes. Full body from head to feet, front view, standing upright in a clear A-pose with both arms held about 40 degrees away from the body, hands open and empty, legs slightly apart with a gap between them, tall portrait image, the whole figure fits inside the frame with only a small margin above the head and below the feet, plain light grey background, even lighting, no ground shadow, no text.
```

**4.2 Frostriese**
```
A single frost giant from Norse legend, an enormous heavily muscled humanoid with pale blue-grey skin and patches of ice and frost on shoulders and forearms, a long beard of icicles, small glowing ice-blue eyes, a loincloth and shoulder cover of white fur, thick fur boots, a necklace of large animal teeth, no weapons. Gritty semi-realistic style, realistic body proportions, weathered skin, worn and patched clothing, muted earthy colors, cold overcast light, grim serious expression, sharp detailed face with clearly visible eyes. Full body from head to feet, front view, standing upright in a clear A-pose with both arms held about 40 degrees away from the body, hands open and empty, legs slightly apart with a gap between them, tall portrait image, the whole figure fits inside the frame with only a small margin above the head and below the feet, plain light grey background, even lighting, no ground shadow, no text.
```

**4.3 Seeschlange**
```
A single sea serpent from Norse legend, a very long thick snake-like body covered in dark green and grey scales with a pale belly, a row of spiny fins along the back, a wide head with long teeth and small horns, no wings, no legs. Gritty semi-realistic style, muted cold colors, cold overcast light. The whole body is visible from head to tail, lying in two gentle S-curves with the head raised, seen from the side, plain light grey background, even lighting, no water, no ground shadow, no text.
```

**4.4 Drache**
```
A single dragon from Norse legend, a powerful four-legged body covered in dark charcoal and rust-brown scales, a long neck, a horned head with a mouth slightly open, two large leathery wings, a long tail with spikes. Gritty semi-realistic style, muted earthy colors, cold overcast light. The whole dragon is visible, standing on all four legs in a calm neutral pose with both wings spread wide to the sides and the tail stretched out straight behind, three-quarter front view from slightly above, plain light grey background, even lighting, no fire, no ground shadow, no text.
```

## Stufen 2 und 3 für das eigene Dorf (1.12.2026)
Vom User gewünscht: Gebäude verbessern mit Holz, Lehm, Eisen, Gold; jede Stufe ein eigenes Tripo-Modell. Gleicher
Stil wie die bisherigen Gebäude. Kein Rauch, kein Feuer, kein Wasser verlangen. Wenn die Credits nicht für alle
reichen: zuerst Langhaus, Palisade, Wachturm, Lehmgrube.

**S.1 Langhaus Stufe 2**
```
A single Viking longhouse of a growing village, larger than a simple hall, long timber walls standing on a low base of rough fieldstones, a steep shingle roof with moss, carved dragon heads on the crossed gable beams, a heavy double door with iron bands and two round painted shields beside it, a small side annex with its own door, firewood stacked along one wall. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```
**S.2 Langhaus Stufe 3**
```
A single grand Viking chieftain's great hall, very long and tall, a solid ground floor of fitted grey stone with timber walls above, a high steep shingle roof with two carved dragon-head ridge ends, richly carved knotwork door frame, massive double door with heavy iron fittings, a row of round painted shields along the side wall, two tall carved wooden posts at the entrance, plain red and blue cloth banners without symbols hanging from the gables. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```
**S.3 Holzfällerlager Stufe 2**
```
A single Viking woodcutter camp that has grown, a sturdy log cabin on a stone base with a shingle roof, a long open shed with a roof full of neatly stacked split firewood, a large pile of logs, a sawhorse with a two-man saw, axes stuck in chopping blocks, a wooden cart loaded with timber. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```
**S.4 Holzfällerlager Stufe 3**
```
A single large Viking lumber yard, a two-storey timber workshop on a stone base with a shingle roof, a wooden crane with ropes lifting a big log, long sheds full of stacked planks and firewood, a big saw pit with a trunk across it, several carts with logs, iron-banded barrels and tools. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```
**S.5 Lehmgrube Stufe 1**
```
A single small Viking clay pit, a shallow dug-out pit of wet brown clay with a simple wooden frame around the edge, a wooden ladder leaning into it, a few wooden buckets and a shovel, a small heap of raw clay lumps beside it. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```
**S.6 Lehmgrube Stufe 2**
```
A single Viking clay works, a larger clay pit with timber-lined walls and a wooden ramp, beside it a long low drying rack with a thatched roof full of rows of square clay bricks, a wooden wheelbarrow full of clay, buckets and shovels. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```
**S.7 Lehmgrube Stufe 3**
```
A single large Viking brickworks, a deep clay pit with timber walls and a wooden hoist, a dome-shaped kiln built from clay bricks with a closed iron door and no fire, long roofed drying racks full of bricks, neat stacks of finished reddish clay bricks on wooden pallets, a cart with clay. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```
**S.8 Eisenmine Stufe 2**
```
A single Viking iron mine that has grown, a tunnel entrance in a rocky mound with a strong timber frame and an iron-banded door, wooden rails leading out with two carts full of dark ore, a small timber shed with a shingle roof for tools, a heap of ore and pickaxes. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```
**S.9 Eisenmine Stufe 3**
```
A single large Viking iron mine, two tunnel entrances in a rocky hill with heavy timber frames, a wooden headframe with a winch and rope over a shaft, rails with several ore carts, a stone storehouse with a shingle roof, piles of dark ore and iron bars stacked on a rack. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```
**S.10 Vorratshaus Stufe 2**
```
A single Viking storehouse that has grown, a larger timber store raised on thick stone pillars, a shingle roof, a strong door with iron fittings and a wooden stair, sacks, barrels and crates stacked under a lean-to roof beside it. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```
**S.11 Vorratshaus Stufe 3**
```
A single large Viking warehouse, a long two-storey timber building on a stone ground floor, a steep shingle roof with a wooden hoist beam and rope at the gable, wide double doors with iron bands, many barrels, sacks, crates and stacked furs in front. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```
**S.12 Schmiede Stufe 2**
```
A single Viking smithy that has grown, a timber workshop on a stone base with an open front under a shingle roof, a stone forge with a large leather bellows and no fire, two anvils, a rack of swords, axes and spear heads, a quenching trough, iron bars stacked by the wall. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```
**S.13 Schmiede Stufe 3**
```
A single large Viking weapon forge, a solid stone building with a tall stone chimney and a shingle roof, a wide open workshop front with two forges without fire, big bellows, several anvils, racks full of shields, helmets, swords and axes, a cart of iron ore and a chest of tools. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```
**S.14 Trainingsplatz Stufe 2**
```
A single Viking training ground that has grown, a fenced square of packed earth with several wooden training posts and straw targets, a rack of wooden practice swords and shields, a small roofed bench shelter, an archery target on a stand. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```
**S.15 Trainingsplatz Stufe 3**
```
A single large Viking warrior training yard, a wide arena of packed earth surrounded by a sturdy timber fence on stone footings, a small timber barracks with a shingle roof, many training posts and straw dummies, racks full of weapons and round shields, two archery targets, a raised wooden platform for the trainer. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```
**S.16 Wachturm Stufe 2**
```
A single Viking watchtower that has grown, taller with thick timber legs on stone footings, a closed wooden platform with a shingle roof and narrow openings, a sturdy ladder with a small mid landing, a signal horn hanging at the top, iron bands on the corner posts. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```
**S.17 Wachturm Stufe 3**
```
A single tall Viking defense tower, a square stone base two storeys high with a heavy wooden door, a timber upper floor with a wide fighting platform and a steep shingle roof, round shields hanging along the railing, a large signal horn, a stack of spears and a barrel of arrows on the platform. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```
**S.18 Palisade Stufe 2** (neu am 1.12.: im ersten Versuch stand der Wehrgang als Steg seitlich heraus, so passen die
Stücke nicht nebeneinander; jetzt ohne Wehrgang, Enden gerade)
```
A single straight section of a Viking palisade wall, about three times as wide as it is tall, a dense row of thick sharpened logs standing tightly side by side without gaps on a low foundation of rough stones, iron bands with rivets holding the logs together, both ends of the section cut straight and flat so it can be placed next to another identical section, nothing attached at the sides, no walkway, no stairs. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen from the front in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```
**S.19 Palisade Stufe 3**
```
A single straight section of a Viking fortress wall, about three times as wide as it is tall, a solid wall of fitted grey fieldstones with a wooden parapet of sharpened logs on top, a timber walkway behind it, the two ends cut straight and flat so the section can be placed next to another one. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen from the front in a three-quarter view from slightly above, standing alone on a small flat patch of bare earth, plain light grey background, even lighting, no people, no animals, no text.
```

## Stufen 2 und 3 für Kaserne, Methalle, Werft (19.12.2026)
Für ein Update mit einem Monat Tripo (Gutschein). Dazu die schon vorhandenen S.4, S.9, S.13, S.15 (Stufe 3 von
Holzfällerlager, Eisenmine, Schmiede, Trainingsplatz). In der Tripo-App den Diamanten wählen.

**S.21 Kaserne Stufe 2**
```
A single larger Viking warrior barracks, a long timber house on a solid stone foundation with a steep shingle roof and carved dragon heads on both gable ends, a covered porch along the whole front with wooden racks full of spears, axes and swords, many round painted shields on the wall, a small fenced practice corner beside it with straw dummies and an archery target, a heavy plank door with iron bands. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone, plain light grey background, even lighting, no ground plate, no smoke, no fire, no water, no people, no animals, no text.
```
**S.22 Kaserne Stufe 3** (erster Versuch mit Pagoden-Turm verworfen; im Spiel ist der zweite vom 21.12. mit „very long low timber longhouse … no tower, no pagoda, no curved or upturned eaves“)
```
A single grand Viking warriors' hall, a long two-storey timber building on a ground floor of fitted grey stone, a high steep shingle roof with carved dragon heads, a raised wooden lookout balcony at one end, a long covered porch with full weapon racks and rows of round painted shields, plain red cloth banners without symbols on tall poles at the entrance, a fenced practice yard beside it with straw dummies, a sparring ring of logs and an archery target. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone, plain light grey background, even lighting, no ground plate, no smoke, no fire, no water, no people, no animals, no text.
```
**S.23 Methalle Stufe 2** (erster Versuch zu klein; im Spiel der zweite vom 21.12. mit „very long and wide but low … about three times as long as it is high, much bigger than a house“)
```
A single larger Viking mead hall, a wide timber feasting hall on a low stone base with a high shingle roof and carved knotwork door posts, a big double door, a long porch with benches, a wooden rack of mead barrels and a small side storehouse for barrels, drinking horns and round shields hanging beside the door. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone, plain light grey background, even lighting, no ground plate, no smoke, no fire, no water, no people, no animals, no text.
```
**S.24 Methalle Stufe 3** (erster Versuch zu klein; im Spiel der zweite vom 21.12. mit „enormous royal great hall, very long and very wide and low“, rote statt blaue Banner)
```
A single grand Viking king's mead hall, very wide and tall, timber walls on a fitted grey stone ground floor, a high steep shingle roof with two carved dragon-head ridge ends, a richly carved knotwork entrance with two tall carved wooden pillars, a massive double door with iron fittings, a covered terrace with long tables, benches and stacked mead barrels, golden drinking horns and painted shields along the walls, plain blue cloth banners without symbols on the gables. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone, plain light grey background, even lighting, no ground plate, no smoke, no fire, no water, no people, no animals, no text.
```
**S.25 Werft Stufe 2**
```
A single larger Viking shipyard, a long timber boat shed with a shingle roof on strong posts, underneath it a nearly finished longship hull with planked sides on wooden supports, a wooden crane with ropes lifting a plank, stacks of planks and oars, coils of rope, tar barrels, a small timber workshop at the back. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone, plain light grey background, even lighting, no ground plate, no smoke, no fire, no water, no people, no animals, no text.
```
**S.26 Werft Stufe 3**
```
A single large Viking shipyard, a huge timber boat hall with a high shingle roof and an open front, inside a complete longship with a carved dragon head and a rolled-up red and white sail on wooden supports, a tall wooden crane, a second hull with exposed ribs beside the hall, stacks of planks, oars and shields, coils of rope and tar barrels, a small stone and timber workshop. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone, plain light grey background, even lighting, no ground plate, no smoke, no fire, no water, no people, no animals, no text.
```

## Tor Stufe 2 und 3, neuer Schmuck fürs Dorf (19.12.2026)
Zum Monat Tripo (Gutschein, fast 60 Modelle). Schmuck = frei setzbare Dinge wie Hütte oder Runenstein (`schmuck: true` in
`js/dorfplan.js`). In der Tripo-App den Diamanten wählen.

**S.27 Tor Stufe 2** (vom User am 19.12. verworfen: das Tor hat im Spiel keine Stufen und bleibt so)
```
A single Viking palisade gate that has grown, two tall square timber gate towers on rough stone footings with small shingle roofs and a covered walkway bridge between them above the gate, a heavy double gate of thick planks with iron bands and big iron rings standing closed, round painted shields hanging on the towers, short straight sections of sharpened log wall on both sides with flat cut ends. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone, plain light grey background, even lighting, no ground plate, no smoke, no fire, no water, no people, no animals, no text.
```
**S.28 Tor Stufe 3** (vom User am 19.12. verworfen, siehe S.27)
```
A single Viking fortress gatehouse, two massive towers of fitted grey fieldstone with timber upper floors and steep shingle roofs, a stone arch between them with a heavy double gate of iron-banded oak standing closed, a wooden battlement walkway on top, carved dragon heads on the roof ends, plain red cloth banners without symbols, short straight sections of stone wall on both sides with flat cut ends. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone, plain light grey background, even lighting, no ground plate, no smoke, no fire, no water, no people, no animals, no text.
```
**D.1 Brunnen**
```
A single Viking village well, a round wall of rough fieldstones, a small wooden roof with shingles on two posts, a wooden winch with a rope and a wooden bucket, a stone trough beside it. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone, plain light grey background, even lighting, no ground plate, no smoke, no fire, no water, no people, no animals, no text.
```
**D.2 Marktstand**
```
A single Viking market stall, a small timber stall with a slanted plank roof and a plain striped cloth awning, a wooden counter with furs, clay pots, baskets of apples and fish on a rack, a few barrels and crates beside it. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone, plain light grey background, even lighting, no ground plate, no smoke, no fire, no water, no people, no animals, no text.
```
**D.3 Götterstatue**
```
A single tall carved wooden statue of a bearded Norse god with one eye and a long spear, standing on a round base of rough stones, weathered dark wood with carved knotwork on the robe, two ravens carved on the shoulders, small offering bowls at its feet. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone, plain light grey background, even lighting, no ground plate, no smoke, no fire, no water, no people, no animals, no text.
```
**D.4 Fässer und Kisten**
```
A single neat pile of Viking supplies, several iron-banded wooden barrels, wooden crates, sacks of grain and a coil of rope stacked together on a few planks. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone, plain light grey background, even lighting, no ground plate, no smoke, no fire, no water, no people, no animals, no text.
```
**D.5 Bootssteg**
```
A single short Viking wooden jetty, a straight plank walkway on thick wooden posts, mooring posts with coils of rope, a small wooden rowing boat lying on the planks upside down, a few barrels at the end. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone, plain light grey background, even lighting, no ground plate, no smoke, no fire, no water, no people, no animals, no text.
```
**D.6 Hühnerstall**
```
A single small Viking chicken coop, a little timber hut on short posts with a thatched roof, a small ramp, a low wattle fence around a tiny yard with a wooden feeding trough and a basket. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone, plain light grey background, even lighting, no ground plate, no smoke, no fire, no water, no people, no animals, no text.
```
**D.7 Grabhügel**
```
A single Viking burial site, a low grassy mound surrounded by an oval of standing stones in the shape of a ship, one taller carved stone at the front with knotwork and no letters. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone, plain light grey background, even lighting, no ground plate, no smoke, no fire, no water, no people, no animals, no text.
```
**D.8 Webstube**
```
A single small Viking weaving shed, an open timber lean-to with a thatched roof, inside a large upright wooden loom with a half-finished woven cloth, baskets of wool and spindles, a bench. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone, plain light grey background, even lighting, no ground plate, no smoke, no fire, no water, no people, no animals, no text.
```
**D.9 Fisch-Trockengestell**
```
A single small Viking fish drying rack, a long wooden frame with many rows of dried fish hanging on poles, a small plank roof over it, baskets and a barrel beside it. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone, plain light grey background, even lighting, no ground plate, no smoke, no fire, no water, no people, no animals, no text.
```
**D.10 Pferdestall (ohne Pferd)**
```
A single small Viking stable, a timber stable with a thatched roof and an open front, a wooden hay rack full of hay, a saddle on a wooden stand, a water trough made of wood, a pile of hay. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone, plain light grey background, even lighting, no ground plate, no smoke, no fire, no water, no people, no animals, no text.
```
**D.11 Bienenkörbe**
```
A single small Viking beekeeping spot, a low wooden bench with four woven straw beehives, a small plank roof over them, clay honey pots and a wooden ladle beside them. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone, plain light grey background, even lighting, no ground plate, no smoke, no fire, no water, no people, no animals, no text.
```
**D.12 Bogenschießstand**
```
A single Viking archery range, two round straw archery targets on wooden stands, a wooden rack with bows and quivers full of arrows, a low log barrier to stand behind. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone, plain light grey background, even lighting, no ground plate, no smoke, no fire, no water, no people, no animals, no text.
```
**D.13 Wegweiser**
```
A single Viking wooden signpost, a tall carved pole with three plain wooden arrow boards pointing in different directions, carved knotwork on the pole, a small pile of stones at its foot, the boards blank without letters. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone, plain light grey background, even lighting, no ground plate, no smoke, no fire, no water, no people, no animals, no text.
```
**D.14 Steinkreis**
```
A single small circle of seven tall rough standing stones on a patch of short grass, a flat altar stone in the middle with a carved knotwork pattern and no letters. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone, plain light grey background, even lighting, no ground plate, no smoke, no fire, no water, no people, no animals, no text.
```
**D.15 Holzschnitzer**
```
A single small Viking woodcarver's corner, a sturdy workbench under a small plank roof, half-carved dragon head of wood on the bench, carving knives and chisels, wood shavings, a few finished carved animal figures on a shelf. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone, plain light grey background, even lighting, no ground plate, no smoke, no fire, no water, no people, no animals, no text.
```

## Kartenbilder für den Raubzug (7.12.2026, gemalt in Gemini)
Wunsch des Users: Die Karten unten im Raubzug zeigen ein Bild der Figur samt Anzahl. Bis seine Bilder da sind, zeigt das
Spiel Brustbilder aus den 3D-Figuren (`bilder/figuren/<typ>.webp`, gemacht mit `figur.html?portraet&grund=…`).
Seine Bilder kommen unter denselben Namen dorthin (`schild`, `axt`, `anfuehrer`, `bogen`; auf 256 × 320 verkleinern,
WebP), danach `FASSUNG` in `sw.js` hochzählen. Gleicher Stil-Teil in allen vier, nur Figur und Hintergrundfarbe ändern
sich. Hintergrund je Figur: Schildträger blau, Axtkämpfer rot, Anführer gold, Bogenschützin grün.

**K.1 Schildträger**
```
Painted card portrait of a big heavy-set Viking shield bearer in his forties, very broad shoulders, a thick red-brown beard braided into two plaits, a plain iron helmet with a nose guard, a chainmail shirt over a dark green wool tunic, thick leather bracers, holding a round wooden shield with a dark iron boss in front of his chest, grim determined look straight at the viewer. Head, shoulders and upper chest only, slightly turned three-quarter view, centered, the head in the upper third of the image. Hand-painted digital illustration with visible brush strokes, rich saturated colors, strong warm rim light, soft shadows, sharp detailed face with clearly visible eyes. Plain deep steel-blue background with a soft lighter glow behind the head. Portrait format 4:5. No text, no letters, no frame, no border, no logo.
```

**K.2 Axtkämpfer**
```
Painted card portrait of a lean wiry young Viking raider in his late twenties, shoulder-length brown hair with two thin braids at the temples, a short brown beard, a rust-red sleeveless wool tunic, bare muscular arms with simple dark blue tattoos, gripping a plain iron hand axe raised near his shoulder, fierce eager look straight at the viewer. Head, shoulders and upper chest only, slightly turned three-quarter view, centered, the head in the upper third of the image. Hand-painted digital illustration with visible brush strokes, rich saturated colors, strong warm rim light, soft shadows, sharp detailed face with clearly visible eyes. Plain deep brick-red background with a soft lighter glow behind the head. Portrait format 4:5. No text, no letters, no frame, no border, no logo.
```

**K.3 Anführer**
```
Painted card portrait of a young Viking chieftain in his late twenties, blond hair shaved at the sides with a long braid on top, a full blond braided beard, dark tattoos on his neck and forearms, a thick grey fur collar over a deep blue wool tunic with a bronze belt buckle, holding a richly decorated bearded war axe across his shoulder, confident commanding look straight at the viewer. Head, shoulders and upper chest only, slightly turned three-quarter view, centered, the head in the upper third of the image. Hand-painted digital illustration with visible brush strokes, rich saturated colors, strong warm rim light, soft shadows, sharp detailed face with clearly visible eyes. Plain deep amber-gold background with a soft lighter glow behind the head. Portrait format 4:5. No text, no letters, no frame, no border, no logo.
```

**K.4 Bogenschützin**
```
Painted card portrait of a young Viking woman archer in her mid twenties, long copper-red hair in one tight braid over the shoulder, a moss-green short cloak with the hood down, a fitted brown leather jerkin, a leather quiver with arrows over her back, holding a wooden longbow upright beside her, calm focused look straight at the viewer. Head, shoulders and upper chest only, slightly turned three-quarter view, centered, the head in the upper third of the image. Hand-painted digital illustration with visible brush strokes, rich saturated colors, strong warm rim light, soft shadows, sharp detailed face with clearly visible eyes. Plain deep forest-green background with a soft lighter glow behind the head. Portrait format 4:5. No text, no letters, no frame, no border, no logo.
```

## Neue Krieger aus der Kaserne (8.12.2026)
Wunsch des Users: Berserker, Speerträger, Schildmaid und Seherin kommen über ein neues Gebäude „Kaserne“ ins Spiel.
Bis seine Bilder da sind, zeigen die Karten Brustbilder aus den 3D-Figuren (`bilder/figuren/berserker|speer|schildmaid|seherin.webp`).
Seine Bilder kommen unter denselben Namen dorthin, danach `FASSUNG` in `sw.js` hochzählen.

**S.20 Kaserne** (Tripo; bis das Modell da ist, steht die Hütte als Platzhalter; ohne Rauch und Feuer, ohne Erdplatte)
```
A single Viking warrior barracks, a long low timber house with a steep shingle roof and carved dragon heads on the gable ends, a wide open porch along the front with wooden weapon racks full of spears and axes, a row of round painted shields hanging on the wall, two straw training dummies on posts beside the door, a sturdy plank door with iron fittings, a stone foundation. Gritty semi-realistic style, weathered wood and rough stone, muted earthy colors, cold overcast light. The whole object is visible, seen in a three-quarter view from slightly above, standing alone, plain light grey background, even lighting, no ground plate, no smoke, no fire, no people, no animals, no text.
```

**K.5 Berserker** (Gemini, Hintergrund dunkelbraun)
```
Painted card portrait of a huge wild Viking berserker in his thirties, wearing a whole brown bear head and pelt over his head and shoulders like a hood, a thick black beard, bare muscular chest covered in pale raised knotwork tattoos, heavy leather belts with iron rings, iron bracers, holding a plain iron axe, furious glaring look straight at the viewer. Head, shoulders and upper chest only, slightly turned three-quarter view, centered, the head in the upper third of the image. Hand-painted digital illustration with visible brush strokes, rich saturated colors, strong warm rim light, soft shadows, sharp detailed face with clearly visible eyes. Plain deep umber-brown background with a soft lighter glow behind the head. Portrait format 4:5. No text, no letters, no frame, no border, no logo.
```

**K.6 Speerträger** (Gemini, Hintergrund dunkelgrün-blau)
```
Painted card portrait of a young Viking spearman in his early twenties, light blond hair tied up in a knot on top of his head, clean-shaven lean face, a sleeveless sheepskin vest over a pale grey wool tunic, a leather belt with a small pouch, holding a long wooden spear with an iron leaf-shaped head diagonally across his body, alert serious look straight at the viewer. Head, shoulders and upper chest only, slightly turned three-quarter view, centered, the head in the upper third of the image. Hand-painted digital illustration with visible brush strokes, rich saturated colors, strong warm rim light, soft shadows, sharp detailed face with clearly visible eyes. Plain deep teal background with a soft lighter glow behind the head. Portrait format 4:5. No text, no letters, no frame, no border, no logo.
```

**K.7 Schildmaid** (Gemini, Hintergrund schieferblau)
```
Painted card portrait of a strong Viking shieldmaiden in her late twenties, blond hair in several tight braids pulled back from her face, a stern weathered face, brown leather lamellar armor over a dark blue wool tunic, leather bracers, holding a round wooden shield with an iron boss at her side and a plain sword, fearless steady look straight at the viewer. Head, shoulders and upper chest only, slightly turned three-quarter view, centered, the head in the upper third of the image. Hand-painted digital illustration with visible brush strokes, rich saturated colors, strong warm rim light, soft shadows, sharp detailed face with clearly visible eyes. Plain deep slate-blue background with a soft lighter glow behind the head. Portrait format 4:5. No text, no letters, no frame, no border, no logo.
```

**K.8 Seherin** (Gemini, Hintergrund violett)
```
Painted card portrait of an old Viking seeress in her seventies, very long white hair with a few thin braids and small bone beads, a deeply lined wise face, a cloak of black raven feathers over her shoulders, a necklace of large amber beads, a dark grey wool dress with small leather pouches on her belt, holding a tall wooden staff crowned with a raven skull and feathers, calm knowing look straight at the viewer. Head, shoulders and upper chest only, slightly turned three-quarter view, centered, the head in the upper third of the image. Hand-painted digital illustration with visible brush strokes, rich saturated colors, strong warm rim light, soft shadows, sharp detailed face with clearly visible eyes. Plain deep violet background with a soft lighter glow behind the head. Portrait format 4:5. No text, no letters, no frame, no border, no logo.
```

## Rohstoff-Bilder (9.12.2026, gemalt in Gemini)
Ersetzen die Emojis für Holz, Lehm, Eisen und Gold überall im Spiel (Leiste oben, Beute, Kosten). Gleicher Malstil wie
die Kartenbilder. Hintergrund absichtlich reines Grün, damit ich ihn sauber entfernen kann. Quadratisch.

**R.1 Holz**
```
Painted game icon of a small neat stack of freshly split pine logs tied with a rope, warm golden-brown wood with visible bark and pale cut ends showing growth rings, seen slightly from above at a three-quarter angle, centered, filling about 80 percent of the image. Hand-painted digital illustration with visible brush strokes, rich saturated colors, strong warm rim light from the upper left, soft shadows, chunky readable shape that works at small size. Plain flat pure green background (#00FF00), no shadow on the background, no ground. Square format 1:1. No text, no letters, no frame, no border, no logo.
```

**R.2 Lehm**
```
Painted game icon of a small stack of six rough handmade reddish-brown clay bricks, slightly uneven edges, a few finger marks in the clay, seen slightly from above at a three-quarter angle, centered, filling about 80 percent of the image. Hand-painted digital illustration with visible brush strokes, rich saturated colors, strong warm rim light from the upper left, soft shadows, chunky readable shape that works at small size. Plain flat pure green background (#00FF00), no shadow on the background, no ground. Square format 1:1. No text, no letters, no frame, no border, no logo.
```

**R.3 Eisen**
```
Painted game icon of three rough dark grey forged iron bars stacked in a small pyramid, hammered surface with a cool blue-grey metallic shine on the edges, seen slightly from above at a three-quarter angle, centered, filling about 80 percent of the image. Hand-painted digital illustration with visible brush strokes, rich saturated colors, strong cool rim light from the upper left, soft shadows, chunky readable shape that works at small size. Plain flat pure green background (#00FF00), no shadow on the background, no ground. Square format 1:1. No text, no letters, no frame, no border, no logo.
```

**R.4 Gold**
```
Painted game icon of a small heap of thick old gold coins with simple stamped knotwork patterns, a few coins standing on edge, bright warm golden shine and sparkle highlights, seen slightly from above at a three-quarter angle, centered, filling about 80 percent of the image. Hand-painted digital illustration with visible brush strokes, rich saturated colors, strong warm rim light from the upper left, soft shadows, chunky readable shape that works at small size. Plain flat pure green background (#00FF00), no shadow on the background, no ground. Square format 1:1. No text, no letters, no frame, no border, no logo.
```

## Kartenbild für Kapitel 2 „Eisküste“ (9.12.2026, in Gemini zu malen)
Bis es da ist, zeigt das Spiel als Platzhalter Karte 1 gespiegelt und vereist (`bilder/karte2.webp`). Gleiche Form wie
Karte 1 (sehr breit, etwa 1584 × 672). Die sechs Dörfer laufen von rechts (Reifhafen, Dorf 13) nach links (Jarlsfeste,
Dorf 18). Nach dem Einbau stelle ich die Punkte (`KARTE_ORTE2` in `js/dorf.js`) auf seine Orte und zähle `FASSUNG` hoch.

**K2 Karte der Eisküste**
```
Hand-painted fantasy map of a frozen northern Viking coastline seen from directly above, like an illustrated board game map. Very wide panorama format, about 2.36 to 1 (for example 1584 x 672 pixels). Dark icy sea along the bottom edge with drifting ice floes, a long snowy coast running from right to left, dark pine forests dusted with snow, frozen rivers, grey cliffs and white mountains along the top edge. Six small Viking settlements spread evenly along the coast from right to left, each clearly visible as a tiny cluster of wooden longhouses with snowy roofs and a wooden palisade: on the far right a small harbor in a sheltered bay, then a village by a frozen river mouth, then a village next to an ice quarry, then a village on top of stormy sea cliffs, then a village deep inside a narrow white fjord, and on the far left a large dark fortress of a jarl on a rocky hill with stone walls and banners. Leave some open space around each settlement for markers. Hand-painted digital illustration with visible brush strokes, rich colors, cold blue and white tones with warm firelight in the settlements, soft shadows. No text, no letters, no labels, no compass, no frame, no border, no logo.
```

## Kartenbild für Kapitel 3 „Drachenküste“ (10.12.2026, in Gemini zu malen)
Bis es da ist, zeigt das Spiel als Platzhalter Karte 1 dunkel und orange eingefärbt (`bilder/karte3.webp`). Gleiche Form
wie Karte 1 (sehr breit, etwa 1584 × 672). Die sechs Dörfer laufen von links (Rauchbucht, Dorf 19) nach rechts
(Drachenwacht, Dorf 24). Nach dem Einbau stelle ich die Punkte (`KARTE_ORTE3` in `js/dorf.js`) auf seine Orte und zähle
`FASSUNG` hoch.

**K3 Karte der Drachenküste**
```
Hand-painted fantasy map of a dark volcanic Viking coastline at dusk seen from directly above, like an illustrated board game map. Very wide panorama format, about 2.36 to 1 (for example 1584 x 672 pixels). Deep dark green sea along the bottom edge with jagged black reefs and the long curved back of a huge sea serpent half under the water near one reef, a coast of black sand and dark rocks running from left to right, scorched heath and burnt pine forests, glowing orange lava streams, smoking volcanic mountains along the top edge. Six small Viking settlements spread along the coast from left to right, each clearly visible as a tiny cluster of wooden longhouses with a wooden palisade: on the far left a village in a smoky bay, then a village next to a reef of black rocks, then a village on a glowing ember beach, then a village on a rock covered in seaweed, then a village on a cape covered in grey ash, and on the far right a large dark fortress on a high rock below a volcano, with a big dragon lair cave in the mountain above it and a winged dragon circling over it. Leave some open space around each settlement for markers. Hand-painted digital illustration with visible brush strokes, rich colors, dark tones with warm orange and red glow from lava and fire, soft shadows. No text, no letters, no labels, no compass, no frame, no border, no logo.
```
