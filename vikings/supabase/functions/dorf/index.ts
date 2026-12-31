// @ts-nocheck
// Edge Function „dorf“ für Supabase, Regeln-Fassung 13. NICHT VON HAND ÄNDERN: gebaut von
// vikings/werkzeug/funktion-buendeln.mjs aus quelle.ts und den Spielregeln in vikings/js/.
// Anlegen: Supabase → Edge Functions → Deploy a new function → Via Editor, Name „dorf“, diesen ganzen Text einfügen,
// Deploy function; danach „Verify JWT“ ausschalten.
// vikings/js/dorfplan.js
var S = (m, x, z, r = 0, g, eng) => ({ m, xz: [x, z], r, g, eng });
var N = (m, x, z, r, g, dehn = 1) => ({ m, xz: [x, z], r, g, eng: true, dehn });
var BAUARTEN = {
  langhaus: { name: "Langhaus", geb: "langhaus", groesse: 16, max: 1, stufen: [
    S("langhaus", 0.72, 0.98),
    S("langhaus-s2", 0.98, 0.61, 90),
    S("langhaus-s3", 0.43, 0.98, 90),
    N("langhaus-s4", 1, 0.385, 0, 16),
    N("langhaus-s7", 1, 0.461, 0, 16),
    N("langhaus-s10", 1, 0.454, 180, 16)
  ] },
  holzfaeller: { name: "Holzfällerlager", geb: "holzfaeller", groesse: 10, max: 1, stufen: [
    S("holzfaellerlager", 0.87, 0.98),
    S("holzfaellerlager-s2", 0.87, 0.85, 270),
    S("holzfaellerlager-s3", 0.75, 1, 0, 9),
    N("holzfaellerlager-s4", 0.484, 1, 90, 10),
    N("holzfaellerlager-s7", 0.968, 1, 0, 7.2),
    N("holzfaellerlager-s10", 0.615, 1, 270, 10)
  ] },
  lehmgrube: { name: "Lehmgrube", geb: "lehmgrube", groesse: 9, max: 1, stufen: [
    S("lehmgrube-s1", 0.98, 0.92),
    S("lehmgrube-s2", 0.98, 0.82),
    S("lehmgrube-s3", 0.98, 0.82),
    N("lehmgrube-s4", 1, 0.979, 270, 9),
    N("lehmgrube-s7", 1, 0.935, 270, 8.4),
    N("lehmgrube-s10", 0.919, 1, 270, 9)
  ] },
  eisenmine: { name: "Eisenmine", geb: "eisenmine", groesse: 10, max: 1, stufen: [
    S("eisenmine", 0.84, 0.98),
    S("eisenmine-s2", 0.98, 0.84, 270, 9.2),
    S("eisenmine-s3", 1, 0.85, 270),
    N("eisenmine-s4", 0.733, 1, 270, 8.5),
    N("eisenmine-s7", 0.93, 1, 270, 8.2),
    N("eisenmine-s10", 1, 0.765, 270, 10)
  ] },
  // Vorratshaus seit 11.12. auf 8 m (Wunsch des Users: „Größerer Platz“ für das lange Stufe-3-Modell); Stufe 1 und 2 bleiben 6 m
  vorratshaus: { name: "Vorratshaus", geb: "vorratshaus", groesse: 8, max: 1, stufen: [
    S("vorratshaus", 0.94, 0.99, 0, 6),
    S("vorratshaus-s2", 0.94, 0.99, 0, 6),
    S("vorratshaus-s3", 0.75, 0.99, 90),
    N("vorratshaus-s4", 0.523, 1, 180, 8),
    N("vorratshaus-s7", 0.589, 1, 270, 8),
    N("vorratshaus-s10", 1, 0.728, 270, 8)
  ] },
  schmiede: { name: "Schmiede", geb: "schmiede", groesse: 8.5, max: 1, stufen: [
    S("schmiede", 0.98, 0.79),
    S("schmiede-s2", 0.98, 0.79, 0, 8),
    S("schmiede-s3", 0.76, 1, 270),
    N("schmiede-s4", 0.686, 1, 270, 7.6),
    N("schmiede-s7", 1, 0.968, 0, 6),
    N("schmiede-s10", 0.468, 1, 270, 9)
  ] },
  trainingsplatz: { name: "Trainingsplatz", geb: "trainingsplatz", groesse: 13, max: 1, stufen: [
    S("trainingsplatz", 0.97, 0.98),
    S("trainingsplatz-s2", 0.97, 0.98),
    S("trainingsplatz-s3", 1, 0.76),
    N("trainingsplatz-s4", 0.927, 1, 270, 13),
    N("trainingsplatz-s7", 1, 1, 270, 13),
    N("trainingsplatz-s10", 1, 1, 270, 13)
  ] },
  werft: { name: "Werft", geb: "werft", groesse: 16, max: 1, ufer: true, stufen: [
    S("werft", 0.98, 0.54),
    S("werft-s2", 1, 0.33),
    S("werft-s3", 1, 0.71, 0, 12.6, true),
    N("werft-s4", 1, 0.632, 0, 12.5),
    N("werft-s7", 1, 0.652, 0, 12.5),
    N("werft-s10", 0.957, 1, 270, 9.4)
  ] },
  methalle: { name: "Methalle", geb: "methalle", groesse: 14, max: 1, stufen: [
    S("methalle", 0.73, 0.98),
    S("methalle-s2", 1, 0.5, 270),
    S("methalle-s3", 1, 0.37, 270),
    N("methalle-s4", 1, 0.389, 270, 14),
    N("methalle-s7", 0.588, 1, 270, 11),
    N("methalle-s10", 0.561, 1, 0, 14)
  ] },
  // Stufe 3 bzw. 2 und 3 (21.12.): Tripo-Modelle über den Konnektor, Grundfläche aller Gebäude unverändert (Werft St. 3 dafür
  // kleiner gezeichnet). Drehung so, dass die schönste Seite nach vorn zeigt.
  // Kaserne (8.12.): Tripo-Modell des Users (nach einem Gemini-Bild), lang entlang z, Vordach nach −x, daher 270°
  kaserne: { name: "Kaserne", geb: "kaserne", groesse: 11, max: 1, stufen: [
    S("kaserne", 0.54, 0.98, 270),
    S("kaserne-s2", 0.6, 1, 270),
    S("kaserne-s3", 1, 0.51, 180),
    N("kaserne-s4", 1, 0.547, 180, 10),
    N("kaserne-s7", 1, 0.44, 180, 10.4),
    N("kaserne-s10", 0.363, 1, 270, 11, 1.1)
  ] },
  // Verteidigung: mehrere Stücke; bei den Wachtürmen gilt die Stufe für alle zusammen, jedes Mauerstück hat seine eigene (stueckStufe)
  // Wachturm: fester Platz 9 × 9 m; Stufe 2 hat breite Beine und Treppen und würde bei gleicher Breite niedriger als
  // Stufe 1, deshalb nutzt jede Stufe den Platz anders (Höhe 9,7 / 8,1 / 10,3 m). Der Platz selbst bleibt gleich.
  wachturm: {
    name: "Wachturm",
    geb: "wachturm",
    groesse: 9,
    max: 2,
    mehrAb: { stufe: 6, max: 3 },
    mauer: true,
    stueck: { holz: 200, lehm: 50, eisen: 30, gold: 20 },
    stufen: [
      S("wachturm", 0.65, 0.64, 0, 6.5),
      S("wachturm-s2", 0.98, 0.98, 0, 9),
      S("wachturm-s3", 0.68, 0.71, 0, 7.5),
      N("wachturm-s4", 1, 0.965, 270, 4.5),
      N("wachturm-s7", 1, 0.875, 270, 5),
      N("wachturm-s10", 1, 0.928, 270, 6.4)
    ]
  },
  // Verteidigungen (seit 26.12., Wunsch des Users): Stufe gilt für alle Stücke einer Art zusammen, wie beim Wachturm. wehr: eigener Reiter im Shop
  falle: { name: "Fallgrube", geb: "falle", wehr: true, groesse: 3, flaeche: [3, 3], max: 4, mehrAb: { stufe: 6, max: 8 }, stueck: { holz: 80, eisen: 20 }, stufen: [N("falle-s1", 0.905, 1, 0, 3, 0.5), N("falle-s4", 1, 1, 0, 3, 0.45), N("falle-s7", 1, 1, 0, 3, 0.9), N("falle-s10", 1, 0.987, 0, 3, 0.65)] },
  speerschleuder: { name: "Speerschleuder", geb: "speerschleuder", wehr: true, groesse: 5, flaeche: [5, 5], max: 1, mehrAb: { stufe: 6, max: 2 }, stueck: { holz: 400, lehm: 100, eisen: 250, gold: 40 }, stufen: [N("speerschleuder-s1", 1, 0.568, 90, 5), N("speerschleuder-s4", 1, 0.75, 270, 5), N("speerschleuder-s7", 1, 0.568, 270, 5, 1.15), N("speerschleuder-s10", 1, 0.817, 270, 5)] },
  katapult: { name: "Katapult", geb: "katapult", wehr: true, groesse: 7, flaeche: [7, 7], max: 1, mehrAb: { stufe: 6, max: 2 }, stueck: { holz: 700, lehm: 300, eisen: 300, gold: 60 }, stufen: [N("katapult-s1", 0.591, 1, 180, 6.2), N("katapult-s4", 1, 0.693, 90, 6.4), N("katapult-s7", 0.776, 1, 0, 6.8, 1.1), N("katapult-s10", 0.819, 1, 0, 7)] },
  pechkessel: { name: "Pechkessel", geb: "pechkessel", wehr: true, groesse: 4, flaeche: [4, 4], max: 2, mehrAb: { stufe: 6, max: 3 }, stueck: { holz: 300, lehm: 300, eisen: 300, gold: 40 }, stufen: [N("pechkessel-s1", 0.893, 1, 270, 3), N("pechkessel-s4", 0.463, 1, 270, 4), N("pechkessel-s7", 0.871, 0.995, 270, 3.8), N("pechkessel-s10", 0.928, 1, 270, 4)] },
  palisade: {
    name: "Mauerstück",
    geb: "palisade",
    groesse: 6.4,
    max: 60,
    mehrAb: { stufe: 4, max: 80 },
    mauer: true,
    stueck: { holz: 25 },
    flaeche: [6, 2],
    // lang: in der Länge gestreckt (seit 24.12.). Die Pfähle enden vor der Erdplatte, zwischen zwei Stücken blieb sonst eine Lücke (0,2 bis 0,4 m, gemessen)
    stufen: [
      { ...S("palisade", 0.98, 0.35), lang: 1.11 },
      { ...S("palisade-s2", 0.98, 0.53), lang: 1.17 },
      { ...S("palisade-s3", 0.98, 0.51), lang: 1.03 },
      { ...N("palisade-s4", 1, 0.19, 0, 6.4, 0.85), lang: 1.02 },
      { ...N("palisade-s7", 0.32, 1, 270, 6.4), lang: 1.02 },
      { ...N("palisade-s10", 1, 0.273, 0, 6.4, 1.6), lang: 1.02 }
    ]
  },
  tor: { name: "Tor", groesse: 10, max: 1, mauer: true, stueck: { holz: 120, eisen: 20 }, stufen: [S("tor", 0.59, 0.98)] },
  // Besonderer Schmuck für Gold (seit 22.12., vom User bestätigt; Preise ein Vorschlag): nur schön, macht niemanden stärker.
  // Einmal gekauft gehört er einem für immer (stand.besitz), Wegräumen und wieder Aufstellen kostet nichts.
  kriegsbanner: { name: "Kriegsbanner", schmuck: true, gold: 80, hoehe: 5, max: 4, stufen: [S("teil-banner", 0.17, 0.38, 270)], fuss: 2 },
  brunnen: { name: "Brunnen", schmuck: true, gold: 150, groesse: 4, max: 1, stufen: [S("brunnen", 0.81, 1)] },
  golddrache: { name: "Goldener Drache", schmuck: true, gold: 600, groesse: 6, max: 1, stufen: [S("golddrache", 1, 0.82)] },
  // Schmuck: kostenlos, beliebig zu setzen, verschieben und wegzuräumen
  huette: { name: "Hütte", schmuck: true, groesse: 7, max: 4, stufen: [S("huette", 0.96, 0.98)] },
  fischerhuette: { name: "Fischerhütte", schmuck: true, groesse: 9, max: 2, stufen: [S("fischerhuette", 0.93, 0.98)] },
  feuerstelle: { name: "Lagerfeuer", schmuck: true, groesse: 3.2, max: 1, stufen: [S("feuerstelle", 0.83, 0.98)] },
  runenstein: { name: "Runenstein", schmuck: true, hoehe: 2.8, max: 2, stufen: [S("runenstein", 0.81, 0.98)], fuss: 1.8 },
  truhe: { name: "Truhe", schmuck: true, groesse: 1.3, max: 3, stufen: [S("truhe", 0.85, 0.98)] },
  baumaterial: { name: "Baumaterial", schmuck: true, groesse: 3.4, max: 2, stufen: [S("baumaterial", 0.98, 0.89)] },
  kiefer: { name: "Kiefer", schmuck: true, hoehe: 11, max: 12, stufen: [S("kiefer", 0.47, 0.45)], fuss: 2 },
  felsen: { name: "Felsen", schmuck: true, groesse: 4, max: 4, stufen: [S("felsen", 0.98, 0.8)] }
};
var ARTEN_GEBAEUDE = Object.keys(BAUARTEN).filter((a) => BAUARTEN[a].geb && !BAUARTEN[a].stueck);
var RASTER = { feld: 1, x0: -60, z0: -95, n: 120 };
var LAND = { x0: RASTER.x0, x1: RASTER.x0 + RASTER.n, z0: RASTER.z0, z1: RASTER.z0 + RASTER.n, kueste: 24 };
var landVon = (n) => ({ n, x0: -n / 2, x1: n / 2, z0: LAND.z1 - n, z1: LAND.z1, kueste: LAND.kueste });
var LAND_STUFE = [60, 60, 66, 72, 80, 86, 92, 98, 106, 112, 120];
var landFelder = (stufe, min = 0) => Math.max(min, LAND_STUFE[Math.max(0, Math.min(10, stufe ?? 1))]);
var landFuer = (stand) => landVon(landFelder(stand?.stufe?.langhaus, stand?.landMin ?? 0));
var FEST = [{ id: "langschiff", art: "fest", x: 4, z: 31, r: 90, flaeche: [10, 19] }];
function grundflaeche(art) {
  const b = BAUARTEN[art];
  if (!b) return [1, 1];
  const ganz = (v) => Math.max(1, Math.ceil(v - 1e-6));
  if (b.flaeche) return b.flaeche.map(ganz);
  if (b.fuss) return [ganz(b.fuss), ganz(b.fuss)];
  let x = 0, z = 0;
  for (const st of b.stufen) {
    const quer = Math.abs(st.r % 180) === 90, [sx, sz] = quer ? [st.xz[1], st.xz[0]] : st.xz, f = (st.eng ? st.g : b.groesse) / Math.max(sx, sz);
    x = Math.max(x, sx * f);
    z = Math.max(z, sz * f);
  }
  return [ganz(x), ganz(z)];
}
var MODELL = [0, 0, 1, 2, 3, 3, 3, 4, 4, 4, 5];
var MODELL_WEHR = [0, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3];
function modellStufe(art, stufe) {
  const b = BAUARTEN[art];
  return Math.min(b.stufen.length - 1, (b.wehr ? MODELL_WEHR : MODELL)[Math.max(0, Math.min(10, stufe))]);
}
function ausmass(o) {
  const [b, t] = o.flaeche ?? grundflaeche(o.art), q = Math.abs(o.r % 180) === 90, w = q ? t : b, d = q ? b : t;
  return [o.x - w / 2, o.x + w / 2, o.z - d / 2, o.z + d / 2];
}
function rasterOrt(o) {
  const r = (Math.round((o.r ?? 0) / 90) * 90 % 360 + 360) % 360, [b, t] = o.flaeche ?? grundflaeche(o.art), q = r % 180 === 90, w = q ? t : b, d = q ? b : t, F = RASTER.feld;
  const x = RASTER.x0 + Math.round((o.x - w / 2 - RASTER.x0) / F) * F + w / 2, z = RASTER.z0 + Math.round((o.z - d / 2 - RASTER.z0) / F) * F + d / 2;
  return { ...o, r, x, z };
}
var ueberlappen = (a, b) => a[0] < b[1] - 1e-6 && b[0] < a[1] - 1e-6 && a[2] < b[3] - 1e-6 && b[2] < a[3] - 1e-6;
function aufBauland(o, LAND_ = LAND) {
  const [x0, x1, z0, z1] = ausmass(o), b = BAUARTEN[o.art];
  if (x0 < LAND_.x0 - 1e-6 || x1 > LAND_.x1 + 1e-6 || z0 < LAND_.z0 - 1e-6) return false;
  if (b?.ufer) return o.z >= LAND.kueste - 5 && z1 <= LAND.kueste + 6;
  return z1 <= LAND.z1 + 1e-6;
}
function passt(orte, o, land = LAND) {
  if (!aufBauland(o, land)) return { ok: false, grund: BAUARTEN[o.art]?.ufer ? "Die Werft muss ans Ufer" : "Hier ist kein Bauland" };
  const meins = ausmass(o), mauer = BAUARTEN[o.art]?.mauer;
  for (const a of [...orte, ...FEST]) {
    if (a.id === o.id) continue;
    if (mauer && BAUARTEN[a.art]?.mauer) {
      if (a.art === o.art && Math.hypot(a.x - o.x, a.z - o.z) < 2) return { ok: false, grund: "Hier steht schon ein " + BAUARTEN[a.art].name };
      continue;
    }
    if (ueberlappen(meins, ausmass(a))) return { ok: false, grund: a.art === "fest" ? "Hier liegt das Langschiff" : "Hier steht schon: " + BAUARTEN[a.art].name };
  }
  return { ok: true, grund: "" };
}
function freierPlatz(orte, art, x, z, r = 0, land = LAND) {
  for (let ring = 0; ring <= RASTER.n; ring++)
    for (let dx = -ring; dx <= ring; dx++) for (let dz = -ring; dz <= ring; dz++) {
      if (Math.max(Math.abs(dx), Math.abs(dz)) !== ring) continue;
      const o = rasterOrt({ id: "_neu", art, x: x + dx, z: z + dz, r });
      if (passt(orte, o, land).ok) return o;
    }
  return null;
}
var hindernisse = (stand) => stand.wild?.liste?.length ? [...stand.orte, ...stand.wild.liste] : stand.orte;
function dorfplatz(orte) {
  const f = orte.find((o) => o.art === "feuerstelle");
  if (f) return { x: f.x, z: f.z };
  const l = orte.find((o) => o.art === "langhaus") ?? { x: 0, z: -12 };
  return { x: l.x, z: Math.min(LAND.z1 - 4, l.z + 12) };
}
function hoechstens(art, stufe) {
  const b = BAUARTEN[art];
  return b.mehrAb && (stufe?.[b.geb] ?? 0) >= b.mehrAb.stufe ? b.mehrAb.max : b.max;
}
var stueckStufe = (stand, o) => Math.max(1, Math.min(10, o.s ?? stand.stufe?.palisade ?? 1));
function kleinsteMauer(stand) {
  const L = (stand.orte ?? []).filter((o) => o.art === "palisade");
  return L.length ? Math.min(...L.map((o) => stueckStufe(stand, o))) : Math.max(1, stand.stufe?.palisade ?? 1);
}
function anzahl(orte, art) {
  return orte.filter((o) => o.art === art).length;
}
function neueId(orte, art) {
  let n = 1;
  while (orte.some((o) => o.id === art + n)) n++;
  return art + n;
}
function startOrte() {
  return [{ id: "langhaus1", art: "langhaus", x: 0, z: -12, r: 0 }];
}
function alteOrte() {
  const o = [];
  const setze = (art, x, z, r = 0) => o.push(rasterOrt({ id: neueId(o, art), art, x, z, r }));
  setze("langhaus", 0, -15);
  setze("schmiede", -15, -3, 90);
  setze("trainingsplatz", 16, -3);
  setze("holzfaeller", -19, -16);
  setze("eisenmine", 19, -18);
  setze("runenstein", -5, 0);
  setze("feuerstelle", 0, 2);
  setze("huette", -13, 10, 90);
  setze("vorratshaus", 12, 10, 270);
  setze("baumaterial", -9.5, -1);
  setze("truhe", 4.5, -5);
  setze("werft", -14, 23);
  setze("fischerhuette", 13, 21, 180);
  setze("tor", 0, -28, 90);
  setze("lehmgrube", -21.5, 7, 90);
  setze("wachturm", -23.5, -24.5);
  setze("wachturm", 23.5, -24.5);
  for (const x of [-24, -18, -12, -6, 6, 12, 18, 24]) setze("palisade", x, -28, 0);
  for (const z of [-22, -16, -10, -4, 2, 8]) {
    setze("palisade", -27, z, 90);
    setze("palisade", 27, z, 90);
  }
  setze("kiefer", -24, -6);
  setze("kiefer", 23, 3, 90);
  setze("kiefer", 8, -24, 180);
  setze("felsen", 24, -26);
  setze("felsen", -6, 19, 90);
  return o;
}

// vikings/js/sim.js
var DT = 1 / 30;
var K = {
  BREITE: 40,
  TIEFE: 50,
  // Feld in Metern: x von −20 bis 20, z von −25 (hinten) bis 25 (vorn, Wasser).
  // Seit 1.12. (Wunsch des Users): das Dorf mit Palisade in der Mitte, Angriff von allen Seiten
  STRAND: 5.5,
  // so tief ist der Strand am vorderen Rand
  ABSTAND: 2.5,
  // so weit vor der Palisade darf man frühestens absetzen
  ZEIT: 120,
  // Dauer eines Raubzugs in Sekunden
  SICHT: 5,
  // eigene Krieger greifen Wachen in diesem Umkreis zuerst an
  WACH_SICHT: 6.5,
  WACH_LEINE: 9,
  // Wachen greifen an, was so nah kommt, und bleiben so nah an ihrem Posten
  SCHREI_RADIUS: 7,
  SCHREI_DAUER: 6,
  SCHREI_FAKTOR: 1.5,
  PFEIL_TEMPO: 16,
  // Meter je Sekunde
  SCHLAG_VERZUG: 0.25,
  // so lange nach dem Ausholen sitzt ein Nahkampf-Treffer
  STREUUNG: 0.1,
  // Schaden schwankt um ±10 %
  UMWEG: 9,
  // so weit (Meter) geht ein Krieger zu einer offenen Stelle in der Mauer
  NEU_ZIELEN: 10,
  // alle so viele Schritte sucht sich jeder ein neues Ziel
  SCHLACHT_ZEIT: 180,
  // Feldschlacht (seit 8.12.): Dauer in Sekunden
  FRONT: 3
  // Feldschlacht: eigene Krieger nur in der eigenen Hälfte absetzen (z ab hier)
};
var EINHEITEN = {
  // Lauftempo seit 7.12. ×1,25 (Wunsch des Users: „Figuren könnten sich etwas schneller bewegen“), beide Seiten gleich
  // platz: so viele Plätze im Langschiff braucht der Krieger (seit 8.12., Truppe selbst aufstellen; Anführer ist immer dabei)
  schild: { name: "Schildträger", bild: "🛡️", leben: 190, tempo: 3.12, schaden: 7, takt: 1, reichweite: 0.9, radius: 0.45, platz: 2 },
  axt: { name: "Axtkämpfer", bild: "🪓", leben: 70, tempo: 3.88, schaden: 14, takt: 0.9, reichweite: 0.9, radius: 0.4, platz: 1 },
  anfuehrer: { name: "Anführer", bild: "👑", leben: 260, tempo: 4, schaden: 30, takt: 0.8, reichweite: 1.1, radius: 0.5, schrei: true, platz: 0 },
  bogen: { name: "Bogenschütze", bild: "🏹", leben: 36, tempo: 3.75, schaden: 10, takt: 1.1, reichweite: 6, radius: 0.35, fern: true, platz: 1 },
  // Neue Krieger aus der Kaserne (seit 8.12., Wunsch des Users; Werte sind ein Vorschlag)
  berserker: { name: "Berserker", bild: "🐻", leben: 95, tempo: 4.4, schaden: 20, takt: 0.8, reichweite: 0.9, radius: 0.42, platz: 2 },
  speer: { name: "Speerträger", bild: "🔱", leben: 80, tempo: 3.6, schaden: 13, takt: 1, reichweite: 1.8, radius: 0.4, platz: 1 },
  // pfeilfest: Türme und Schützen machen nur halben Schaden
  schildmaid: { name: "Schildmaid", bild: "⚔️", leben: 150, tempo: 3.6, schaden: 11, takt: 0.9, reichweite: 0.9, radius: 0.42, platz: 2, pfeilfest: true },
  // heilt: greift nie an, folgt den eigenen Kriegern und heilt alle takt Sekunden alle Eigenen im Umkreis reichweite
  seherin: { name: "Seherin", bild: "🔮", leben: 60, tempo: 3.4, schaden: 0, takt: 2, reichweite: 4, radius: 0.38, platz: 2, heilt: 15 },
  // Reiter (seit Regeln 13, Wunsch des Users; Werte ein Vorschlag): schnell, hält wenig aus. zuerst: reitet auf Schützen und
  // Türme los, solange einer näher als so viele Meter ist (js: sucheZiel), sonst wie alle anderen
  reiter: { name: "Reiter", bild: "🐎", leben: 160, tempo: 6.4, schaden: 22, takt: 0.9, reichweite: 1.2, radius: 0.45, platz: 2, zuerst: 9 },
  wache: { name: "Dorfwache", bild: "⚔️", leben: 90, tempo: 3.5, schaden: 12, takt: 1, reichweite: 0.9, radius: 0.4 },
  // Gegner der späteren Dörfer (seit 5.12., Karte mit 6 Dörfern)
  feindbogen: { name: "Feindlicher Bogenschütze", bild: "🏹", leben: 40, tempo: 3.5, schaden: 9, takt: 1.2, reichweite: 5.5, radius: 0.35, fern: true },
  hauptmann: { name: "Hauptmann", bild: "🗡️", leben: 240, tempo: 3.5, schaden: 18, takt: 1, reichweite: 1, radius: 0.45 },
  fuerst: { name: "Fürst", bild: "👑", leben: 480, tempo: 3.62, schaden: 26, takt: 0.9, reichweite: 1.1, radius: 0.5 },
  // Gegner der Schnee-Schlachten (seit 8.12. abends, Wunsch des Users: „Draugr und Frostriese“; Werte ein Vorschlag)
  // Draugr: zäh und langsam, pfeilfest (Pfeile gehen durch die Knochen). Frostriese: Endgegner, langsam, seine Keule
  // trifft mit `wucht` auch alle, die näher als so viele Meter am Getroffenen stehen (halber Schaden)
  draugr: { name: "Draugr", bild: "💀", leben: 100, tempo: 3, schaden: 12, takt: 1.1, reichweite: 0.9, radius: 0.4, pfeilfest: true },
  frostriese: { name: "Frostriese", bild: "🧊", leben: 1400, tempo: 2.9, schaden: 30, takt: 1.5, reichweite: 1.4, radius: 0.75, wucht: 1.8 },
  // Kapitel 3 „Drachenküste“ (seit 10.12., Wunsch des Users: Seeschlange und Drache; Werte ein Vorschlag)
  // Seeschlange: liegt fest im Meer vor dem Strand (fest = bewegt sich nie), Biss mit Schwanz-Wucht, taucht nach
  // `tauchen` [alle s, für s] unter; dann trifft sie niemand und sie greift nicht an.
  seeschlange: { name: "Seeschlange", bild: "🐍", leben: 1600, tempo: 0, schaden: 34, takt: 1.6, reichweite: 3.2, radius: 1.4, wucht: 1.6, fest: true, tauchen: [12, 3] },
  // Drache: Endgegner der letzten Schlacht. Fliegt `flug.flug` s (dann treffen ihn nur Pfeile und Speere), speit am Ende
  // Feuer in einem Kegel (`lang` m, halber Öffnungswinkel `winkel`), landet und kämpft `flug.boden` s am Boden.
  drache: {
    name: "Drache",
    bild: "🐉",
    leben: 3e3,
    tempo: 3.4,
    schaden: 32,
    takt: 1.3,
    reichweite: 1.6,
    radius: 1.2,
    flug: { tempo: 6, flug: 5, boden: 4.5, feuer: 25, lang: 6, winkel: 0.5, abstand: 3 }
  }
};
var AUSBAU = {
  anfuehrer: { max: 10, leben: 0.1, schaden: 0.07 },
  schild: { max: 6, leben: 0.12, schaden: 0.06 },
  axt: { max: 6, leben: 0.1, schaden: 0.1 },
  bogen: { max: 6, leben: 0.06, schaden: 0.1 },
  berserker: { max: 5, leben: 0.06, schaden: 0.1 },
  speer: { max: 5, leben: 0.08, schaden: 0.1 },
  schildmaid: { max: 5, leben: 0.12, schaden: 0.07 },
  seherin: { max: 4, leben: 0.1, schaden: 0.2 },
  reiter: { max: 5, leben: 0.08, schaden: 0.1 }
};
function staerkeVon(typ, bonus2 = {}) {
  const k = AUS_KASERNE.has(typ) ? bonus2.kaserne ?? 1 : 1, a = AUSBAU[typ], n = a ? Math.max(0, Math.min(a.max, bonus2.stufen?.[typ] ?? 1) - 1) : 0;
  return { leben: (bonus2.leben ?? 1) * k * (1 + (n ? a.leben * n : 0)), schaden: (bonus2.schaden ?? 1) * k * (1 + (n ? a.schaden * n : 0)), heilt: k * (1 + (n ? a.schaden * n : 0)) };
}
function lebenVon(typ, bonus2 = {}) {
  const k = AUS_KASERNE.has(typ) ? bonus2.kaserne ?? 1 : 1, a = AUSBAU[typ], n = a ? Math.max(0, Math.min(a.max, bonus2.stufen?.[typ] ?? 1) - 1) : 0;
  return Math.round(EINHEITEN[typ].leben * (bonus2.leben ?? 1) * k * (1 + (n ? a.leben * n : 0)));
}
var KRAFT = {
  schild: { name: "Schildwall", dauer: 6, nimmt: 0.4 },
  axt: { name: "Ansturm", dauer: 5, eilig: 1.6, schaden: 1.3 },
  bogen: { name: "Pfeilhagel", dauer: 5, eilig: 2.5 },
  berserker: { name: "Raserei", dauer: 6, schaden: 1.8, nimmt: 1.25 },
  speer: { name: "Speerwurf", wurf: 3, weit: 8 },
  schildmaid: { name: "Standhaft", dauer: 8, nimmt: 0.5 },
  seherin: { name: "Heilwelle", heil: 0.4, weit: 8 },
  reiter: { name: "Sturmritt", dauer: 5, eilig: 1.4, schaden: 1.6 }
};
var ZAUBER = {
  blitz: { name: "Blitz", umkreis: 2.6, wert: [0, 150, 190, 230, 270, 310, 350, 390, 430, 470, 520] },
  heilung: { name: "Heilung", umkreis: 4, wert: [0, 50, 60, 70, 80, 90, 100, 110, 120, 130, 150] }
};
var KARTEN = ["schild", "axt", "anfuehrer", "bogen", "berserker", "speer", "schildmaid", "seherin", "reiter"];
var AUS_KASERNE = /* @__PURE__ */ new Set(["berserker", "speer", "schildmaid", "seherin", "reiter"]);
var TRUPPE = { schild: 2, axt: 6, anfuehrer: 1, bogen: 4 };
var plaetzeVon = (truppe) => Object.entries(truppe ?? {}).reduce((s, [k, n]) => s + (EINHEITEN[k]?.platz ?? 0) * (n || 0), 0);
var GRUND_PLAETZE = plaetzeVon(TRUPPE);
var BAUTEN = {
  langhaus: { name: "Langhaus", leben: 2640, radius: 2, haupt: true, beute: { gold: 40 } },
  vorrat: { name: "Vorratshaus", leben: 1100, radius: 1.3, beute: { holz: 150, lehm: 120, eisen: 60 } },
  huette: { name: "Hütte", leben: 715, radius: 1.1 },
  turm: { name: "Wachturm", leben: 935, radius: 0.9, schaden: 11, takt: 0.8, reichweite: 8 },
  // Palisade: ein Stück von STUECK Metern, hält Krieger auf, zählt nicht zu „Zerstört %“
  palisade: { name: "Palisade", leben: 300, radius: 0.85, mauer: true },
  // seit 6.12. für Dörfer anderer Spieler (js/ziel.js): jedes übrige Gebäude; Leben und Größe stehen am Gebäude selbst
  haus: { name: "Gebäude", leben: 800, radius: 1.4 },
  // Verteidigungen (seit 26.12., Wunsch des Users; Werte ein Vorschlag, gemessen in tests/wehr.test.mjs). wehr: eigene Methode in Raubzug.
  // Katapult: Stein auf alle im umkreis, nichts näher als mind; er fliegt dahin, wo der Krieger beim Wurf stand
  katapult: { name: "Katapult", leben: 600, radius: 1.3, schaden: 6, takt: 5, reichweite: 13, mind: 4, umkreis: 1.7, wehr: "katapult" },
  // Speerschleuder: auf den Krieger mit dem meisten Leben in Reichweite
  speerschleuder: { name: "Speerschleuder", leben: 850, radius: 1, schaden: 18, takt: 3.6, reichweite: 11, wehr: "schleuder" },
  // Pechkessel: alle im umkreis, dauernd
  pechkessel: { name: "Pechkessel", leben: 900, radius: 0.8, schaden: 3, takt: 1.5, reichweite: 3, wehr: "pech" },
  // Fallgrube: kein Hindernis, kein Ziel, zählt nicht zu „Zerstört %“; wirkt einmal auf alle, die darauf stehen
  falle: { name: "Fallgrube", leben: 1, radius: 0.8, schaden: 25, halt: 2.5, falle: true, wehr: "fallgrube" }
};
var WEHR_SCHADEN = {
  katapult: [0, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
  speerschleuder: [0, 18, 21, 24, 26, 28, 30, 32, 34, 36, 40],
  pechkessel: [0, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  falle: [0, 25, 30, 35, 38, 41, 44, 47, 50, 55, 60]
};
var STUECK = 1.6;
var BEUTE = ["holz", "lehm", "eisen", "gold"];
function palisade(x0, x1, z0, z1) {
  const teile = [], seite = (ax, az, bx, bz) => {
    const l = Math.hypot(bx - ax, bz - az), n = Math.ceil(l / STUECK - 1e-9);
    for (let i = 0; i < n; i++) teile.push({ typ: "palisade", x: ax + (bx - ax) * i / n, z: az + (bz - az) * i / n, r: Math.atan2(bz - az, bx - ax) });
  };
  seite(x0, z0, x1, z0);
  seite(x1, z0, x1, z1);
  seite(x1, z1, x0, z1);
  seite(x0, z1, x0, z0);
  return teile;
}
function beispielDorf() {
  const mauer = { x0: -11, x1: 11, z0: -16, z1: 6 };
  return {
    mauer,
    bauten: [
      // Lage auf die Schwierigkeit abgestimmt (sim.test.mjs); schon 1 m Verschiebung kann das Ergebnis kippen.
      { typ: "langhaus", x: 0, z: -11.5 },
      { typ: "vorrat", x: -3.8, z: -7 },
      { typ: "vorrat", x: 4, z: -7.8 },
      { typ: "huette", x: -5.4, z: 2 },
      { typ: "huette", x: 5.2, z: 1.2 },
      { typ: "huette", x: 0.3, z: -1.6 },
      { typ: "turm", x: -8.2, z: -4 },
      { typ: "turm", x: 8.2, z: -4.6 },
      ...palisade(mauer.x0, mauer.x1, mauer.z0, mauer.z1)
    ],
    wachen: [{ x: -1.6, z: -7.6 }, { x: 1.6, z: -7.6 }, { x: 0, z: -6.2 }, { x: 4.4, z: -0.8 }, { x: -4.4, z: 0 }]
  };
}
var MAUER_LEBEN = [0, 300, 450, 650, 750, 870, 1e3, 1130, 1270, 1430, 1600];
var TURM_SCHADEN = [0, 11, 15, 20, 22, 25, 28, 31, 34, 37, 40];
var W = (x, z, typ) => typ ? { x, z, typ } : { x, z };
var SEE = 23.6;
var BOGEN3 = [W(-7, -9, "feindbogen"), W(7, -9, "feindbogen"), W(0, -4, "feindbogen")];
var DOERFER = [
  { name: "Moosbucht", mauer: 1, turm: 1, faktor: 1, extra: [] },
  { name: "Birkenstrand", mauer: 2, turm: 1, faktor: 1.3, extra: [W(-7, -9, "feindbogen"), W(7, -9, "feindbogen")] },
  { name: "Graufels", mauer: 2, turm: 1, faktor: 1.6, extra: [W(-7, -9, "feindbogen"), W(7, -9, "feindbogen"), W(0, -4, "feindbogen")], turm3: true },
  { name: "Rabenhain", mauer: 2, turm: 2, faktor: 2, extra: [W(-7, -9, "feindbogen"), W(7, -9, "feindbogen"), W(0, -4, "feindbogen"), W(0, -8.5, "hauptmann")], turm3: true },
  { name: "Eisenwacht", mauer: 3, turm: 2, faktor: 2.5, extra: [W(-7, -9, "feindbogen"), W(7, -9, "feindbogen"), W(0, -4, "feindbogen"), W(0, -8.5, "hauptmann")], turm3: true },
  { name: "Fürstenhof", mauer: 3, turm: 3, faktor: 3, extra: [W(-7, -9, "feindbogen"), W(7, -9, "feindbogen"), W(0, -4, "feindbogen"), W(-3, -9, "hauptmann"), W(0, -8.5, "fuerst")], turm3: true },
  // Seit 6.12. (Wunsch des Users: „Dörfer von Bots“, gewählt: mehr feste Dörfer): je ein Nachbardorf zu Dorf 1–6,
  // etwa so schwer wie sein Partner, aber gedreht aufgebaut (plan 'gedreht': alles um die Mitte der Palisade um 180°
  // gedreht, das Langhaus steht dann vorn am Strand, die Hütten hinten). nach: dieses Dorf wird mit einer Rune dort frei.
  { name: "Nebelfjord", mauer: 1, turm: 1, faktor: 1.2, nach: 1, plan: "gedreht", extra: [W(0, -9, "feindbogen")] },
  { name: "Salzklippe", mauer: 2, turm: 1, faktor: 1.5, nach: 2, plan: "gedreht", extra: [W(-7, -9, "feindbogen"), W(7, -9, "feindbogen")] },
  { name: "Wolfsgrund", mauer: 2, turm: 1, faktor: 1.8, nach: 3, plan: "gedreht", extra: [W(-7, -9, "feindbogen"), W(7, -9, "feindbogen")], turm3: true },
  { name: "Aschenhang", mauer: 2, turm: 2, faktor: 2.2, nach: 4, plan: "gedreht", extra: [W(-7, -9, "feindbogen"), W(7, -9, "feindbogen"), W(0, -4, "feindbogen"), W(0, -8.5, "hauptmann")], turm3: true },
  { name: "Frostmark", mauer: 3, turm: 2, faktor: 2.7, nach: 5, plan: "gedreht", extra: [W(-7, -9, "feindbogen"), W(7, -9, "feindbogen"), W(0, -4, "feindbogen"), W(0, -8.5, "hauptmann")], turm3: true },
  { name: "Goldbucht", mauer: 3, turm: 3, faktor: 3.3, nach: 6, plan: "gedreht", extra: [W(-7, -9, "feindbogen"), W(7, -9, "feindbogen"), W(0, -4, "feindbogen"), W(-3, -9, "hauptmann"), W(0, -8.5, "fuerst")], turm3: true },
  // Kapitel 2 „Eisküste“ (seit 9.12., Wunsch des Users: mehr Inhalt allein): frei mit einer Rune in Fürstenhof, verschneit,
  // Draugr unter den Wachen, in der Jarlsfeste der Frostriese. Nur voll ausgebaut und mit Kriegern aus der Kaserne zu schaffen.
  { name: "Reifhafen", mauer: 3, turm: 2, faktor: 3.6, nach: 6, kapitel: 2, staerke: 1.1, gelaende: "schnee", extra: [...BOGEN3, W(0, -8.5, "hauptmann"), W(-4, -6, "draugr"), W(4, -6, "draugr")], turm3: true },
  { name: "Kaltwasser", mauer: 3, turm: 2, faktor: 3.9, nach: 13, kapitel: 2, staerke: 1.15, gelaende: "schnee", plan: "gedreht", extra: [...BOGEN3, W(0, -8.5, "hauptmann"), W(-4, -6, "draugr"), W(4, -6, "draugr"), W(0, -12, "draugr")], turm3: true },
  { name: "Eisbruch", mauer: 3, turm: 3, faktor: 4.2, nach: 14, kapitel: 2, staerke: 1.2, gelaende: "schnee", extra: [...BOGEN3, W(0, -8.5, "hauptmann"), W(-4, -6, "draugr"), W(4, -6, "draugr"), W(0, -12, "draugr")], turm3: true },
  { name: "Sturmklippe", mauer: 3, turm: 3, faktor: 4.5, nach: 15, kapitel: 2, staerke: 1.2, gelaende: "schnee", plan: "gedreht", extra: [...BOGEN3, W(-3, -9, "hauptmann"), W(3, -9, "hauptmann"), W(-4, -6, "draugr"), W(4, -6, "draugr"), W(0, -12, "draugr")], turm3: true },
  { name: "Weißfjord", mauer: 3, turm: 3, faktor: 4.8, nach: 16, kapitel: 2, staerke: 1.25, gelaende: "schnee", extra: [...BOGEN3, W(-3, -9, "hauptmann"), W(0, -8.5, "fuerst"), W(-4, -6, "draugr"), W(4, -6, "draugr"), W(0, -12, "draugr")], turm3: true },
  { name: "Jarlsfeste", mauer: 3, turm: 3, faktor: 5.2, nach: 17, kapitel: 2, staerke: 1, gelaende: "schnee", plan: "gedreht", extra: [...BOGEN3, W(-3, -9, "hauptmann"), W(0, -8.5, "frostriese"), W(-4, -6, "draugr"), W(4, -6, "draugr"), W(0, -12, "draugr")], turm3: true },
  // Kapitel 3 „Drachenküste“ (seit 10.12.): frei mit einer Rune in der Jarlsfeste, Abendlicht, ab Dorf 20 liegt eine
  // Seeschlange im Meer vor dem Strand (am Strand absetzen wird gefährlich). Die Seeschlange dreht im gedrehten Dorf nicht mit.
  { name: "Rauchbucht", mauer: 3, turm: 3, faktor: 5.6, nach: 18, kapitel: 3, staerke: 1.25, licht: "abend", extra: [...BOGEN3, W(-3, -9, "hauptmann"), W(3, -9, "hauptmann"), W(-4, -6, "wache"), W(4, -6, "wache")], turm3: true },
  { name: "Schlangenriff", mauer: 3, turm: 3, faktor: 6, nach: 19, kapitel: 3, staerke: 1.25, licht: "abend", plan: "gedreht", extra: [...BOGEN3, W(-3, -9, "hauptmann"), W(3, -9, "hauptmann"), W(-4, -6, "wache"), W(4, -6, "wache"), W(-4, SEE, "seeschlange")], turm3: true },
  { name: "Glutstrand", mauer: 3, turm: 3, faktor: 6.4, nach: 20, kapitel: 3, staerke: 1.3, licht: "nebel", extra: [...BOGEN3, W(-3, -9, "hauptmann"), W(0, -8.5, "fuerst"), W(-4, -6, "wache"), W(4, -6, "wache"), W(5, SEE, "seeschlange")], turm3: true },
  { name: "Tangfels", mauer: 3, turm: 3, faktor: 6.8, nach: 21, kapitel: 3, staerke: 1.3, licht: "abend", plan: "gedreht", extra: [...BOGEN3, W(-3, -9, "hauptmann"), W(3, -9, "hauptmann"), W(0, -8.5, "fuerst"), W(-4, -6, "wache"), W(4, -6, "wache"), W(-6, SEE, "seeschlange")], turm3: true },
  { name: "Aschenkap", mauer: 3, turm: 3, faktor: 7.2, nach: 22, kapitel: 3, staerke: 1.3, licht: "nebel", extra: [...BOGEN3, W(-3, -9, "hauptmann"), W(3, -9, "hauptmann"), W(0, -8.5, "fuerst"), W(-4, -6, "wache"), W(4, -6, "wache"), W(-7, SEE, "seeschlange"), W(7, SEE, "seeschlange")], turm3: true },
  { name: "Drachenwacht", mauer: 3, turm: 3, faktor: 7.6, nach: 23, kapitel: 3, staerke: 1.35, licht: "abend", plan: "gedreht", extra: [...BOGEN3, W(-3, -9, "hauptmann"), W(3, -9, "hauptmann"), W(0, -8.5, "fuerst"), W(-4, -6, "wache"), W(4, -6, "wache"), W(0, -12, "wache"), W(-7, SEE, "seeschlange"), W(7, SEE, "seeschlange")], turm3: true }
];
var KAPITEL = [{ nr: 1, name: "Kapitel 1" }, { nr: 2, name: "Eisküste", ab: 6 }, { nr: 3, name: "Drachenküste", ab: 18 }];
var drehePunkt = (x, z) => ({ x: -x, z: -10 - z });
var WEHR = {
  4: [1, 1, 0, 0, 0],
  5: [1, 2, 0, 0, 0],
  6: [1, 1, 1, 0, 0],
  10: [1, 1, 0, 0, 0],
  11: [1, 2, 0, 0, 0],
  12: [1, 1, 1, 0, 0],
  13: [1, 2, 0, 0, 0],
  14: [1, 2, 0, 0, 0],
  15: [1, 1, 1, 0, 0],
  16: [1, 1, 1, 0, 0],
  17: [1, 1, 0, 1, 0],
  18: [1, 2, 0, 0, 0],
  19: [1, 2, 0, 1, 0],
  20: [1, 2, 0, 0, 1],
  21: [1, 1, 0, 1, 1],
  22: [1, 1, 0, 0, 1],
  23: [1, 1, 1, 0, 1],
  24: [3, 2, 0, 0, 0]
};
var WEHR_ORTE = { falle: [[9.3, -1.2], [-9.3, -7.4]], speerschleuder: [[8.4, 3.2]], katapult: [[8.4, -10.3]], pechkessel: [[2.6, 4.2]] };
function wehrVon(n) {
  const w = WEHR[n];
  if (!w) return [];
  return Object.entries(WEHR_ORTE).flatMap(([typ, orte], i) => orte.slice(0, w[i + 1]).map(([x, z]) => ({ typ, x, z, schaden: WEHR_SCHADEN[typ][w[0]], st: w[0] })));
}
var dorfVorher = (n) => n <= 1 ? 0 : DOERFER[n - 1]?.nach ?? n - 1;
function dorfNr(n, wehr = true) {
  const d = DOERFER[Math.max(1, Math.min(DOERFER.length, n)) - 1], b = beispielDorf();
  if (d.turm3) b.bauten.splice(b.bauten.findIndex((x) => x.typ === "palisade"), 0, { typ: "turm", x: d.plan === "gedreht" ? -7.8 : 7.8, z: -12.6 });
  for (const x of b.bauten) {
    if (x.typ === "palisade") x.leben = Math.round(MAUER_LEBEN[d.mauer] * (d.staerke ?? 1));
    if (x.typ === "turm") x.schaden = Math.round(TURM_SCHADEN[d.turm] * (d.staerke ?? 1));
  }
  if (wehr) for (const w of wehrVon(DOERFER.indexOf(d) + 1)) b.bauten.push({ ...w, schaden: Math.round(w.schaden * (d.staerke ?? 1)) });
  let wachen = [...b.wachen, ...d.extra];
  if (d.plan === "gedreht") {
    for (const x of b.bauten) Object.assign(x, drehePunkt(x.x, x.z));
    wachen = wachen.map((w) => EINHEITEN[w.typ]?.fest ? w : { ...w, ...drehePunkt(w.x, w.z) });
  }
  return { ...b, nr: DOERFER.indexOf(d) + 1, name: d.name, mauerStufe: d.mauer, turmStufe: d.turm, faktor: d.faktor, plan: d.plan ?? "normal", staerke: d.staerke, kapitel: d.kapitel ?? 1, gelaende: d.gelaende ?? "wiese", licht: d.licht, wachen };
}
var beuteFaktor = (kraft) => 1 + 0.25 * Math.max(0, kraft - 3);
function staerkerDorf(dorf, kraft = 3) {
  const m = Math.max(0, kraft - 3);
  if (!m) return dorf;
  const kap = dorf.kapitel ?? 1, [wj, pj, nj] = kap === 3 ? [0.05, 0.04, 0.4] : kap === 2 || dorf.faktor > 2 ? [0.1, 0.08, 1] : [0.16, 0.1, 1.45];
  const wache = wj * m, bau = 1 + 0.1 * m, pfeil = 1 + pj * m, n = Math.round(m * nj);
  const lh = dorf.bauten.find((b) => b.typ === "langhaus"), neu = [];
  for (let i = 0; i < n; i++) {
    const w = i / n * Math.PI * 2 + 0.7;
    neu.push({ x: +(lh.x + Math.sin(w) * 3.6).toFixed(3), z: +(lh.z + Math.cos(w) * 3.6).toFixed(3), typ: i % 3 === 2 ? "hauptmann" : dorf.gelaende === "schnee" ? "draugr" : "wache" });
  }
  return {
    ...dorf,
    staerke: (dorf.staerke ?? 1) + wache,
    faktor: (dorf.faktor ?? 1) * beuteFaktor(kraft),
    wachen: [...dorf.wachen, ...neu],
    bauten: dorf.bauten.map((b) => ({ ...b, leben: Math.round((b.leben ?? BAUTEN[b.typ].leben) * bau), ...BAUTEN[b.typ].schaden ? { schaden: Math.round((b.schaden ?? BAUTEN[b.typ].schaden) * pfeil) } : null }))
  };
}
function staerkereSchlacht(s, kraft = 3) {
  const m = Math.max(0, kraft - 3);
  if (!m) return s;
  return { ...s, staerke: s.staerke * (1 + 0.065 * m), beute: Object.fromEntries(Object.entries(s.beute).map(([k, n]) => [k, Math.round(n * beuteFaktor(kraft))])) };
}
function mulberry32(a) {
  return () => {
    a |= 0;
    a = a + 1831565813 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
var FELD = { b: K.BREITE, t: K.TIEFE };
function darfAbsetzen(x, z, mauer = beispielDorf().mauer, feld = FELD) {
  if (Math.abs(x) > feld.b / 2 - 0.4 || z > feld.t / 2 - 0.3 || z < -feld.t / 2 + 0.4) return false;
  if (!mauer) return true;
  const a = K.ABSTAND;
  return !(x > mauer.x0 - a && x < mauer.x1 + a && z > mauer.z0 - a && z < mauer.z1 + a);
}
var Raubzug = class {
  // bonus: was das eigene Dorf mitgibt (js/wirtschaft.js bonus()): schaden- und leben-Faktor, Dauer des Kriegsschreis
  constructor(seed = 1, dorf = beispielDorf(), truppe = TRUPPE, bonus2 = null) {
    this.bonus = { schaden: 1, leben: 1, schrei: K.SCHREI_DAUER, kaserne: 1, ...bonus2 ?? {} };
    this.altWeg = !!bonus2?.altWeg;
    this.seed = seed;
    this.rnd = mulberry32(seed);
    this.mauer = dorf.mauer ?? null;
    this.feld = dorf.feld ?? FELD;
    this.tick = 0;
    this.zeit = 0;
    this.fertig = false;
    this.grund = "";
    this.vorrat = { ...truppe };
    this.figuren = [];
    this.naechsteId = 0;
    this.offen = [];
    this.ereignisse = [];
    this.eingaben = [];
    this.schrei = { frei: true, bis: 0 };
    this.kraefte = {};
    this.zauber = { ...this.bonus.zauber ?? {} };
    for (const k of Object.keys(this.zauber)) this.zauber[k] = this.zauber[k] > 0 ? 1 : 0;
    this.beute = Object.fromEntries(BEUTE.map((b) => [b, 0]));
    this.bauten = dorf.bauten.map((b, i) => {
      const t = BAUTEN[b.typ];
      const leben = b.leben ?? t.leben;
      return {
        i,
        typ: b.typ,
        x: b.x,
        z: b.z,
        r: b.r ?? 0,
        radius: b.radius ?? t.radius,
        leben,
        maxLeben: leben,
        schaden: b.schaden ?? t.schaden,
        beute: b.beute ?? t.beute ?? {},
        art: b.art,
        si: b.si,
        ...b.st ? { st: b.st } : null,
        ...b.id ? { id: b.id } : null,
        zerstoert: false,
        takt: 0.5 + i * 0.13
      };
    });
    this.heileListe();
    for (const w of dorf.wachen) {
      const f = this.neueFigur(w.typ ?? "wache", 1, w.x, w.z, { posten: { x: w.x, z: w.z }, r: 0 });
      if (dorf.staerke) {
        f.staerke = dorf.staerke;
        f.leben = f.maxLeben = Math.round(f.leben * dorf.staerke);
      }
      if (w.leben) {
        f.staerke = w.schaden;
        f.heilt = w.schaden;
        f.leben = f.maxLeben = Math.round(f.leben * w.leben);
      }
    }
  }
  // Was noch steht, in der Reihenfolge von bauten (seit 24.12. für Dörfer mit 80 Mauerstücken: spart über die Hälfte der Rechenzeit, Ergebnis unverändert)
  heileListe() {
    this.heil = this.bauten.filter((b) => !b.zerstoert && !BAUTEN[b.typ].falle);
    this.heileMauer = this.heil.filter((b) => BAUTEN[b.typ].mauer);
    this.luecken = this.altWeg ? [] : this.bauten.filter((b) => b.zerstoert && BAUTEN[b.typ].mauer);
  }
  // Kaserne ab Stufe 4: ihre vier Krieger sind zäher und schlagen fester (die Seherin heilt mehr)
  // Dazu kommt seit 25.12. die Ausbau-Stufe jeder Krieger-Art (staerkeVon). Je Kampf einmal gerechnet.
  staerke(typ) {
    return (this.staerken ??= {})[typ] ??= staerkeVon(typ, this.bonus);
  }
  eigenesLeben(typ) {
    return lebenVon(typ, this.bonus);
  }
  neueFigur(typ, team, x, z, mehr = {}) {
    const t = EINHEITEN[typ], leben = team === 0 ? this.eigenesLeben(typ) : t.leben;
    const f = {
      id: this.naechsteId++,
      typ,
      team,
      x,
      z,
      r: team === 0 ? Math.PI : 0,
      radius: t.radius,
      leben,
      maxLeben: leben,
      zustand: "steh",
      takt: 0.2,
      ziel: null,
      schreiBis: 0,
      schlagNr: 0,
      ...mehr
    };
    this.figuren.push(f);
    return f;
  }
  // ---------- Eingaben des Spielers ----------
  setze(typ, x, z) {
    if (this.fertig || !(this.vorrat[typ] > 0) || !this.darfAbsetzen(x, z)) return null;
    this.vorrat[typ]--;
    this.eingaben.push({ tick: this.tick, art: "setze", typ, x, z });
    const f = this.neueFigur(typ, 0, x, z);
    this.ereignisse.push({ art: "gesetzt", id: f.id, typ, x, z });
    return f;
  }
  anfuehrer() {
    return this.figuren.find((f) => f.typ === "anfuehrer" && f.team === 0 && f.zustand !== "tot") ?? null;
  }
  schreiMoeglich() {
    return !this.fertig && this.schrei.frei && !!this.anfuehrer();
  }
  schreie() {
    if (!this.schreiMoeglich()) return false;
    const a = this.anfuehrer();
    this.schrei.frei = false;
    this.schrei.bis = this.zeit + this.bonus.schrei;
    this.eingaben.push({ tick: this.tick, art: "schrei" });
    for (const f of this.figuren) if (f.team === 0 && f.zustand !== "tot" && Math.hypot(f.x - a.x, f.z - a.z) <= K.SCHREI_RADIUS) f.schreiBis = this.schrei.bis;
    this.ereignisse.push({ art: "schrei", x: a.x, z: a.z });
    return true;
  }
  // Fähigkeit einer Krieger-Art (seit Regeln 12): einmal je Kampf, braucht mindestens einen lebenden Krieger der Art auf dem Feld
  kraftMoeglich(typ) {
    return !this.fertig && !!this.bonus.kraft && !!KRAFT[typ] && !this.kraefte[typ] && this.figuren.some((f) => f.team === 0 && f.typ === typ && f.zustand !== "tot");
  }
  kraft(typ) {
    if (!this.kraftMoeglich(typ)) return false;
    const k = KRAFT[typ], wer = this.figuren.filter((f) => f.team === 0 && f.typ === typ && f.zustand !== "tot");
    this.kraefte[typ] = true;
    this.eingaben.push({ tick: this.tick, art: "kraft", typ });
    if (k.dauer) for (const f of wer) f.kraftBis = this.zeit + k.dauer;
    if (k.wurf) for (const f of wer) {
      let z = this.zielVon(f), ziel = z ? f.ziel.bau !== void 0 ? { bau: f.ziel.bau } : { fig: f.ziel.fig } : null;
      if (!z || this.abstand(f, z) > k.weit) {
        z = null;
        let bd = k.weit;
        for (const g of this.figuren) {
          if (g.team !== 1 || g.zustand === "tot" || g.unten) continue;
          const d = this.abstand(f, g);
          if (d < bd) {
            bd = d;
            z = g;
            ziel = { fig: g.id };
          }
        }
        if (!z) for (const b of this.heil) {
          const d = this.abstand(f, b);
          if (d < bd) {
            bd = d;
            z = b;
            ziel = { bau: b.i };
          }
        }
      }
      if (!z) continue;
      const dauer = Math.hypot(z.x - f.x, z.z - f.z) / K.PFEIL_TEMPO, schaden = Math.round(EINHEITEN[typ].schaden * this.staerke(typ).schaden * k.wurf);
      this.offen.push({ tick: this.tick + Math.max(1, Math.round(dauer / DT)), ziel, schaden, lang: true });
      this.ereignisse.push({ art: "pfeil", id: f.id, vx: f.x, vz: f.z, vy: 1.3, nx: z.x, nz: z.z, ny: 0.9, dauer, speer: true });
    }
    if (k.heil) {
      const geheilt = /* @__PURE__ */ new Set();
      for (const f of wer) for (const g of this.figuren) {
        if (g.team !== 0 || g.zustand === "tot" || g.leben >= g.maxLeben || geheilt.has(g.id) || Math.hypot(g.x - f.x, g.z - f.z) > k.weit) continue;
        g.leben = Math.min(g.maxLeben, g.leben + Math.round(g.maxLeben * k.heil));
        geheilt.add(g.id);
      }
      for (const f of wer) this.ereignisse.push({ art: "heil", id: f.id, x: f.x, z: f.z, ziele: [...geheilt], gross: k.weit });
    }
    this.ereignisse.push({ art: "kraft", typ, ids: wer.map((f) => f.id) });
    return true;
  }
  aktiv(f) {
    return f.kraftBis > this.zeit ? KRAFT[f.typ] : null;
  }
  // die gerade wirkende Fähigkeit dieses Kriegers
  // Zauber (seit Regeln 12): Blitz oder Heilung auf eine Stelle im Feld
  zauberMoeglich(was) {
    return !this.fertig && !!ZAUBER[was] && this.zauber[was] > 0;
  }
  zaubere(was, x, z) {
    if (!this.zauberMoeglich(was) || !Number.isFinite(x) || !Number.isFinite(z) || Math.abs(x) > this.feld.b / 2 || Math.abs(z) > this.feld.t / 2) return false;
    const Z = ZAUBER[was], wert = Z.wert[Math.max(1, Math.min(10, Math.floor(this.bonus.zauber[was])))];
    this.zauber[was]--;
    this.eingaben.push({ tick: this.tick, art: "zauber", was, x, z });
    this.ereignisse.push({ art: "zauber", was, x, z, r: Z.umkreis });
    if (was === "blitz") {
      for (const g of this.figuren) if (g.team === 1 && g.zustand !== "tot" && Math.hypot(g.x - x, g.z - z) <= Z.umkreis + g.radius) this.trifft({ ziel: { fig: g.id }, schaden: wert, lang: true });
      for (const b of [...this.heil]) if (!b.zerstoert && Math.hypot(b.x - x, b.z - z) <= Z.umkreis + b.radius) this.trifft({ ziel: { bau: b.i }, schaden: wert });
    } else for (const g of this.figuren) if (g.team === 0 && g.zustand !== "tot" && Math.hypot(g.x - x, g.z - z) <= Z.umkreis) g.leben = Math.min(g.maxLeben, g.leben + wert);
    return true;
  }
  gibAuf() {
    if (this.fertig) return;
    this.eingaben.push({ tick: this.tick, art: "ende" });
    this.beende("aufgegeben");
  }
  // ---------- Auskunft ----------
  eigene() {
    return this.figuren.filter((f) => f.team === 0 && f.zustand !== "tot");
  }
  rest() {
    return KARTEN.reduce((s, k) => s + (this.vorrat[k] ?? 0), 0);
  }
  darfAbsetzen(x, z) {
    return darfAbsetzen(x, z, this.mauer, this.feld);
  }
  haeuser() {
    return this.bauten.filter((b) => !BAUTEN[b.typ].mauer && !BAUTEN[b.typ].falle);
  }
  // alles außer Palisade und Fallgruben
  prozent() {
    let weg = 0, alle = 0;
    for (const b of this.haeuser()) {
      alle += b.maxLeben;
      if (b.zerstoert) weg += b.maxLeben;
    }
    return Math.floor(100 * weg / alle);
  }
  runen() {
    const p = this.prozent(), haupt = this.haeuser().some((b) => BAUTEN[b.typ].haupt && b.zerstoert);
    return (p >= 50 ? 1 : 0) + (haupt ? 1 : 0) + (p >= 100 ? 1 : 0);
  }
  // ---------- ein Zeitschritt ----------
  step() {
    this.ereignisse.length = 0;
    if (this.fertig) return;
    this.tick++;
    this.zeit = this.tick * DT;
    if (this.offen.length) {
      const jetzt = this.offen.filter((o) => o.tick <= this.tick);
      this.offen = this.offen.filter((o) => o.tick > this.tick);
      for (const o of jetzt) this.trifft(o);
    }
    for (const f of this.figuren) if (f.zustand !== "tot") this.denke(f);
    for (const b of this.bauten) if (!b.zerstoert && BAUTEN[b.typ].schaden) this[BAUTEN[b.typ].wehr ?? "turm"](b);
    this.schiebe();
    this.pruefeEnde();
  }
  pruefeEnde() {
    if (this.haeuser().every((b) => b.zerstoert)) this.beende("alles zerstört");
    else if (this.zeit >= K.ZEIT) this.beende("Zeit um");
    else if (this.rest() === 0 && this.eigene().length === 0) this.beende("alle gefallen");
  }
  beende(grund) {
    this.fertig = true;
    this.grund = grund;
    for (const f of this.figuren) if (f.zustand !== "tot") {
      f.zustand = "steh";
      f.ziel = null;
    }
    this.ereignisse.push({ art: "ende", grund, runen: this.runen(), prozent: this.prozent() });
  }
  abstand(f, z) {
    return Math.hypot(z.x - f.x, z.z - f.z) - z.radius - f.radius;
  }
  // bis zum Rand des Ziels
  zielVon(f) {
    const z = f.ziel;
    if (!z) return null;
    if (z.bau !== void 0) {
      const b = this.bauten[z.bau];
      return b.zerstoert ? null : b;
    }
    const g = this.figuren[z.fig];
    return g.zustand === "tot" || !this.trifftBar(f, g) ? null : g;
  }
  // Kann f die Figur g gerade treffen? Nicht, wenn sie untergetaucht ist (Seeschlange) oder fliegt (Drache: dann nur
  // Schützen und Speere). Für alle Gegner aus Kapitel 1 und 2 immer ja.
  trifftBar(f, g) {
    if (g.unten) return false;
    if (!g.fliegt) return true;
    const t = EINHEITEN[f.typ];
    return !!t.fern || t.reichweite >= 1.5;
  }
  sucheZiel(f) {
    let best = null, bd = Infinity;
    if (f.team === 0) {
      for (const g of this.figuren) {
        if (g.team !== 1 || g.zustand === "tot" || !this.trifftBar(f, g)) continue;
        const d = this.abstand(f, g);
        if (d < K.SICHT && d < bd) {
          bd = d;
          best = { fig: g.id };
        }
      }
      const weit = EINHEITEN[f.typ].zuerst;
      if (weit) {
        let vor = null, vd = weit;
        for (const g of this.figuren) {
          if (g.team !== 1 || g.zustand === "tot" || !EINHEITEN[g.typ].fern || !this.trifftBar(f, g)) continue;
          const d = this.abstand(f, g);
          if (d < vd) {
            vd = d;
            vor = { fig: g.id };
          }
        }
        if (!vor && !best) for (const b of this.bauten) {
          if (b.zerstoert || !BAUTEN[b.typ].reichweite || BAUTEN[b.typ].falle) continue;
          const d = this.abstand(f, b);
          if (d < vd) {
            vd = d;
            vor = { bau: b.i };
          }
        }
        if (vor) {
          best = vor;
          bd = vd;
        }
      }
      if (!best) for (const b of this.bauten) {
        if (b.zerstoert || BAUTEN[b.typ].mauer || BAUTEN[b.typ].falle) continue;
        const d = this.abstand(f, b);
        if (d < bd) {
          bd = d;
          best = { bau: b.i };
        }
      }
      if (!best) return null;
      const z = best.bau !== void 0 ? this.bauten[best.bau] : this.figuren[best.fig], m = this.mauerImWeg(f, z.x, z.z);
      if (!m) return best;
      if (this.luecken.length) {
        const w = this.durchLuecke(f, z, m);
        if (w) return { ...best, ueber: w };
      }
      return { bau: m.i };
    }
    for (const g of this.figuren) {
      if (g.team !== 0 || g.zustand === "tot") continue;
      const d = this.abstand(f, g);
      if (d < K.WACH_SICHT && Math.hypot(g.x - f.posten.x, g.z - f.posten.z) < K.WACH_LEINE && d < bd) {
        bd = d;
        best = { fig: g.id };
      }
    }
    return best;
  }
  // das erste heile Stück Palisade auf der Strecke von f nach (zx, zz), sonst null
  mauerImWeg(f, zx, zz) {
    if (!this.mauer) return null;
    const dx = zx - f.x, dz = zz - f.z, l2 = dx * dx + dz * dz || 1e-9;
    let best = null, bt = Infinity;
    for (const b of this.heileMauer) {
      if (b.zerstoert) continue;
      const t = ((b.x - f.x) * dx + (b.z - f.z) * dz) / l2;
      if (t < 0 || t > 1) continue;
      const px = f.x + dx * t - b.x, pz = f.z + dz * t - b.z;
      if (px * px + pz * pz > (b.radius + f.radius * 0.5) ** 2) continue;
      if (t < bt) {
        bt = t;
        best = b;
      }
    }
    return best;
  }
  // Ist die Mauer in der Nähe schon offen, geht es durch die Lücke statt das nächste Stück einzureißen (seit 26.12., Wunsch des Users;
  // altWeg: Apps vor Regeln 10 rechnen noch ohne). Gibt den nächsten Punkt des Wegs [x, z] zurück oder null.
  durchLuecke(f, z, m) {
    const seite = (b, p) => (p.z - b.z) * Math.cos(b.r) - (p.x - b.x) * Math.sin(b.r);
    if (seite(m, f) * seite(m, z) > 0 && Math.abs(seite(m, z)) > m.radius) return [z.x, z.z];
    let weg = null, bd = Infinity;
    for (const b of this.luecken) {
      const c = Math.cos(b.r), s = Math.sin(b.r), da = seite(b, f), dort = seite(b, z);
      if (da * dort >= 0) continue;
      const v = Math.sign(da), davor = Math.hypot(f.x - b.x, f.z - b.z);
      if (davor > K.UMWEG || davor >= bd) continue;
      if (this.heileMauer.some((q) => (q.x - b.x) ** 2 + (q.z - b.z) ** 2 < (q.radius + f.radius) ** 2)) continue;
      const ab = b.radius + f.radius + 0.1, vx = b.x - s * v * ab, vz = b.z + c * v * ab, laengs = Math.abs((f.x - b.x) * c + (f.z - b.z) * s);
      if (laengs < 0.6 && Math.abs(da) < ab + 0.8) {
        weg = [b.x + s * v * ab, b.z - c * v * ab];
        bd = davor;
        continue;
      }
      if (this.mauerImWeg(f, vx, vz)) continue;
      weg = [vx, vz];
      bd = davor;
    }
    return weg;
  }
  denke(f) {
    const t = EINHEITEN[f.typ], kr = f.kraftBis > this.zeit ? KRAFT[f.typ] : null, eilig = Math.max(f.schreiBis > this.zeit ? K.SCHREI_FAKTOR : 1, kr?.eilig ?? 1);
    if (f.takt > 0) f.takt -= DT * eilig;
    if (f.haelt > this.zeit) {
      f.zustand = "steh";
      return;
    }
    if (t.heilt) return this.heile(f, t, eilig);
    if (t.tauchen && this.tauche(f, t)) return;
    if (t.flug && this.fliege(f, t)) return;
    if (!this.zielVon(f) || (this.tick + f.id) % K.NEU_ZIELEN === 0) f.ziel = this.sucheZiel(f);
    const z = this.zielVon(f);
    if (!z) {
      if (f.posten && Math.hypot(f.posten.x - f.x, f.posten.z - f.z) > 0.3) {
        f.zustand = "lauf";
        this.laufe(f, f.posten.x, f.posten.z, t.tempo, null);
      } else f.zustand = "steh";
      return;
    }
    if (this.abstand(f, z) <= t.reichweite) {
      f.zustand = "kampf";
      f.r = Math.atan2(z.x - f.x, z.z - f.z);
      if (f.takt <= 0) {
        f.takt = t.takt;
        f.schlagNr++;
        const schaden = Math.round(t.schaden * (f.team === 0 ? this.staerke(f.typ).schaden : f.staerke ?? 1) * (1 + (this.rnd() * 2 - 1) * K.STREUUNG) * (kr?.schaden ?? 1)), ziel = f.ziel.bau !== void 0 ? { bau: f.ziel.bau } : { fig: f.ziel.fig };
        if (t.fern) {
          const dauer = Math.hypot(z.x - f.x, z.z - f.z) / K.PFEIL_TEMPO;
          this.offen.push({ tick: this.tick + Math.max(1, Math.round(dauer / DT)), ziel, schaden, pfeil: true });
          this.ereignisse.push({ art: "pfeil", id: f.id, vx: f.x, vz: f.z, vy: 1.2, nx: z.x, nz: z.z, ny: z.maxLeben > 400 ? 1.2 : 0.9, dauer });
        } else this.offen.push({ tick: this.tick + Math.round(K.SCHLAG_VERZUG / DT), ziel, schaden, ...t.wucht ? { wucht: t.wucht } : null, ...t.reichweite >= 1.5 ? { lang: true } : null });
        this.ereignisse.push({ art: "schlag", id: f.id });
      }
    } else {
      f.zustand = "lauf";
      const w = f.ziel.ueber;
      if (w) this.laufe(f, w[0], w[1], t.tempo * eilig, z);
      else this.laufe(f, z.x, z.z, t.tempo * eilig, z);
    }
  }
  // Seeschlange (seit 10.12.): taucht nach festem Takt unter (ohne Zufall, versetzt je Figur). Gibt true zurück, solange
  // sie unten ist; dann tut sie nichts.
  tauche(f, t) {
    const [alle, dauer] = t.tauchen, phase = (this.tick + f.id * 97) * DT % alle, unten = phase >= alle - dauer;
    if (unten !== !!f.unten) {
      f.unten = unten;
      this.ereignisse.push({ art: "tauch", id: f.id, unten, x: f.x, z: f.z });
      if (unten) {
        f.zustand = "steh";
        f.ziel = null;
      } else f.takt = Math.max(f.takt, 0.4);
    }
    return unten;
  }
  // Drache (seit 10.12.): Flug und Boden wechseln sich ab. Im Flug fliegt er über allem auf den nächsten Gegner zu und
  // speit am Ende Feuer in einem Kegel auf alle darin; dann landet er und kämpft wie ein Krieger. Gibt true zurück,
  // solange er fliegt.
  fliege(f, t) {
    const F = t.flug;
    if (f.phase === void 0) {
      f.phase = "flug";
      f.phaseT = F.flug;
      f.fliegt = true;
    }
    f.phaseT -= DT;
    if (f.phase === "boden") {
      if (f.phaseT > 0) return false;
      f.phase = "flug";
      f.phaseT = F.flug;
      f.fliegt = true;
      f.ziel = null;
      this.ereignisse.push({ art: "abheben", id: f.id, x: f.x, z: f.z });
    }
    let best = null, bd = Infinity;
    for (const g of this.figuren) {
      if (g.team === f.team || g.zustand === "tot") continue;
      const d = Math.hypot(g.x - f.x, g.z - f.z);
      if (d < bd) {
        bd = d;
        best = g;
      }
    }
    if (best) {
      const dx = best.x - f.x, dz = best.z - f.z;
      f.r = Math.atan2(dx, dz);
      if (bd > F.abstand) {
        const v = Math.min(F.tempo * DT, bd - F.abstand);
        f.x += dx / bd * v;
        f.z += dz / bd * v;
        f.zustand = "lauf";
      } else f.zustand = "kampf";
    } else f.zustand = "steh";
    if (f.phaseT > 0) return true;
    const schaden = Math.round(F.feuer * (f.staerke ?? 1) * (1 + (this.rnd() * 2 - 1) * K.STREUUNG)), sx = Math.sin(f.r), sz = Math.cos(f.r), ziele = [];
    for (const g of this.figuren) {
      if (g.team === f.team || g.zustand === "tot") continue;
      const dx = g.x - f.x, dz = g.z - f.z, d = Math.hypot(dx, dz);
      if (d > F.lang + g.radius) continue;
      if (d > 0.5 && (dx * sx + dz * sz) / d < Math.cos(F.winkel)) continue;
      ziele.push(g);
    }
    this.ereignisse.push({ art: "feuer", id: f.id, x: f.x, z: f.z, r: f.r, lang: F.lang, winkel: F.winkel, ziele: ziele.map((g) => g.id) });
    for (const g of ziele) this.trifft({ ziel: { fig: g.id }, schaden });
    f.phase = "boden";
    f.phaseT = F.boden;
    f.fliegt = false;
    f.takt = t.takt;
    f.ziel = null;
    f.schlagNr++;
    this.ereignisse.push({ art: "landung", id: f.id, x: f.x, z: f.z });
    return true;
  }
  // Seherin: geht zum nächsten verwundeten Eigenen (sonst zum nächsten Eigenen) und heilt alle im Umkreis.
  // Verbraucht keinen Zufall, damit Kämpfe ohne Seherin genau gleich bleiben.
  heile(f, t, eilig) {
    let best = null, bd = Infinity, wund = false;
    for (const g of this.figuren) {
      if (g === f || g.team !== f.team || g.zustand === "tot" || g.typ === "seherin") continue;
      const w = g.leben < g.maxLeben, d = Math.hypot(g.x - f.x, g.z - f.z);
      if (w && !wund || w === wund && d < bd) {
        best = g;
        bd = d;
        wund = w;
      }
    }
    if (f.takt <= 0) {
      const geheilt = [];
      for (const g of this.figuren) {
        if (g.team !== f.team || g.zustand === "tot" || g.leben >= g.maxLeben) continue;
        if (Math.hypot(g.x - f.x, g.z - f.z) <= t.reichweite) {
          const v = Math.min(f.team === 0 ? Math.round(t.heilt * this.staerke(f.typ).heilt) : f.heilt ? Math.round(t.heilt * f.heilt) : t.heilt, g.maxLeben - g.leben);
          g.leben += v;
          geheilt.push(g.id);
        }
      }
      if (geheilt.length) {
        f.takt = t.takt;
        f.schlagNr++;
        this.ereignisse.push({ art: "heil", id: f.id, x: f.x, z: f.z, ziele: geheilt }, { art: "schlag", id: f.id });
      }
    }
    if (best && bd > 1.6) {
      f.zustand = "lauf";
      f.ziel = { fig: best.id };
      this.laufe(f, best.x, best.z, t.tempo * eilig, null);
    } else {
      f.zustand = best ? "kampf" : "steh";
      if (best) f.r = Math.atan2(best.x - f.x, best.z - f.z);
    }
  }
  // Auf ein Ziel zulaufen. Steht ein anderes Gebäude im Weg, seitlich daran vorbeigleiten.
  laufe(f, zx, zz, tempo, ziel) {
    let dx = zx - f.x, dz = zz - f.z;
    const d = Math.hypot(dx, dz) || 1;
    dx /= d;
    dz /= d;
    for (const b of this.heil) {
      if (b.zerstoert || b === ziel) continue;
      const ox = f.x - b.x, oz = f.z - b.z, weit = b.radius + f.radius + 0.26;
      if (ox > weit || ox < -weit || oz > weit || oz < -weit) continue;
      const od = Math.hypot(ox, oz) || 1e-6;
      if (od < b.radius + f.radius + 0.25 && dx * ox + dz * oz < 0) {
        let tx = -oz / od, tz = ox / od;
        const seite = tx * dx + tz * dz;
        if (seite < 0 || seite === 0 && f.id % 2 === 1) {
          tx = -tx;
          tz = -tz;
        }
        dx = tx;
        dz = tz;
      }
    }
    f.x += dx * tempo * DT;
    f.z += dz * tempo * DT;
    f.r = Math.atan2(dx, dz);
  }
  turm(b) {
    const t = BAUTEN[b.typ];
    if (b.takt > 0) {
      b.takt -= DT;
      return;
    }
    let best = null, bd = t.reichweite;
    for (const g of this.figuren) {
      if (g.team !== 0 || g.zustand === "tot") continue;
      const d = Math.hypot(g.x - b.x, g.z - b.z);
      if (d < bd) {
        bd = d;
        best = g;
      }
    }
    if (!best) return;
    b.takt = t.takt;
    const dauer = bd / K.PFEIL_TEMPO, schaden = Math.round(b.schaden * (1 + (this.rnd() * 2 - 1) * K.STREUUNG));
    this.offen.push({ tick: this.tick + Math.max(1, Math.round(dauer / DT)), ziel: { fig: best.id }, schaden, pfeil: true });
    this.ereignisse.push({ art: "pfeil", vx: b.x, vz: b.z, vy: 3.4, nx: best.x, nz: best.z, ny: 0.9, dauer, turm: b.i });
  }
  // ---------- Verteidigungen (seit 26.12.) ----------
  streue(schaden) {
    return Math.round(schaden * (1 + (this.rnd() * 2 - 1) * K.STREUUNG));
  }
  // Katapult: auf die Stelle, an der beim Wurf die meisten Krieger zusammenstehen (bei Gleichstand der nächste)
  katapult(b) {
    const t = BAUTEN[b.typ];
    if (b.takt > 0) {
      b.takt -= DT;
      return;
    }
    const da = this.figuren.filter((g) => g.team === 0 && g.zustand !== "tot").map((g) => ({ g, d: Math.hypot(g.x - b.x, g.z - b.z) })).filter((e) => e.d >= t.mind && e.d <= t.reichweite);
    let best = null, bn = 0, bd = Infinity;
    for (const { g, d } of da) {
      const n = da.filter((e) => Math.hypot(e.g.x - g.x, e.g.z - g.z) <= t.umkreis).length;
      if (n > bn || n === bn && d < bd) {
        best = g;
        bn = n;
        bd = d;
      }
    }
    if (!best) return;
    b.takt = t.takt;
    const dauer = 0.5 + bd / 14;
    this.offen.push({ tick: this.tick + Math.round(dauer / DT), ort: [best.x, best.z], umkreis: t.umkreis, schaden: this.streue(b.schaden) });
    this.ereignisse.push({ art: "stein", bau: b.i, vx: b.x, vz: b.z, vy: 2.4, nx: best.x, nz: best.z, ny: 0.3, dauer });
  }
  schleuder(b) {
    const t = BAUTEN[b.typ];
    if (b.takt > 0) {
      b.takt -= DT;
      return;
    }
    let best = null, bd = 0;
    for (const g of this.figuren) {
      if (g.team !== 0 || g.zustand === "tot") continue;
      const d = Math.hypot(g.x - b.x, g.z - b.z);
      if (d <= t.reichweite && (!best || g.leben > best.leben)) {
        best = g;
        bd = d;
      }
    }
    if (!best) return;
    b.takt = t.takt;
    const dauer = bd / (K.PFEIL_TEMPO * 1.4);
    this.offen.push({ tick: this.tick + Math.max(1, Math.round(dauer / DT)), ziel: { fig: best.id }, schaden: this.streue(b.schaden), pfeil: true });
    this.ereignisse.push({ art: "bolzen", bau: b.i, vx: b.x, vz: b.z, vy: 1.6, nx: best.x, nz: best.z, ny: 0.9, dauer });
  }
  pech(b) {
    const t = BAUTEN[b.typ];
    if (b.takt > 0) {
      b.takt -= DT;
      return;
    }
    const da = this.figuren.filter((g) => g.team === 0 && g.zustand !== "tot" && Math.hypot(g.x - b.x, g.z - b.z) <= t.reichweite);
    if (!da.length) return;
    b.takt = t.takt;
    const schaden = this.streue(b.schaden);
    this.ereignisse.push({ art: "pech", bau: b.i, x: b.x, z: b.z, r: t.reichweite, ziele: da.map((g) => g.id) });
    for (const g of da) this.trifft({ ziel: { fig: g.id }, schaden });
  }
  fallgrube(b) {
    if (b.aus) return;
    const t = BAUTEN[b.typ], da = this.figuren.filter((g) => g.team === 0 && g.zustand !== "tot" && Math.hypot(g.x - b.x, g.z - b.z) <= b.radius);
    if (!da.length) return;
    b.aus = true;
    const schaden = this.streue(b.schaden);
    this.ereignisse.push({ art: "falle", bau: b.i, x: b.x, z: b.z, ziele: da.map((g) => g.id) });
    for (const g of da) {
      g.haelt = this.zeit + t.halt;
      this.trifft({ ziel: { fig: g.id }, schaden });
    }
  }
  trifft(o) {
    if (o.ort) {
      const [x, z] = o.ort;
      this.ereignisse.push({ art: "einschlag", x, z, r: o.umkreis });
      for (const g2 of this.figuren) if (g2.team === 0 && g2.zustand !== "tot" && Math.hypot(g2.x - x, g2.z - z) <= o.umkreis) this.trifft({ ziel: { fig: g2.id }, schaden: o.schaden });
      return;
    }
    if (o.ziel.bau !== void 0) {
      const b = this.bauten[o.ziel.bau];
      if (b.zerstoert) return;
      b.leben -= o.schaden;
      this.ereignisse.push({ art: "treffer", x: b.x, z: b.z, bau: b.i, schaden: o.schaden });
      if (b.leben <= 0) {
        b.leben = 0;
        b.zerstoert = true;
        this.heileListe();
        const lohn = b.beute;
        for (const k of BEUTE) this.beute[k] += lohn[k] ?? 0;
        this.ereignisse.push({ art: "einsturz", bau: b.i, typ: b.typ, x: b.x, z: b.z, beute: lohn });
      }
      return;
    }
    const g = this.figuren[o.ziel.fig];
    if (g.zustand === "tot") return;
    if (g.unten || g.fliegt && !o.pfeil && !o.lang) {
      this.ereignisse.push({ art: "daneben", id: g.id, x: g.x, z: g.z });
      return;
    }
    if (o.pfeil && EINHEITEN[g.typ].pfeilfest) o.schaden = Math.max(1, Math.round(o.schaden / 2));
    if (g.kraftBis > this.zeit && KRAFT[g.typ].nimmt) o.schaden = Math.max(1, Math.round(o.schaden * KRAFT[g.typ].nimmt));
    g.leben -= o.schaden;
    this.ereignisse.push({ art: "treffer", x: g.x, z: g.z, id: g.id, schaden: o.schaden });
    if (g.leben <= 0) {
      g.leben = 0;
      g.zustand = "tot";
      g.ziel = null;
      this.ereignisse.push({ art: "tod", id: g.id, team: g.team, x: g.x, z: g.z });
    }
    if (o.wucht) {
      this.ereignisse.push({ art: "wucht", x: g.x, z: g.z, r: o.wucht });
      for (const h of this.figuren) {
        if (h === g || h.team !== g.team || h.zustand === "tot" || Math.hypot(h.x - g.x, h.z - g.z) > o.wucht) continue;
        this.trifft({ ziel: { fig: h.id }, schaden: Math.max(1, Math.round(o.schaden / 2)) });
      }
    }
  }
  schiebe() {
    const fs = this.figuren, hx = this.feld.b / 2 - 0.3, hz = this.feld.t / 2 - 0.3;
    for (let a = 0; a < fs.length; a++) {
      const p = fs[a];
      if (p.zustand === "tot") continue;
      if (p.fliegt) {
        p.x = Math.max(-hx, Math.min(hx, p.x));
        p.z = Math.max(-hz, Math.min(hz, p.z));
        continue;
      }
      const pf = !!EINHEITEN[p.typ].fest;
      for (let b = a + 1; b < fs.length; b++) {
        const q = fs[b];
        if (q.zustand === "tot" || q.fliegt) continue;
        const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz), min = p.radius + q.radius;
        if (d < min) {
          const nx = d > 1e-5 ? dx / d : a % 2 ? 1 : -1, nz = d > 1e-5 ? dz / d : 0, h = (min - d) / 2, qf = !!EINHEITEN[q.typ].fest;
          if (!pf && !qf) {
            p.x -= nx * h;
            p.z -= nz * h;
            q.x += nx * h;
            q.z += nz * h;
          } else if (pf && !qf) {
            q.x += nx * h * 2;
            q.z += nz * h * 2;
          } else if (!pf) {
            p.x -= nx * h * 2;
            p.z -= nz * h * 2;
          }
        }
      }
      if (pf) continue;
      for (const b of this.heil) {
        if (b.zerstoert) continue;
        const dx = p.x - b.x, dz = p.z - b.z, min = b.radius + p.radius, weit = min + 0.01;
        if (dx > weit || dx < -weit || dz > weit || dz < -weit) continue;
        const d = Math.hypot(dx, dz);
        if (d < min) {
          const nx = d > 1e-5 ? dx / d : 0, nz = d > 1e-5 ? dz / d : 1;
          p.x = b.x + nx * min;
          p.z = b.z + nz * min;
        }
      }
      p.x = Math.max(-hx, Math.min(hx, p.x));
      p.z = Math.max(-hz, Math.min(hz, p.z));
    }
  }
  // Kurze Zusammenfassung, an der man zwei Kämpfe vergleichen kann
  abdruck() {
    return [this.tick, this.prozent(), this.runen(), ...this.bauten.map((b) => b.leben), ...this.figuren.map((f) => `${f.x.toFixed(4)},${f.z.toFixed(4)},${f.leben}`)].join("|");
  }
  // Einen Kampf aus seinen Eingaben nachrechnen
  static dauer = K.ZEIT;
  static wiederhole(seed, dorf, truppe, eingaben, bonus2 = null) {
    const r = new this(seed, dorf, truppe, bonus2), plan = [...eingaben].sort((a, b) => a.tick - b.tick);
    let i = 0;
    const grenze = Math.ceil(this.dauer / DT) + 5;
    while (!r.fertig && r.tick < grenze) {
      while (i < plan.length && plan[i].tick <= r.tick) {
        const e = plan[i++];
        if (e.art === "setze") r.setze(e.typ, e.x, e.z);
        else if (e.art === "schrei") r.schreie();
        else if (e.art === "kraft") r.kraft(e.typ);
        else if (e.art === "zauber") r.zaubere(e.was, e.x, e.z);
        else if (e.art === "ende") r.gibAuf();
      }
      if (!r.fertig) r.step();
    }
    return r;
  }
};
var LAUF = 1.25;
var SCHREI_NACH = 10 / LAUF;
var ANGRIFF = { x: -14.5, z: -4 };
function botEingaben(art = "klug", truppe = TRUPPE, ort = ANGRIFF) {
  const e = [], t = (s) => Math.round(s / LAUF / DT);
  if (art === "plump") {
    let i = 0;
    for (const typ of KARTEN) for (let k = 0; k < (truppe[typ] ?? 0); k++, i++) e.push({ tick: t(0.5 + i * 0.1), art: "setze", typ, x: -3 + i % 7 * 1, z: 10 + Math.floor(i / 7) * 0.8 });
    return e;
  }
  const reihe = (typ, n, sek, tiefe, weite) => {
    for (let i = 0; i < n; i++) e.push({ tick: t(sek + i * 0.25), art: "setze", typ, x: ort.x - tiefe, z: n === 1 ? ort.z : ort.z - weite / 2 + weite * i / (n - 1) });
  };
  reihe("schild", truppe.schild ?? 0, 0.5, 0, 2.5);
  reihe("axt", truppe.axt ?? 0, 2.5, 0.8, 5);
  reihe("anfuehrer", truppe.anfuehrer ?? 0, 4.5, 0.6, 0);
  reihe("bogen", truppe.bogen ?? 0, 6, 2, 4);
  reihe("schildmaid", truppe.schildmaid ?? 0, 1.2, 0.3, 3);
  reihe("berserker", truppe.berserker ?? 0, 3.2, 1, 4);
  reihe("speer", truppe.speer ?? 0, 3.8, 1.5, 4);
  reihe("seherin", truppe.seherin ?? 0, 5.2, 1.8, 1.5);
  reihe("reiter", truppe.reiter ?? 0, 5.6, 2.6, 5);
  if (truppe.anfuehrer) e.push({ tick: t(SCHREI_NACH), art: "schrei" });
  return e;
}
var WL = (t, heer, z) => z === void 0 ? [t, heer] : [t, heer, z];
var RIESE_VORN = -7;
var SCHLACHTEN = [
  { name: "Wolfswiese", gelaende: "wiese", licht: "morgen", staerke: 1, wellen: [WL(0, { wache: 3 }), WL(15, { wache: 2, feindbogen: 2 }), WL(30, { wache: 3 })] },
  { name: "Birkenfeld", gelaende: "wiese", licht: "tag", staerke: 1, wellen: [WL(0, { wache: 3, feindbogen: 1 }), WL(15, { wache: 3, feindbogen: 2 }), WL(30, { wache: 3, feindbogen: 1 })] },
  { name: "Schneehang", gelaende: "schnee", licht: "tag", staerke: 1, wellen: [WL(0, { draugr: 4, feindbogen: 2 }), WL(15, { draugr: 3, feindbogen: 2 }), WL(30, { draugr: 4, feindbogen: 1 })] },
  { name: "Rabenfurt", gelaende: "wiese", licht: "abend", staerke: 1, wellen: [WL(0, { wache: 4, feindbogen: 2 }), WL(15, { wache: 3, feindbogen: 2, hauptmann: 1 }), WL(30, { wache: 4, feindbogen: 2 })] },
  { name: "Steinacker", gelaende: "wiese", licht: "nebel", staerke: 1.05, wellen: [WL(0, { wache: 4, feindbogen: 2 }), WL(15, { wache: 4, feindbogen: 2, hauptmann: 1 }), WL(30, { wache: 4, feindbogen: 2, hauptmann: 1 })] },
  { name: "Eisfeld", gelaende: "schnee", licht: "morgen", staerke: 1.1, wellen: [WL(0, { draugr: 5, feindbogen: 2, hauptmann: 1 }), WL(15, { draugr: 4, feindbogen: 3 }), WL(30, { draugr: 4, feindbogen: 2, hauptmann: 1 })] },
  { name: "Fürstenwiese", gelaende: "wiese", licht: "abend", staerke: 1.1, wellen: [WL(0, { wache: 5, feindbogen: 3 }), WL(15, { wache: 4, feindbogen: 2, hauptmann: 1 }), WL(30, { wache: 4, feindbogen: 2 }), WL(45, { fuerst: 1, wache: 2 })] },
  { name: "Frostebene", gelaende: "schnee", licht: "nebel", staerke: 1.1, wellen: [WL(0, { draugr: 5, feindbogen: 3, hauptmann: 1 }), WL(15, { draugr: 5, feindbogen: 3 }), WL(30, { draugr: 4, feindbogen: 2, hauptmann: 1 }), WL(45, { frostriese: 1, draugr: 3 }, RIESE_VORN)] },
  { name: "Nebelmoor", gelaende: "wiese", licht: "nebel", staerke: 1.2, wellen: [WL(0, { wache: 6, feindbogen: 3, hauptmann: 1 }), WL(15, { wache: 5, feindbogen: 3, hauptmann: 1 }), WL(30, { wache: 5, feindbogen: 3, hauptmann: 1 }), WL(45, { fuerst: 1, wache: 3 })] },
  { name: "Winterschlacht", gelaende: "schnee", licht: "abend", staerke: 1.2, wellen: [WL(0, { draugr: 6, feindbogen: 3, hauptmann: 1 }), WL(15, { draugr: 5, feindbogen: 3, hauptmann: 1 }), WL(30, { draugr: 5, feindbogen: 3, hauptmann: 1 }), WL(45, { frostriese: 1, draugr: 3 }, RIESE_VORN)] },
  // Kapitel 2 „Eisküste“ (seit 9.12.): frei mit dem Kapitel (Rune in Fürstenhof), danach wie gehabt eine Rune in der vorigen
  { name: "Eiswacht", gelaende: "schnee", licht: "morgen", staerke: 1.2, kapitel: 2, wellen: [WL(0, { draugr: 6, feindbogen: 3, hauptmann: 1 }), WL(15, { draugr: 5, feindbogen: 3, hauptmann: 1 }), WL(30, { draugr: 5, feindbogen: 2, hauptmann: 2 })] },
  { name: "Rabenhöhe", gelaende: "wiese", licht: "abend", staerke: 1.25, kapitel: 2, wellen: [WL(0, { wache: 6, feindbogen: 4, hauptmann: 1 }), WL(15, { wache: 5, feindbogen: 3, hauptmann: 1 }), WL(30, { wache: 5, feindbogen: 3, fuerst: 1 }), WL(45, { fuerst: 1, wache: 3 })] },
  { name: "Nordlichtfeld", gelaende: "schnee", licht: "nebel", staerke: 1.2, kapitel: 2, wellen: [WL(0, { draugr: 6, feindbogen: 3, hauptmann: 1 }), WL(15, { draugr: 6, feindbogen: 3, hauptmann: 1 }), WL(30, { draugr: 5, feindbogen: 3, hauptmann: 1 }), WL(45, { frostriese: 1, draugr: 4 }, RIESE_VORN)] },
  { name: "Jarlswiese", gelaende: "wiese", licht: "tag", staerke: 1.25, kapitel: 2, wellen: [WL(0, { wache: 6, feindbogen: 4, hauptmann: 1 }), WL(15, { wache: 5, feindbogen: 3, hauptmann: 1 }), WL(30, { wache: 5, feindbogen: 3, hauptmann: 1 }), WL(45, { fuerst: 2, wache: 3 })] },
  { name: "Eisthron", gelaende: "schnee", licht: "abend", staerke: 1.2, kapitel: 2, wellen: [WL(0, { draugr: 6, feindbogen: 4, hauptmann: 1 }), WL(15, { draugr: 6, feindbogen: 3, hauptmann: 1 }), WL(30, { frostriese: 1, draugr: 3 }, RIESE_VORN), WL(45, { frostriese: 1, draugr: 4 }, RIESE_VORN)] },
  // Kapitel 3 „Drachenküste“ (seit 10.12.): frei mit dem Kapitel (Rune in der Jarlsfeste); in Schlacht 20 „Drachenhort“
  // kommt zuletzt der Drache (tritt wie der Frostriese weiter vorn auf)
  { name: "Aschenfeld", gelaende: "wiese", licht: "abend", staerke: 1.25, kapitel: 3, wellen: [WL(0, { wache: 6, feindbogen: 4, hauptmann: 1 }), WL(15, { wache: 6, feindbogen: 3, hauptmann: 1 }), WL(30, { wache: 5, feindbogen: 3, fuerst: 1 })] },
  { name: "Glutwiese", gelaende: "wiese", licht: "nebel", staerke: 1.25, kapitel: 3, wellen: [WL(0, { wache: 6, feindbogen: 4, hauptmann: 1 }), WL(15, { wache: 6, feindbogen: 3, hauptmann: 1 }), WL(30, { wache: 5, feindbogen: 3, hauptmann: 1 }), WL(45, { fuerst: 1, wache: 3 })] },
  { name: "Rabenklippe", gelaende: "schnee", licht: "abend", staerke: 1.3, kapitel: 3, wellen: [WL(0, { draugr: 6, feindbogen: 4, hauptmann: 1 }), WL(15, { draugr: 6, feindbogen: 3, hauptmann: 1 }), WL(30, { draugr: 5, feindbogen: 3, hauptmann: 1 }), WL(45, { frostriese: 1, draugr: 4 }, RIESE_VORN)] },
  { name: "Feuerhang", gelaende: "wiese", licht: "abend", staerke: 1.3, kapitel: 3, wellen: [WL(0, { wache: 7, feindbogen: 4, hauptmann: 1 }), WL(15, { wache: 6, feindbogen: 4, hauptmann: 1 }), WL(30, { wache: 5, feindbogen: 3, hauptmann: 1 }), WL(45, { fuerst: 1, wache: 3 })] },
  { name: "Drachenhort", gelaende: "wiese", licht: "abend", staerke: 1.3, kapitel: 3, wellen: [WL(0, { wache: 6, feindbogen: 4, hauptmann: 1 }), WL(15, { wache: 6, feindbogen: 3, hauptmann: 1 }), WL(30, { wache: 4, feindbogen: 3, hauptmann: 1 }), WL(45, { drache: 1, wache: 2 }, RIESE_VORN)] }
];
for (const [i, s] of SCHLACHTEN.entries()) {
  const f = 1 + 0.3 * i;
  s.nr = i + 1;
  s.beute = { holz: Math.round(220 * f), lehm: Math.round(180 * f), eisen: Math.round(80 * f), gold: Math.round(15 * f) };
}
var SCHLACHT_HINTEN = -22;
function heerVon(schlacht) {
  const h = [];
  for (const [t, teile, z0 = SCHLACHT_HINTEN] of schlacht.wellen) {
    const nah = Object.entries(teile).filter(([k]) => !EINHEITEN[k].fern), fern = Object.entries(teile).filter(([k]) => EINHEITEN[k].fern);
    for (const [liste, z] of [[nah, z0], [fern, z0 - 1.6]]) {
      const typen = liste.flatMap(([k, n2]) => Array(n2).fill(k)), n = typen.length;
      typen.forEach((typ, i) => h.push({ t, typ, x: (i - (n - 1) / 2) * 1.5, z }));
    }
  }
  return h.sort((a, b) => a.t - b.t);
}
var Feldschlacht = class extends Raubzug {
  static dauer = K.SCHLACHT_ZEIT;
  constructor(seed = 1, schlacht = SCHLACHTEN[0], truppe = TRUPPE, bonus2 = null) {
    super(seed, { bauten: [], wachen: [], mauer: null }, truppe, bonus2);
    this.schlacht = schlacht;
    this.heer = heerVon(schlacht);
    this.heerI = 0;
    this.sieg = false;
    this.truppeAnzahl = Object.values(truppe).reduce((s, n) => s + (n || 0), 0);
    this.truppeLeben = Object.entries(truppe).reduce((s, [k, n]) => s + this.eigenesLeben(k) * (n || 0), 0);
    this.heerLeben = this.heer.reduce((s, h) => s + Math.round(EINHEITEN[h.typ].leben * schlacht.staerke), 0);
    this.ruecke();
  }
  // Gegner, deren Zeit gekommen ist, aufs Feld; ohne Ziel marschieren sie in die eigene Hälfte (posten)
  ruecke() {
    while (this.heerI < this.heer.length && this.heer[this.heerI].t <= this.zeit + 1e-9) {
      const h = this.heer[this.heerI++], st = this.schlacht.staerke, leben = Math.round(EINHEITEN[h.typ].leben * st);
      const f = this.neueFigur(h.typ, 1, h.x, h.z, { frei: true, staerke: st, leben, maxLeben: leben, posten: { x: h.x * 0.6, z: 12 } });
      this.ereignisse.push({ art: "gesetzt", id: f.id, typ: h.typ, x: h.x, z: h.z, team: 1 });
    }
  }
  step() {
    if (this.fertig) {
      this.ereignisse.length = 0;
      return;
    }
    super.step();
    if (!this.fertig) this.ruecke();
  }
  darfAbsetzen(x, z) {
    return darfAbsetzen(x, z, null, this.feld) && z >= K.FRONT;
  }
  feinde() {
    return this.figuren.filter((f) => f.team === 1 && f.zustand !== "tot");
  }
  feindeUebrig() {
    return this.feinde().length + this.heer.length - this.heerI;
  }
  // eigene Krieger suchen den nächsten Gegner auf dem ganzen Feld, Gegner den nächsten eigenen Krieger
  sucheZiel(f) {
    let best = null, bd = Infinity;
    for (const g of this.figuren) {
      if (g.team === f.team || g.zustand === "tot" || !this.trifftBar(f, g)) continue;
      const d = this.abstand(f, g);
      if (d < bd) {
        bd = d;
        best = { fig: g.id };
      }
    }
    const weit = f.team === 0 && EINHEITEN[f.typ].zuerst;
    if (weit) {
      let vd = weit;
      for (const g of this.figuren) {
        if (g.team !== 1 || g.zustand === "tot" || !EINHEITEN[g.typ].fern || !this.trifftBar(f, g)) continue;
        const d = this.abstand(f, g);
        if (d < vd) {
          vd = d;
          best = { fig: g.id };
        }
      }
    }
    return best;
  }
  lebenAnteil(team) {
    if (team === 0) {
      let l2 = 0;
      for (const f of this.eigene()) l2 += f.leben;
      for (const [k, n] of Object.entries(this.vorrat)) l2 += this.eigenesLeben(k) * (n || 0);
      return l2 / (this.truppeLeben || 1);
    }
    let l = 0;
    for (const f of this.feinde()) l += f.leben;
    for (let i = this.heerI; i < this.heer.length; i++) l += Math.round(EINHEITEN[this.heer[i].typ].leben * this.schlacht.staerke);
    return l / (this.heerLeben || 1);
  }
  pruefeEnde() {
    if (this.feindeUebrig() === 0) {
      this.sieg = true;
      this.beende("alle besiegt");
    } else if (this.rest() === 0 && this.eigene().length === 0) this.beende("alle gefallen");
    else if (this.zeit >= K.SCHLACHT_ZEIT) {
      this.sieg = this.lebenAnteil(0) > this.lebenAnteil(1);
      this.beende("Zeit um");
    }
  }
  beende(grund) {
    if (this.sieg) for (const k of BEUTE) this.beute[k] = this.schlacht.beute[k] ?? 0;
    super.beende(grund);
  }
  haeuser() {
    return [];
  }
  prozent() {
    return Math.floor(100 * (1 - this.lebenAnteil(1)) + 1e-9);
  }
  // Anteil der Truppe, der noch lebt (nicht abgesetzte zählen mit)
  ueberlebt() {
    return (this.eigene().length + this.rest()) / (this.truppeAnzahl || 1);
  }
  runen() {
    if (!this.fertig || !this.sieg) return 0;
    const u = this.ueberlebt();
    return u >= 0.8 ? 3 : u >= 0.5 ? 2 : 1;
  }
};

// vikings/js/wirtschaft.js
var ROHSTOFFE = ["holz", "lehm", "eisen", "gold"];
var ROH_NAME = { holz: "Holz", lehm: "Lehm", eisen: "Eisen", gold: "Gold" };
var MAX_STUFE = 10;
var MIN = 60 * 1e3;
var DORF_GEBAEUDE = {
  langhaus: {
    name: "Langhaus",
    was: "Dein Hauptgebäude. Andere Gebäude können höchstens eine Stufe höher sein als das Langhaus.",
    kosten: { 2: { holz: 600, lehm: 400, eisen: 150 }, 3: { holz: 1500, lehm: 1200, eisen: 500 } },
    zeit: { 2: 10, 3: 40 }
  },
  holzfaeller: {
    name: "Holzfällerlager",
    was: "Schlägt Holz, auch wenn du nicht spielst.",
    prod: "holz",
    proStunde: [0, 60, 120, 200, 270, 365, 490, 660, 890, 1200, 1600],
    kosten: { 1: { holz: 100, lehm: 50 }, 2: { holz: 200, lehm: 150 }, 3: { holz: 600, lehm: 450, eisen: 100 } },
    zeit: { 1: 1, 2: 3, 3: 15 }
  },
  lehmgrube: {
    name: "Lehmgrube",
    was: "Gräbt Lehm für Wände und Öfen, auch wenn du nicht spielst.",
    prod: "lehm",
    proStunde: [0, 50, 100, 170, 230, 310, 420, 570, 770, 1040, 1400],
    kosten: { 1: { holz: 120 }, 2: { holz: 250, lehm: 100 }, 3: { holz: 700, lehm: 350, eisen: 100 } },
    zeit: { 1: 1, 2: 3, 3: 15 }
  },
  eisenmine: {
    name: "Eisenmine",
    was: "Fördert Eisen für Waffen und Beschläge, auch wenn du nicht spielst.",
    prod: "eisen",
    proStunde: [0, 30, 60, 100, 135, 180, 245, 330, 445, 600, 800],
    kosten: { 1: { holz: 150, lehm: 80 }, 2: { holz: 300, lehm: 200 }, 3: { holz: 800, lehm: 600, eisen: 150 } },
    zeit: { 1: 2, 2: 4, 3: 20 }
  },
  vorratshaus: {
    name: "Vorratshaus",
    was: "So viel passt von jedem Rohstoff in dein Lager.",
    lager: [800, 1e3, 2500, 5e3, 7500, 11e3, 16e3, 22e3, 3e4, 38e3, 45e3],
    gold: [300, 500, 1500, 4e3, 5500, 7500, 1e4, 14e3, 2e4, 28e3, 4e4],
    kosten: { 1: { holz: 150, lehm: 100 }, 2: { holz: 400, lehm: 300, eisen: 50 }, 3: { holz: 1200, lehm: 900, eisen: 250 } },
    zeit: { 1: 2, 2: 5, 3: 25 }
  },
  schmiede: {
    name: "Schmiede",
    was: "Macht aus Eisen Stahl: deine Krieger schlagen fester.",
    schaden: [0, 0, 0.1, 0.2, 0.24, 0.28, 0.32, 0.36, 0.4, 0.45, 0.5],
    kosten: { 1: { holz: 250, lehm: 150, eisen: 50 }, 2: { holz: 300, lehm: 200, eisen: 300 }, 3: { holz: 800, lehm: 600, eisen: 900 } },
    zeit: { 1: 3, 2: 6, 3: 30 }
  },
  // seit 8.12.: mehr Plätze im Langschiff (so viele, wie diese Krieger brauchen; ohne eigene Aufstellung kommen genau sie mit)
  trainingsplatz: {
    name: "Trainingsplatz",
    was: "Mehr Plätze für Krieger je Raubzug, und sie halten mehr aus.",
    leben: [0, 0, 0.05, 0.1, 0.12, 0.14, 0.16, 0.18, 0.2, 0.22, 0.25],
    truppe: [
      {},
      {},
      { axt: 2, bogen: 1 },
      { axt: 4, bogen: 2, schild: 1 },
      { axt: 5, bogen: 3, schild: 1 },
      { axt: 6, bogen: 3, schild: 1 },
      { axt: 6, bogen: 3, schild: 2 },
      { axt: 8, bogen: 3, schild: 2 },
      { axt: 8, bogen: 5, schild: 2 },
      { axt: 9, bogen: 5, schild: 2 },
      { axt: 9, bogen: 5, schild: 3 }
    ],
    // 22 → 34 Plätze
    kosten: { 1: { holz: 250, lehm: 100, eisen: 50 }, 2: { holz: 400, lehm: 250, eisen: 200 }, 3: { holz: 1e3, lehm: 700, eisen: 600 } },
    zeit: { 1: 3, 2: 6, 3: 30 }
  },
  wachturm: {
    name: "Wachtürme",
    was: "Bis zu zwei Türme, ab Stufe 6 drei, frei aufzustellen. Ihre Schützen schießen auf Angreifer.",
    pfeil: TURM_SCHADEN,
    kosten: { 1: { holz: 200, lehm: 50, eisen: 30 }, 2: { holz: 600, lehm: 200, eisen: 200 }, 3: { holz: 1e3, lehm: 1400, eisen: 500 } },
    zeit: { 1: 2, 2: 6, 3: 30 }
  },
  // Verteidigungen (seit 26.12., Wunsch des Users; Zahlen ein Vorschlag). ab: so weit muss das Langhaus für den ersten Bau sein
  falle: {
    name: "Fallgruben",
    was: "Angreifer sehen sie nicht. Wer hineinläuft, wird verletzt und steckt kurz fest. Danach musst du sie wieder scharf machen.",
    ab: 2,
    wehr: WEHR_SCHADEN.falle,
    kosten: { 1: { holz: 200, eisen: 50 }, 2: { holz: 400, lehm: 100, eisen: 150 }, 3: { holz: 900, lehm: 300, eisen: 400 } },
    zeit: { 1: 2, 2: 5, 3: 25 }
  },
  speerschleuder: {
    name: "Speerschleuder",
    was: "Schießt weit und hart auf den stärksten Krieger in Reichweite. Ab Stufe 6 darfst du zwei aufstellen.",
    ab: 3,
    wehr: WEHR_SCHADEN.speerschleuder,
    kosten: { 1: { holz: 500, lehm: 150, eisen: 300 }, 2: { holz: 800, lehm: 300, eisen: 500 }, 3: { holz: 1300, lehm: 600, eisen: 900 } },
    zeit: { 1: 5, 2: 10, 3: 35 }
  },
  katapult: {
    name: "Katapult",
    was: "Wirft Steine, die alle Krieger im Umkreis treffen, aber nicht direkt neben sich. Ab Stufe 6 darfst du zwei aufstellen.",
    ab: 4,
    wehr: WEHR_SCHADEN.katapult,
    kosten: { 1: { holz: 1e3, lehm: 500, eisen: 400 }, 2: { holz: 1400, lehm: 800, eisen: 600 }, 3: { holz: 2e3, lehm: 1200, eisen: 900 } },
    zeit: { 1: 10, 2: 20, 3: 45 }
  },
  pechkessel: {
    name: "Pechkessel",
    was: "Verbrennt alle Krieger, die nah dabei stehen. Stell ihn dicht an die Mauer. Ab Stufe 6 darfst du drei aufstellen.",
    ab: 5,
    wehr: WEHR_SCHADEN.pechkessel,
    kosten: { 1: { holz: 600, lehm: 800, eisen: 600 }, 2: { holz: 900, lehm: 1200, eisen: 900 }, 3: { holz: 1300, lehm: 1700, eisen: 1300 } },
    zeit: { 1: 10, 2: 20, 3: 45 }
  },
  palisade: {
    name: "Palisade",
    was: "Die Mauer um dein Dorf. Sie hält Angreifer auf.",
    mauerLeben: MAUER_LEBEN,
    kosten: { 2: { holz: 500, lehm: 300, eisen: 100 }, 3: { holz: 900, lehm: 1200, eisen: 300 } },
    zeit: { 2: 5, 3: 25 }
  },
  werft: {
    name: "Werft",
    was: "Größere Langschiffe: der Kriegsschrei des Anführers hält länger.",
    schrei: [6, 6, 7, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    kosten: { 1: { holz: 300, lehm: 50, eisen: 50 }, 2: { holz: 700, lehm: 150, eisen: 200 }, 3: { holz: 1600, lehm: 400, eisen: 600 } },
    zeit: { 1: 4, 2: 8, 3: 35 }
  },
  // Methalle (seit 5.12., Wirkung ein Vorschlag, der User kann umentscheiden): Feste nach dem Raubzug, mehr Beute
  methalle: {
    name: "Methalle",
    was: "Hier wird nach dem Raubzug gefeiert: deine Krieger bringen mehr Beute heim.",
    beute: [0, 0.1, 0.2, 0.3, 0.34, 0.38, 0.42, 0.46, 0.5, 0.55, 0.6],
    kosten: { 1: { holz: 300, lehm: 100, eisen: 50 }, 2: { holz: 700, lehm: 300, eisen: 150 }, 3: { holz: 1600, lehm: 800, eisen: 500 } },
    zeit: { 1: 4, 2: 8, 3: 35 }
  },
  // Kaserne (seit 8.12., Wunsch des Users): bildet neue Krieger aus. krieger[stufe] = was auf dieser Stufe dazukommt
  kaserne: {
    name: "Kaserne",
    was: "Hier lernen neue Krieger das Kämpfen. Ab Stufe 4 werden sie mit jeder Stufe stärker.",
    krieger: [[], ["berserker"], ["speer", "schildmaid"], ["seherin"], ["reiter"]],
    staerke: [1, 1, 1, 1, 1.05, 1.1, 1.15, 1.2, 1.25, 1.3, 1.35],
    // Leben und Schaden dieser vier Krieger (seit 22.12.)
    kosten: { 1: { holz: 300, lehm: 150, eisen: 80 }, 2: { holz: 600, lehm: 400, eisen: 300 }, 3: { holz: 1400, lehm: 900, eisen: 800 } },
    zeit: { 1: 4, 2: 10, 3: 35 }
  }
};
var JE_STUFE = 1.5;
var ZEIT_AB_4 = { 4: 120, 5: 240, 6: 480, 7: 960, 8: 1440, 9: 2160, 10: 2880 };
var rund = (v) => {
  const s = v < 1e3 ? 10 : v < 3e3 ? 50 : 100;
  return Math.round(v / s) * s;
};
for (const g of Object.values(DORF_GEBAEUDE)) for (let s = 4; s <= MAX_STUFE; s++) {
  g.kosten[s] = Object.fromEntries(Object.entries(g.kosten[3]).map(([r, n]) => [r, rund(n * JE_STUFE ** (s - 3))]));
  g.zeit[s] = ZEIT_AB_4[s];
}
var ERSTBAU_GOLD = { holzfaeller: 10, lehmgrube: 10, eisenmine: 10, vorratshaus: 20, wachturm: 20, falle: 20, speerschleuder: 40, katapult: 60, pechkessel: 60, trainingsplatz: 40, schmiede: 40, kaserne: 60, werft: 60, methalle: 80 };
for (const [g, n] of Object.entries(ERSTBAU_GOLD)) DORF_GEBAEUDE[g].kosten[1].gold = n;
var LAGER_STUNDEN = 6;
var GOLD_JE_MINUTE = 2;
var GOLD_JE_STUNDE = 40;
function neuerSpielstand(jetzt) {
  return {
    v: 3,
    zeit: jetzt,
    roh: { holz: 500, lehm: 400, eisen: 150, gold: 50 },
    stufe: Object.fromEntries(Object.keys(DORF_GEBAEUDE).map((k) => [k, k === "langhaus" || k === "palisade" ? 1 : 0])),
    voll: { holzfaeller: 0, lehmgrube: 0, eisenmine: 0 },
    // was in den Gebäuden schon bereit liegt
    bau: null,
    raubzuege: 0,
    orte: startOrte(),
    schritte: Object.fromEntries(ERSTE_SCHRITTE.map((s) => [s.geb, false])),
    karte: { runen: {} },
    aufgaben: null,
    landMin: 0
  };
}
function ergaenze(stand) {
  const alt = !Array.isArray(stand.orte);
  for (const k of Object.keys(DORF_GEBAEUDE)) stand.stufe[k] ??= alt && k !== "methalle" && k !== "kaserne" && !DORF_GEBAEUDE[k].wehr ? 1 : 0;
  if (alt) stand.orte = alteOrte();
  if (!alt && (stand.v ?? 0) < 3) stand.orte = stand.orte.map(rasterOrt);
  stand.voll ??= { holzfaeller: 0, lehmgrube: 0, eisenmine: 0 };
  stand.v = 3;
  stand.landMin ??= 80;
  stand.orte = stand.orte.map((o) => {
    if (o.art !== "vorratshaus") return o;
    const rest = stand.orte.filter((q) => q !== o);
    if (passt(rest, o).ok) return o;
    const f = freierPlatz(rest, o.art, o.x, o.z, o.r, landFuer(stand));
    return f ? { ...f, id: o.id } : o;
  });
  for (const o of stand.orte) if (o.art === "palisade" && !Number.isInteger(o.s)) o.s = stueckStufe(stand, o);
  stand.schritte ??= Object.fromEntries(ERSTE_SCHRITTE.map((s) => [s.geb, alt]));
  stand.karte ??= { runen: {} };
  stand.aufgaben ??= null;
  if (!stand.wild) {
    stand.wild = { liste: [], naechster: (stand.zeit ?? 0) + WILD_STUNDEN * 36e5, nr: 0, seed: Math.floor((stand.zeit ?? 0) / 1e3) % 1e9 };
    for (let i = 0; i < WILD_START; i++) wachse(stand);
  }
  stand.krieger ??= { stufen: {}, bau: null, fertig: ohneAnfuehrer(aufstellung(stand)), wache: { ...stand.wache ?? {} }, reihe: [] };
  return stand;
}
var ERSTE_SCHRITTE = [{ geb: "holzfaeller", lohn: { gold: 20 } }, { geb: "lehmgrube", lohn: { gold: 20 } }, { geb: "eisenmine", lohn: { gold: 20 } }, { geb: "vorratshaus", lohn: { gold: 40 } }];
function ersteSchritte(stand) {
  return ERSTE_SCHRITTE.map((s) => ({ ...s, name: DORF_GEBAEUDE[s.geb].name, fertig: stand.stufe[s.geb] >= 1, abgeholt: !!stand.schritte?.[s.geb] }));
}
function holeLohn(stand, geb) {
  const s = ersteSchritte(stand).find((e) => e.geb === geb);
  if (!s || !s.fertig || s.abgeholt) return false;
  for (const r of ROHSTOFFE) stand.roh[r] = Math.min(Math.max(stand.roh[r], lagerGrenze(stand, r)), stand.roh[r] + (s.lohn[r] ?? 0));
  stand.schritte[geb] = true;
  return true;
}
var raubzugFrei = (stand) => stand.stufe.vorratshaus >= 1;
var dorfLevel = (stand) => Math.max(1, Object.keys(DORF_GEBAEUDE).reduce((n, g) => n + (DORF_GEBAEUDE[g].wehr ? 0 : stand.stufe?.[g] ?? 0), 0) - 1);
function fehlt(stand, k) {
  const f = ROHSTOFFE.filter((r) => (k[r] ?? 0) > stand.roh[r]);
  return f.length ? "Es fehlt: " + f.map((r) => `${(k[r] - stand.roh[r]).toLocaleString("de")} ${ROH_NAME[r]}`).join(", ") : "";
}
function bezahle(stand, k) {
  if (fehlt(stand, k)) return false;
  for (const r of ROHSTOFFE) stand.roh[r] -= k[r] ?? 0;
  return true;
}
function lagerGrenze(stand, r) {
  const v = DORF_GEBAEUDE.vorratshaus, s = stand.stufe.vorratshaus;
  return r === "gold" ? v.gold[s] : v.lager[s];
}
function eigenesLager(stand, geb) {
  const g = DORF_GEBAEUDE[geb];
  return Math.round(g.proStunde[stand.stufe[geb]] * LAGER_STUNDEN);
}
function aktualisiere(stand, jetzt) {
  const schritt = (bis) => {
    const h = Math.max(0, bis - stand.zeit) / 36e5;
    for (const geb of Object.keys(stand.voll)) {
      const g = DORF_GEBAEUDE[geb];
      stand.voll[geb] = Math.min(eigenesLager(stand, geb), stand.voll[geb] + g.proStunde[stand.stufe[geb]] * h);
    }
    stand.zeit = Math.max(stand.zeit, bis);
  };
  for (; ; ) {
    const b = baustellen(stand).filter((x) => x.bis <= jetzt).sort((a, c) => a.bis - c.bis)[0];
    if (!b) break;
    schritt(b.bis);
    entferneBau(stand, b);
    if (b.geb !== "palisade") {
      const vorher = landFuer(stand);
      stand.stufe[b.geb] = b.stufe;
      if (b.geb === "langhaus" && stand.wild && landFuer(stand).n > vorher.n) for (let i = 0; i < WILD_LAND && stand.wild.liste.length < WILD_MAX; i++) wachse(stand, vorher);
      continue;
    }
    stand.stufe.palisade = Math.max(stand.stufe.palisade, b.stufe);
    for (const o of stand.orte ?? []) if (o.art === "palisade") o.s = Math.max(stueckStufe(stand, o), b.stufe);
  }
  schritt(jetzt);
  lassWachsen(stand, jetzt);
  kriegerFertig(stand, jetzt);
  return stand;
}
var WILD_STUNDEN = 8;
var WILD_MAX = 12;
var WILD_START = 6;
var WILD_LAND = 3;
var WILD_LOHN = { kiefer: { holz: 40 }, felsen: { lehm: 40, eisen: 10 } };
function wildFrei(orte, o, land) {
  if (!passt(orte, o, land).ok || o.z > land.kueste - 6) return false;
  const p = dorfplatz(orte), [x0, x1, z0, z1] = ausmass(o);
  if (Math.hypot(o.x - p.x, o.z - p.z) < 9) return false;
  for (const a of orte) {
    const [a0, a1, b0, b1] = ausmass(a), r = a.art === "tor" ? 6 : 2;
    if (x0 - r < a1 && a0 < x1 + r && z0 - r < b1 && b0 < z1 + r) return false;
    const b = BAUARTEN[a.art];
    if (!b || b.schmuck && a.art !== "huette" && a.art !== "fischerhuette" || a.art === "palisade") continue;
    const dx = a.x - p.x, dz = a.z - p.z, t = Math.max(0, Math.min(1, ((o.x - p.x) * dx + (o.z - p.z) * dz) / (dx * dx + dz * dz || 1)));
    if (Math.hypot(o.x - p.x - dx * t, o.z - p.z - dz * t) < 3) return false;
  }
  return true;
}
function wachse(stand, ausser = null) {
  const w = stand.wild, land = landFuer(stand), rnd = mulberry32(w.seed + w.nr * 7919 | 0), art = rnd() < 0.25 ? "felsen" : "kiefer", alle = hindernisse(stand);
  w.nr++;
  for (let i = 0; i < 40; i++) {
    const o = rasterOrt({ id: "wild" + w.nr, art, x: land.x0 + rnd() * land.n, z: land.z0 + rnd() * land.n, r: Math.floor(rnd() * 4) * 90 });
    if (ausser && o.x > ausser.x0 && o.x < ausser.x1 && o.z > ausser.z0) continue;
    if (wildFrei(alle, o, land)) {
      w.liste.push({ id: o.id, art, x: o.x, z: o.z, r: o.r });
      return true;
    }
  }
  return false;
}
function lassWachsen(stand, jetzt) {
  const w = stand.wild;
  if (!w) return;
  const H4 = WILD_STUNDEN * 36e5;
  while (w.naechster <= jetzt && w.liste.length < WILD_MAX) {
    wachse(stand);
    w.naechster += H4;
    if (w.naechster < jetzt - WILD_MAX * H4) w.naechster = jetzt - WILD_MAX * H4;
  }
  if (w.liste.length >= WILD_MAX) w.naechster = Math.max(w.naechster, jetzt + H4);
}
function raeume(stand, id) {
  const w = stand.wild, o = w?.liste.find((q) => q.id === id);
  if (!o) return null;
  w.liste = w.liste.filter((q) => q !== o);
  const da = {};
  for (const [r, n] of Object.entries(WILD_LOHN[o.art])) {
    const v = Math.max(0, Math.min(n, lagerGrenze(stand, r) - stand.roh[r]));
    stand.roh[r] += v;
    da[r] = v;
  }
  return { art: o.art, da };
}
function sammle(stand, geb) {
  const r = DORF_GEBAEUDE[geb].prod, frei = lagerGrenze(stand, r) - stand.roh[r], n = Math.max(0, Math.min(Math.floor(stand.voll[geb]), frei));
  stand.roh[r] += n;
  stand.voll[geb] -= n;
  return n;
}
function kosten(geb, stufe) {
  return DORF_GEBAEUDE[geb].kosten[stufe] ?? null;
}
function preisFuer(stand, geb, stufe) {
  const k = kosten(geb, stufe);
  if (!k?.gold) return k;
  const gold = stand.ohneGold ? 0 : ERSTE_SCHRITTE.some((s) => s.geb === geb) ? Math.min(k.gold, Math.max(0, Math.floor(stand.roh.gold))) : k.gold;
  return { ...k, gold };
}
var FUER_1_GOLD = { holz: 10, lehm: 8, eisen: 4 };
function fuellPreis(stand, k) {
  const f = {};
  let g = 0;
  for (const r of Object.keys(FUER_1_GOLD)) {
    const n = Math.ceil((k?.[r] ?? 0) - stand.roh[r]);
    if (n > 0) {
      f[r] = n;
      g += n / FUER_1_GOLD[r];
    }
  }
  return Object.keys(f).length ? { fehlt: f, gold: Math.ceil(g - 1e-9) } : null;
}
var kannFuellen = (stand, k) => {
  const f = fuellPreis(stand, k);
  return !!f && stand.roh.gold >= f.gold + (k.gold ?? 0);
};
function fuelleAuf(stand, k) {
  if (!kannFuellen(stand, k)) return false;
  const f = fuellPreis(stand, k);
  stand.roh.gold -= f.gold;
  for (const [r, n] of Object.entries(f.fehlt)) stand.roh[r] += n;
  return true;
}
function kannVerbessern(stand, geb) {
  const s = stand.stufe[geb], ziel = s + 1;
  if (s >= MAX_STUFE) return { ok: false, grund: "Höchste Stufe erreicht" };
  if (imBau(stand, geb)) return { ok: false, grund: "Wird schon gebaut" };
  if (baustellen(stand).length >= arbeiter(stand)) return arbeiter(stand) === 1 ? { ok: false, grund: `Es wird schon gebaut: ${DORF_GEBAEUDE[stand.bau.geb].name}` } : { ok: false, grund: "Alle Bauarbeiter sind beschäftigt" };
  if (geb !== "langhaus" && ziel > stand.stufe.langhaus + 1) return { ok: false, grund: `Zuerst das Langhaus auf Stufe ${ziel - 1} bringen` };
  const ab = DORF_GEBAEUDE[geb].ab;
  if (ab && stand.stufe.langhaus < ab) return { ok: false, grund: `Zuerst das Langhaus auf Stufe ${ab} bringen` };
  const grund = fehlt(stand, preisFuer(stand, geb, ziel));
  return { ok: !grund, grund, roh: !!grund };
}
var mauerPreis = (stufe) => {
  const k = kosten("palisade", stufe);
  return k && Object.fromEntries(Object.entries(k).filter(([, n]) => n > 0).map(([r, n]) => [r, Math.ceil(n / 25 / 5) * 5]));
};
function kannMauer(stand, o) {
  const ziel = stueckStufe(stand, o) + 1;
  if (ziel > MAX_STUFE) return { ok: false, grund: "Höchste Stufe erreicht" };
  if (ziel > stand.stufe.langhaus + 1) return { ok: false, grund: `Zuerst das Langhaus auf Stufe ${ziel - 1} bringen` };
  const grund = fehlt(stand, mauerPreis(ziel));
  return { ok: !grund, grund, roh: !!grund };
}
function verbessereMauer(stand, o) {
  if (!kannMauer(stand, o).ok) return false;
  const ziel = stueckStufe(stand, o) + 1;
  if (!bezahle(stand, mauerPreis(ziel))) return false;
  o.s = ziel;
  stand.stufe.palisade = Math.max(stand.stufe.palisade, ziel);
  return true;
}
var scharfPreis = (stand) => ({ holz: 20 + 10 * Math.max(1, stand.stufe?.falle ?? 1) });
var ausgeloeste = (stand) => (stand.orte ?? []).filter((o) => o.art === "falle" && o.aus);
function machScharf(stand, id = null) {
  let n = 0;
  for (const o of ausgeloeste(stand)) {
    if (id && o.id !== id) continue;
    if (!bezahle(stand, scharfPreis(stand))) break;
    delete o.aus;
    n++;
  }
  return n;
}
function loeseAus(stand, ids) {
  let n = 0;
  for (const o of stand.orte ?? []) if (o.art === "falle" && !o.aus && ids?.includes(o.id)) {
    o.aus = true;
    n++;
  }
  return n;
}
var ausgeloestIn = (kampf) => kampf.bauten.filter((b) => b.typ === "falle" && b.aus && b.id).map((b) => b.id);
function verbessere(stand, geb, jetzt) {
  if (!kannVerbessern(stand, geb).ok) return false;
  aktualisiere(stand, jetzt);
  const ziel = stand.stufe[geb] + 1, k = preisFuer(stand, geb, ziel);
  for (const r of ROHSTOFFE) stand.roh[r] -= k[r] ?? 0;
  const b = { geb, stufe: ziel, bis: jetzt + DORF_GEBAEUDE[geb].zeit[ziel] * MIN };
  if (!stand.bau) stand.bau = b;
  else (stand.neben ??= []).push(b);
  meldeAufgabe(stand, jetzt, "bauen", 1);
  return true;
}
var sofortBau = (stand, geb) => geb ? imBau(stand, geb) : baustellen(stand)[0] ?? null;
function goldFuerZeit(ms) {
  const m = Math.max(0, ms) / MIN;
  return Math.max(1, Math.ceil(Math.min(60, m) * GOLD_JE_MINUTE + Math.max(0, m - 60) / 60 * GOLD_JE_STUNDE));
}
function goldFuerSofort(stand, jetzt, geb) {
  const b = sofortBau(stand, geb);
  return b ? goldFuerZeit(b.bis - jetzt) : 0;
}
function sofort(stand, jetzt, geb) {
  const b = sofortBau(stand, geb), g = goldFuerSofort(stand, jetzt, geb);
  if (!b || stand.roh.gold < g) return false;
  stand.roh.gold -= g;
  b.bis = jetzt;
  aktualisiere(stand, jetzt);
  return true;
}
var ARBEITER2_GOLD = 1500;
var baustellen = (stand) => [stand.bau, ...stand.neben ?? []].filter(Boolean);
var imBau = (stand, geb) => baustellen(stand).find((b) => b.geb === geb) ?? null;
var arbeiter = (stand) => 1 + (stand.arbeiter2 ? 1 : 0) + (stand.arbeiter3 ? 1 : 0);
function entferneBau(stand, b) {
  if (stand.bau === b) {
    stand.bau = stand.neben?.shift() ?? null;
  } else stand.neben = (stand.neben ?? []).filter((x) => x !== b);
  if (stand.neben && !stand.neben.length) delete stand.neben;
}
function kaufeArbeiter2(stand) {
  if (stand.arbeiter2 || stand.roh.gold < ARBEITER2_GOLD) return false;
  stand.roh.gold -= ARBEITER2_GOLD;
  stand.arbeiter2 = true;
  return true;
}
var SHOP = {
  "vikings.gold1": { art: "gold", inhalt: { gold: 100 }, preis: 0.99 },
  "vikings.gold2": { art: "gold", inhalt: { gold: 600 }, preis: 4.99 },
  "vikings.gold3": { art: "gold", inhalt: { gold: 1300 }, preis: 9.99 },
  "vikings.gold4": { art: "gold", inhalt: { gold: 3e3 }, preis: 19.99 },
  "vikings.kiste1": { art: "kiste", inhalt: { holz: 1e3, lehm: 800, eisen: 400 }, preis: 1.99 },
  "vikings.kiste2": { art: "kiste", inhalt: { holz: 3e3, lehm: 2400, eisen: 1200 }, preis: 4.99 },
  "vikings.arbeiter3": { art: "arbeiter", dauerhaft: true, preis: 9.99 }
};
function schreibeGut(stand, produkt) {
  const p = SHOP[produkt];
  if (!p) return false;
  if (p.art === "arbeiter") {
    stand.arbeiter3 = true;
    return true;
  }
  for (const [r, n] of Object.entries(p.inhalt)) stand.roh[r] = (stand.roh[r] ?? 0) + n;
  return true;
}
function bonus(stand) {
  const s = stand.stufe, D = DORF_GEBAEUDE;
  return {
    schaden: 1 + D.schmiede.schaden[s.schmiede],
    leben: 1 + D.trainingsplatz.leben[s.trainingsplatz],
    truppe: D.trainingsplatz.truppe[s.trainingsplatz],
    schrei: D.werft.schrei[s.werft],
    kaserne: D.kaserne.staerke[s.kaserne ?? 0],
    ...Object.keys(stand.krieger?.stufen ?? {}).length ? { stufen: { ...stand.krieger.stufen } } : null
  };
}
var kampfkraft = (stand) => 3 + ["schmiede", "trainingsplatz", "kaserne"].reduce((n, g) => n + Math.max(0, (stand?.stufe?.[g] ?? 0) - 3), 0) / 3 + KRAFT_AUSBAU * ausbauAnteil(stand);
var GRUND_KRIEGER = ["schild", "axt", "bogen"];
var kenntReiter = (stand) => stand?.server === void 0 || stand.server >= 13;
function freieKrieger(stand) {
  const k = DORF_GEBAEUDE.kaserne.krieger, s = stand?.stufe?.kaserne ?? 0, alle = [...GRUND_KRIEGER, ...k.slice(1, s + 1).flat()];
  return kenntReiter(stand) ? alle : alle.filter((t) => t !== "reiter");
}
var kriegerAb = (typ) => DORF_GEBAEUDE.kaserne.krieger.findIndex((l) => l.includes(typ));
var plaetze = (stand) => GRUND_PLAETZE + plaetzeVon(DORF_GEBAEUDE.trainingsplatz.truppe[stand?.stufe?.trainingsplatz ?? 0]);
var standardAufstellung = (stand) => truppeMit(TRUPPE, bonus(stand));
function aufstellung(stand) {
  const a = stand?.aufstellung;
  if (!a?.truppe) return standardAufstellung(stand);
  const frei = freieKrieger(stand), t = { anfuehrer: 1 };
  for (const [k, n] of Object.entries(a.truppe)) if (frei.includes(k) && n > 0) t[k] = Math.floor(n);
  const max = plaetze(stand), mehr = max - (a.max ?? max);
  if (mehr > 0) t.axt = (t.axt ?? 0) + Math.floor(mehr / EINHEITEN.axt.platz);
  if (plaetzeVon(t) > max) return standardAufstellung(stand);
  return t;
}
function stelleAuf(stand, truppe) {
  const frei = freieKrieger(stand), t = {};
  for (const [k, n] of Object.entries(truppe ?? {})) {
    if (k === "anfuehrer" || !(n > 0)) continue;
    if (!frei.includes(k)) return false;
    t[k] = Math.floor(n);
  }
  if (plaetzeVon(t) > plaetze(stand)) return false;
  stand.aufstellung = { truppe: t, max: plaetze(stand) };
  return true;
}
var WACH_PLAETZE = [6, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16];
var wachPlaetze = (stand) => WACH_PLAETZE[Math.max(0, Math.min(10, stand?.stufe?.langhaus ?? 1))];
function pruefeWache(stand, truppe) {
  const frei = freieKrieger(stand), t = {};
  for (const [k, n] of Object.entries(truppe ?? {})) {
    if (!(n > 0)) continue;
    if (!frei.includes(k) || !Number.isFinite(+n)) return null;
    if (Math.floor(n) > 0) t[k] = Math.floor(n);
  }
  return Object.keys(t).length && plaetzeVon(t) <= wachPlaetze(stand) ? t : null;
}
var wacheWunsch = (stand) => stand?.wache ? pruefeWache(stand, stand.wache) : null;
function dorfwache(stand) {
  const w = wacheWunsch(stand), da = stand?.krieger?.wache;
  if (!w || !da) return w;
  const t = {};
  for (const [k, n] of Object.entries(w)) if (Math.min(n, da[k] ?? 0) > 0) t[k] = Math.min(n, da[k]);
  return Object.keys(t).length ? t : null;
}
function stelleWacheAuf(stand, truppe) {
  const t = pruefeWache(stand, truppe);
  if (!t) return false;
  stand.wache = t;
  return true;
}
var ohneAnfuehrer = (t) => Object.fromEntries(Object.entries(t).filter(([k, n]) => k !== "anfuehrer" && n > 0));
var kriegerStufe = (stand, typ) => Math.max(1, Math.min(AUSBAU[typ]?.max ?? 1, stand?.krieger?.stufen?.[typ] ?? 1));
var AUSBAU_PREIS = [
  null,
  null,
  [30, 500, 300, 300],
  [120, 1200, 700, 800],
  [360, 2800, 1700, 1900],
  [720, 6e3, 3600, 4200],
  [1440, 12e3, 7500, 8500],
  [1800, 14500, 9e3, 10500],
  [2160, 17500, 11e3, 12500],
  [2520, 21e3, 13500, 15e3],
  [2880, 25e3, 16e3, 18e3]
];
var AUSBAU_KASERNE = [0, 0, 1, 3, 5, 7, 9];
var ausbauZeit = (stufe) => AUSBAU_PREIS[stufe][0];
var ausbauKosten = (stufe) => {
  const [, holz, lehm, eisen] = AUSBAU_PREIS[stufe];
  return { holz, lehm, eisen };
};
var ausbauBraucht = (typ, stufe) => typ === "anfuehrer" ? { geb: "langhaus", stufe } : { geb: "kaserne", stufe: AUSBAU_KASERNE[stufe] };
var KRAFT_AUSBAU = 5;
function ausbauAnteil(stand) {
  if (!Object.keys(stand?.krieger?.stufen ?? {}).length) return 0;
  let summe = 0, alle = 0;
  for (const [k, n] of Object.entries(aufstellung(stand))) {
    const p = k === "anfuehrer" ? 4 : n * EINHEITEN[k].platz;
    alle += p;
    summe += p * (kriegerStufe(stand, k) - 1) / (AUSBAU[k].max - 1);
  }
  return alle ? summe / alle : 0;
}
function kannAusbauen(stand, typ) {
  if (!AUSBAU[typ]) return { ok: false, grund: "Krieger nicht gefunden" };
  const s = kriegerStufe(stand, typ) + 1;
  if (s > AUSBAU[typ].max) return { ok: false, grund: "Höchste Stufe erreicht" };
  if (typ !== "anfuehrer" && !freieKrieger(stand).includes(typ)) return { ok: false, grund: `Kaserne Stufe ${kriegerAb(typ)}` };
  const b = ausbauBraucht(typ, s);
  if ((stand.stufe[b.geb] ?? 0) < b.stufe) return { ok: false, grund: `Braucht ${DORF_GEBAEUDE[b.geb].name} Stufe ${b.stufe}` };
  if (stand.krieger?.bau) return { ok: false, grund: "Es wird schon ein anderer Krieger ausgebaut" };
  const f = fehlt(stand, ausbauKosten(s));
  return f ? { ok: false, grund: f } : { ok: true, grund: "" };
}
function baueKriegerAus(stand, typ, jetzt) {
  if (!kannAusbauen(stand, typ).ok) return false;
  const stufe = kriegerStufe(stand, typ) + 1;
  bezahle(stand, ausbauKosten(stufe));
  stand.krieger.bau = { typ, stufe, bis: jetzt + ausbauZeit(stufe) * MIN };
  return true;
}
var AUSBILDUNG = {
  axt: [20, { holz: 10 }],
  bogen: [20, { holz: 10, eisen: 1 }],
  speer: [25, { holz: 10, eisen: 3 }],
  schild: [40, { holz: 15, eisen: 5 }],
  berserker: [45, { holz: 15, eisen: 8 }],
  schildmaid: [45, { holz: 15, eisen: 8 }],
  seherin: [60, { holz: 15, lehm: 10 }],
  reiter: [60, { holz: 20, eisen: 10 }]
};
var ausbildungsZeit = (stand, typ) => Math.round(AUSBILDUNG[typ][0] / (1 + 0.1 * (stand.stufe.kaserne ?? 0)) * 1e3);
var ausbildungsPreis = (stand, typ) => Object.fromEntries(Object.entries(AUSBILDUNG[typ][1]).map(([r, n]) => [r, Math.round(n * (1 + 0.25 * (kriegerStufe(stand, typ) - 1)))]));
function fehlende(stand, art = "truppe") {
  const wunsch = art === "wache" ? wacheWunsch(stand) ?? {} : ohneAnfuehrer(aufstellung(stand)), da = stand.krieger[art === "wache" ? "wache" : "fertig"], t = {};
  for (const [k, n] of Object.entries(wunsch)) {
    const f = n - (da[k] ?? 0) - stand.krieger.reihe.filter((r) => r.typ === k && r.art === art).length;
    if (f > 0) t[k] = f;
  }
  return t;
}
function bildeAus(stand, jetzt, art = "truppe") {
  const offen = fehlende(stand, art), reihe = stand.krieger.reihe;
  let zahl2 = 0;
  for (let weiter = true; weiter; ) {
    weiter = false;
    for (const typ of Object.keys(offen)) {
      if (!(offen[typ] > 0) || !bezahle(stand, ausbildungsPreis(stand, typ))) continue;
      reihe.push({ typ, art, bis: Math.max(jetzt, reihe.at(-1)?.bis ?? 0) + ausbildungsZeit(stand, typ) });
      offen[typ]--;
      zahl2++;
      weiter = true;
    }
  }
  return zahl2;
}
function goldFuerKrieger(stand, jetzt, was) {
  const k = stand.krieger, bis = was === "ausbau" ? k.bau?.bis : k.reihe.at(-1)?.bis;
  return bis === void 0 ? 0 : goldFuerZeit(bis - jetzt);
}
function sofortKrieger(stand, jetzt, was) {
  const g = goldFuerKrieger(stand, jetzt, was), k = stand.krieger;
  if (!g || stand.roh.gold < g) return false;
  stand.roh.gold -= g;
  if (was === "ausbau") k.bau.bis = jetzt;
  else for (const r of k.reihe) r.bis = jetzt;
  kriegerFertig(stand, jetzt);
  return true;
}
function kriegerFertig(stand, jetzt) {
  const k = stand.krieger;
  if (!k) return;
  while (k.reihe.length && k.reihe[0].bis <= jetzt) {
    const { typ, art } = k.reihe.shift(), t = art === "wache" ? k.wache : k.fertig;
    t[typ] = (t[typ] ?? 0) + 1;
  }
  if (k.bau && k.bau.bis <= jetzt) {
    k.stufen[k.bau.typ] = k.bau.stufe;
    k.bau = null;
  }
}
function bereiteTruppe(stand) {
  const w = aufstellung(stand), da = stand?.krieger?.fertig;
  if (!da) return w;
  const t = {};
  for (const [k, n] of Object.entries(w)) {
    const m = k === "anfuehrer" ? n : Math.min(n, da[k] ?? 0);
    if (m > 0) t[k] = m;
  }
  return t;
}
function verbrauche(stand, eingesetzt) {
  const f = stand.krieger.fertig;
  for (const [k, n] of Object.entries(ohneAnfuehrer(eingesetzt))) {
    f[k] = Math.max(0, (f[k] ?? 0) - n);
    if (!f[k]) delete f[k];
  }
}
function truppeMit(truppe, b) {
  const t = { ...truppe };
  for (const [k, n] of Object.entries(b.truppe ?? {})) t[k] = (t[k] ?? 0) + n;
  return t;
}
function mehrBeute(stand, beute, faktor = 1) {
  const f = (1 + DORF_GEBAEUDE.methalle.beute[stand.stufe.methalle ?? 0]) * faktor;
  return Object.fromEntries(ROHSTOFFE.map((r) => [r, Math.round((beute[r] ?? 0) * f)]));
}
function verbucheBeute(stand, beute) {
  const da = {};
  for (const r of ROHSTOFFE) {
    const n = Math.max(0, Math.min(beute[r] ?? 0, lagerGrenze(stand, r) - stand.roh[r]));
    stand.roh[r] += n;
    da[r] = n;
  }
  stand.raubzuege++;
  return da;
}
var dorfFrei = (stand, n) => n === 1 || (stand.karte?.runen?.[dorfVorher(n)] ?? 0) >= 1;
var kapitelFrei = (stand, k) => {
  const ab = KAPITEL[k - 1]?.ab;
  return k === 1 || !!ab && (stand.karte?.runen?.[ab] ?? 0) >= 1;
};
var AUFGABEN = {
  raubzug: { text: (n) => `${n} Raubzüge machen`, ziel: [2, 3] },
  turm: { text: (n) => `${n} Wachtürme zerstören`, ziel: [2, 3, 4] },
  runen3: { text: () => "Ein Dorf mit 3 Runen überfallen", ziel: [1] },
  holz: { text: (n) => `${n} Holz erbeuten`, ziel: [300, 500] },
  bauen: { text: () => "Ein Gebäude bauen oder verbessern", ziel: [1] },
  schrei: { text: (n) => `${n}-mal den Kriegsschrei rufen`, ziel: [2] }
};
var TAG = 24 * 60 * MIN;
var tagNr = (jetzt) => Math.floor(jetzt / TAG);
function tagesAufgaben(stand, jetzt) {
  const tag = tagNr(jetzt);
  if (stand.aufgaben?.tag !== tag) {
    const rnd = mulberry32(tag * 7919 + 13), ids = Object.keys(AUFGABEN), liste = [];
    while (liste.length < 3) {
      const id = ids.splice(Math.floor(rnd() * ids.length), 1)[0], z = AUFGABEN[id].ziel;
      liste.push({ id, ziel: z[Math.floor(rnd() * z.length)], lohn: 20 + Math.floor(rnd() * 21), stand: 0, abgeholt: false });
    }
    stand.aufgaben = { tag, liste };
  }
  return stand.aufgaben.liste.map((a) => ({ ...a, text: AUFGABEN[a.id].text(a.ziel), fertig: a.stand >= a.ziel }));
}
function meldeAufgabe(stand, jetzt, id, menge) {
  if (!(menge > 0)) return;
  tagesAufgaben(stand, jetzt);
  for (const a of stand.aufgaben.liste) if (a.id === id) a.stand = Math.min(a.ziel, a.stand + menge);
  wochenAufgaben(stand, jetzt);
  for (const a of stand.woche.liste) if (a.id === id) a.stand = Math.min(a.ziel, a.stand + menge);
}
var WOCHEN_AUFGABEN = {
  raubzug: { text: (n) => `${n} Raubzüge machen`, ziel: [8, 10] },
  sieg: { text: (n) => `${n} Feldschlachten gewinnen`, ziel: [3, 4] },
  gegner: { text: (n) => `${n} Gegner aus „Gegner suchen“ besiegen`, ziel: [3, 5] },
  bauen: { text: (n) => `${n}-mal bauen oder verbessern`, ziel: [4, 6] },
  holz: { text: (n) => `${n} Holz erbeuten`, ziel: [1500, 2500] },
  turm: { text: (n) => `${n} Wachtürme zerstören`, ziel: [8, 12] },
  runen3: { text: (n) => `${n} Dörfer mit 3 Runen überfallen`, ziel: [3, 5] }
};
var WOCHE = 7 * TAG;
var wocheNr = (jetzt) => Math.floor((jetzt + 3 * TAG) / WOCHE);
function wochenAufgaben(stand, jetzt) {
  const w = wocheNr(jetzt);
  if (stand.woche?.nr !== w) {
    const rnd = mulberry32(w * 104729 + 7), ids = Object.keys(WOCHEN_AUFGABEN), liste = [];
    while (liste.length < 3) {
      const id = ids.splice(Math.floor(rnd() * ids.length), 1)[0], z = WOCHEN_AUFGABEN[id].ziel, gold = 80 + 10 * Math.floor(rnd() * 8);
      liste.push({ id, ziel: z[Math.floor(rnd() * z.length)], lohn: { gold, holz: gold * 4, lehm: gold * 3, eisen: gold * 2 }, stand: 0, abgeholt: false });
    }
    stand.woche = { nr: w, liste };
  }
  return stand.woche.liste.map((a) => ({ ...a, text: WOCHEN_AUFGABEN[a.id].text(a.ziel), fertig: a.stand >= a.ziel }));
}
function holeWochenAufgabe(stand, jetzt, i) {
  const a = wochenAufgaben(stand, jetzt)[i];
  if (!a || !a.fertig || a.abgeholt) return false;
  for (const [k, n] of Object.entries(a.lohn)) stand.roh[k] = Math.min(Math.max(stand.roh[k], lagerGrenze(stand, k)), stand.roh[k] + n);
  stand.woche.liste[i].abgeholt = true;
  return true;
}
function holeAufgabe(stand, jetzt, i) {
  const a = tagesAufgaben(stand, jetzt)[i];
  if (!a || !a.fertig || a.abgeholt) return false;
  stand.roh.gold = Math.min(Math.max(stand.roh.gold, lagerGrenze(stand, "gold")), stand.roh.gold + a.lohn);
  stand.aufgaben.liste[i].abgeholt = true;
  return true;
}
function meldeRaubzug(stand, jetzt, { dorf = 1, runen = 0, tuerme = 0, schreie = 0, holz = 0 }) {
  stand.karte ??= { runen: {} };
  stand.karte.runen[dorf] = Math.max(stand.karte.runen[dorf] ?? 0, runen);
  meldeAufgabe(stand, jetzt, "raubzug", 1);
  meldeAufgabe(stand, jetzt, "turm", tuerme);
  meldeAufgabe(stand, jetzt, "schrei", schreie);
  meldeAufgabe(stand, jetzt, "holz", holz);
  if (runen === 3) meldeAufgabe(stand, jetzt, "runen3", 1);
  if (dorf === "spieler" && runen > 0) meldeAufgabe(stand, jetzt, "gegner", 1);
}
var schlachtRunen = (stand, n) => stand.karte?.schlachten?.[n] ?? 0;
var schlachtFrei = (stand, n) => {
  const k = SCHLACHTEN[n - 1]?.kapitel ?? 1, erste = (SCHLACHTEN[n - 2]?.kapitel ?? 1) !== k;
  return raubzugFrei(stand) && (n === 1 || (erste ? kapitelFrei(stand, k) : schlachtRunen(stand, n - 1) >= 1));
};
function schlachtLohn(stand, beute, nr, runen) {
  if (!(runen > 0)) return Object.fromEntries(ROHSTOFFE.map((r) => [r, 0]));
  const erst = schlachtRunen(stand, nr) === 0, voll = mehrBeute(stand, beute);
  return Object.fromEntries(ROHSTOFFE.map((r) => [r, erst ? voll[r] : Math.round(voll[r] / 2)]));
}
function meldeSchlacht(stand, jetzt, { nr = 1, runen = 0, schreie = 0, holz = 0 }) {
  stand.karte ??= { runen: {} };
  stand.karte.schlachten ??= {};
  stand.karte.schlachten[nr] = Math.max(schlachtRunen(stand, nr), runen);
  meldeAufgabe(stand, jetzt, "schrei", schreie);
  meldeAufgabe(stand, jetzt, "holz", holz);
  if (runen > 0) meldeAufgabe(stand, jetzt, "sieg", 1);
}

// vikings/js/ziel.js
var MASS = 0.5;
var BEUTE_ANTEIL = 0.2;
var LEBEN_STUFE = [1, 1.3, 1.7, 1.9, 2.1, 2.35, 2.6, 2.85, 3.1, 3.4];
var WACHEN = [3, 4, 5, 5, 6, 6, 7, 7, 8, 8];
var WACHE_TEIL = 0.65;
var RAND = 9;
var stufeVon = (stand, art) => {
  const g = BAUARTEN[art]?.geb ?? (art === "tor" ? "palisade" : null);
  return g ? Math.max(1, Math.min(LEBEN_STUFE.length, stand.stufe?.[g] ?? 1)) : 1;
};
var mauerTeil = (n) => n <= 40 ? 1 : Math.max(0.6, 1 - (n - 40) * 0.01);
function alsZiel(stand, name = "Fremdes Dorf") {
  const roh2 = stand.roh ?? {}, raub = (k) => Math.floor((roh2[k] ?? 0) * BEUTE_ANTEIL);
  const hatVorrat = (stand.orte ?? []).some((o) => o.art === "vorratshaus");
  const bauten = [], deko = [], teil = stand.altMauer ? 1 : mauerTeil((stand.orte ?? []).filter((o) => o.art === "palisade").length);
  for (const o of stand.orte ?? []) {
    const b = BAUARTEN[o.art];
    if (!b) continue;
    const x = o.x * MASS, z = o.z * MASS, st = o.art === "palisade" ? stueckStufe(stand, o) : stufeVon(stand, o.art), si = modellStufe(o.art, st), r = (o.r ?? 0) * Math.PI / 180;
    if (b.schmuck) {
      deko.push({ art: o.art, x, z, r: o.r ?? 0 });
      continue;
    }
    if (o.art === "palisade" || o.art === "tor") {
      const quer = Math.abs((o.r ?? 0) % 180) === 90, laenge = (o.art === "tor" ? 6 : b.flaeche?.[0] ?? 6) * MASS, n2 = Math.max(1, Math.round(laenge / STUECK));
      for (let i = 0; i < n2; i++) {
        const t = (i + 0.5) / n2 - 0.5;
        bauten.push({
          typ: "palisade",
          x: x + (quer ? 0 : t * laenge),
          z: z + (quer ? t * laenge : 0),
          r: quer ? Math.PI / 2 : 0,
          leben: Math.round(MAUER_LEBEN[st] * (o.art === "tor" ? 1.5 : 1) * teil),
          art: o.art,
          si
        });
      }
      continue;
    }
    const [w, d] = grundflaeche(o.art), rad = Math.max(0.9, Math.min(3.2, 0.42 * Math.sqrt(w * d) * MASS)), f = LEBEN_STUFE[st - 1];
    if (o.art === "wachturm") {
      bauten.push({ typ: "turm", x, z, r, leben: Math.round(BAUTEN.turm.leben * f), schaden: TURM_SCHADEN[st], art: o.art, si });
      continue;
    }
    if (WEHR_SCHADEN[o.art]) {
      if (!o.aus) bauten.push({ typ: o.art, x, z, r, leben: Math.round(BAUTEN[o.art].leben * f), schaden: WEHR_SCHADEN[o.art][st], art: o.art, si, st, id: o.id });
      continue;
    }
    if (o.art === "langhaus") {
      bauten.push({
        typ: "langhaus",
        x,
        z,
        r,
        radius: rad,
        leben: Math.round(BAUTEN.langhaus.leben * f),
        art: o.art,
        si,
        beute: hatVorrat ? { gold: raub("gold") } : { holz: raub("holz"), lehm: raub("lehm"), eisen: raub("eisen"), gold: raub("gold") }
      });
      continue;
    }
    if (o.art === "vorratshaus") {
      bauten.push({
        typ: "vorrat",
        x,
        z,
        r,
        radius: rad,
        leben: Math.round(BAUTEN.vorrat.leben * f),
        art: o.art,
        si,
        beute: { holz: raub("holz"), lehm: raub("lehm"), eisen: raub("eisen") }
      });
      continue;
    }
    bauten.push({ typ: "haus", x, z, r, radius: rad, leben: Math.round(BAUTEN.haus.leben * f * Math.min(1.6, Math.max(0.7, w * d / 100))), art: o.art, si });
  }
  if (!bauten.some((b) => b.typ === "langhaus")) bauten.unshift({ typ: "langhaus", x: 0, z: -6, r: 0, radius: 2, leben: BAUTEN.langhaus.leben, art: "langhaus", si: 0, beute: {} });
  const rand = (b) => b.radius ?? BAUTEN[b.typ].radius;
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const b of bauten) {
    x0 = Math.min(x0, b.x - rand(b));
    x1 = Math.max(x1, b.x + rand(b));
    z0 = Math.min(z0, b.z - rand(b));
    z1 = Math.max(z1, b.z + rand(b));
  }
  const breite = Math.max(K.BREITE, Math.ceil(x1 - x0 + 2 * RAND)), tiefe = Math.max(K.TIEFE, Math.ceil(z1 - z0 + 2 * RAND + K.STRAND));
  const dx = -(x0 + x1) / 2, dz = -tiefe / 2 + RAND - z0 + Math.max(0, (tiefe - (z1 - z0 + 2 * RAND + K.STRAND)) / 2);
  for (const b of [...bauten, ...deko]) {
    b.x = +(b.x + dx).toFixed(3);
    b.z = +(b.z + dz).toFixed(3);
  }
  const mauer = { x0: x0 + dx, x1: x1 + dx, z0: z0 + dz, z1: z1 + dz };
  const lh = bauten.find((b) => b.typ === "langhaus"), n = WACHEN[stufeVon(stand, "langhaus") - 1], wachen = [];
  for (let i = 0; i < n; i++) {
    const w = i / n * Math.PI * 2 + 0.4, a = (lh.radius ?? 2) + 1.4;
    wachen.push({ x: +(lh.x + Math.sin(w) * a).toFixed(3), z: +(lh.z + Math.cos(w) * a).toFixed(3) });
  }
  const eigene = dorfwache(stand);
  if (eigene) {
    wachen.length = 0;
    const b = bonus(stand), liste = Object.entries(eigene).flatMap(([typ, z]) => Array(z).fill(typ)), hinten = (t) => EINHEITEN[t].fern || EINHEITEN[t].heilt;
    for (const [gruppe, weit] of [[liste.filter((t) => !hinten(t)), 2.6], [liste.filter(hinten), 1.2]]) gruppe.forEach((typ, i) => {
      const w = i / gruppe.length * Math.PI * 2 + 0.4, a = (lh.radius ?? 2) + weit, f = staerkeVon(typ, b);
      wachen.push({ typ, x: +(lh.x + Math.sin(w) * a).toFixed(3), z: +(lh.z + Math.cos(w) * a).toFixed(3), leben: f.leben * WACHE_TEIL, schaden: f.schaden * WACHE_TEIL });
    });
  }
  {
    const liste = Object.entries(stand.verst ?? {}).flatMap(([typ, z]) => EINHEITEN[typ] && !EINHEITEN[typ].heilt ? Array(Math.max(0, Math.min(6, Math.floor(z) || 0))).fill(typ) : []).slice(0, 6);
    liste.forEach((typ, i) => {
      const w = i / liste.length * Math.PI * 2 + 1.1, a = (lh.radius ?? 2) + 3.8;
      wachen.push({ typ, x: +(lh.x + Math.sin(w) * a).toFixed(3), z: +(lh.z + Math.cos(w) * a).toFixed(3), leben: WACHE_TEIL, schaden: WACHE_TEIL });
    });
  }
  return {
    spieler: true,
    name,
    mauer,
    feld: { b: breite, t: tiefe },
    bauten,
    wachen,
    deko,
    mauerStufe: stufeVon(stand, "palisade"),
    turmStufe: stufeVon(stand, "wachturm"),
    faktor: 1,
    plan: "spieler"
  };
}
var angriffsOrt = (ziel) => ({ x: ziel.mauer.x0 - K.ABSTAND - 1, z: (ziel.mauer.z0 + ziel.mauer.z1) / 2 });

// vikings/js/bots.js
var BOT_ZAHL = 400;
var BOT_START = Date.UTC(2026, 11, 1);
var BOT_WACHSEN = 2 * 24 * 36e5;
var BOT_MAX_LEVEL = 119;
var BOT_GRUPPEN = Date.UTC(2027, 0, 1);
var GRUPPE = [null, [1, 38], [2, 80], [4, BOT_MAX_LEVEL]];
var SCHUTZ_STUNDEN = 8;
var BOT_PAUSE = [10, 20];
var H = 36e5;
var VOR = [
  "Ragnvald",
  "Thora",
  "Eirik",
  "Bjorn",
  "Sigrid",
  "Halvar",
  "Astrid",
  "Gunnar",
  "Ingrid",
  "Leif",
  "Solveig",
  "Torvald",
  "Ylva",
  "Arne",
  "Hakon",
  "Frida",
  "Sven",
  "Runa",
  "Ulf",
  "Gudrun",
  "Knut",
  "Helga",
  "Orm",
  "Dagny",
  "Vidar",
  "Tove",
  "Asger",
  "Liv",
  "Trygve",
  "Saga",
  "Egil",
  "Brynja",
  "Ketil",
  "Hild",
  "Njal",
  "Alva",
  "Stein",
  "Ragna",
  "Ivar",
  "Embla",
  "Jarl",
  "Kari",
  "Odd",
  "Ase",
  "Finn",
  "Signe",
  "Rolf",
  "Tyra",
  "Hjalmar",
  "Inga",
  "Max",
  "Lukas",
  "Jonas",
  "Leon",
  "Paul",
  "Mia",
  "Lena",
  "Tim",
  "Ben",
  "Nico",
  "Jan",
  "Lea",
  "Tom",
  "Kai",
  "Emil",
  "Noah",
  "Ole",
  "Finja",
  "Jule",
  "Luca"
];
var NACH = [
  "Eisenfaust",
  "DerKühne",
  "Wolfsherz",
  "Sturmbart",
  "Rabe",
  "Axt",
  "Hammer",
  "Blutaxt",
  "Graubart",
  "Langschiff",
  "Nordwind",
  "Bär",
  "Fjord",
  "Frost",
  "Donner",
  "Schild",
  "Klinge",
  "Runen",
  "Met",
  "Krieger",
  "Jarl",
  "Wolf",
  "Eis",
  "Sturm",
  "Drache"
];
var TIER = ["wolf", "bear", "raven", "viking", "warrior", "axe", "storm", "frost", "odin", "thor", "fenrir", "king", "gamer", "pro", "xd"];
function rohName(n, versuch = 0) {
  const r = mulberry32(9001 + n * 7919 + versuch * 104723), w = (a) => a[Math.floor(r() * a.length)], z = () => Math.floor(r() * 100), j = 70 + Math.floor(r() * 40);
  const v = w(VOR), art = Math.floor(r() * 8);
  const name = [
    () => v + z(),
    // Ragnvald77
    () => v.toLowerCase() + "_" + w(VOR)[0].toLowerCase(),
    // thora_k
    () => v + w(NACH),
    // EirikDerKühne
    () => v.toLowerCase() + "." + w(VOR).slice(0, 1).toLowerCase(),
    // bjorn.h
    () => w(TIER) + "_" + v.toLowerCase(),
    // raven_sigrid
    () => "Der" + w(NACH).replace(/^Der/, ""),
    // DerWolfsherz
    () => v + String(1900 + j).slice(2),
    // Leif98
    () => v.toLowerCase() + w(TIER)
    // gunnarwolf
  ][art]();
  return name.slice(0, 16);
}
var NAMEN = null;
function botName(n) {
  if (!NAMEN) {
    NAMEN = [];
    const da = /* @__PURE__ */ new Set();
    for (let i = 0; i < BOT_ZAHL; i++) {
      let v = 0, x = rohName(i);
      while (da.has(x.toLowerCase())) x = rohName(i, ++v);
      da.add(x.toLowerCase());
      NAMEN.push(x);
    }
  }
  return NAMEN[n] ?? rohName(n);
}
var startLevel = (n) => 1 + Math.floor(mulberry32(31 + n * 104729)() * 30);
function botLevel(n, jetzt) {
  const g = GRUPPE[n % 4], bis = Math.min(jetzt, BOT_GRUPPEN), alt = Math.min(38, startLevel(n) + Math.max(0, Math.floor((bis - BOT_START) / BOT_WACHSEN)));
  if (jetzt < BOT_GRUPPEN) return alt;
  if (!g) return startLevel(n);
  return Math.min(g[1], alt + Math.floor((jetzt - BOT_GRUPPEN) / BOT_WACHSEN * g[0]));
}
function stufenFuer(level, r) {
  const stufe = Object.fromEntries(Object.keys(DORF_GEBAEUDE).map((k) => [k, k === "langhaus" || k === "palisade" ? 1 : 0]));
  const zuerst = ["vorratshaus", "holzfaeller", "lehmgrube", "eisenmine"], dann = ["schmiede", "wachturm", "trainingsplatz", "werft", "kaserne", "methalle"];
  for (let i = dann.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [dann[i], dann[j]] = [dann[j], dann[i]];
  }
  const ziel = Math.min(BOT_MAX_LEVEL, Math.max(1, level)) + 1, summe = () => Object.values(stufe).reduce((a, b) => a + b, 0);
  for (let s = 1; s <= MAX_STUFE && summe() < ziel; s++) {
    if (s >= 2 && stufe.langhaus < s && summe() < ziel) stufe.langhaus = s;
    for (const g of [...zuerst, ...dann, "palisade"]) {
      if (summe() >= ziel) break;
      if (stufe[g] < s && s <= stufe.langhaus + 1) stufe[g] = s;
    }
  }
  return stufe;
}
function botStand(n, jetzt) {
  const level = botLevel(n, jetzt), r = mulberry32(5 + n * 2654435761 % 1e9), stufe = stufenFuer(level, r), spiegeln = r() < 0.5;
  const st = neuerSpielstand(0);
  st.stufe = stufe;
  let orte = alteOrte().map((o) => spiegeln ? { ...o, x: -o.x, r: (360 - (o.r ?? 0)) % 360 } : o);
  const gebaut = (a) => {
    const g = {
      holzfaeller: "holzfaeller",
      lehmgrube: "lehmgrube",
      eisenmine: "eisenmine",
      vorratshaus: "vorratshaus",
      schmiede: "schmiede",
      trainingsplatz: "trainingsplatz",
      werft: "werft",
      wachturm: "wachturm"
    }[a];
    return !g || stufe[g] > 0;
  };
  orte = orte.filter((o) => gebaut(o.art));
  const tuerme = orte.filter((o) => o.art === "wachturm");
  if (level < 10 && tuerme.length > 1) orte = orte.filter((o) => o !== tuerme[r() < 0.5 ? 0 : 1]);
  if (level < 6) orte = orte.filter((o) => o.art !== "palisade" && o.art !== "tor");
  else if (level < 12) orte = orte.filter((o) => o.art !== "palisade" || o.z < -27);
  orte = orte.filter((o) => !["kiefer", "felsen", "truhe", "baumaterial", "runenstein"].includes(o.art) || r() < 0.6);
  for (const art of ["kaserne", "methalle"]) if (stufe[art] > 0) orte.push({ id: art + "1", art, x: (r() - 0.5) * 30, z: -4 + r() * 10, r: r() < 0.5 ? 0 : 90 });
  const reihe = (o) => o.art === "langhaus" ? 0 : ["palisade", "tor", "wachturm"].includes(o.art) ? 1 : ["kiefer", "felsen", "truhe", "baumaterial", "runenstein", "huette", "fischerhuette", "feuerstelle"].includes(o.art) ? 3 : 2;
  const gesetzt = [];
  for (const o of [...orte].sort((a, b) => reihe(a) - reihe(b))) {
    const p = freierPlatz(gesetzt, o.art, o.x, o.z, o.r ?? 0, landVon(80));
    if (p && (reihe(o) !== 1 || Math.hypot(p.x - o.x, p.z - o.z) < 0.5)) gesetzt.push({ ...p, id: neueId(gesetzt, o.art) });
  }
  st.orte = gesetzt;
  stelleWehrAuf(st, level, mulberry32(4711 + n * 15485863 % 1e9));
  const lr = mulberry32(77 + n * 31 + Math.floor(jetzt / (12 * H)) * 7);
  st.roh = Object.fromEntries(ROHSTOFFE.map((k) => [k, Math.round(lagerGrenze(st, k) * (0.3 + 0.6 * lr()))]));
  st.schritte = Object.fromEntries(Object.keys(st.schritte ?? {}).map((k) => [k, true]));
  return st;
}
function stelleWehrAuf(st, level, r) {
  const lh = st.stufe.langhaus, land = landVon(80);
  for (const [art, wo] of [["falle", [[-12, -22], [12, -22], [-22, 0], [22, 0], [0, 14], [-8, -24], [8, -24], [0, -22]]], ["speerschleuder", [[-10, -22], [10, -22]]], ["katapult", [[8, -4], [-8, -4]]], ["pechkessel", [[-22, -12], [22, -12], [0, -24]]]]) {
    const da = r() < 0.75, g = DORF_GEBAEUDE[art];
    if (lh < g.ab || !da) continue;
    st.stufe[art] = Math.max(1, Math.min(MAX_STUFE, lh - 1));
    for (const [x, z] of wo.slice(0, hoechstens(art, st.stufe))) {
      const p = freierPlatz(st.orte, art, x + Math.round((r() - 0.5) * 4), z, 0, land);
      if (p && Math.hypot(p.x - x, p.z - z) < 14) st.orte.push({ ...p, id: neueId(st.orte, art) });
    }
  }
}
var botRuhm = (n, level) => Math.max(0, Math.round(level * 18 + (mulberry32(13 + n)() - 0.5) * 60));
function alsGegner(n, jetzt) {
  const st = botStand(n, jetzt), level = botLevel(n, jetzt);
  return { id: "bot-" + n, bot: n, name: botName(n), ruhm: botRuhm(n, level), level, dorf: { orte: st.orte, stufe: st.stufe }, lager: st.roh };
}
function botGegner(spielerLevel, jetzt, wurf = 0.5, ausser = [], geschuetzt = {}) {
  const passend = [];
  for (let spanne = 2; spanne <= BOT_MAX_LEVEL && passend.length < 8; spanne += 2) {
    passend.length = 0;
    for (let n = 0; n < BOT_ZAHL; n++) {
      const id = "bot-" + n;
      if (ausser.includes(id) || (geschuetzt[id] ?? 0) > jetzt) continue;
      if (Math.abs(botLevel(n, jetzt) - spielerLevel) <= spanne) passend.push(n);
    }
  }
  if (!passend.length) return null;
  return alsGegner(passend[Math.min(passend.length - 1, Math.floor(wurf * passend.length))], jetzt);
}
function botAngriffFaellig(stand, jetzt, schutzOnline = 0) {
  if (!raubzugFrei(stand) || ersteSchritte(stand).some((s) => !s.fertig) || (stand.raubzuege ?? 0) < 1) return false;
  const a = stand.botAngriff;
  if (!a?.naechster) return false;
  return jetzt >= a.naechster && jetzt >= (a.schutz ?? 0) && jetzt >= schutzOnline;
}
function planeBotAngriff(stand, jetzt, wurf = 0.5) {
  stand.botAngriff ??= {};
  stand.botAngriff.naechster = Math.max(jetzt, stand.botAngriff.schutz ?? 0) + (BOT_PAUSE[0] + wurf * (BOT_PAUSE[1] - BOT_PAUSE[0])) * H;
}
function botTruppe(n, jetzt) {
  const st = botStand(n, jetzt);
  return { truppe: aufstellung(st), bonus: bonus(st) };
}
function botUeberfall(stand, jetzt, wurf = 0.5) {
  const level = dorfLevel(stand), n = botGegner(Math.max(1, level - 1), jetzt, wurf, [], stand.botSchutz ?? {})?.bot ?? 0;
  const { truppe, bonus: b } = botTruppe(n, jetzt), ziel = alsZiel(stand, "Dein Dorf"), seed = 1 + Math.floor(wurf * 1e6);
  const kampf = Raubzug.wiederhole(seed, ziel, truppe, botEingaben("klug", truppe, angriffsOrt(ziel)), b);
  const runen = kampf.runen(), weg = {};
  for (const k of ROHSTOFFE) {
    const v = Math.max(0, Math.min(stand.roh[k] ?? 0, kampf.beute[k] ?? 0));
    stand.roh[k] = (stand.roh[k] ?? 0) - v;
    if (v) weg[k] = v;
  }
  stand.botAngriff ??= {};
  const fallen = loeseAus(stand, ausgeloestIn(kampf));
  if (runen >= 1) stand.botAngriff.schutz = jetzt + SCHUTZ_STUNDEN * H;
  planeBotAngriff(stand, jetzt, wurf * 7.31 % 1);
  const bericht = { id: "b" + jetzt, zeit: jetzt, bot: n, name: botName(n), runen, prozent: kampf.prozent(), beute: weg, seed, ...fallen ? { fallen } : null };
  stand.botBerichte = [...stand.botBerichte ?? [], bericht].slice(-20);
  return bericht;
}

// vikings/js/pruefung.js
var MAX_EINGABEN = 600;
function truppeErlaubt(stand, truppe) {
  if (!truppe || typeof truppe !== "object") return false;
  const frei = freieKrieger(stand), t = {};
  for (const [k, n] of Object.entries(truppe)) {
    if (!(k in EINHEITEN) || !Number.isInteger(n) || n < 0 || n > 40) return false;
    if (k === "anfuehrer") {
      if (n > 1) return false;
    } else if (n > 0 && !frei.includes(k)) return false;
    t[k] = n;
  }
  return plaetzeVon(t) <= plaetze(stand);
}
function eingabenGueltig(eingaben) {
  if (!Array.isArray(eingaben) || eingaben.length > MAX_EINGABEN) return false;
  return eingaben.every((e) => e && Number.isInteger(e.tick) && e.tick >= 0 && e.tick <= 200 * 30 && ["setze", "schrei", "ende", "kraft", "zauber"].includes(e.art) && (e.art !== "setze" || typeof e.typ === "string" && Number.isFinite(e.x) && Number.isFinite(e.z)) && (e.art !== "kraft" || typeof e.typ === "string") && (e.art !== "zauber" || typeof e.was === "string" && Number.isFinite(e.x) && Number.isFinite(e.z)));
}

// vikings/js/mehr.js
var H2 = 36e5;
function schreibeLohn(stand, lohn) {
  const da = {};
  for (const r of ROHSTOFFE) {
    const n = lohn?.[r] ?? 0;
    if (!(n > 0)) continue;
    const neu = Math.min(Math.max(stand.roh[r], lagerGrenze(stand, r)), stand.roh[r] + n);
    da[r] = neu - stand.roh[r];
    stand.roh[r] = neu;
  }
  return da;
}
var TAGESLOHN = [
  { gold: 10, holz: 100 },
  { gold: 15, lehm: 150 },
  { gold: 20, eisen: 100 },
  { gold: 25, holz: 300 },
  { gold: 30, lehm: 300 },
  { gold: 40, eisen: 250 },
  { gold: 100, holz: 500, lehm: 500, eisen: 300 }
];
function tageslohn(stand, jetzt) {
  const heute = tagNr(jetzt), t = stand.tag, frei = t?.nr !== heute;
  const reihe = !t ? 1 : !frei ? t.reihe : t.nr === heute - 1 ? t.reihe % 7 + 1 : 1;
  return { frei, reihe, lohn: TAGESLOHN[reihe - 1] };
}
function holeTageslohn(stand, jetzt) {
  const t = tageslohn(stand, jetzt);
  if (!t.frei) return null;
  stand.tag = { nr: tagNr(jetzt), reihe: t.reihe };
  return { reihe: t.reihe, lohn: t.lohn, da: schreibeLohn(stand, t.lohn) };
}
var TREIBGUT_STUNDEN = 4;
var TREIBGUT_ERSTES = 3 * 6e4;
function lassTreiben(stand, jetzt) {
  const t = stand.treibgut ??= { nr: 0, naechstes: jetzt + TREIBGUT_ERSTES, da: null };
  if (t.da || jetzt < t.naechstes) return;
  t.nr++;
  const rnd = mulberry32(Math.floor(stand.wild?.seed ?? 1) + t.nr * 104729 | 0), st = Math.max(1, stand.stufe.langhaus), lohn = {};
  const art = ["holz", "lehm", "eisen"][Math.floor(rnd() * 3)];
  lohn[art] = Math.round((art === "eisen" ? 40 : 80) * st * (0.7 + rnd() * 0.6));
  if (rnd() < 0.3) lohn.gold = 5 + Math.floor(rnd() * 11);
  t.da = { nr: t.nr, lohn };
}
function birgTreibgut(stand, jetzt) {
  const t = stand.treibgut;
  if (!t?.da) return null;
  const lohn = t.da.lohn, da = schreibeLohn(stand, lohn);
  t.da = null;
  t.naechstes = jetzt + TREIBGUT_STUNDEN * H2;
  return { lohn, da };
}
function haendler(stand, jetzt) {
  const tag = tagNr(jetzt), st = Math.max(1, stand.stufe.langhaus), rnd = mulberry32(tag * 31337 + 5), weg = stand.handel?.tag === tag ? stand.handel.weg : [];
  const wert = { holz: 1, lehm: 1.1, eisen: 2 }, liste = [];
  for (let i = 0; i < 2; i++) {
    const arten = ["holz", "lehm", "eisen"], a = arten.splice(Math.floor(rnd() * 3), 1)[0], b = arten[Math.floor(rnd() * 2)];
    const gib = Math.round(100 * st * (1 + Math.floor(rnd() * 3)) / wert[a] / 10) * 10, nimm = Math.round(gib * wert[a] / wert[b] * (1.15 + rnd() * 0.25) / 10) * 10;
    liste.push({ gib: { [a]: gib }, nimm: { [b]: nimm } });
  }
  {
    const a = ["holz", "lehm", "eisen"][Math.floor(rnd() * 3)], gold = 10 + 5 * Math.floor(rnd() * 3);
    liste.push({ gib: { [a]: Math.round(gold * 12 * st / wert[a] / 10) * 10 }, nimm: { gold } });
  }
  return liste.map((a, i) => ({ ...a, weg: weg.includes(i) }));
}
function handle(stand, jetzt, i) {
  const a = haendler(stand, jetzt)[i];
  if (!a) return "Dieses Angebot gibt es nicht";
  if (a.weg) return "Schon getauscht";
  for (const [r, n] of Object.entries(a.gib)) if ((stand.roh[r] ?? 0) < n) return "Zu wenig Rohstoffe";
  for (const [r, n] of Object.entries(a.gib)) stand.roh[r] -= n;
  schreibeLohn(stand, a.nimm);
  const tag = tagNr(jetzt);
  stand.handel = { tag, weg: [...stand.handel?.tag === tag ? stand.handel.weg : [], i] };
  return "";
}
var SCHON_BIS = 3;
var schonzeit = (stand) => (stand.stufe?.langhaus ?? 1) < SCHON_BIS;
var ERSTER_STAERKE = 1.8;
var ersterRaubzug = (stand) => (stand.raubzuege ?? 0) === 0 && !(stand.karte?.runen?.[1] > 0);
var ZAUBER_AB = { blitz: 3, heilung: 5 };
function zauberVon(stand) {
  const st = stand.stufe?.langhaus ?? 1, z = {};
  for (const [k, ab] of Object.entries(ZAUBER_AB)) if (st >= ab) z[k] = st;
  return z;
}
var LIGEN = [
  { name: "Holz", ab: 0, lohn: { gold: 20 } },
  { name: "Bronze", ab: 100, lohn: { gold: 50, holz: 500 } },
  { name: "Eisen", ab: 300, lohn: { gold: 90, holz: 1e3, lehm: 800 } },
  { name: "Silber", ab: 700, lohn: { gold: 140, holz: 2e3, lehm: 1500, eisen: 800 } },
  { name: "Gold", ab: 1500, lohn: { gold: 200, holz: 4e3, lehm: 3e3, eisen: 1500 } },
  { name: "Runen", ab: 3e3, lohn: { gold: 300, holz: 8e3, lehm: 6e3, eisen: 3e3 } },
  { name: "Drachen", ab: 6e3, lohn: { gold: 450, holz: 15e3, lehm: 12e3, eisen: 6e3 } }
];
var ligaVon = (ruhm) => {
  let n = 0;
  for (let i = 0; i < LIGEN.length; i++) if ((ruhm ?? 0) >= LIGEN[i].ab) n = i;
  return n;
};
var SAISON_WOCHEN = 4;
var saisonNr = (jetzt) => Math.floor(wocheNr(jetzt) / SAISON_WOCHEN);
function pruefeSaison(stand, jetzt, ruhm) {
  if (!Number.isFinite(ruhm)) return null;
  const nr = saisonNr(jetzt), liga = ligaVon(ruhm), s = stand.saison;
  let e = null;
  if (s && s.nr !== nr) {
    const l = Math.max(0, Math.min(LIGEN.length - 1, s.best));
    e = { liga: l, lohn: LIGEN[l].lohn, da: schreibeLohn(stand, LIGEN[l].lohn) };
  }
  stand.saison = { nr, best: s && s.nr === nr ? Math.max(s.best, liga) : liga };
  return e;
}
var VERST_MAX = 6;
var SPENDEN_AM_TAG = 5;
var SPENDBAR = ["schild", "axt", "bogen", "berserker", "speer", "schildmaid"];
var verstaerkt = (stand) => Object.values(stand.verstaerkung ?? {}).reduce((a, n) => a + n, 0);
function nimmVerstaerkung(stand, liste) {
  let n = 0;
  for (const typ of Array.isArray(liste) ? liste : []) {
    if (!SPENDBAR.includes(typ) || verstaerkt(stand) >= VERST_MAX) continue;
    stand.verstaerkung = { ...stand.verstaerkung, [typ]: (stand.verstaerkung?.[typ] ?? 0) + 1 };
    n++;
  }
  return n;
}
function spende(stand, jetzt, typ) {
  if (!SPENDBAR.includes(typ) || !((stand.krieger?.fertig?.[typ] ?? 0) > 0)) return "Diesen Krieger hast du gerade nicht";
  const tag = tagNr(jetzt), zahl2 = stand.spenden?.tag === tag ? stand.spenden.zahl : 0;
  if (zahl2 >= SPENDEN_AM_TAG) return "Heute hast du schon genug Krieger geschickt";
  const f = stand.krieger.fertig;
  f[typ]--;
  if (!f[typ]) delete f[typ];
  stand.spenden = { tag, zahl: zahl2 + 1 };
  schreibeLohn(stand, { gold: 2 });
  return "";
}
var clanZiel = (mitglieder) => 30 + 15 * Math.max(1, Math.min(30, mitglieder ?? 1));
var CLAN_TRUHE = { gold: 60, holz: 1500, lehm: 1200, eisen: 600 };
function holeTruhe(stand, jetzt) {
  const w = wocheNr(jetzt);
  if (stand.truhe === w) return null;
  stand.truhe = w;
  return { lohn: CLAN_TRUHE, da: schreibeLohn(stand, CLAN_TRUHE) };
}

// vikings/js/dorfserver.js
var REGELN = 13;
var KAMPF_MINUTEN = 10;
var UMZUG_BIS = Date.UTC(2027, 0, 1);
var H3 = 36e5;
var kopie = (x) => JSON.parse(JSON.stringify(x));
var zahl = (x, min, max) => Math.max(min, Math.min(max, Number.isFinite(+x) ? +x : min));
var nein = (fehler) => ({ ok: false, fehler });
var blockListe = (l) => Array.isArray(l) ? l.filter((b) => b && typeof b.id === "string").map((b) => ({ id: b.id.slice(0, 40), name: String(b.name ?? "").slice(0, 16) })).slice(-100) : [];
var neuesDorf = (jetzt) => {
  const s = neuerSpielstand(jetzt);
  s.server = REGELN;
  return s;
};
function bereinige(roh2, jetzt) {
  if (!roh2 || typeof roh2 !== "object" || !roh2.stufe || typeof roh2.stufe !== "object" || !roh2.roh) return null;
  let s;
  try {
    s = ergaenze(kopie(roh2));
  } catch (_) {
    return null;
  }
  const neu = neuerSpielstand(jetzt), d = { ...neu, v: 3, server: REGELN, zeit: Math.min(jetzt, zahl(s.zeit, 0, jetzt)) };
  for (const k of Object.keys(DORF_GEBAEUDE)) d.stufe[k] = Math.floor(zahl(s.stufe[k], k === "langhaus" || k === "palisade" ? 1 : 0, MAX_STUFE));
  for (const k of Object.keys(DORF_GEBAEUDE)) if (k !== "langhaus" && d.stufe[k] > d.stufe.langhaus + 1) d.stufe[k] = d.stufe.langhaus + 1;
  for (const r of ROHSTOFFE) d.roh[r] = Math.floor(zahl(s.roh[r], 0, lagerGrenze(d, r)));
  for (const g of Object.keys(d.voll)) d.voll[g] = zahl(s.voll?.[g], 0, 1e6);
  d.landMin = s.landMin === 0 ? 0 : 80;
  d.orte = [];
  for (const o of Array.isArray(s.orte) ? s.orte : []) {
    const b = BAUARTEN[o?.art];
    if (!b || typeof o.id !== "string" || o.id.length > 40 || d.orte.some((q) => q.id === o.id)) continue;
    if (anzahl(d.orte, o.art) >= hoechstens(o.art, d.stufe) || b.geb && d.stufe[b.geb] === 0 && !(s.bau?.geb === b.geb)) continue;
    const ort = rasterOrt({ id: o.id, art: o.art, x: zahl(o.x, -100, 100), z: zahl(o.z, -100, 100), r: zahl(o.r, 0, 270) });
    if (o.art === "palisade") ort.s = Math.floor(zahl(o.s, 1, Math.min(MAX_STUFE, d.stufe.langhaus + 1)));
    if (passt(d.orte, ort, landFuer(d)).ok) d.orte.push(ort);
  }
  if (!d.orte.some((o) => o.art === "langhaus")) d.orte.unshift(...neu.orte.filter((o) => passt(d.orte, o).ok));
  if (s.bau && DORF_GEBAEUDE[s.bau.geb] && d.orte.some((o) => BAUARTEN[o.art].geb === s.bau.geb)) {
    const st = d.stufe[s.bau.geb] + 1;
    if (st <= MAX_STUFE) d.bau = { geb: s.bau.geb, stufe: st, bis: Math.min(zahl(s.bau.bis, 0, jetzt + 48 * H3), jetzt + DORF_GEBAEUDE[s.bau.geb].zeit[st] * 6e4) };
  }
  d.raubzuege = Math.floor(zahl(s.raubzuege, 0, 1e6));
  d.schritte = Object.fromEntries(Object.keys(neu.schritte).map((k) => [k, s.schritte ? !!s.schritte[k] : d.stufe[k] >= 1]));
  d.karte = { runen: {}, schlachten: {} };
  for (const [n, v] of Object.entries(s.karte?.runen ?? {})) if (n === "spieler" || DOERFER[+n - 1]) d.karte.runen[n] = Math.floor(zahl(v, 0, 3));
  for (const [n, v] of Object.entries(s.karte?.schlachten ?? {})) if (SCHLACHTEN[+n - 1]) d.karte.schlachten[n] = Math.floor(zahl(v, 0, 3));
  if (s.aufstellung) stelleAuf(d, s.aufstellung.truppe);
  if (s.wache) stelleWacheAuf(d, s.wache);
  delete d.wild;
  ergaenze(d);
  for (const k of ["kapitel2Gesehen", "kapitel3Gesehen"]) if (s[k]) d[k] = true;
  if (Array.isArray(s.berichte)) d.berichte = s.berichte.filter((x) => typeof x === "string" || Number.isInteger(x)).slice(-50);
  if (Array.isArray(s.blockiert)) d.blockiert = blockListe(s.blockiert);
  return d;
}
function zieheAb(stand, beute, jetzt, fallen = []) {
  aktualisiere(stand, jetzt);
  loeseAus(stand, fallen);
  delete stand.verstaerkung;
  const weg = {};
  for (const r of ROHSTOFFE) {
    const n = Math.max(0, Math.min(Math.floor(stand.roh[r] ?? 0), Math.floor(+beute?.[r] || 0)));
    stand.roh[r] -= n;
    if (n) weg[r] = n;
  }
  return weg;
}
var abbild = (s) => ({
  orte: s.orte,
  stufe: s.stufe,
  v: s.v,
  ...dorfwache(s) ? { wache: dorfwache(s) } : null,
  // nur wer fertig ausgebildet ist
  ...Object.keys(s.krieger?.stufen ?? {}).length ? { krieger: { stufen: s.krieger.stufen } } : null,
  ...verstaerkt(s) ? { verst: s.verstaerkung } : null
});
var lagerVon = (s) => Object.fromEntries(ROHSTOFFE.map((k) => [k, Math.floor(s.roh[k] ?? 0)]));
function feindVon(l) {
  if (l.art === "dorf") return staerkerDorf(dorfNr(l.nr, !!l.wehr), l.kraft);
  if (l.art === "schlacht") return staerkereSchlacht(SCHLACHTEN[l.nr - 1], l.kraft);
  return alsZiel({ ...l.ziel.dorf, roh: l.ziel.lager ?? {} }, l.name);
}
var kampfKlasse = (l) => l.art === "schlacht" ? Feldschlacht : Raubzug;
var nurBis3 = (dorf) => ({ ...dorf, stufe: Object.fromEntries(Object.entries(dorf.stufe ?? {}).map(([k, n]) => [k, Math.min(3, n)])) });
function fuerAlte(stand, regeln) {
  if (regeln >= 13 || !stand?.orte) return stand;
  stand = ohneReiter(stand);
  if (regeln >= 12) return stand;
  if (stand.verst) {
    const { verst, ...rest2 } = stand;
    stand = rest2;
  }
  if (regeln >= 11) return stand;
  stand = ohneWehr(stand);
  if (regeln >= 10) return stand;
  {
    const { krieger, ...rest2 } = stand;
    stand = rest2;
  }
  if (regeln >= 8) return stand;
  const { wache, wild, ...rest } = stand;
  stand = rest;
  if (regeln >= 7) return stand;
  const orte = stand.orte.filter((o) => regeln >= 5 || !BAUARTEN[o.art]?.gold).map(({ s, ...o }) => o);
  return { ...stand, orte, stufe: { ...stand.stufe, ...stand.stufe ? { palisade: orte.some((o) => o.art === "palisade") ? kleinsteMauer(stand) : stand.stufe.palisade } : null } };
}
var ohne = (t) => {
  if (!t || !("reiter" in t)) return t;
  const { reiter, ...rest } = t;
  return rest;
};
function ohneReiter(stand) {
  const k = stand.krieger, hat = (t) => !!t && "reiter" in t;
  if (!["wache", "verst", "verstaerkung"].some((f) => hat(stand[f])) && !hat(stand.aufstellung?.truppe) && !hat(stand.laufend?.truppe) && !["fertig", "wache", "stufen"].some((f) => hat(k?.[f])) && !k?.reihe?.some((r) => r.typ === "reiter") && k?.bau?.typ !== "reiter") return stand;
  const neu = { ...stand };
  for (const f of ["wache", "verst", "verstaerkung"]) if (neu[f]) neu[f] = ohne(neu[f]);
  if (neu.aufstellung?.truppe) neu.aufstellung = { ...neu.aufstellung, truppe: ohne(neu.aufstellung.truppe) };
  if (neu.laufend?.truppe) neu.laufend = { ...neu.laufend, truppe: ohne(neu.laufend.truppe) };
  if (k) {
    const n = { ...k };
    for (const f of ["fertig", "wache", "stufen"]) if (n[f]) n[f] = ohne(n[f]);
    if (n.reihe) n.reihe = n.reihe.filter((r) => r.typ !== "reiter");
    if (n.bau?.typ === "reiter") delete n.bau;
    neu.krieger = n;
  }
  return neu;
}
var istWehr = (art) => !!BAUARTEN[art]?.wehr;
function ohneWehr(stand) {
  const { bau, neben, ...s } = stand, L = [bau, ...neben ?? []].filter((b) => b && !istWehr(b.geb));
  return {
    ...s,
    ..."bau" in stand ? { bau: L[0] ?? null } : null,
    ...L.length > 1 ? { neben: L.slice(1) } : null,
    orte: s.orte.filter((o) => !istWehr(o.art)),
    ...s.stufe ? { stufe: Object.fromEntries(Object.entries(s.stufe).filter(([g]) => !istWehr(g))) } : null
  };
}
var UPDATE_NOETIG = "Bitte aktualisiere die App. · Please update the app.";
var zuAlt = (stand, regeln) => regeln < 4 && Object.values(stand?.stufe ?? {}).some((n) => n > 3);
function kampfStart(s, d, { jetzt, wurf, gegner, regeln = REGELN }) {
  const erster2 = regeln >= 12 && d?.art === "dorf" && d.nr === 1 && ersterRaubzug(s);
  if (!raubzugFrei(s) && !erster2) return nein("Zuerst ein Vorratshaus bauen");
  const art = d?.art, l = { art, start: jetzt };
  if (art === "dorf") {
    const n = d.nr;
    if (!Number.isInteger(n) || !DOERFER[n - 1]) return nein("Dieses Dorf gibt es nicht");
    if (!dorfFrei(s, n)) return nein("Dieses Dorf ist noch gesperrt");
    l.nr = n;
  } else if (art === "schlacht") {
    const n = d.nr;
    if (!Number.isInteger(n) || !SCHLACHTEN[n - 1]) return nein("Diese Schlacht gibt es nicht");
    if (!schlachtFrei(s, n)) return nein("Diese Schlacht ist noch gesperrt");
    l.nr = n;
  } else if (art === "bot") {
    const n = d.bot;
    if (!Number.isInteger(n) || n < 0 || n >= 400) return nein("Diesen Gegner gibt es nicht");
    if ((s.botSchutz?.["bot-" + n] ?? 0) > jetzt) return nein("Dieses Dorf ist gerade geschützt");
    const g = alsGegner(n, jetzt);
    Object.assign(l, { bot: n, name: g.name, ziel: { dorf: g.dorf, lager: g.lager } });
  } else if (art === "spieler") {
    if (!gegner?.dorf?.orte) return nein("Dieser Gegner ist nicht mehr frei");
    Object.assign(l, { opfer: gegner.id, name: gegner.name, ziel: { dorf: gegner.dorf, lager: gegner.lager ?? {} } });
  } else return nein("Unbekannter Kampf");
  l.seed = 1 + Math.floor(wurf() * 1073741823);
  if (s.laufend) rechneAb(s);
  const alt = regeln < 10;
  let wer = alt ? { ...s, krieger: void 0 } : s;
  if (alt) l.alt = true;
  if (regeln < 13) wer = { ...wer, server: 12 };
  l.truppe = bereiteTruppe(wer);
  l.bonus = bonus(wer);
  if (alt) l.bonus.altWeg = true;
  if (regeln >= 12) {
    l.bonus.kraft = true;
    const z = zauberVon(wer);
    if (Object.keys(z).length) l.bonus.zauber = z;
    if (schonzeit(s)) l.schon = true;
    if (erster2) {
      l.erster = true;
      l.bonus.schaden *= ERSTER_STAERKE;
      l.bonus.leben *= ERSTER_STAERKE;
    }
  }
  if (regeln >= 11 && art === "dorf") l.wehr = true;
  if (regeln < 13 && l.ziel?.dorf) l.ziel = { ...l.ziel, dorf: ohneReiter(l.ziel.dorf) };
  if (regeln < 11 && l.ziel) l.ziel = { ...l.ziel, dorf: fuerAlte(l.ziel.dorf, regeln) };
  if (regeln < 6 && l.ziel) l.ziel = { ...l.ziel, dorf: { ...l.ziel.dorf, altMauer: true } };
  if (regeln < 4) {
    if (l.ziel) l.ziel = { ...l.ziel, dorf: nurBis3(l.ziel.dorf) };
  } else if (art === "dorf" || art === "schlacht") l.kraft = kampfkraft(wer);
  s.laufend = l;
  return { ok: true, antwort: { seed: l.seed, truppe: l.truppe, bonus: l.bonus, kraft: l.kraft, wehr: l.wehr, schon: l.schon, erster: l.erster, art, nr: l.nr, bot: l.bot, name: l.name, ziel: l.ziel } };
}
function rechneAb(s, uebrig = {}) {
  const l = s.laufend;
  delete s.laufend;
  if (!l || l.alt || l.schon || !l.truppe) return {};
  const weg = {};
  for (const [k, n] of Object.entries(l.truppe)) if (k !== "anfuehrer" && n - (uebrig[k] ?? 0) > 0) weg[k] = n - (uebrig[k] ?? 0);
  verbrauche(s, weg);
  return weg;
}
function kampfEnde(s, d, { jetzt, erlaubt }) {
  const l = s.laufend;
  if (!l || d?.seed !== void 0 && d.seed !== l.seed) return nein("Kein Kampf begonnen");
  const eingaben = d?.eingaben ?? [], lesbar = d?.eingaben && eingabenGueltig(eingaben);
  const zuSpaet = jetzt - l.start > KAMPF_MINUTEN * 6e4;
  if (!zuSpaet && !eingabenGueltig(eingaben)) {
    const weg2 = rechneAb(s);
    return { ok: true, antwort: { art: l.art, runen: 0, beute: {}, da: {}, weg: weg2, fehler: "Eingaben ungültig" } };
  }
  if (!truppeErlaubt({ stufe: s.stufe }, l.truppe)) {
    delete s.laufend;
    return nein("Truppe passt nicht");
  }
  const r = kampfKlasse(l).wiederhole(l.seed, feindVon(l), l.truppe, zuSpaet && !lesbar ? [] : eingaben, l.bonus);
  const weg = rechneAb(s, zuSpaet && !lesbar ? {} : r.vorrat);
  const runen = zuSpaet ? 0 : r.runen(), tuerme = r.bauten.filter((x) => x.typ === "turm" && x.zerstoert).length, schreie = r.schrei.frei ? 0 : 1;
  const a = { art: l.art, nr: l.nr, runen, prozent: zuSpaet ? 0 : r.prozent(), zuSpaet, weg };
  if (l.art === "schlacht") {
    a.erst = runen > 0 && (s.karte?.schlachten?.[l.nr] ?? 0) === 0;
    a.beute = schlachtLohn(s, feindVon(l).beute, l.nr, runen);
    a.da = verbucheBeute(s, a.beute);
    meldeSchlacht(s, jetzt, { nr: l.nr, runen, schreie, holz: a.beute.holz });
    a.feindeUebrig = r.feindeUebrig?.();
  } else if (l.art === "dorf") {
    a.erst = runen > 0 && !(s.karte?.runen?.[l.nr] > 0);
    a.beute = zuSpaet ? {} : mehrBeute(s, r.beute, feindVon(l).faktor ?? 1);
    a.da = verbucheBeute(s, a.beute);
    meldeRaubzug(s, jetzt, { dorf: l.nr, runen, tuerme, schreie, holz: a.beute.holz ?? 0 });
  } else {
    const roh2 = Object.fromEntries(BEUTE.map((k) => [k, zuSpaet ? 0 : Math.floor(r.beute[k] ?? 0)]));
    if (l.art === "spieler" && erlaubt) for (const k of BEUTE) roh2[k] = Math.min(roh2[k], Math.max(0, Math.floor(+erlaubt[k] || 0)));
    a.beute = mehrBeute(s, roh2, 1);
    a.da = verbucheBeute(s, a.beute);
    meldeRaubzug(s, jetzt, { dorf: "spieler", runen, tuerme, schreie, holz: a.beute.holz });
    if (l.art === "bot") {
      s.botSchutz = Object.fromEntries(Object.entries(s.botSchutz ?? {}).filter(([, bis]) => bis > jetzt));
      if (runen > 0) s.botSchutz["bot-" + l.bot] = jetzt + SCHUTZ_STUNDEN * H3;
      a.bot = l.bot;
      a.name = l.name;
    } else {
      a.opfer = l.opfer;
      a.name = l.name;
      a.geraubt = roh2;
      a.ueberfall = { opfer: l.opfer, seed: l.seed, eingaben, runen, beute: roh2, fallen: ausgeloestIn(r), kampf: { ziel: l.ziel, truppe: l.truppe, bonus: l.bonus } };
    }
  }
  return { ok: true, antwort: a };
}
function imWeg(s, regeln, ort) {
  if (regeln < 8 && s.wild) s.wild.liste = s.wild.liste.filter((w) => passt([w], ort).ok);
  return hindernisse(s);
}
var altUndWehr = (s, regeln, ort) => regeln < 11 && s.orte.some((o) => istWehr(o.art) && o.id !== ort.id && !passt([o], ort).ok);
function fuehreAus(stand, aktion, { jetzt, wurf = () => 0.5, schutzOnline = 0, gegner = null, erlaubt = null, regeln = REGELN, ruhm = null, spenden = null } = {}) {
  if (!Number.isFinite(jetzt)) return nein("Zeit fehlt");
  const s = stand ? kopie(stand) : neuesDorf(jetzt), d = aktion?.daten ?? {};
  ergaenze(s);
  aktualisiere(s, jetzt);
  if (regeln < 5) s.ohneGold = true;
  else delete s.ohneGold;
  if (regeln < 8) s.landMin = 80;
  const hoechste = s.stufe.palisade;
  if (regeln < 7) s.stufe.palisade = kleinsteMauer(s);
  const fertig = (ok, antwort2 = {}) => ok ? { ok: true, stand: s, antwort: antwort2 } : null;
  let e = null;
  switch (aktion?.name) {
    case "laden": {
      if (s.laufend && jetzt - s.laufend.start > H3) rechneAb(s);
      let bericht = null;
      if (!s.botAngriff?.naechster) {
        if (raubzugFrei(s) && (s.raubzuege ?? 0) >= 1) planeBotAngriff(s, jetzt, wurf());
      } else if (botAngriffFaellig(s, jetzt, schutzOnline)) bericht = botUeberfall(s, jetzt, wurf());
      let saison = null, verst = 0;
      if (regeln >= 12) {
        lassTreiben(s, jetzt);
        saison = pruefeSaison(s, jetzt, ruhm);
        verst = nimmVerstaerkung(s, spenden);
      }
      e = fertig(true, { bericht, ...saison ? { saison } : null, ...verst ? { verst } : null });
      break;
    }
    case "setzen": {
      const b = BAUARTEN[d.art];
      if (!b || d.art === "langhaus") return nein("Unbekannte Bauart");
      const max = hoechstens(d.art, s.stufe);
      if (anzahl(s.orte, d.art) >= max) return nein(max === 1 ? "Steht schon" : `Alle ${max} gesetzt`);
      const ort = rasterOrt({ id: neueId(s.orte, d.art), art: d.art, x: +d.x, z: +d.z, r: +d.r || 0 });
      if (![ort.x, ort.z, ort.r].every(Number.isFinite)) return nein("Ort fehlt");
      const p = passt(imWeg(s, regeln, ort), ort, landFuer(s));
      if (!p.ok) return nein(altUndWehr(s, regeln, ort) ? UPDATE_NOETIG : p.grund);
      if (b.geb && s.stufe[b.geb] === 0) {
        if (anzahl(s.orte, d.art) > 0) return nein("Wird schon gebaut");
        const k = kannVerbessern(s, b.geb);
        if (!k.ok) return nein(k.grund);
        verbessere(s, b.geb, jetzt);
      } else if (b.stueck) {
        if (!bezahle(s, s.ohneGold ? { ...b.stueck, gold: 0 } : b.stueck)) return nein("Zu wenig Rohstoffe");
      } else if (b.gold) {
        const hat = s.besitz?.[d.art] ?? 0;
        if (anzahl(s.orte, d.art) >= hat) {
          if (!bezahle(s, { gold: b.gold })) return nein("Zu wenig Gold");
          s.besitz = { ...s.besitz, [d.art]: hat + 1 };
        }
      } else if (!b.schmuck) return nein("Steht schon");
      if (d.art === "palisade") ort.s = regeln < 7 ? kleinsteMauer(s) : 1;
      s.orte.push(ort);
      e = fertig(true, { id: ort.id, ort });
      break;
    }
    case "verschieben": {
      const o = s.orte.find((q) => q.id === d.id);
      if (!o) return nein("Gebäude nicht gefunden");
      const ort = rasterOrt({ ...o, x: +d.x, z: +d.z, r: +d.r || 0 });
      if (![ort.x, ort.z, ort.r].every(Number.isFinite)) return nein("Ort fehlt");
      const p = passt(imWeg(s, regeln, ort).filter((q) => q.id !== o.id), ort, landFuer(s));
      if (!p.ok) return nein(altUndWehr(s, regeln, ort) ? UPDATE_NOETIG : p.grund);
      Object.assign(o, { x: ort.x, z: ort.z, r: ort.r });
      e = fertig(true, { ort: o });
      break;
    }
    case "entfernen": {
      const o = s.orte.find((q) => q.id === d.id);
      if (!o) return nein("Gebäude nicht gefunden");
      if (!BAUARTEN[o.art].schmuck && o.art !== "palisade") return nein("Das lässt sich nicht wegräumen");
      s.orte = s.orte.filter((q) => q.id !== o.id);
      e = fertig(true);
      break;
    }
    case "verbessern": {
      if (d.id != null) {
        const o = s.orte.find((q) => q.id === d.id && q.art === "palisade");
        if (!o) return nein("Gebäude nicht gefunden");
        const k2 = kannMauer(s, o);
        if (!k2.ok) return nein(k2.grund);
        verbessereMauer(s, o);
        e = fertig(true, { ort: o });
        break;
      }
      if (d.geb === "palisade" && regeln >= 7) return nein("Gebäude nicht gefunden");
      const g = d.geb;
      if (!DORF_GEBAEUDE[g] || s.stufe[g] === 0 || !s.orte.some((o) => BAUARTEN[o.art].geb === g)) return nein("Gebäude nicht gefunden");
      const k = kannVerbessern(s, g);
      if (!k.ok) return nein(k.grund);
      verbessere(s, g, jetzt);
      e = fertig(true);
      break;
    }
    // Fehlende Rohstoffe für den nächsten Bau mit Gold auffüllen: { geb } = nächste Stufe, { art } = Turm, Mauerstück oder Tor
    case "auffuellen": {
      const b = BAUARTEN[d.art], o = d.id != null && s.orte.find((q) => q.id === d.id && q.art === "palisade"), k = d.id != null ? o && mauerPreis(stueckStufe(s, o) + 1) : DORF_GEBAEUDE[d.geb] ? preisFuer(s, d.geb, s.stufe[d.geb] + 1) : b?.stueck;
      if (!k || !fuellPreis(s, k)) return nein("Es fehlt nichts");
      const f = fuellPreis(s, k);
      if (!fuelleAuf(s, k)) return nein("Zu wenig Gold");
      e = fertig(true, f);
      break;
    }
    case "sofort":
      if (d.geb != null && !DORF_GEBAEUDE[d.geb]) return nein("Gebäude nicht gefunden");
      if (!sofort(s, jetzt, d.geb ?? void 0)) return nein("Zu wenig Gold");
      e = fertig(true);
      break;
    case "arbeiter":
      if (s.arbeiter2) return nein("Schon da");
      if (!kaufeArbeiter2(s)) return nein("Zu wenig Gold");
      e = fertig(true);
      break;
    // Gutschrift eines Kaufs: nur wenn die Funktion den Beleg bei Apple bzw. Google geprüft hat (erlaubt.kauf), nie vom Handy
    case "gutschrift": {
      const k = erlaubt?.kauf;
      if (!k || k.produkt !== d.produkt || k.transaktion !== d.transaktion) return nein("Kauf nicht geprüft");
      const t = String(k.transaktion).slice(0, 100);
      if (!SHOP[k.produkt]) return nein("Unbekanntes Produkt");
      if ((s.kaeufe ?? []).includes(t)) {
        e = fertig(true, { doppelt: true });
        break;
      }
      schreibeGut(s, k.produkt);
      s.kaeufe = [...s.kaeufe ?? [], t].slice(-200);
      e = fertig(true, { produkt: k.produkt });
      break;
    }
    case "sammeln": {
      const g = d.geb;
      if (!DORF_GEBAEUDE[g]?.prod || !(g in s.voll) || s.stufe[g] === 0) return nein("Hier gibt es nichts zu sammeln");
      e = fertig(true, { menge: sammle(s, g) });
      break;
    }
    case "lohn":
      if (!holeLohn(s, d.geb)) return nein("Nichts abzuholen");
      e = fertig(true);
      break;
    case "aufgabe":
      if (!Number.isInteger(d.i) || !holeAufgabe(s, jetzt, d.i)) return nein("Nichts abzuholen");
      e = fertig(true);
      break;
    case "woche":
      if (!Number.isInteger(d.i) || !holeWochenAufgabe(s, jetzt, d.i)) return nein("Nichts abzuholen");
      e = fertig(true);
      break;
    case "aufstellung":
      if (d.truppe == null) delete s.aufstellung;
      else if (!stelleAuf(s, d.truppe)) return nein("Diese Truppe passt nicht");
      e = fertig(true);
      break;
    case "dorfwache":
      if (d.truppe == null) delete s.wache;
      else if (!stelleWacheAuf(s, d.truppe)) return nein("Diese Truppe passt nicht");
      if (regeln < 10) for (const [k, n] of Object.entries(s.wache ?? {})) s.krieger.wache[k] = Math.max(n, s.krieger.wache[k] ?? 0);
      e = fertig(true);
      break;
    // Krieger (seit 25.12.): Art ausbauen, Fehlende ausbilden, mit Gold sofort fertig
    case "kriegerAusbau": {
      const k = kannAusbauen(s, d.typ);
      if (!k.ok) return nein(k.grund);
      baueKriegerAus(s, d.typ, jetzt);
      e = fertig(true);
      break;
    }
    case "ausbilden": {
      if (d.art !== "truppe" && d.art !== "wache") return nein("Krieger nicht gefunden");
      if (!Object.keys(fehlende(s, d.art)).length) return nein("Alle Krieger sind bereit");
      const n = bildeAus(s, jetzt, d.art);
      if (!n) return nein("Zu wenig Rohstoffe");
      e = fertig(true, { zahl: n });
      break;
    }
    case "kriegerSofort":
      if (!goldFuerKrieger(s, jetzt, d.was)) return nein("Nichts zu beschleunigen");
      if (!sofortKrieger(s, jetzt, d.was)) return nein("Zu wenig Gold");
      e = fertig(true);
      break;
    case "raeumen": {
      const r = raeume(s, d.id);
      if (!r) return nein("Ist schon weg");
      e = fertig(true, r);
      break;
    }
    // Baum fällen, Felsen wegräumen
    case "scharf": {
      if (!ausgeloeste(s).some((o) => d.id == null || o.id === d.id)) return nein("Alle Fallgruben sind scharf");
      const n = machScharf(s, d.id ?? null);
      if (!n) return nein("Zu wenig Rohstoffe");
      e = fertig(true, { zahl: n });
      break;
    }
    case "gesehen":
      if (d.kapitel === 2 || d.kapitel === 3) {
        s.kapitel2Gesehen = true;
        if (d.kapitel === 3) s.kapitel3Gesehen = true;
      }
      if (Array.isArray(d.berichte)) s.berichte = [...s.berichte ?? [], ...d.berichte.filter((x) => typeof x === "string" || Number.isInteger(x)).slice(0, 50)].slice(-50);
      if (Array.isArray(d.blockiert)) s.blockiert = blockListe(d.blockiert);
      e = fertig(true);
      break;
    case "kampfStart": {
      const a = kampfStart(s, d, { jetzt, wurf, gegner, regeln });
      if (!a.ok) return a;
      e = fertig(true, a.antwort);
      break;
    }
    case "kampfEnde": {
      const a = kampfEnde(s, d, { jetzt, erlaubt });
      if (!a.ok) return a;
      e = fertig(true, a.antwort);
      break;
    }
    // Seit Regeln 12 (js/mehr.js)
    case "tageslohn": {
      if (regeln < 12) return nein("Unbekannte Aktion");
      const a = holeTageslohn(s, jetzt);
      if (!a) return nein("Heute schon abgeholt");
      e = fertig(true, a);
      break;
    }
    case "bergen": {
      if (regeln < 12) return nein("Unbekannte Aktion");
      const a = birgTreibgut(s, jetzt);
      if (!a) return nein("Ist schon weg");
      e = fertig(true, a);
      break;
    }
    case "handel": {
      if (regeln < 12) return nein("Unbekannte Aktion");
      const f = handle(s, jetzt, d.i);
      if (f) return nein(f);
      e = fertig(true);
      break;
    }
    case "spenden": {
      if (regeln < 12) return nein("Unbekannte Aktion");
      if (!erlaubt?.spende || erlaubt.spende !== d.an) return nein("Das geht nur im eigenen Clan");
      const f = spende(s, jetzt, d.typ);
      if (f) return nein(f);
      e = fertig(true, { spende: { an: d.an, typ: d.typ } });
      break;
    }
    case "truhe": {
      if (regeln < 12) return nein("Unbekannte Aktion");
      if (!erlaubt?.truhe) return nein("Das Ziel der Woche ist noch nicht erreicht");
      const a = holeTruhe(s, jetzt);
      if (!a) return nein("Diese Woche schon abgeholt");
      e = fertig(true, a);
      break;
    }
    default:
      return nein("Unbekannte Aktion");
  }
  s.stufe.palisade = Math.max(hoechste, s.stufe.palisade);
  s.server = REGELN;
  delete s.ohneGold;
  return e;
}

// vikings/supabase/functions/dorf/kauf.js
var BUNDLE = "app.wellapps.vikings";
var APPLE_WURZEL_SHA256 = "63343abfb89a6a03ebb57e9b3f5fa7be7c4f5c756f3017b3a8c488c3653e9179";
var OID_BLATT = "1.2.840.113635.100.6.11.1";
var OID_ZWISCHEN = "1.2.840.113635.100.6.2.1";
var KURVE = { "1.2.840.10045.3.1.7": ["P-256", 32], "1.3.132.0.34": ["P-384", 48] };
var HASH = { "1.2.840.10045.4.3.2": "SHA-256", "1.2.840.10045.4.3.3": "SHA-384" };
var b64 = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(s.length / 4) * 4, "=")), (c) => c.charCodeAt(0));
var b64url = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
var hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
var text = (b) => new TextDecoder().decode(b);
var sha256 = async (b) => hex(await crypto.subtle.digest("SHA-256", typeof b === "string" ? new TextEncoder().encode(b) : b));
function tlv(d, i) {
  const tag = d[i];
  let len = d[i + 1], k = i + 2;
  if (len & 128) {
    const n = len & 127;
    len = 0;
    for (let j = 0; j < n; j++) len = len * 256 + d[k + j];
    k += n;
  }
  return { tag, start: i, inhalt: k, ende: k + len };
}
var kinder = (d, t) => {
  const l = [];
  for (let i = t.inhalt; i < t.ende; ) {
    const c = tlv(d, i);
    l.push(c);
    i = c.ende;
  }
  return l;
};
function oid(d, t) {
  const b = d.subarray(t.inhalt, t.ende), teile = [Math.floor(b[0] / 40), b[0] % 40];
  let v = 0;
  for (let i = 1; i < b.length; i++) {
    v = v * 128 + (b[i] & 127);
    if (!(b[i] & 128)) {
      teile.push(v);
      v = 0;
    }
  }
  return teile.join(".");
}
function zeit(d, t) {
  const s = text(d.subarray(t.inhalt, t.ende)), voll = t.tag === 24 ? s : (+s.slice(0, 2) < 50 ? "20" : "19") + s;
  return Date.UTC(+voll.slice(0, 4), +voll.slice(4, 6) - 1, +voll.slice(6, 8), +voll.slice(8, 10), +voll.slice(10, 12), +voll.slice(12, 14));
}
function zertifikat(der) {
  const z = tlv(der, 0), [tbs, alg, sig] = kinder(der, z), t = kinder(der, tbs), o = t[0].tag === 160 ? 1 : 0;
  const gueltig = kinder(der, t[o + 3]), spki = t[o + 5], spkiTeile = kinder(der, kinder(der, spki)[0]);
  const ext = [];
  const e3 = t.find((x) => x.tag === 163);
  if (e3) for (const e of kinder(der, kinder(der, e3)[0])) ext.push(oid(der, kinder(der, e)[0]));
  return {
    tbs: der.subarray(tbs.start, tbs.ende),
    hash: HASH[oid(der, kinder(der, alg)[0])],
    sig: der.subarray(sig.inhalt + 1, sig.ende),
    spki: der.subarray(spki.start, spki.ende),
    kurve: KURVE[oid(der, spkiTeile[1])],
    von: zeit(der, gueltig[0]),
    bis: zeit(der, gueltig[1]),
    ext
  };
}
function roh(sig, n) {
  const s = tlv(sig, 0), [r, ss] = kinder(sig, s), aus = new Uint8Array(2 * n);
  for (const [t, off] of [[r, 0], [ss, n]]) {
    let b = sig.subarray(t.inhalt, t.ende);
    while (b.length > n && b[0] === 0) b = b.subarray(1);
    aus.set(b, off + n - b.length);
  }
  return aus;
}
var schluessel = (z) => crypto.subtle.importKey("spki", z.spki, { name: "ECDSA", namedCurve: z.kurve[0] }, false, ["verify"]);
async function signiertVon(kind, eltern) {
  if (!kind.hash || !eltern.kurve) return false;
  return crypto.subtle.verify({ name: "ECDSA", hash: kind.hash }, await schluessel(eltern), roh(kind.sig, eltern.kurve[1]), kind.tbs);
}
async function pruefeApple(jws, { wurzel = APPLE_WURZEL_SHA256, bundle = BUNDLE } = {}) {
  try {
    const [k, p, s] = String(jws).split(".");
    if (!k || !p || !s) return { ok: false, fehler: "Beleg kaputt" };
    const kopf = JSON.parse(text(b64(k))), daten = JSON.parse(text(b64(p)));
    if (kopf.alg !== "ES256" || !Array.isArray(kopf.x5c) || kopf.x5c.length !== 3) return { ok: false, fehler: "Beleg kaputt" };
    const ders = kopf.x5c.map((c) => b64(c)), [blatt, zw, wu] = ders.map(zertifikat);
    if (await sha256(ders[2]) !== wurzel) return { ok: false, fehler: "Nicht von Apple" };
    if (!blatt.ext.includes(OID_BLATT) || !zw.ext.includes(OID_ZWISCHEN)) return { ok: false, fehler: "Nicht von Apple" };
    const wann = daten.signedDate ?? Date.now(), SPIEL = 6e4;
    for (const z of [blatt, zw, wu]) if (z.von > wann + SPIEL || z.bis < wann - SPIEL) return { ok: false, fehler: "Zertifikat abgelaufen" };
    if (!await signiertVon(zw, wu) || !await signiertVon(blatt, zw)) return { ok: false, fehler: "Nicht von Apple" };
    const gut = await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, await schluessel(blatt), b64(s), new TextEncoder().encode(k + "." + p));
    if (!gut) return { ok: false, fehler: "Signatur falsch" };
    if (daten.bundleId !== bundle) return { ok: false, fehler: "Falsche App" };
    if (daten.revocationDate) return { ok: false, fehler: "Kauf erstattet" };
    return { ok: true, produkt: daten.productId, transaktion: "ap:" + daten.transactionId, konto: daten.appAccountToken ?? null, umgebung: daten.environment };
  } catch (_) {
    return { ok: false, fehler: "Beleg kaputt" };
  }
}
async function googleZugang(konto, holen) {
  const jetzt = Math.floor(Date.now() / 1e3), kopf = b64url(new TextEncoder().encode(JSON.stringify({ alg: "RS256", typ: "JWT" })));
  const inhalt = b64url(new TextEncoder().encode(JSON.stringify({
    iss: konto.client_email,
    scope: "https://www.googleapis.com/auth/androidpublisher",
    aud: konto.token_uri ?? "https://oauth2.googleapis.com/token",
    iat: jetzt,
    exp: jetzt + 600
  })));
  const pem = konto.private_key.replace(/-----[^-]+-----|\s/g, "");
  const key = await crypto.subtle.importKey("pkcs8", b64(pem), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = b64url(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(kopf + "." + inhalt)));
  const r = await holen(konto.token_uri ?? "https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: "grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=" + kopf + "." + inhalt + "." + sig
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new Error("Google-Zugang fehlgeschlagen");
  return j.access_token;
}
async function pruefeGoogle(token, produkt, { konto, dauerhaft = false, bundle = BUNDLE, api = "https://androidpublisher.googleapis.com", holen = fetch } = {}) {
  if (!konto?.client_email || !konto?.private_key) return { ok: false, fehler: "Google-Prüfung nicht eingerichtet" };
  if (typeof token !== "string" || token.length < 10 || token.length > 4e3 || !/^[\w.-]+$/.test(produkt ?? "")) return { ok: false, fehler: "Beleg kaputt" };
  const zugang = await googleZugang(konto, holen), kopf = { authorization: "Bearer " + zugang };
  const pfad = `${api}/androidpublisher/v3/applications/${bundle}/purchases/products/${encodeURIComponent(produkt)}/tokens/${encodeURIComponent(token)}`;
  const r = await holen(pfad, { headers: kopf });
  if (!r.ok) return { ok: false, fehler: r.status === 404 || r.status === 400 ? "Kauf unbekannt" : "Google antwortet nicht" };
  const k = await r.json();
  if (k.purchaseState !== 0) return { ok: false, fehler: k.purchaseState === 2 ? "Kauf noch offen" : "Kauf abgebrochen" };
  const transaktion = k.orderId ? "gp:" + k.orderId : "gpt:" + (await sha256(token)).slice(0, 40);
  const abschliessen = async () => {
    if (dauerhaft ? k.acknowledgementState === 1 : k.consumptionState === 1) return true;
    const a = await holen(pfad + (dauerhaft ? ":acknowledge" : ":consume"), { method: "POST", headers: { ...kopf, "content-type": "application/json" }, body: "{}" });
    return a.ok;
  };
  return { ok: true, produkt, transaktion, konto: k.obfuscatedExternalAccountId ?? null, umgebung: k.purchaseType === 0 ? "Test" : "Production", abschliessen };
}

// vikings/supabase/functions/dorf/quelle.ts
var KOPF = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "authorization, apikey, content-type, x-client-info",
  "access-control-allow-methods": "POST, OPTIONS",
  "content-type": "application/json"
};
var antwort = (status, daten) => new Response(JSON.stringify(daten), { status, headers: KOPF });
var URL_ = Deno.env.get("SUPABASE_URL");
var DIENST = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || (() => {
  try {
    return Object.values(JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}"))[0];
  } catch {
    return "";
  }
})();
var ALS_DIENST = DIENST.startsWith("sb_") ? { apikey: DIENST } : { apikey: DIENST, authorization: "Bearer " + DIENST };
var dienst = (pfad, init = {}) => fetch(URL_ + pfad, { ...init, headers: { ...ALS_DIENST, "content-type": "application/json", ...init.headers ?? {} } });
var rpc = async (name, daten) => {
  const r = await dienst("/rest/v1/rpc/" + name, { method: "POST", body: JSON.stringify(daten) });
  const j = await r.json().catch(() => null);
  return { ok: r.ok, status: r.status, j };
};
var KAUF_TEST = (() => {
  try {
    return JSON.parse(Deno.env.get("KAUF_TEST") ?? "null");
  } catch {
    return null;
  }
})();
var PLAY = (() => {
  try {
    return JSON.parse(Deno.env.get("PLAY_DIENSTKONTO") ?? "null");
  } catch {
    return null;
  }
})();
async function pruefeKauf(d, ich) {
  const p = SHOP[d?.produkt];
  if (!p) return { ok: false, fehler: "Unbekanntes Produkt" };
  const r = d.plattform === "ios" ? await pruefeApple(d.beleg, KAUF_TEST ? { wurzel: KAUF_TEST.wurzel } : {}) : d.plattform === "android" ? await pruefeGoogle(d.beleg, d.produkt, { konto: PLAY ?? KAUF_TEST?.konto, dauerhaft: !!p.dauerhaft, ...KAUF_TEST ? { api: KAUF_TEST.api } : {} }) : { ok: false, fehler: "Unbekannte Plattform" };
  if (!r.ok) return r;
  if (r.produkt !== d.produkt) return { ok: false, fehler: "Falsches Produkt" };
  if (r.konto && String(r.konto).toLowerCase() !== ich.toLowerCase()) return { ok: false, fehler: "Dieser Kauf gehört zu einem anderen Konto" };
  const k = await dienst(`/rest/v1/kauf?select=nutzer&transaktion=eq.${encodeURIComponent(r.transaktion)}`);
  if (!k.ok) throw new Error(k.status === 404 ? "kauf.sql fehlt noch" : "Käufe nicht lesbar");
  const z = (await k.json())[0];
  if (z && z.nutzer !== ich) return { ok: false, fehler: "Dieser Kauf gehört zu einem anderen Konto" };
  return { ...r, plattform: d.plattform };
}
var zufall = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
async function lade(id) {
  const r = await dienst(`/rest/v1/spielstand?select=daten,version&nutzer=eq.${id}`);
  if (!r.ok) throw new Error("Spielstand nicht lesbar (" + r.status + ")");
  const z = (await r.json())[0];
  return z ? { stand: z.daten, version: z.version ?? 0 } : { stand: null, version: 0 };
}
async function speichere(id, version, stand) {
  const r = await rpc("nimm_stand", { nutzer: id, alte_version: version, daten: stand, dorf: abbild(stand), lager: lagerVon(stand) });
  if (!r.ok) throw new Error(r.status === 404 ? "server.sql fehlt noch" : "Speichern fehlgeschlagen");
  return r.j;
}
function erster(stand, alt, jetzt) {
  if (stand && stand.server) return stand;
  if (stand) return bereinige(stand, jetzt) ?? neuesDorf(jetzt);
  if (alt && jetzt < UMZUG_BIS) return bereinige(alt, jetzt) ?? neuesDorf(jetzt);
  return neuesDorf(jetzt);
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: KOPF });
  if (req.method !== "POST") return antwort(405, { message: "nur POST" });
  const nutzer = await fetch(URL_ + "/auth/v1/user", { headers: { apikey: DIENST, authorization: req.headers.get("authorization") ?? "" } });
  if (!nutzer.ok) return antwort(401, { message: "Bitte melde dich neu an." });
  const ich = (await nutzer.json()).id;
  let b;
  try {
    b = await req.json();
  } catch {
    return antwort(400, { message: "kaputte Anfrage" });
  }
  if (typeof b.aktion !== "string") return antwort(400, { message: "Aktion fehlt" });
  let daten = b.daten ?? {}, aktion = b.aktion;
  const regeln = Number.isInteger(b.regeln) ? b.regeln : REGELN;
  try {
    let kauf = null;
    if (aktion === "kauf") {
      kauf = await pruefeKauf(daten, ich);
      if (!kauf.ok) console.error("Kauf abgelehnt:", kauf.fehler, String(daten.plattform), String(daten.produkt));
      if (!kauf.ok) return antwort(200, { ok: false, fehler: kauf.fehler, regeln: REGELN });
      aktion = "gutschrift";
      daten = { produkt: kauf.produkt, transaktion: kauf.transaktion };
    }
    const sp = await dienst(`/rest/v1/spieler?select=*&id=eq.${ich}`), ichSp = sp.ok ? (await sp.json())[0] : null;
    let gegner = null;
    if (aktion === "kampfStart" && daten.art === "spieler") {
      const o = String(daten.opfer ?? "");
      if (!/^[0-9a-f-]{36}$/i.test(o)) return antwort(400, { message: "Gegner fehlt" });
      const g = await dienst(`/rest/v1/spieler?select=id,name,dorf,lager,ziel_abbild,gesperrt_von,gesperrt_bis&id=eq.${o}`), z = g.ok ? (await g.json())[0] : null;
      if (!z || z.gesperrt_von !== ich || Date.parse(z.gesperrt_bis) < Date.now()) return antwort(200, { ok: false, fehler: "Dieser Gegner ist nicht mehr frei. Such einen neuen." });
      const ab = z.ziel_abbild ?? { dorf: z.dorf, lager: z.lager };
      gegner = { id: z.id, name: z.name, dorf: ab.dorf, lager: ab.lager };
    }
    let spenden = null, mehr = null;
    if (regeln >= 12 && aktion === "laden") {
      const r = await rpc("spenden_holen", { wer: ich });
      if (r.ok && Array.isArray(r.j) && r.j.length) spenden = r.j;
    }
    if (regeln >= 12 && aktion === "spenden") {
      const an = String(daten.an ?? "");
      if (!/^[0-9a-f-]{36}$/i.test(an)) return antwort(400, { message: "Empfänger fehlt" });
      const r = await rpc("spende_erlaubt", { von: ich, an });
      if (r.ok && r.j === true) mehr = { spende: an };
    }
    if (regeln >= 12 && aktion === "truhe") {
      const r = await rpc("clan_stand", { wer: ich });
      if (r.ok && r.j && r.j.punkte >= clanZiel(r.j.mitglieder)) mehr = { truhe: true };
    }
    let clanGemeldet = false;
    let botRuhm2;
    let gemeldet = null;
    for (let versuch = 0; versuch < 3; versuch++) {
      const jetzt = Date.now(), { stand: roh2, version } = await lade(ich), stand = erster(roh2, b.alt, jetzt);
      if (zuAlt(stand, regeln)) return antwort(200, { ok: false, fehler: "Bitte aktualisiere die App. · Please update the app.", regeln: REGELN });
      const umgebung = {
        jetzt,
        regeln,
        wurf: zufall,
        gegner,
        schutzOnline: ichSp?.schutz_bis ? Date.parse(ichSp.schutz_bis) : 0,
        ruhm: Number.isFinite(ichSp?.ruhm) ? ichSp.ruhm : null,
        spenden,
        erlaubt: kauf ? { kauf: { produkt: kauf.produkt, transaktion: kauf.transaktion } } : mehr
      };
      let e = fuehreAus(stand, { name: aktion, daten }, umgebung);
      if (!e.ok) {
        if (version === 0 || stand !== roh2) {
          const v2 = await speichere(ich, version, stand);
          if (v2 === null) continue;
        }
        return antwort(200, { ok: false, fehler: e.fehler, stand: fuerAlte(stand, regeln), regeln: REGELN });
      }
      let extra = {};
      const u = e.antwort?.ueberfall;
      if (u && !gemeldet) {
        const m = await rpc("melde_ueberfall_geprueft", { angreifer: ich, opfer: u.opfer, seed: u.seed, eingaben: u.eingaben, runen: u.runen, beute: u.beute });
        const erlaubt = m.ok ? m.j?.beute ?? {} : {};
        if (m.ok && u.kampf) await rpc("merke_kampf", { angreifer: ich, opfer: u.opfer, seed: u.seed, kampf: u.kampf }).catch(() => null);
        if (m.ok) for (let w = 0; w < 3; w++) {
          const o = await lade(u.opfer);
          if (!o.stand) break;
          const os = erster(o.stand, null, jetzt);
          zieheAb(os, erlaubt, jetzt, u.fallen);
          if (await speichere(u.opfer, o.version, os) !== null) break;
        }
        gemeldet = { erlaubt, extra: { gemeldet: m.ok, ruhm: m.ok ? 10 * (m.j?.runen ?? 0) : 0 } };
      }
      if (u && gemeldet) {
        e = fuehreAus(stand, { name: aktion, daten }, { ...umgebung, erlaubt: gemeldet.erlaubt });
        extra = gemeldet.extra;
      }
      if (e.antwort?.art === "bot" && e.antwort.runen > 0 && ichSp) {
        botRuhm2 ??= (await rpc("melde_bot_sieg_geprueft", { wer: ich, bot: e.antwort.bot, runen: e.antwort.runen })).j ?? null;
        extra = { ruhmNeu: botRuhm2 };
      }
      const v = await speichere(ich, version, e.stand);
      if (v === null) continue;
      if (e.antwort?.spende) await rpc("spende_merken", { von: ich, an: e.antwort.spende.an, typ: e.antwort.spende.typ }).catch(() => null);
      if (aktion === "kampfEnde" && e.antwort?.runen > 0 && ichSp?.clan && !clanGemeldet) {
        clanGemeldet = true;
        await rpc("clan_plus", { wer: ich, n: e.antwort.runen }).catch(() => null);
      }
      if (kauf) {
        await dienst("/rest/v1/kauf", {
          method: "POST",
          headers: { prefer: "resolution=ignore-duplicates" },
          body: JSON.stringify({ transaktion: kauf.transaktion, nutzer: ich, produkt: kauf.produkt, plattform: kauf.plattform, umgebung: kauf.umgebung ?? null })
        });
        if (kauf.abschliessen) extra = { ...extra, abgeschlossen: await kauf.abschliessen().catch(() => false) };
      }
      return antwort(200, { ok: true, stand: fuerAlte(e.stand, regeln), antwort: { ...e.antwort, ...extra, ueberfall: void 0 }, version: v, regeln: REGELN });
    }
    return antwort(409, { message: "Gerade zu viel los, bitte nochmal." });
  } catch (f) {
    console.error("Fehler bei", String(b.aktion).slice(0, 40), String(f?.message ?? f));
    return antwort(500, { message: String(f?.message ?? f) });
  }
});
