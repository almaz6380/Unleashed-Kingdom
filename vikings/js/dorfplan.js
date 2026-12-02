// Vikings – Lage der Gebäude im eigenen Dorf: was wo stehen darf (seit 1.12., Wunsch des Users: „Bauplätze selbst
// wählen und alles verschiebbar“, auch Mauer und Tor; ein neues Dorf beginnt leer, nur mit dem Langhaus).
// Jede Bauart nimmt in ALLEN Stufen gleich viel Boden ein (Wunsch des Users: verbesserte Häuser dürfen sich nicht
// verschieben). Reine Rechnung wie sim.js: kein Zufall, kein Date, kein document.
//
// Ein Ort im Spielstand: { id, art, x, z, r }  (r = Drehung um die Hochachse in Grad, wie rotation.y in three.js)

// Maße der Modelle (Breite x, Tiefe z, jeweils geteilt durch die größte Seite), gemessen aus modelle/dorf/*.glb.
// Je Stufe: Modell, eigene Drehung (damit die Tür nach vorn zeigt) und Maße. groesse: längste Seite in Metern, in
// allen Stufen gleich. hoehe statt groesse: Höhe in Metern (Bäume, Runenstein).
const S = (m, x, z, r = 0, g) => ({ m, xz: [x, z], r, g });   // g: längste Seite dieser Stufe, falls kleiner als der Platz
export const BAUARTEN = {
  langhaus:       { name: 'Langhaus', geb: 'langhaus', groesse: 16, max: 1, stufen: [S('langhaus', 0.72, 0.98), S('langhaus-s2', 0.98, 0.61, 90), S('langhaus-s3', 0.43, 0.98, 90)] },
  holzfaeller:    { name: 'Holzfällerlager', geb: 'holzfaeller', groesse: 10, max: 1, stufen: [S('holzfaellerlager', 0.87, 0.98), S('holzfaellerlager-s2', 0.98, 0.94, 270)] },
  lehmgrube:      { name: 'Lehmgrube', geb: 'lehmgrube', groesse: 9, max: 1, stufen: [S('lehmgrube-s1', 0.98, 0.92), S('lehmgrube-s2', 0.98, 0.82), S('lehmgrube-s3', 0.98, 0.82)] },
  eisenmine:      { name: 'Eisenmine', geb: 'eisenmine', groesse: 10, max: 1, stufen: [S('eisenmine', 0.84, 0.98)] },
  vorratshaus:    { name: 'Vorratshaus', geb: 'vorratshaus', groesse: 6, max: 1, stufen: [S('vorratshaus', 0.94, 0.99)] },
  schmiede:       { name: 'Schmiede', geb: 'schmiede', groesse: 8.5, max: 1, stufen: [S('schmiede', 0.98, 0.79)] },
  trainingsplatz: { name: 'Trainingsplatz', geb: 'trainingsplatz', groesse: 13, max: 1, stufen: [S('trainingsplatz', 0.97, 0.98)] },
  werft:          { name: 'Werft', geb: 'werft', groesse: 16, max: 1, ufer: true, stufen: [S('werft', 0.98, 0.54)] },
  // Verteidigung: mehrere Stücke, die Stufe gilt für alle zusammen (Gebäude „wachturm“ bzw. „palisade“)
  // Wachturm: fester Platz 9 × 9 m; Stufe 2 hat breite Beine und Treppen und würde bei gleicher Breite niedriger als
  // Stufe 1, deshalb nutzt jede Stufe den Platz anders (Höhe 9,7 / 8,1 / 10,3 m). Der Platz selbst bleibt gleich.
  wachturm:       { name: 'Wachturm', geb: 'wachturm', groesse: 9, max: 2, mauer: true, stueck: { holz: 200, lehm: 50, eisen: 30 },
    stufen: [S('wachturm', 0.65, 0.64, 0, 6.5), S('wachturm-s2', 0.98, 0.98, 0, 9), S('wachturm-s3', 0.68, 0.71, 0, 7.5)] },
  palisade:       { name: 'Mauerstück', geb: 'palisade', groesse: 6.4, max: 40, mauer: true, stueck: { holz: 25 }, flaeche: [6.2, 1.6], dreh: 15,
    stufen: [S('palisade', 0.98, 0.35), S('palisade-s2', 0.98, 0.53), S('palisade-s3', 0.98, 0.51)] },
  tor:            { name: 'Tor', groesse: 10, max: 1, mauer: true, stueck: { holz: 120, eisen: 20 }, stufen: [S('tor', 0.59, 0.98)] },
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

// Bauland: der flache Boden des Dorfs. Dahinter steigen Hügel an, vorn beginnt bei z = 24 der Strand.
export const LAND = { x0: -29, x1: 29, z0: -30, z1: 25, kueste: 24 };
// Fest stehende Hindernisse (Langschiff im Wasser)
export const FEST = [{ id: 'langschiff', art: 'fest', x: 4, z: 31, r: 90, flaeche: [9.4, 19] }];

// Grundfläche [Breite in x, Tiefe in z] eines Orts vor seiner Drehung: Vereinigung aller Stufen, so bleibt der Platz
// beim Verbessern gleich. Mauerstücke: schmaler Streifen, damit Häuser nah an die Mauer dürfen.
export function grundflaeche(art) {
  const b = BAUARTEN[art]; if (!b) return [1, 1]; if (b.flaeche) return b.flaeche; if (b.fuss) return [b.fuss, b.fuss];
  let x = 0, z = 0;
  for (const st of b.stufen) { const quer = Math.abs(st.r % 180) === 90, [sx, sz] = quer ? [st.xz[1], st.xz[0]] : st.xz, f = b.groesse / Math.max(sx, sz);   // Platz: volle Größe
    x = Math.max(x, sx * f); z = Math.max(z, sz * f); }
  return [x, z];
}
// Stufe eines Modells: welche der hinterlegten Stufen gezeigt wird (fehlt ein eigenes Modell, bleibt das letzte)
export const laengsteSeite = (art, si) => BAUARTEN[art].stufen[si].g ?? BAUARTEN[art].groesse;
export function modellStufe(art, stufe) { const n = BAUARTEN[art].stufen.length; return Math.max(0, Math.min(n, stufe) - 1); }

// Ecken des gedrehten Rechtecks eines Orts (plus Rand)
export function ecken(o, rand = 0) {
  const [b, t] = o.flaeche ?? grundflaeche(o.art), w = o.r * Math.PI / 180, c = Math.cos(w), s = Math.sin(w), hx = b / 2 + rand, hz = t / 2 + rand;
  // rotation.y in three.js: lokales x → (cos, -sin) in (x, z), lokales z → (sin, cos)
  return [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]].map(([a, d]) => [o.x + a * c + d * s, o.z - a * s + d * c]);
}
// Überlappen zwei gedrehte Rechtecke? (Trennachsen-Probe)
function ueberlappen(p, q) {
  for (const poly of [p, q]) for (let i = 0; i < 4; i++) {
    const [x1, z1] = poly[i], [x2, z2] = poly[(i + 1) % 4], nx = z2 - z1, nz = x1 - x2;
    const proj = pp => pp.map(([x, z]) => x * nx + z * nz), a = proj(p), b = proj(q);
    if (Math.max(...a) <= Math.min(...b) || Math.max(...b) <= Math.min(...a)) return false; }
  return true;
}
export const ABSTAND = 0.5;   // so viel Platz bleibt mindestens zwischen zwei Gebäuden

// Liegt der Ort auf dem Bauland? Die Werft muss ans Ufer.
export function aufBauland(o) {
  const e = ecken(o), b = BAUARTEN[o.art];
  if (e.some(([x, z]) => x < LAND.x0 || x > LAND.x1 || z < LAND.z0)) return false;
  if (b?.ufer) return o.z >= LAND.kueste - 5 && e.every(([, z]) => z <= LAND.kueste + 6);
  return e.every(([, z]) => z <= LAND.z1);
}
// Darf der Ort hier stehen? orte: alle anderen Orte (der eigene wird über die id übersprungen). { ok, grund }
export function passt(orte, o) {
  if (!aufBauland(o)) return { ok: false, grund: BAUARTEN[o.art]?.ufer ? 'Die Werft muss ans Ufer' : 'Hier ist kein Bauland' };
  const meins = ecken(o, ABSTAND / 2), mauer = BAUARTEN[o.art]?.mauer;
  for (const a of [...orte, ...FEST]) { if (a.id === o.id) continue;
    if (mauer && BAUARTEN[a.art]?.mauer) {   // Mauer, Türme und Tor dürfen aneinander stoßen; zwei Mauerstücke nicht übereinander
      if (a.art === o.art && Math.hypot(a.x - o.x, a.z - o.z) < 2) return { ok: false, grund: 'Hier steht schon ein ' + BAUARTEN[a.art].name };
      continue; }
    if (ueberlappen(meins, ecken(a, ABSTAND / 2))) return { ok: false, grund: a.art === 'fest' ? 'Hier liegt das Langschiff' : 'Hier steht schon: ' + BAUARTEN[a.art].name }; }
  return { ok: true, grund: '' };
}

// Mauerstücke rasten bündig an: kommt ein Ende näher als FANG (2 m, gut für den Daumen) an das Ende eines anderen Stücks, wird es dorthin
// geschoben (Drehung bleibt, so lassen sich auch Ecken bauen). Gibt den (vielleicht verschobenen) Ort zurück.
export const FANG = 2;
export function enden(o) { const h = BAUARTEN.palisade.flaeche[0] / 2, w = o.r * Math.PI / 180; return [[o.x - h * Math.cos(w), o.z + h * Math.sin(w)], [o.x + h * Math.cos(w), o.z - h * Math.sin(w)]]; }
export function schnappe(orte, o) {
  if (o.art !== 'palisade') return o;
  let best = null;
  for (const a of orte) { if (a.art !== 'palisade' || a.id === o.id) continue;
    for (const ea of enden(a)) for (const [i, eo] of enden(o).entries()) { const d = Math.hypot(ea[0] - eo[0], ea[1] - eo[1]);
      if (d < FANG && (!best || d < best.d)) best = { d, dx: ea[0] - eo[0], dz: ea[1] - eo[1], i }; } }
  const rund = v => Math.round(v * 100) / 100;
  return best ? { ...o, x: rund(o.x + best.dx), z: rund(o.z + best.dz) } : o;
}

// Freien Platz nahe (x, z) suchen (in Ringen nach außen), z. B. für ein neues Gebäude in der Bildmitte
export function freierPlatz(orte, art, x, z, r = 0) {
  for (let ring = 0; ring <= 40; ring++) { const n = Math.max(1, ring * 6);
    for (let i = 0; i < n; i++) { const w = i / n * Math.PI * 2, o = { id: '_neu', art, x: Math.round((x + Math.cos(w) * ring * 1.5) * 10) / 10, z: Math.round((z + Math.sin(w) * ring * 1.5) * 10) / 10, r };
      if (passt(orte, o).ok) return o; } }
  return null;
}
export function anzahl(orte, art) { return orte.filter(o => o.art === art).length; }
export function neueId(orte, art) { let n = 1; while (orte.some(o => o.id === art + n)) n++; return art + n; }

// Ein neues Dorf: nur das Langhaus (Wunsch des Users: „Leer, ich setze alles“)
export function startOrte() { return [{ id: 'langhaus1', art: 'langhaus', x: 0, z: -12, r: 0 }]; }
// Die Plätze bis 1.12.: alte Spielstände stehen so weiter, wie der User sie kennt
export function alteOrte() {
  const o = [];
  const setze = (art, x, z, r = 0) => o.push({ id: neueId(o, art), art, x, z, r });
  setze('langhaus', 0, -15); setze('schmiede', -15, -3, 60); setze('trainingsplatz', 16, -3, -20); setze('holzfaeller', -19, -16, 40); setze('eisenmine', 19, -18, -40);
  setze('runenstein', -5, 0, 30); setze('feuerstelle', 0, 2); setze('huette', -13, 10, 70); setze('vorratshaus', 12, 10, -70); setze('baumaterial', -9.5, -1, 20);
  setze('truhe', 4.5, -6.5, -20); setze('werft', -14, 23); setze('fischerhuette', 13, 21, 180); setze('tor', 0, -28, 90); setze('lehmgrube', -21.5, 7, 70);
  setze('wachturm', -23.5, -24.5, 30); setze('wachturm', 23.5, -24.5, -30);
  for (let x = -24; x <= 24; x += 6.2) if (Math.abs(x) > 5) setze('palisade', Math.round(x * 10) / 10, -28, 0);
  for (let z = -21.8; z <= 12; z += 6.2) { setze('palisade', -27.5, Math.round(z * 10) / 10, 90); setze('palisade', 27.5, Math.round(z * 10) / 10, 90); }
  setze('kiefer', -24, -6, 10); setze('kiefer', 23, 3, 80); setze('kiefer', 8, -24, 200); setze('felsen', 24, -25, 30); setze('felsen', -6, 19, 80);
  return o;
}
