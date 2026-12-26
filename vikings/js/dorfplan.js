// Vikings – Lage der Gebäude im eigenen Dorf: was wo stehen darf (seit 1.12., Wunsch des Users: „Bauplätze selbst
// wählen und alles verschiebbar“, auch Mauer und Tor; ein neues Dorf beginnt leer, nur mit dem Langhaus).
// Jede Bauart nimmt in ALLEN Stufen gleich viel Boden ein (Wunsch des Users: verbesserte Häuser dürfen sich nicht
// verschieben). Reine Rechnung wie sim.js: kein Zufall, kein Date, kein document.
//
// Ein Ort im Spielstand: { id, art, x, z, r }  (r = Drehung um die Hochachse in Grad, wie rotation.y in three.js)

// Maße der Modelle (Breite x, Tiefe z, jeweils geteilt durch die größte Seite), gemessen aus modelle/dorf/*.glb.
// Je Stufe: Modell, eigene Drehung (damit die Tür nach vorn zeigt) und Maße. groesse: längste Seite in Metern, in
// allen Stufen gleich. hoehe statt groesse: Höhe in Metern (Bäume, Runenstein).
const S = (m, x, z, r = 0, g, eng) => ({ m, xz: [x, z], r, g, eng });   // g: längste Seite dieser Stufe, falls kleiner als der Platz; eng: zählt für den Platz nur mit g (damit der Platz gleich bleibt)
// Stufe 4, 7 und 10 (seit 22.12., Tripo-Modelle „mit Schmuck“): g so gewählt, dass die Stufe in den bisherigen Platz passt
// und mit jeder Stufe höher wirkt; dehn: in der Höhe gestreckt. Stufe 5/6 und 8/9 zeigen 4 bzw. 7 mit Schmuck (js/schmuck.js).
const N = (m, x, z, r, g, dehn = 1) => ({ m, xz: [x, z], r, g, eng: true, dehn });
export const BAUARTEN = {
  langhaus:       { name: 'Langhaus', geb: 'langhaus', groesse: 16, max: 1, stufen: [S('langhaus', 0.72, 0.98), S('langhaus-s2', 0.98, 0.61, 90), S('langhaus-s3', 0.43, 0.98, 90),
      N('langhaus-s4', 1.0, 0.385, 0, 16), N('langhaus-s7', 1.0, 0.461, 0, 16), N('langhaus-s10', 1.0, 0.454, 180, 16)] },
  holzfaeller:    { name: 'Holzfällerlager', geb: 'holzfaeller', groesse: 10, max: 1, stufen: [S('holzfaellerlager', 0.87, 0.98), S('holzfaellerlager-s2', 0.87, 0.85, 270), S('holzfaellerlager-s3', 0.75, 1.0, 0, 9),
      N('holzfaellerlager-s4', 0.484, 1.0, 90, 10), N('holzfaellerlager-s7', 0.968, 1.0, 0, 7.2), N('holzfaellerlager-s10', 0.615, 1.0, 270, 10)] },
  lehmgrube:      { name: 'Lehmgrube', geb: 'lehmgrube', groesse: 9, max: 1, stufen: [S('lehmgrube-s1', 0.98, 0.92), S('lehmgrube-s2', 0.98, 0.82), S('lehmgrube-s3', 0.98, 0.82),
      N('lehmgrube-s4', 1.0, 0.979, 270, 9), N('lehmgrube-s7', 1.0, 0.935, 270, 8.4), N('lehmgrube-s10', 0.919, 1.0, 270, 9)] },
  eisenmine:      { name: 'Eisenmine', geb: 'eisenmine', groesse: 10, max: 1, stufen: [S('eisenmine', 0.84, 0.98), S('eisenmine-s2', 0.98, 0.84, 270, 9.2), S('eisenmine-s3', 1.0, 0.85, 270),
      N('eisenmine-s4', 0.733, 1.0, 270, 8.5), N('eisenmine-s7', 0.93, 1.0, 270, 8.2), N('eisenmine-s10', 1.0, 0.765, 270, 10)] },
  // Vorratshaus seit 11.12. auf 8 m (Wunsch des Users: „Größerer Platz“ für das lange Stufe-3-Modell); Stufe 1 und 2 bleiben 6 m
  vorratshaus:    { name: 'Vorratshaus', geb: 'vorratshaus', groesse: 8, max: 1, stufen: [S('vorratshaus', 0.94, 0.99, 0, 6), S('vorratshaus-s2', 0.94, 0.99, 0, 6), S('vorratshaus-s3', 0.75, 0.99, 90),
      N('vorratshaus-s4', 0.523, 1.0, 180, 8), N('vorratshaus-s7', 0.589, 1.0, 270, 8), N('vorratshaus-s10', 1.0, 0.728, 270, 8)] },
  schmiede:       { name: 'Schmiede', geb: 'schmiede', groesse: 8.5, max: 1, stufen: [S('schmiede', 0.98, 0.79), S('schmiede-s2', 0.98, 0.79, 0, 8), S('schmiede-s3', 0.76, 1.0, 270),
      N('schmiede-s4', 0.686, 1.0, 270, 7.6), N('schmiede-s7', 1.0, 0.968, 0, 6), N('schmiede-s10', 0.468, 1.0, 270, 9)] },
  trainingsplatz: { name: 'Trainingsplatz', geb: 'trainingsplatz', groesse: 13, max: 1, stufen: [S('trainingsplatz', 0.97, 0.98), S('trainingsplatz-s2', 0.97, 0.98), S('trainingsplatz-s3', 1.0, 0.76),
      N('trainingsplatz-s4', 0.927, 1.0, 270, 13), N('trainingsplatz-s7', 1.0, 1.0, 270, 13), N('trainingsplatz-s10', 1.0, 1.0, 270, 13)] },
  werft:          { name: 'Werft', geb: 'werft', groesse: 16, max: 1, ufer: true, stufen: [S('werft', 0.98, 0.54), S('werft-s2', 1.0, 0.33), S('werft-s3', 1.0, 0.71, 0, 12.6, true),
      N('werft-s4', 1.0, 0.632, 0, 12.5), N('werft-s7', 1.0, 0.652, 0, 12.5), N('werft-s10', 0.957, 1.0, 270, 9.4)] },
  methalle:       { name: 'Methalle', geb: 'methalle', groesse: 14, max: 1, stufen: [S('methalle', 0.73, 0.98), S('methalle-s2', 1.0, 0.5, 270), S('methalle-s3', 1.0, 0.37, 270),
      N('methalle-s4', 1.0, 0.389, 270, 14), N('methalle-s7', 0.588, 1.0, 270, 11), N('methalle-s10', 0.561, 1.0, 0, 14)] },
  // Stufe 3 bzw. 2 und 3 (21.12.): Tripo-Modelle über den Konnektor, Grundfläche aller Gebäude unverändert (Werft St. 3 dafür
  // kleiner gezeichnet). Drehung so, dass die schönste Seite nach vorn zeigt.
  // Kaserne (8.12.): Tripo-Modell des Users (nach einem Gemini-Bild), lang entlang z, Vordach nach −x, daher 270°
  kaserne:        { name: 'Kaserne', geb: 'kaserne', groesse: 11, max: 1, stufen: [S('kaserne', 0.54, 0.98, 270), S('kaserne-s2', 0.6, 1.0, 270), S('kaserne-s3', 1.0, 0.51, 180),
      N('kaserne-s4', 1.0, 0.547, 180, 10), N('kaserne-s7', 1.0, 0.44, 180, 10.4), N('kaserne-s10', 0.363, 1.0, 270, 11, 1.1)] },
  // Verteidigung: mehrere Stücke; bei den Wachtürmen gilt die Stufe für alle zusammen, jedes Mauerstück hat seine eigene (stueckStufe)
  // Wachturm: fester Platz 9 × 9 m; Stufe 2 hat breite Beine und Treppen und würde bei gleicher Breite niedriger als
  // Stufe 1, deshalb nutzt jede Stufe den Platz anders (Höhe 9,7 / 8,1 / 10,3 m). Der Platz selbst bleibt gleich.
  wachturm:       { name: 'Wachturm', geb: 'wachturm', groesse: 9, max: 2, mehrAb: { stufe: 6, max: 3 }, mauer: true, stueck: { holz: 200, lehm: 50, eisen: 30, gold: 20 },
    stufen: [S('wachturm', 0.65, 0.64, 0, 6.5), S('wachturm-s2', 0.98, 0.98, 0, 9), S('wachturm-s3', 0.68, 0.71, 0, 7.5),
      N('wachturm-s4', 1.0, 0.965, 270, 4.5), N('wachturm-s7', 1.0, 0.875, 270, 5), N('wachturm-s10', 1.0, 0.928, 270, 6.4)] },
  // Verteidigungen (seit 26.12., Wunsch des Users): Stufe gilt für alle Stücke einer Art zusammen, wie beim Wachturm. wehr: eigener Reiter im Shop
  falle:          { name: 'Fallgrube', geb: 'falle', wehr: true, groesse: 3, flaeche: [3, 3], max: 4, mehrAb: { stufe: 6, max: 8 }, stueck: { holz: 80, eisen: 20 }, stufen: [N('falle-s1', 0.905, 1, 0, 3, 0.5), N('falle-s4', 1, 1, 0, 3, 0.45), N('falle-s7', 1, 1, 0, 3, 0.9), N('falle-s10', 1, 0.987, 0, 3, 0.65)] },
  speerschleuder: { name: 'Speerschleuder', geb: 'speerschleuder', wehr: true, groesse: 5, flaeche: [5, 5], max: 1, mehrAb: { stufe: 6, max: 2 }, stueck: { holz: 400, lehm: 100, eisen: 250, gold: 40 }, stufen: [N('speerschleuder-s1', 1, 0.568, 90, 5), N('speerschleuder-s4', 1, 0.75, 270, 5), N('speerschleuder-s7', 1, 0.568, 270, 5, 1.15), N('speerschleuder-s10', 1, 0.817, 270, 5)] },
  katapult:       { name: 'Katapult', geb: 'katapult', wehr: true, groesse: 7, flaeche: [7, 7], max: 1, mehrAb: { stufe: 6, max: 2 }, stueck: { holz: 700, lehm: 300, eisen: 300, gold: 60 }, stufen: [N('katapult-s1', 0.591, 1, 180, 6.2), N('katapult-s4', 1, 0.693, 90, 6.4), N('katapult-s7', 0.776, 1, 0, 6.8, 1.1), N('katapult-s10', 0.819, 1, 0, 7)] },
  pechkessel:     { name: 'Pechkessel', geb: 'pechkessel', wehr: true, groesse: 4, flaeche: [4, 4], max: 2, mehrAb: { stufe: 6, max: 3 }, stueck: { holz: 300, lehm: 300, eisen: 300, gold: 40 }, stufen: [N('pechkessel-s1', 0.893, 1, 270, 3), N('pechkessel-s4', 0.463, 1, 270, 4), N('pechkessel-s7', 0.871, 0.995, 270, 3.8), N('pechkessel-s10', 0.928, 1, 270, 4)] },
  palisade:       { name: 'Mauerstück', geb: 'palisade', groesse: 6.4, max: 60, mehrAb: { stufe: 4, max: 80 }, mauer: true, stueck: { holz: 25 }, flaeche: [6, 2],
    // lang: in der Länge gestreckt (seit 24.12.). Die Pfähle enden vor der Erdplatte, zwischen zwei Stücken blieb sonst eine Lücke (0,2 bis 0,4 m, gemessen)
    stufen: [{ ...S('palisade', 0.98, 0.35), lang: 1.11 }, { ...S('palisade-s2', 0.98, 0.53), lang: 1.17 }, { ...S('palisade-s3', 0.98, 0.51), lang: 1.03 },
      { ...N('palisade-s4', 1.0, 0.19, 0, 6.4, 0.85), lang: 1.02 }, { ...N('palisade-s7', 0.32, 1.0, 270, 6.4), lang: 1.02 }, { ...N('palisade-s10', 1.0, 0.273, 0, 6.4, 1.6), lang: 1.02 }] },
  tor:            { name: 'Tor', groesse: 10, max: 1, mauer: true, stueck: { holz: 120, eisen: 20 }, stufen: [S('tor', 0.59, 0.98)] },
  // Besonderer Schmuck für Gold (seit 22.12., vom User bestätigt; Preise ein Vorschlag): nur schön, macht niemanden stärker.
  // Einmal gekauft gehört er einem für immer (stand.besitz), Wegräumen und wieder Aufstellen kostet nichts.
  kriegsbanner:   { name: 'Kriegsbanner', schmuck: true, gold: 80, hoehe: 5, max: 4, stufen: [S('teil-banner', 0.17, 0.38, 270)], fuss: 2 },
  brunnen:        { name: 'Brunnen', schmuck: true, gold: 150, groesse: 4, max: 1, stufen: [S('brunnen', 0.81, 1)] },
  golddrache:     { name: 'Goldener Drache', schmuck: true, gold: 600, groesse: 6, max: 1, stufen: [S('golddrache', 1, 0.82)] },
  // Schmuck: kostenlos, beliebig zu setzen, verschieben und wegzuräumen
  huette:         { name: 'Hütte', schmuck: true, groesse: 7, max: 4, stufen: [S('huette', 0.96, 0.98)] },
  fischerhuette:  { name: 'Fischerhütte', schmuck: true, groesse: 9, max: 2, stufen: [S('fischerhuette', 0.93, 0.98)] },
  feuerstelle:    { name: 'Lagerfeuer', schmuck: true, groesse: 3.2, max: 1, stufen: [S('feuerstelle', 0.83, 0.98)] },
  runenstein:     { name: 'Runenstein', schmuck: true, hoehe: 2.8, max: 2, stufen: [S('runenstein', 0.81, 0.98)], fuss: 1.8 },
  truhe:          { name: 'Truhe', schmuck: true, groesse: 1.3, max: 3, stufen: [S('truhe', 0.85, 0.98)] },
  baumaterial:    { name: 'Baumaterial', schmuck: true, groesse: 3.4, max: 2, stufen: [S('baumaterial', 0.98, 0.89)] },
  kiefer:         { name: 'Kiefer', schmuck: true, hoehe: 11, max: 12, stufen: [S('kiefer', 0.47, 0.45)], fuss: 2 },
  felsen:         { name: 'Felsen', schmuck: true, groesse: 4, max: 4, stufen: [S('felsen', 0.98, 0.80)] },
};
export const ARTEN_GEBAEUDE = Object.keys(BAUARTEN).filter(a => BAUARTEN[a].geb && !BAUARTEN[a].stueck);

// Raster (seit 2.12., Wunsch des Users: „Platzierungsvierecke“, gewählt: 56 × 56 Felder zu je 1 m, Drehen nur in
// 90°-Schritten). Bauland = die Felder x −28…28, z −31…25; dahinter steigen Hügel an, vorn beginnt bei z = 24 der Strand.
// seit 23.12. 80 × 80 statt 56 × 56 (Wunsch des Users: „die insel könnte ruhig größer sein“): nach hinten und zu den Seiten, vorn bleibt die Küste.
// Verschoben nur um ganze Felder, darum liegen alte Dörfer weiter genau auf dem Raster.
// seit 26.12. höchstens 120 × 120 (Wunsch des Users: „das dorf könnte ruhig größer sein“, gewählt: „Wächst mit dem Langhaus“). RASTER und LAND
// sind das größte Land; was ein Dorf wirklich hat, sagt landFuer(stand). Vorn bleibt immer die Küste.
export const RASTER = { feld: 1, x0: -60, z0: -95, n: 120 };
export const LAND = { x0: RASTER.x0, x1: RASTER.x0 + RASTER.n, z0: RASTER.z0, z1: RASTER.z0 + RASTER.n, kueste: 24 };
export const landVon = n => ({ n, x0: -n / 2, x1: n / 2, z0: LAND.z1 - n, z1: LAND.z1, kueste: LAND.kueste });
const LAND_STUFE = [60, 60, 66, 72, 80, 86, 92, 98, 106, 112, 120];   // Felder je Seite nach Langhaus-Stufe (Vorschlag)
export const landFelder = (stufe, min = 0) => Math.max(min, LAND_STUFE[Math.max(0, Math.min(10, stufe ?? 1))]);
// Das Land eines Dorfs. landMin: Dörfer von vor dem 26.12. behalten ihre 80 Felder (wirtschaft.js ergaenze)
export const landFuer = stand => landVon(landFelder(stand?.stufe?.langhaus, stand?.landMin ?? 0));
// Fest stehende Hindernisse (Langschiff im Wasser)
export const FEST = [{ id: 'langschiff', art: 'fest', x: 4, z: 31, r: 90, flaeche: [10, 19] }];

// Grundfläche [Breite in x, Tiefe in z] vor der Drehung, in ganzen Feldern: Vereinigung aller Stufen, so bleibt der
// Platz beim Verbessern gleich. Mauerstücke: schmaler Streifen 6 × 2, damit Häuser nah an die Mauer dürfen.
export function grundflaeche(art) {
  const b = BAUARTEN[art]; if (!b) return [1, 1]; const ganz = v => Math.max(1, Math.ceil(v - 1e-6));
  if (b.flaeche) return b.flaeche.map(ganz); if (b.fuss) return [ganz(b.fuss), ganz(b.fuss)];
  let x = 0, z = 0;
  for (const st of b.stufen) { const quer = Math.abs(st.r % 180) === 90, [sx, sz] = quer ? [st.xz[1], st.xz[0]] : st.xz, f = (st.eng ? st.g : b.groesse) / Math.max(sx, sz);   // Platz: volle Größe
    x = Math.max(x, sx * f); z = Math.max(z, sz * f); }
  return [ganz(x), ganz(z)];
}
// Stufe eines Modells: welche der hinterlegten Stufen gezeigt wird (fehlt ein eigenes Modell, bleibt das letzte)
export const laengsteSeite = (art, si) => BAUARTEN[art].stufen[si].g ?? BAUARTEN[art].groesse;
const MODELL = [0, 0, 1, 2, 3, 3, 3, 4, 4, 4, 5];   // Stufe → Stelle in stufen: 1, 2, 3, 4 (auch 5 und 6), 7 (auch 8 und 9), 10
const MODELL_WEHR = [0, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3];   // Verteidigungen haben vier Modelle: 1, 4, 7, 10
export function modellStufe(art, stufe) { const b = BAUARTEN[art]; return Math.min(b.stufen.length - 1, (b.wehr ? MODELL_WEHR : MODELL)[Math.max(0, Math.min(10, stufe))]); }

// Ausmaß eines Orts auf dem Boden: [x von, x bis, z von, z bis] (Drehung nur in 90°-Schritten)
export function ausmass(o) { const [b, t] = o.flaeche ?? grundflaeche(o.art), q = Math.abs(o.r % 180) === 90, w = q ? t : b, d = q ? b : t;
  return [o.x - w / 2, o.x + w / 2, o.z - d / 2, o.z + d / 2]; }
export function ecken(o, rand = 0) { const [x0, x1, z0, z1] = ausmass(o); return [[x0 - rand, z0 - rand], [x1 + rand, z0 - rand], [x1 + rand, z1 + rand], [x0 - rand, z1 + rand]]; }
// Ort aufs Raster legen: Drehung auf 0/90/180/270, die Fläche genau auf Feldgrenzen
export function rasterOrt(o) {
  const r = ((Math.round((o.r ?? 0) / 90) * 90) % 360 + 360) % 360, [b, t] = o.flaeche ?? grundflaeche(o.art), q = r % 180 === 90, w = q ? t : b, d = q ? b : t, F = RASTER.feld;
  const x = RASTER.x0 + Math.round((o.x - w / 2 - RASTER.x0) / F) * F + w / 2, z = RASTER.z0 + Math.round((o.z - d / 2 - RASTER.z0) / F) * F + d / 2;
  return { ...o, r, x, z };
}
const ueberlappen = (a, b) => a[0] < b[1] - 1e-6 && b[0] < a[1] - 1e-6 && a[2] < b[3] - 1e-6 && b[2] < a[3] - 1e-6;

// Liegt der Ort auf dem Bauland? Die Werft muss ans Ufer und darf ins Wasser ragen.
export function aufBauland(o, LAND_ = LAND) {
  const [x0, x1, z0, z1] = ausmass(o), b = BAUARTEN[o.art];
  if (x0 < LAND_.x0 - 1e-6 || x1 > LAND_.x1 + 1e-6 || z0 < LAND_.z0 - 1e-6) return false;
  if (b?.ufer) return o.z >= LAND.kueste - 5 && z1 <= LAND.kueste + 6;
  return z1 <= LAND.z1 + 1e-6;
}
// Darf der Ort hier stehen? orte: alle anderen Orte (der eigene wird über die id übersprungen). { ok, grund }
// Felder teilen sich nicht; direkt nebeneinander ist erlaubt.
export function passt(orte, o, land = LAND) {
  if (!aufBauland(o, land)) return { ok: false, grund: BAUARTEN[o.art]?.ufer ? 'Die Werft muss ans Ufer' : 'Hier ist kein Bauland' };
  const meins = ausmass(o), mauer = BAUARTEN[o.art]?.mauer;
  for (const a of [...orte, ...FEST]) { if (a.id === o.id) continue;
    if (mauer && BAUARTEN[a.art]?.mauer) {   // Mauer, Türme und Tor dürfen sich an Ecken überlappen; zwei Mauerstücke nicht übereinander
      if (a.art === o.art && Math.hypot(a.x - o.x, a.z - o.z) < 2) return { ok: false, grund: 'Hier steht schon ein ' + BAUARTEN[a.art].name };
      continue; }
    if (ueberlappen(meins, ausmass(a))) return { ok: false, grund: a.art === 'fest' ? 'Hier liegt das Langschiff' : 'Hier steht schon: ' + BAUARTEN[a.art].name }; }
  return { ok: true, grund: '' };
}

// Freien Platz nahe (x, z) suchen, Feld für Feld in Ringen nach außen (z. B. für ein neues Gebäude in der Bildmitte)
export function freierPlatz(orte, art, x, z, r = 0, land = LAND) {
  for (let ring = 0; ring <= RASTER.n; ring++)
    for (let dx = -ring; dx <= ring; dx++) for (let dz = -ring; dz <= ring; dz++) { if (Math.max(Math.abs(dx), Math.abs(dz)) !== ring) continue;
      const o = rasterOrt({ id: '_neu', art, x: x + dx, z: z + dz, r }); if (passt(orte, o, land).ok) return o; }
  return null;
}
// Alles, was im Weg steht: Gebäude und Wildwuchs (Bäume und Felsen, die von selbst wachsen, wirtschaft.js lassWachsen)
export const hindernisse = stand => stand.wild?.liste?.length ? [...stand.orte, ...stand.wild.liste] : stand.orte;
// Dorfplatz: am Lagerfeuer, sonst ein Stück vor dem Langhaus. Von hier führen die Wege zu den Gebäuden.
export function dorfplatz(orte) { const f = orte.find(o => o.art === 'feuerstelle'); if (f) return { x: f.x, z: f.z };
  const l = orte.find(o => o.art === 'langhaus') ?? { x: 0, z: -12 }; return { x: l.x, z: Math.min(LAND.z1 - 4, l.z + 12) }; }
// Höchstzahl je Bauart; ab Stufe 6 ein dritter Wachturm (seit 22.12.), Mauerstücke 60, ab Mauer-Stufe 4 80 (seit 24.12., vorher 40). stufe: die Gebäude-Stufen des Dorfs
export function hoechstens(art, stufe) { const b = BAUARTEN[art]; return b.mehrAb && (stufe?.[b.geb] ?? 0) >= b.mehrAb.stufe ? b.mehrAb.max : b.max; }
// Jedes Mauerstück hat seine eigene Stufe s am Ort (seit 24.12., Wunsch des Users: „Es soll jedes einzeln verbessert werden“). Ohne s (Dörfer von
// vorher, Computer-Dörfer) gilt stufe.palisade; seitdem ist das die höchste Stufe, die je ein Stück hatte.
export const stueckStufe = (stand, o) => Math.max(1, Math.min(10, o.s ?? stand.stufe?.palisade ?? 1));
export function kleinsteMauer(stand) { const L = (stand.orte ?? []).filter(o => o.art === 'palisade'); return L.length ? Math.min(...L.map(o => stueckStufe(stand, o))) : Math.max(1, stand.stufe?.palisade ?? 1); }
export function anzahl(orte, art) { return orte.filter(o => o.art === art).length; }
export function neueId(orte, art) { let n = 1; while (orte.some(o => o.id === art + n)) n++; return art + n; }

// Ein neues Dorf: nur das Langhaus (Wunsch des Users: „Leer, ich setze alles“)
export function startOrte() { return [{ id: 'langhaus1', art: 'langhaus', x: 0, z: -12, r: 0 }]; }
// Die Plätze bis 1.12. (seit 2.12. auf dem Raster): alte Spielstände stehen ungefähr so, wie der User sie kennt
export function alteOrte() {
  const o = [];
  const setze = (art, x, z, r = 0) => o.push(rasterOrt({ id: neueId(o, art), art, x, z, r }));
  setze('langhaus', 0, -15); setze('schmiede', -15, -3, 90); setze('trainingsplatz', 16, -3); setze('holzfaeller', -19, -16); setze('eisenmine', 19, -18);
  setze('runenstein', -5, 0); setze('feuerstelle', 0, 2); setze('huette', -13, 10, 90); setze('vorratshaus', 12, 10, 270); setze('baumaterial', -9.5, -1);
  setze('truhe', 4.5, -5); setze('werft', -14, 23); setze('fischerhuette', 13, 21, 180); setze('tor', 0, -28, 90); setze('lehmgrube', -21.5, 7, 90);
  setze('wachturm', -23.5, -24.5); setze('wachturm', 23.5, -24.5);
  for (const x of [-24, -18, -12, -6, 6, 12, 18, 24]) setze('palisade', x, -28, 0);
  for (const z of [-22, -16, -10, -4, 2, 8]) { setze('palisade', -27, z, 90); setze('palisade', 27, z, 90); }
  setze('kiefer', -24, -6); setze('kiefer', 23, 3, 90); setze('kiefer', 8, -24, 180); setze('felsen', 24, -26); setze('felsen', -6, 19, 90);
  return o;
}
