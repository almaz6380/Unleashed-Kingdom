// Vikings – Wirtschaft des eigenen Dorfs: Rohstoffe, Gebäude-Stufen, Bauen, Sammeln, Beute.
// Vom User am 1.12. so gewünscht: Holz, Lehm, Eisen, Gold; das 3D-Dorf ist sein Dorf; Holzfäller, Lehmgrube und Mine
// sammeln von selbst bis zu einer Lager-Grenze; jede Stufe bekommt später ein eigenes Tripo-Modell.
// Reine Rechnung wie sim.js: kein Date, kein Zufall, kein document. Die Zeit (Millisekunden) wird immer übergeben.
// Die Zahlen sind ein erster Vorschlag: nach 2 bis 3 Raubzügen soll das erste Gebäude verbessert werden können.

export const ROHSTOFFE = ['holz', 'lehm', 'eisen', 'gold'];
export const ROH_NAME = { holz: 'Holz', lehm: 'Lehm', eisen: 'Eisen', gold: 'Gold' };
export const ROH_BILD = { holz: '🪵', lehm: '🧱', eisen: '⛓️', gold: '🪙' };   // Ersatz und für reinen Text
// Gemalte Rohstoff-Bilder des Users (Gemini, 9.12.) als HTML; alt = Zeichen, falls das Bild fehlt
export const rohBild = k => `<img class="roh" src="bilder/roh/${k}-128.webp" alt="${ROH_BILD[k] ?? ''}" draggable="false">`;
export const MAX_STUFE = 10;   // seit 22.12. (vorher 3), Werte und Zeiten vom User so bestätigt (STUFEN-PLAN.md)
const MIN = 60 * 1000;
import { BAUARTEN, startOrte, alteOrte, rasterOrt, passt, freierPlatz, stueckStufe, landFuer, landFelder, hindernisse, dorfplatz, ausmass } from './dorfplan.js';
import { mulberry32, MAUER_LEBEN, TURM_SCHADEN, WEHR_SCHADEN, DOERFER, dorfVorher, KAPITEL, SCHLACHTEN, TRUPPE, BAUTEN, EINHEITEN, AUSBAU, GRUND_PLAETZE, plaetzeVon } from './sim.js';

// Je Gebäude: kosten[stufe] = was die Verbesserung AUF diese Stufe kostet, zeit[stufe] in Minuten.
// prod: Rohstoff, der je Stunde entsteht; lager: so viele Stunden füllt sich das eigene Lager, bevor es voll ist.
export const DORF_GEBAEUDE = {
  langhaus:      { name: 'Langhaus', was: 'Dein Hauptgebäude. Andere Gebäude können höchstens eine Stufe höher sein als das Langhaus.',
    kosten: { 2: { holz: 600, lehm: 400, eisen: 150 }, 3: { holz: 1500, lehm: 1200, eisen: 500 } }, zeit: { 2: 10, 3: 40 } },
  holzfaeller:   { name: 'Holzfällerlager', was: 'Schlägt Holz, auch wenn du nicht spielst.', prod: 'holz', proStunde: [0, 60, 120, 200, 270, 365, 490, 660, 890, 1200, 1600],
    kosten: { 1: { holz: 100, lehm: 50 }, 2: { holz: 200, lehm: 150 }, 3: { holz: 600, lehm: 450, eisen: 100 } }, zeit: { 1: 1, 2: 3, 3: 15 } },
  lehmgrube:     { name: 'Lehmgrube', was: 'Gräbt Lehm für Wände und Öfen, auch wenn du nicht spielst.', prod: 'lehm', proStunde: [0, 50, 100, 170, 230, 310, 420, 570, 770, 1040, 1400],
    kosten: { 1: { holz: 120 }, 2: { holz: 250, lehm: 100 }, 3: { holz: 700, lehm: 350, eisen: 100 } }, zeit: { 1: 1, 2: 3, 3: 15 } },
  eisenmine:     { name: 'Eisenmine', was: 'Fördert Eisen für Waffen und Beschläge, auch wenn du nicht spielst.', prod: 'eisen', proStunde: [0, 30, 60, 100, 135, 180, 245, 330, 445, 600, 800],
    kosten: { 1: { holz: 150, lehm: 80 }, 2: { holz: 300, lehm: 200 }, 3: { holz: 800, lehm: 600, eisen: 150 } }, zeit: { 1: 2, 2: 4, 3: 20 } },
  vorratshaus:   { name: 'Vorratshaus', was: 'So viel passt von jedem Rohstoff in dein Lager.', lager: [800, 1000, 2500, 5000, 7500, 11000, 16000, 22000, 30000, 38000, 45000],
    gold: [300, 500, 1500, 4000, 5500, 7500, 10000, 14000, 20000, 28000, 40000],
    kosten: { 1: { holz: 150, lehm: 100 }, 2: { holz: 400, lehm: 300, eisen: 50 }, 3: { holz: 1200, lehm: 900, eisen: 250 } }, zeit: { 1: 2, 2: 5, 3: 25 } },
  schmiede:      { name: 'Schmiede', was: 'Macht aus Eisen Stahl: deine Krieger schlagen fester.', schaden: [0, 0, 0.1, 0.2, 0.24, 0.28, 0.32, 0.36, 0.4, 0.45, 0.5],
    kosten: { 1: { holz: 250, lehm: 150, eisen: 50 }, 2: { holz: 300, lehm: 200, eisen: 300 }, 3: { holz: 800, lehm: 600, eisen: 900 } }, zeit: { 1: 3, 2: 6, 3: 30 } },
  // seit 8.12.: mehr Plätze im Langschiff (so viele, wie diese Krieger brauchen; ohne eigene Aufstellung kommen genau sie mit)
  trainingsplatz: { name: 'Trainingsplatz', was: 'Mehr Plätze für Krieger je Raubzug, und sie halten mehr aus.', leben: [0, 0, 0.05, 0.1, 0.12, 0.14, 0.16, 0.18, 0.2, 0.22, 0.25],
    truppe: [{}, {}, { axt: 2, bogen: 1 }, { axt: 4, bogen: 2, schild: 1 },
      { axt: 5, bogen: 3, schild: 1 }, { axt: 6, bogen: 3, schild: 1 }, { axt: 6, bogen: 3, schild: 2 }, { axt: 8, bogen: 3, schild: 2 },
      { axt: 8, bogen: 5, schild: 2 }, { axt: 9, bogen: 5, schild: 2 }, { axt: 9, bogen: 5, schild: 3 }],   // 22 → 34 Plätze
    kosten: { 1: { holz: 250, lehm: 100, eisen: 50 }, 2: { holz: 400, lehm: 250, eisen: 200 }, 3: { holz: 1000, lehm: 700, eisen: 600 } }, zeit: { 1: 3, 2: 6, 3: 30 } },
  wachturm:      { name: 'Wachtürme', was: 'Bis zu zwei Türme, ab Stufe 6 drei, frei aufzustellen. Ihre Schützen schießen auf Angreifer.',
    pfeil: TURM_SCHADEN,
    kosten: { 1: { holz: 200, lehm: 50, eisen: 30 }, 2: { holz: 600, lehm: 200, eisen: 200 }, 3: { holz: 1000, lehm: 1400, eisen: 500 } }, zeit: { 1: 2, 2: 6, 3: 30 } },
  // Verteidigungen (seit 26.12., Wunsch des Users; Zahlen ein Vorschlag). ab: so weit muss das Langhaus für den ersten Bau sein
  falle:         { name: 'Fallgruben', was: 'Angreifer sehen sie nicht. Wer hineinläuft, wird verletzt und steckt kurz fest. Danach musst du sie wieder scharf machen.', ab: 2, wehr: WEHR_SCHADEN.falle,
    kosten: { 1: { holz: 200, eisen: 50 }, 2: { holz: 400, lehm: 100, eisen: 150 }, 3: { holz: 900, lehm: 300, eisen: 400 } }, zeit: { 1: 2, 2: 5, 3: 25 } },
  speerschleuder: { name: 'Speerschleuder', was: 'Schießt weit und hart auf den stärksten Krieger in Reichweite. Ab Stufe 6 darfst du zwei aufstellen.', ab: 3, wehr: WEHR_SCHADEN.speerschleuder,
    kosten: { 1: { holz: 500, lehm: 150, eisen: 300 }, 2: { holz: 800, lehm: 300, eisen: 500 }, 3: { holz: 1300, lehm: 600, eisen: 900 } }, zeit: { 1: 5, 2: 10, 3: 35 } },
  katapult:      { name: 'Katapult', was: 'Wirft Steine, die alle Krieger im Umkreis treffen, aber nicht direkt neben sich. Ab Stufe 6 darfst du zwei aufstellen.', ab: 4, wehr: WEHR_SCHADEN.katapult,
    kosten: { 1: { holz: 1000, lehm: 500, eisen: 400 }, 2: { holz: 1400, lehm: 800, eisen: 600 }, 3: { holz: 2000, lehm: 1200, eisen: 900 } }, zeit: { 1: 10, 2: 20, 3: 45 } },
  pechkessel:    { name: 'Pechkessel', was: 'Verbrennt alle Krieger, die nah dabei stehen. Stell ihn dicht an die Mauer. Ab Stufe 6 darfst du drei aufstellen.', ab: 5, wehr: WEHR_SCHADEN.pechkessel,
    kosten: { 1: { holz: 600, lehm: 800, eisen: 600 }, 2: { holz: 900, lehm: 1200, eisen: 900 }, 3: { holz: 1300, lehm: 1700, eisen: 1300 } }, zeit: { 1: 10, 2: 20, 3: 45 } },
  palisade:      { name: 'Palisade', was: 'Die Mauer um dein Dorf. Sie hält Angreifer auf.',
    mauerLeben: MAUER_LEBEN,
    kosten: { 2: { holz: 500, lehm: 300, eisen: 100 }, 3: { holz: 900, lehm: 1200, eisen: 300 } }, zeit: { 2: 5, 3: 25 } },
  werft:         { name: 'Werft', was: 'Größere Langschiffe: der Kriegsschrei des Anführers hält länger.', schrei: [6, 6, 7, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    kosten: { 1: { holz: 300, lehm: 50, eisen: 50 }, 2: { holz: 700, lehm: 150, eisen: 200 }, 3: { holz: 1600, lehm: 400, eisen: 600 } }, zeit: { 1: 4, 2: 8, 3: 35 } },
  // Methalle (seit 5.12., Wirkung ein Vorschlag, der User kann umentscheiden): Feste nach dem Raubzug, mehr Beute
  methalle:      { name: 'Methalle', was: 'Hier wird nach dem Raubzug gefeiert: deine Krieger bringen mehr Beute heim.', beute: [0, 0.1, 0.2, 0.3, 0.34, 0.38, 0.42, 0.46, 0.5, 0.55, 0.6],
    kosten: { 1: { holz: 300, lehm: 100, eisen: 50 }, 2: { holz: 700, lehm: 300, eisen: 150 }, 3: { holz: 1600, lehm: 800, eisen: 500 } }, zeit: { 1: 4, 2: 8, 3: 35 } },
  // Kaserne (seit 8.12., Wunsch des Users): bildet neue Krieger aus. krieger[stufe] = was auf dieser Stufe dazukommt
  kaserne:       { name: 'Kaserne', was: 'Hier lernen neue Krieger das Kämpfen. Ab Stufe 4 werden sie mit jeder Stufe stärker.',
    krieger: [[], ['berserker'], ['speer', 'schildmaid'], ['seherin'], ['reiter']],
    staerke: [1, 1, 1, 1, 1.05, 1.1, 1.15, 1.2, 1.25, 1.3, 1.35],   // Leben und Schaden dieser vier Krieger (seit 22.12.)
    kosten: { 1: { holz: 300, lehm: 150, eisen: 80 }, 2: { holz: 600, lehm: 400, eisen: 300 }, 3: { holz: 1400, lehm: 900, eisen: 800 } }, zeit: { 1: 4, 2: 10, 3: 35 } },
};
// Stufe 4 bis 10 (seit 22.12.): jede kostet 1,5-mal so viel wie die vorige, Bauzeit für alle gleich (Minuten)
const JE_STUFE = 1.5, ZEIT_AB_4 = { 4: 120, 5: 240, 6: 480, 7: 960, 8: 1440, 9: 2160, 10: 2880 };
const rund = v => { const s = v < 1000 ? 10 : v < 3000 ? 50 : 100; return Math.round(v / s) * s; };
for (const g of Object.values(DORF_GEBAEUDE)) for (let s = 4; s <= MAX_STUFE; s++) {
  g.kosten[s] = Object.fromEntries(Object.entries(g.kosten[3]).map(([r, n]) => [r, rund(n * JE_STUFE ** (s - 3))])); g.zeit[s] = ZEIT_AB_4[s]; }
// Der allererste Bau kostet zusätzlich Gold, der Ausbau nie (seit 22.12., Wunsch des Users; Höhe ein Vorschlag). Die vier
// Ersten Schritte zusammen genau das Startgold (50).
export const ERSTBAU_GOLD = { holzfaeller: 10, lehmgrube: 10, eisenmine: 10, vorratshaus: 20, wachturm: 20, falle: 20, speerschleuder: 40, katapult: 60, pechkessel: 60, trainingsplatz: 40, schmiede: 40, kaserne: 60, werft: 60, methalle: 80 };
for (const [g, n] of Object.entries(ERSTBAU_GOLD)) DORF_GEBAEUDE[g].kosten[1].gold = n;
export const LAGER_STUNDEN = 6;                       // so lange sammelt ein Gebäude, bevor sein eigenes Lager voll ist
export const GOLD_JE_MINUTE = 2, GOLD_JE_STUNDE = 40;   // Bau sofort fertig: 2 Gold je Minute, was über eine Stunde hinausgeht 40 Gold je Stunde

// Stufe 0 = noch nicht gebaut (seit 1.12.: ein neues Dorf beginnt leer, nur das Langhaus steht; die Palisade hat von
// Anfang an Stufe 1, ihre Stücke kauft man einzeln). orte: wo was steht (js/dorfplan.js).
export function neuerSpielstand(jetzt) {
  return { v: 3, zeit: jetzt, roh: { holz: 500, lehm: 400, eisen: 150, gold: 50 },
    stufe: Object.fromEntries(Object.keys(DORF_GEBAEUDE).map(k => [k, k === 'langhaus' || k === 'palisade' ? 1 : 0])),
    voll: { holzfaeller: 0, lehmgrube: 0, eisenmine: 0 },     // was in den Gebäuden schon bereit liegt
    bau: null, raubzuege: 0, orte: startOrte(), schritte: Object.fromEntries(ERSTE_SCHRITTE.map(s => [s.geb, false])), karte: { runen: {} }, aufgaben: null, landMin: 0 };
}
// Spielstand aus dem Speicher: ältere Fassungen ergänzen. Vor dem 1.12. gab es keine Orte, alle Gebäude standen fest
// und hatten mindestens Stufe 1: die bleiben so stehen, wie der User sie kennt.
export function ergaenze(stand) {
  const alt = !Array.isArray(stand.orte);
  for (const k of Object.keys(DORF_GEBAEUDE)) stand.stufe[k] ??= alt && k !== 'methalle' && k !== 'kaserne' && !DORF_GEBAEUDE[k].wehr ? 1 : 0;   // Methalle (5.12.) und Kaserne (8.12.) standen nie fest
  if (alt) stand.orte = alteOrte();
  if (!alt && (stand.v ?? 0) < 3) stand.orte = stand.orte.map(rasterOrt);   // seit 2.12. auf Feldern (Drehung 90°)
  stand.voll ??= { holzfaeller: 0, lehmgrube: 0, eisenmine: 0 }; stand.v = 3;
  stand.landMin ??= 80;   // Dörfer von vor dem 26.12. behalten ihre 80 × 80 Felder
  // Vorratshaus-Platz seit 11.12. 8 statt 6 m: stößt es jetzt an einen Nachbarn, rückt es auf den nächsten freien Platz
  stand.orte = stand.orte.map(o => { if (o.art !== 'vorratshaus') return o; const rest = stand.orte.filter(q => q !== o);
    if (passt(rest, o).ok) return o; const f = freierPlatz(rest, o.art, o.x, o.z, o.r, landFuer(stand)); return f ? { ...f, id: o.id } : o; });
  // seit 24.12. hat jedes Mauerstück seine eigene Stufe: bisherige behalten die der ganzen Mauer
  for (const o of stand.orte) if (o.art === 'palisade' && !Number.isInteger(o.s)) o.s = stueckStufe(stand, o);
  // Erste Schritte (seit 2.12.): alte Dörfer haben alles schon gebaut, dort gibt es kein Gold geschenkt
  stand.schritte ??= Object.fromEntries(ERSTE_SCHRITTE.map(s => [s.geb, alt]));
  stand.karte ??= { runen: {} }; stand.aufgaben ??= null;   // seit 5.12.
  if (!stand.wild) { stand.wild = { liste: [], naechster: (stand.zeit ?? 0) + WILD_STUNDEN * 3600000, nr: 0, seed: Math.floor((stand.zeit ?? 0) / 1000) % 1e9 }; for (let i = 0; i < WILD_START; i++) wachse(stand); }
  // Krieger (seit 25.12.): wer schon ein Dorf hat, beginnt mit voller Truppe und seiner jetzigen Dorfwache
  stand.krieger ??= { stufen: {}, bau: null, fertig: ohneAnfuehrer(aufstellung(stand)), wache: { ...(stand.wache ?? {}) }, reihe: [] };
  return stand;
}
// Geführter Start (seit 2.12., vom User gewählt): erst Holzfällerlager, Lehmgrube, Eisenmine, Vorratshaus bauen; jeder
// Schritt gibt einmal Gold. Ohne Vorratshaus kein Raubzug, sonst geht Beute über die kleine Lagergrenze verloren.
export const ERSTE_SCHRITTE = [{ geb: 'holzfaeller', lohn: { gold: 20 } }, { geb: 'lehmgrube', lohn: { gold: 20 } }, { geb: 'eisenmine', lohn: { gold: 20 } }, { geb: 'vorratshaus', lohn: { gold: 40 } }];
export function ersteSchritte(stand) {
  return ERSTE_SCHRITTE.map(s => ({ ...s, name: DORF_GEBAEUDE[s.geb].name, fertig: stand.stufe[s.geb] >= 1, abgeholt: !!stand.schritte?.[s.geb] }));
}
export function holeLohn(stand, geb) {
  const s = ersteSchritte(stand).find(e => e.geb === geb); if (!s || !s.fertig || s.abgeholt) return false;
  for (const r of ROHSTOFFE) stand.roh[r] = Math.min(Math.max(stand.roh[r], lagerGrenze(stand, r)), stand.roh[r] + (s.lohn[r] ?? 0));
  stand.schritte[geb] = true; return true;
}
export const raubzugFrei = stand => stand.stufe.vorratshaus >= 1;
// Level des Spielers (seit 6.12., Vorschlag): Summe aller Gebäude-Stufen, mindestens 1 (neu 1, alles auf Stufe 3 = 35, alles auf Stufe 10 = 119)
export const dorfLevel = stand => Math.max(1, Object.keys(DORF_GEBAEUDE).reduce((n, g) => n + (DORF_GEBAEUDE[g].wehr ? 0 : stand.stufe?.[g] ?? 0), 0) - 1);   // ohne die Verteidigungen vom 26.12., damit Level und Gegner bleiben, wie sie waren. −1: die Palisade hat von Anfang an Stufe 1
// Reichen die Rohstoffe? '' oder der Grund
export function fehlt(stand, k) {
  const f = ROHSTOFFE.filter(r => (k[r] ?? 0) > stand.roh[r]);
  return f.length ? 'Es fehlt: ' + f.map(r => `${(k[r] - stand.roh[r]).toLocaleString('de')} ${ROH_NAME[r]}`).join(', ') : '';
}
export function bezahle(stand, k) { if (fehlt(stand, k)) return false; for (const r of ROHSTOFFE) stand.roh[r] -= k[r] ?? 0; return true; }

// Grenzen des Lagers
export function lagerGrenze(stand, r) { const v = DORF_GEBAEUDE.vorratshaus, s = stand.stufe.vorratshaus; return r === 'gold' ? v.gold[s] : v.lager[s]; }
export function eigenesLager(stand, geb) { const g = DORF_GEBAEUDE[geb]; return Math.round(g.proStunde[stand.stufe[geb]] * LAGER_STUNDEN); }

// Zeit vorrücken: Gebäude sammeln, ein fertiger Bau wird abgeschlossen (bis dahin mit der alten Stufe)
export function aktualisiere(stand, jetzt) {
  const schritt = bis => { const h = Math.max(0, bis - stand.zeit) / 3600000;
    for (const geb of Object.keys(stand.voll)) { const g = DORF_GEBAEUDE[geb];
      stand.voll[geb] = Math.min(eigenesLager(stand, geb), stand.voll[geb] + g.proStunde[stand.stufe[geb]] * h); }
    stand.zeit = Math.max(stand.zeit, bis); };
  // seit 15.12. mehrere Bauarbeiter: jeder fertige Bau wird der Reihe nach abgeschlossen (bis dahin die alte Stufe)
  for (;;) { const b = baustellen(stand).filter(x => x.bis <= jetzt).sort((a, c) => a.bis - c.bis)[0]; if (!b) break;
    schritt(b.bis); entferneBau(stand, b);
    if (b.geb !== 'palisade') { const vorher = landFuer(stand); stand.stufe[b.geb] = b.stufe;
      if (b.geb === 'langhaus' && stand.wild && landFuer(stand).n > vorher.n) for (let i = 0; i < WILD_LAND && stand.wild.liste.length < WILD_MAX; i++) wachse(stand, vorher);   // auf neuem Land stehen schon ein paar Bäume
      continue; }
    // Bau der ganzen Mauer (nur noch aus Apps vor Regeln 7): hebt alle Stücke an, die darunter liegen
    stand.stufe.palisade = Math.max(stand.stufe.palisade, b.stufe); for (const o of stand.orte ?? []) if (o.art === 'palisade') o.s = Math.max(stueckStufe(stand, o), b.stufe); }
  schritt(jetzt); lassWachsen(stand, jetzt); kriegerFertig(stand, jetzt);
  return stand;
}

// ---------- Wildwuchs (seit 26.12., Wunsch des Users: „bäume etc entfernen können. wachsen aber an freien flächen nach“; Zahlen ein Vorschlag) ----------
// stand.wild = { liste: [{ id, art: 'kiefer' | 'felsen', x, z, r }], naechster, nr, seed }, getrennt von stand.orte: gekaufter oder selbst
// gesetzter Schmuck zählt nicht mit. Zufall nur aus seed und nr, darum rechnen Handy und Server dasselbe.
export const WILD_STUNDEN = 8, WILD_MAX = 12, WILD_START = 6, WILD_LAND = 3;
export const WILD_LOHN = { kiefer: { holz: 40 }, felsen: { lehm: 40, eisen: 10 } };
// Darf hier etwas wachsen? Zwei Felder Abstand zu allem, nicht vor dem Tor, nicht auf Dorfplatz und Wegen, nicht am Ufer
function wildFrei(orte, o, land) {
  if (!passt(orte, o, land).ok || o.z > land.kueste - 6) return false;
  const p = dorfplatz(orte), [x0, x1, z0, z1] = ausmass(o); if (Math.hypot(o.x - p.x, o.z - p.z) < 9) return false;
  for (const a of orte) { const [a0, a1, b0, b1] = ausmass(a), r = a.art === 'tor' ? 6 : 2; if (x0 - r < a1 && a0 < x1 + r && z0 - r < b1 && b0 < z1 + r) return false;
    const b = BAUARTEN[a.art]; if (!b || (b.schmuck && a.art !== 'huette' && a.art !== 'fischerhuette') || a.art === 'palisade') continue;
    const dx = a.x - p.x, dz = a.z - p.z, t = Math.max(0, Math.min(1, ((o.x - p.x) * dx + (o.z - p.z) * dz) / (dx * dx + dz * dz || 1)));   // Weg vom Dorfplatz zum Gebäude
    if (Math.hypot(o.x - p.x - dx * t, o.z - p.z - dz * t) < 3) return false; }
  return true;
}
// Ein Stück wachsen lassen; ausser: nur außerhalb dieses Lands (für neu gewonnenes Land). Findet sich kein Platz, wächst nichts.
function wachse(stand, ausser = null) {
  const w = stand.wild, land = landFuer(stand), rnd = mulberry32((w.seed + w.nr * 7919) | 0), art = rnd() < 0.25 ? 'felsen' : 'kiefer', alle = hindernisse(stand); w.nr++;
  for (let i = 0; i < 40; i++) {
    const o = rasterOrt({ id: 'wild' + w.nr, art, x: land.x0 + rnd() * land.n, z: land.z0 + rnd() * land.n, r: Math.floor(rnd() * 4) * 90 });
    if (ausser && o.x > ausser.x0 && o.x < ausser.x1 && o.z > ausser.z0) continue;
    if (wildFrei(alle, o, land)) { w.liste.push({ id: o.id, art, x: o.x, z: o.z, r: o.r }); return true; } }
  return false;
}
// Alle WILD_STUNDEN ein Stück, höchstens WILD_MAX zugleich. Verpasste Zeit wird nachgeholt.
export function lassWachsen(stand, jetzt) {
  const w = stand.wild; if (!w) return;
  const H = WILD_STUNDEN * 3600000;
  while (w.naechster <= jetzt && w.liste.length < WILD_MAX) { wachse(stand); w.naechster += H; if (w.naechster < jetzt - WILD_MAX * H) w.naechster = jetzt - WILD_MAX * H; }
  if (w.liste.length >= WILD_MAX) w.naechster = Math.max(w.naechster, jetzt + H);   // voll: erst nach dem Wegräumen zählt die Zeit wieder
}
// Wegräumen: weg ist es sofort, der Lohn geht ins Lager, soweit er passt. Gibt { art, da } oder null.
export function raeume(stand, id) {
  const w = stand.wild, o = w?.liste.find(q => q.id === id); if (!o) return null;
  w.liste = w.liste.filter(q => q !== o); const da = {};
  for (const [r, n] of Object.entries(WILD_LOHN[o.art])) { const v = Math.max(0, Math.min(n, lagerGrenze(stand, r) - stand.roh[r])); stand.roh[r] += v; da[r] = v; }
  return { art: o.art, da };
}

// Einsammeln: aus dem Gebäude ins Lager, soweit es passt; der Rest bleibt im Gebäude
export function sammle(stand, geb) {
  const r = DORF_GEBAEUDE[geb].prod, frei = lagerGrenze(stand, r) - stand.roh[r], n = Math.max(0, Math.min(Math.floor(stand.voll[geb]), frei));
  stand.roh[r] += n; stand.voll[geb] -= n; return n;
}

export function kosten(geb, stufe) { return DORF_GEBAEUDE[geb].kosten[stufe] ?? null; }
// Was der Bau auf diese Stufe hier und jetzt kostet. Damit niemand steckenbleibt: Die Ersten Schritte kosten höchstens das Gold,
// das da ist (ohne Vorratshaus kein Raubzug, ohne Raubzug kein Gold). ohneGold: App-Fassungen vor Regeln 5 kennen das Gold nicht.
export function preisFuer(stand, geb, stufe) {
  const k = kosten(geb, stufe); if (!k?.gold) return k;
  const gold = stand.ohneGold ? 0 : ERSTE_SCHRITTE.some(s => s.geb === geb) ? Math.min(k.gold, Math.max(0, Math.floor(stand.roh.gold))) : k.gold;
  return { ...k, gold };
}
// Fehlende Rohstoffe mit Gold auffüllen (seit 22.12., vom User bestätigt; Kurs ein Vorschlag: so viel gibt es für 1 Gold)
export const FUER_1_GOLD = { holz: 10, lehm: 8, eisen: 4 };
// { fehlt: { holz: n … }, gold } oder null, wenn nichts zum Auffüllen fehlt. gold = Preis fürs Auffüllen (ohne das Gold für den Bau)
export function fuellPreis(stand, k) {
  const f = {}; let g = 0;
  for (const r of Object.keys(FUER_1_GOLD)) { const n = Math.ceil((k?.[r] ?? 0) - stand.roh[r]); if (n > 0) { f[r] = n; g += n / FUER_1_GOLD[r]; } }
  return Object.keys(f).length ? { fehlt: f, gold: Math.ceil(g - 1e-9) } : null;
}
// Auffüllen geht nur, wenn danach auch das Gold für den Bau selbst noch da ist
export const kannFuellen = (stand, k) => { const f = fuellPreis(stand, k); return !!f && stand.roh.gold >= f.gold + (k.gold ?? 0); };
export function fuelleAuf(stand, k) {
  if (!kannFuellen(stand, k)) return false;
  const f = fuellPreis(stand, k); stand.roh.gold -= f.gold; for (const [r, n] of Object.entries(f.fehlt)) stand.roh[r] += n; return true;
}
// Kann man verbessern? { ok, grund, roh } (roh: es scheitert nur an den Kosten)
export function kannVerbessern(stand, geb) {
  const s = stand.stufe[geb], ziel = s + 1;
  if (s >= MAX_STUFE) return { ok: false, grund: 'Höchste Stufe erreicht' };
  if (imBau(stand, geb)) return { ok: false, grund: 'Wird schon gebaut' };
  if (baustellen(stand).length >= arbeiter(stand)) return arbeiter(stand) === 1
    ? { ok: false, grund: `Es wird schon gebaut: ${DORF_GEBAEUDE[stand.bau.geb].name}` } : { ok: false, grund: 'Alle Bauarbeiter sind beschäftigt' };
  if (geb !== 'langhaus' && ziel > stand.stufe.langhaus + 1) return { ok: false, grund: `Zuerst das Langhaus auf Stufe ${ziel - 1} bringen` };
  const ab = DORF_GEBAEUDE[geb].ab; if (ab && stand.stufe.langhaus < ab) return { ok: false, grund: `Zuerst das Langhaus auf Stufe ${ab} bringen` };
  const grund = fehlt(stand, preisFuer(stand, geb, ziel));
  return { ok: !grund, grund, roh: !!grund };
}
// Ein einzelnes Mauerstück (seit 24.12.): sofort fertig, ohne Bauarbeiter. Preis = 1/25 des früheren Preises für die ganze Mauer, auf 5 gerundet (Vorschlag)
export const mauerPreis = stufe => { const k = kosten('palisade', stufe); return k && Object.fromEntries(Object.entries(k).filter(([, n]) => n > 0).map(([r, n]) => [r, Math.ceil(n / 25 / 5) * 5])); };
export function kannMauer(stand, o) {
  const ziel = stueckStufe(stand, o) + 1;
  if (ziel > MAX_STUFE) return { ok: false, grund: 'Höchste Stufe erreicht' };
  if (ziel > stand.stufe.langhaus + 1) return { ok: false, grund: `Zuerst das Langhaus auf Stufe ${ziel - 1} bringen` };
  const grund = fehlt(stand, mauerPreis(ziel)); return { ok: !grund, grund, roh: !!grund };
}
export function verbessereMauer(stand, o) {
  if (!kannMauer(stand, o).ok) return false;
  const ziel = stueckStufe(stand, o) + 1; if (!bezahle(stand, mauerPreis(ziel))) return false;
  o.s = ziel; stand.stufe.palisade = Math.max(stand.stufe.palisade, ziel); return true;
}
// Ausgelöste Fallgruben wieder scharf machen (seit 26.12.): Preis je Stück in Holz. id: nur diese, sonst alle, so weit das Holz reicht. Gibt die Anzahl zurück.
export const scharfPreis = stand => ({ holz: 20 + 10 * Math.max(1, stand.stufe?.falle ?? 1) });
export const ausgeloeste = stand => (stand.orte ?? []).filter(o => o.art === 'falle' && o.aus);
export function machScharf(stand, id = null) {
  let n = 0; for (const o of ausgeloeste(stand)) { if (id && o.id !== id) continue; if (!bezahle(stand, scharfPreis(stand))) break; delete o.aus; n++; }
  return n;
}
// Nach einem Überfall: diese Fallgruben haben ausgelöst
export function loeseAus(stand, ids) { let n = 0; for (const o of stand.orte ?? []) if (o.art === 'falle' && !o.aus && ids?.includes(o.id)) { o.aus = true; n++; } return n; }
export const ausgeloestIn = kampf => kampf.bauten.filter(b => b.typ === 'falle' && b.aus && b.id).map(b => b.id);
export function verbessere(stand, geb, jetzt) {
  if (!kannVerbessern(stand, geb).ok) return false;
  aktualisiere(stand, jetzt);
  const ziel = stand.stufe[geb] + 1, k = preisFuer(stand, geb, ziel);
  for (const r of ROHSTOFFE) stand.roh[r] -= k[r] ?? 0;
  const b = { geb, stufe: ziel, bis: jetzt + DORF_GEBAEUDE[geb].zeit[ziel] * MIN };
  if (!stand.bau) stand.bau = b; else (stand.neben ??= []).push(b);
  meldeAufgabe(stand, jetzt, 'bauen', 1);
  return true;
}
// Sofort fertig: ohne geb der erste Bau (stand.bau), sonst der Bau dieses Gebäudes
const sofortBau = (stand, geb) => geb ? imBau(stand, geb) : baustellen(stand)[0] ?? null;
export function goldFuerZeit(ms) { const m = Math.max(0, ms) / MIN; return Math.max(1, Math.ceil(Math.min(60, m) * GOLD_JE_MINUTE + Math.max(0, m - 60) / 60 * GOLD_JE_STUNDE)); }
export function goldFuerSofort(stand, jetzt, geb) { const b = sofortBau(stand, geb); return b ? goldFuerZeit(b.bis - jetzt) : 0; }
export function sofort(stand, jetzt, geb) {
  const b = sofortBau(stand, geb), g = goldFuerSofort(stand, jetzt, geb); if (!b || stand.roh.gold < g) return false;
  stand.roh.gold -= g; b.bis = jetzt; aktualisiere(stand, jetzt); return true;
}

// ---------- Bauarbeiter (seit 15.12., Wunsch des Users: zusätzliche Bauarbeiter) ----------
// Der erste Bau steht wie bisher in stand.bau, weitere in stand.neben. Der 2. Bauarbeiter kostet Gold (im Spiel
// erspielbar), der 3. kommt nur aus dem Shop (stand.arbeiter3, schreibt nur der Server nach einem geprüften Kauf).
export const ARBEITER2_GOLD = 1500;
export const baustellen = stand => [stand.bau, ...(stand.neben ?? [])].filter(Boolean);
export const imBau = (stand, geb) => baustellen(stand).find(b => b.geb === geb) ?? null;
export const arbeiter = stand => 1 + (stand.arbeiter2 ? 1 : 0) + (stand.arbeiter3 ? 1 : 0);
function entferneBau(stand, b) {
  if (stand.bau === b) { stand.bau = stand.neben?.shift() ?? null; } else stand.neben = (stand.neben ?? []).filter(x => x !== b);
  if (stand.neben && !stand.neben.length) delete stand.neben;
}
export function kaufeArbeiter2(stand) {
  if (stand.arbeiter2 || stand.roh.gold < ARBEITER2_GOLD) return false;
  stand.roh.gold -= ARBEITER2_GOLD; stand.arbeiter2 = true; return true;
}

// ---------- Shop mit echtem Geld (seit 15.12., Pakete vom User so gewählt) ----------
// Produkt-ID wie in App Store und Google Play → Inhalt. Gekauftes kommt immer ganz an, auch über die Lager-Grenze
// (danach sammelt und erbeutet man erst wieder, wenn Platz ist). Gutschrift nur über den Server nach geprüftem Kauf.
// Reihenfolge = Reihenfolge im Shop. preis = Vorschlag in Euro (der Store zeigt den echten Preis in Landeswährung).
export const SHOP = {
  'vikings.gold1':     { art: 'gold', inhalt: { gold: 100 }, preis: 0.99 },
  'vikings.gold2':     { art: 'gold', inhalt: { gold: 600 }, preis: 4.99 },
  'vikings.gold3':     { art: 'gold', inhalt: { gold: 1300 }, preis: 9.99 },
  'vikings.gold4':     { art: 'gold', inhalt: { gold: 3000 }, preis: 19.99 },
  'vikings.kiste1':    { art: 'kiste', inhalt: { holz: 1000, lehm: 800, eisen: 400 }, preis: 1.99 },
  'vikings.kiste2':    { art: 'kiste', inhalt: { holz: 3000, lehm: 2400, eisen: 1200 }, preis: 4.99 },
  'vikings.arbeiter3': { art: 'arbeiter', dauerhaft: true, preis: 9.99 },
};
export function schreibeGut(stand, produkt) {
  const p = SHOP[produkt]; if (!p) return false;
  if (p.art === 'arbeiter') { stand.arbeiter3 = true; return true; }
  for (const [r, n] of Object.entries(p.inhalt)) stand.roh[r] = (stand.roh[r] ?? 0) + n;
  return true;
}

// Was das Dorf dem Raubzug mitgibt
export function bonus(stand) {
  const s = stand.stufe, D = DORF_GEBAEUDE;
  return { schaden: 1 + D.schmiede.schaden[s.schmiede], leben: 1 + D.trainingsplatz.leben[s.trainingsplatz],
    truppe: D.trainingsplatz.truppe[s.trainingsplatz], schrei: D.werft.schrei[s.werft], kaserne: D.kaserne.staerke[s.kaserne ?? 0],
    ...(Object.keys(stand.krieger?.stufen ?? {}).length ? { stufen: { ...stand.krieger.stufen } } : null) };   // nur wenn etwas ausgebaut ist
}
// Kampfkraft (seit 22.12.): 3 bis 10, Mittel aus Schmiede, Trainingsplatz und Kaserne, Stufen bis 3 zählen als 3. Damit
// wachsen die Gegner der Karte mit (sim.js staerker). Rohstoff-Gebäude zählen nicht: sie machen es nicht schwerer.
// Seit 25.12. zählt auch der Ausbau der Krieger, die mitkommen (KRAFT_AUSBAU Punkte, wenn alle auf ihrer höchsten Stufe sind).
export const kampfkraft = stand => 3 + ['schmiede', 'trainingsplatz', 'kaserne'].reduce((n, g) => n + Math.max(0, (stand?.stufe?.[g] ?? 0) - 3), 0) / 3 + KRAFT_AUSBAU * ausbauAnteil(stand);
// ---------- Truppe selbst aufstellen (seit 8.12.) ----------
export const GRUND_KRIEGER = ['schild', 'axt', 'bogen'];
// Krieger, die das Dorf mitnehmen kann (Reihenfolge wie die Karten)
// Den Reiter gibt es erst mit Regeln 13: Ein Stand, den zuletzt ein älterer Server geschrieben hat, bekommt ihn nicht angeboten
// (der Server würde ihn abweisen). Ohne Nummer (Abbild eines Dorfs, Prüfung nur mit Stufen) gilt die Kaserne allein.
export const kenntReiter = stand => stand?.server === undefined || stand.server >= 13;
export function freieKrieger(stand) { const k = DORF_GEBAEUDE.kaserne.krieger, s = stand?.stufe?.kaserne ?? 0, alle = [...GRUND_KRIEGER, ...k.slice(1, s + 1).flat()];
  return kenntReiter(stand) ? alle : alle.filter(t => t !== 'reiter'); }
export const kriegerAb = typ => DORF_GEBAEUDE.kaserne.krieger.findIndex(l => l.includes(typ));   // ab welcher Kaserne-Stufe
export const plaetze = stand => GRUND_PLAETZE + plaetzeVon(DORF_GEBAEUDE.trainingsplatz.truppe[stand?.stufe?.trainingsplatz ?? 0]);
// ohne eigene Aufstellung: die bisherige Truppe samt Trainingsplatz-Kriegern
export const standardAufstellung = stand => truppeMit(TRUPPE, bonus(stand));
// die Truppe für den nächsten Raubzug: die eigene Aufstellung, falls gültig; neue Plätze (Trainingsplatz) füllen Axtkämpfer
export function aufstellung(stand) {
  const a = stand?.aufstellung; if (!a?.truppe) return standardAufstellung(stand);
  const frei = freieKrieger(stand), t = { anfuehrer: 1 };
  for (const [k, n] of Object.entries(a.truppe)) if (frei.includes(k) && n > 0) t[k] = Math.floor(n);
  const max = plaetze(stand), mehr = max - (a.max ?? max);
  if (mehr > 0) t.axt = (t.axt ?? 0) + Math.floor(mehr / EINHEITEN.axt.platz);
  if (plaetzeVon(t) > max) return standardAufstellung(stand);
  return t;
}
// eigene Aufstellung merken (ohne Anführer, der ist immer dabei); falsche Angaben werden abgewiesen
export function stelleAuf(stand, truppe) {
  const frei = freieKrieger(stand), t = {};
  for (const [k, n] of Object.entries(truppe ?? {})) { if (k === 'anfuehrer' || !(n > 0)) continue; if (!frei.includes(k)) return false; t[k] = Math.floor(n); }
  if (plaetzeVon(t) > plaetze(stand)) return false;
  stand.aufstellung = { truppe: t, max: plaetze(stand) }; return true;
}
// ---------- Dorfwache (seit 26.12., vom User gewählt: „Eigene Dorfwache aufstellen“) ----------
// Eine zweite Truppe nur für die Verteidigung, aus denselben Kriegern (ohne Anführer). Plätze nach Langhaus-Stufe (Vorschlag).
// Ohne eigene Dorfwache bleiben die einfachen Wachen (js/ziel.js WACHEN).
export const WACH_PLAETZE = [6, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16];
export const wachPlaetze = stand => WACH_PLAETZE[Math.max(0, Math.min(10, stand?.stufe?.langhaus ?? 1))];
export function pruefeWache(stand, truppe) {
  const frei = freieKrieger(stand), t = {};
  for (const [k, n] of Object.entries(truppe ?? {})) { if (!(n > 0)) continue; if (!frei.includes(k) || !Number.isFinite(+n)) return null; if (Math.floor(n) > 0) t[k] = Math.floor(n); }
  return Object.keys(t).length && plaetzeVon(t) <= wachPlaetze(stand) ? t : null;
}
export const wacheWunsch = stand => stand?.wache ? pruefeWache(stand, stand.wache) : null;
// Wer wirklich wacht: nur fertig Ausgebildete (fehlt stand.krieger.wache, z. B. im Abbild für andere Spieler, sind alle fertig)
export function dorfwache(stand) { const w = wacheWunsch(stand), da = stand?.krieger?.wache; if (!w || !da) return w;
  const t = {}; for (const [k, n] of Object.entries(w)) if (Math.min(n, da[k] ?? 0) > 0) t[k] = Math.min(n, da[k]); return Object.keys(t).length ? t : null; }
export function stelleWacheAuf(stand, truppe) { const t = pruefeWache(stand, truppe); if (!t) return false; stand.wache = t; return true; }

// ---------- Krieger ausbauen und ausbilden (seit 25.12., Wunsch des Users; Zahlen ein Vorschlag) ----------
// stand.krieger = { stufen: { typ: Stufe ab 2 }, bau: { typ, stufe, bis } | null, fertig: { typ: Anzahl } (Raubzug),
//   wache: { typ: Anzahl } (Dorfwache), reihe: [{ typ, art: 'truppe' | 'wache', bis }] }
// stand.aufstellung und stand.wache bleiben der Wunsch; in den Kampf geht nur, wer fertig ist. Der Anführer ist immer da.
const ohneAnfuehrer = t => Object.fromEntries(Object.entries(t).filter(([k, n]) => k !== 'anfuehrer' && n > 0));
export const kriegerStufe = (stand, typ) => Math.max(1, Math.min(AUSBAU[typ]?.max ?? 1, stand?.krieger?.stufen?.[typ] ?? 1));
// Ausbau: [Minuten, Holz, Lehm, Eisen] auf Stufe 2 … 10 (über 6 nur der Anführer)
const AUSBAU_PREIS = [null, null, [30, 500, 300, 300], [120, 1200, 700, 800], [360, 2800, 1700, 1900], [720, 6000, 3600, 4200], [1440, 12000, 7500, 8500],
  [1800, 14500, 9000, 10500], [2160, 17500, 11000, 12500], [2520, 21000, 13500, 15000], [2880, 25000, 16000, 18000]];
const AUSBAU_KASERNE = [0, 0, 1, 3, 5, 7, 9];
export const ausbauZeit = stufe => AUSBAU_PREIS[stufe][0];   // Minuten
export const ausbauKosten = stufe => { const [, holz, lehm, eisen] = AUSBAU_PREIS[stufe]; return { holz, lehm, eisen }; };
export const ausbauBraucht = (typ, stufe) => typ === 'anfuehrer' ? { geb: 'langhaus', stufe } : { geb: 'kaserne', stufe: AUSBAU_KASERNE[stufe] };
// Wie weit die Krieger, die mitkommen, ausgebaut sind: 0 (alle Stufe 1) bis 1, nach Plätzen gewichtet, der Anführer zählt wie 4 Plätze
export const KRAFT_AUSBAU = 5;   // gemessen: mit 3 zu leicht, mit 7 lohnt sich der Ausbau kaum
export function ausbauAnteil(stand) {
  if (!Object.keys(stand?.krieger?.stufen ?? {}).length) return 0;
  let summe = 0, alle = 0; for (const [k, n] of Object.entries(aufstellung(stand))) { const p = k === 'anfuehrer' ? 4 : n * EINHEITEN[k].platz; alle += p; summe += p * (kriegerStufe(stand, k) - 1) / (AUSBAU[k].max - 1); }
  return alle ? summe / alle : 0;
}
export function kannAusbauen(stand, typ) {
  if (!AUSBAU[typ]) return { ok: false, grund: 'Krieger nicht gefunden' };
  const s = kriegerStufe(stand, typ) + 1; if (s > AUSBAU[typ].max) return { ok: false, grund: 'Höchste Stufe erreicht' };
  if (typ !== 'anfuehrer' && !freieKrieger(stand).includes(typ)) return { ok: false, grund: `Kaserne Stufe ${kriegerAb(typ)}` };
  const b = ausbauBraucht(typ, s); if ((stand.stufe[b.geb] ?? 0) < b.stufe) return { ok: false, grund: `Braucht ${DORF_GEBAEUDE[b.geb].name} Stufe ${b.stufe}` };
  if (stand.krieger?.bau) return { ok: false, grund: 'Es wird schon ein anderer Krieger ausgebaut' };
  const f = fehlt(stand, ausbauKosten(s)); return f ? { ok: false, grund: f } : { ok: true, grund: '' };
}
export function baueKriegerAus(stand, typ, jetzt) {
  if (!kannAusbauen(stand, typ).ok) return false;
  const stufe = kriegerStufe(stand, typ) + 1; bezahle(stand, ausbauKosten(stufe));
  stand.krieger.bau = { typ, stufe, bis: jetzt + ausbauZeit(stufe) * MIN }; return true;
}
// Ausbildung: [Sekunden, Kosten]. Die Kaserne macht sie schneller (Stufe 10 doppelt so schnell), jede Ausbau-Stufe 25 % teurer.
const AUSBILDUNG = { axt: [20, { holz: 10 }], bogen: [20, { holz: 10, eisen: 1 }], speer: [25, { holz: 10, eisen: 3 }], schild: [40, { holz: 15, eisen: 5 }],
  berserker: [45, { holz: 15, eisen: 8 }], schildmaid: [45, { holz: 15, eisen: 8 }], seherin: [60, { holz: 15, lehm: 10 }], reiter: [60, { holz: 20, eisen: 10 }] };
export const ausbildungsZeit = (stand, typ) => Math.round(AUSBILDUNG[typ][0] / (1 + 0.1 * (stand.stufe.kaserne ?? 0)) * 1000);   // Millisekunden
export const ausbildungsPreis = (stand, typ) => Object.fromEntries(Object.entries(AUSBILDUNG[typ][1]).map(([r, n]) => [r, Math.round(n * (1 + 0.25 * (kriegerStufe(stand, typ) - 1)))]));
// Was zum Wunsch noch fehlt (Fertige und schon Bestellte zählen mit), als { typ: Anzahl }
export function fehlende(stand, art = 'truppe') {
  const wunsch = art === 'wache' ? wacheWunsch(stand) ?? {} : ohneAnfuehrer(aufstellung(stand)), da = stand.krieger[art === 'wache' ? 'wache' : 'fertig'], t = {};
  for (const [k, n] of Object.entries(wunsch)) { const f = n - (da[k] ?? 0) - stand.krieger.reihe.filter(r => r.typ === k && r.art === art).length; if (f > 0) t[k] = f; }
  return t;
}
export function kostenFuer(stand, liste) { const k = {}; for (const [typ, n] of Object.entries(liste)) for (const [r, m] of Object.entries(ausbildungsPreis(stand, typ))) k[r] = (k[r] ?? 0) + m * n; return k; }
export const zeitFuer = (stand, liste) => Object.entries(liste).reduce((s, [typ, n]) => s + ausbildungsZeit(stand, typ) * n, 0);
// Auffüllen: bestellt alles Fehlende, reihum je Art einen, soweit die Rohstoffe reichen. Gibt die Zahl der Bestellten zurück.
export function bildeAus(stand, jetzt, art = 'truppe') {
  const offen = fehlende(stand, art), reihe = stand.krieger.reihe; let zahl = 0;
  for (let weiter = true; weiter;) { weiter = false;
    for (const typ of Object.keys(offen)) { if (!(offen[typ] > 0) || !bezahle(stand, ausbildungsPreis(stand, typ))) continue;
      reihe.push({ typ, art, bis: Math.max(jetzt, reihe.at(-1)?.bis ?? 0) + ausbildungsZeit(stand, typ) }); offen[typ]--; zahl++; weiter = true; } }
  return zahl;
}
// Mit Gold sofort fertig: der Ausbau oder die ganze Reihe
export function goldFuerKrieger(stand, jetzt, was) { const k = stand.krieger, bis = was === 'ausbau' ? k.bau?.bis : k.reihe.at(-1)?.bis; return bis === undefined ? 0 : goldFuerZeit(bis - jetzt); }
export function sofortKrieger(stand, jetzt, was) {
  const g = goldFuerKrieger(stand, jetzt, was), k = stand.krieger; if (!g || stand.roh.gold < g) return false;
  stand.roh.gold -= g; if (was === 'ausbau') k.bau.bis = jetzt; else for (const r of k.reihe) r.bis = jetzt;
  kriegerFertig(stand, jetzt); return true;
}
function kriegerFertig(stand, jetzt) {
  const k = stand.krieger; if (!k) return;
  while (k.reihe.length && k.reihe[0].bis <= jetzt) { const { typ, art } = k.reihe.shift(), t = art === 'wache' ? k.wache : k.fertig; t[typ] = (t[typ] ?? 0) + 1; }
  if (k.bau && k.bau.bis <= jetzt) { k.stufen[k.bau.typ] = k.bau.stufe; k.bau = null; }
}
// Die Truppe, die jetzt losziehen kann: vom Wunsch nur, wer fertig ist, und immer der Anführer
export function bereiteTruppe(stand) {
  const w = aufstellung(stand), da = stand?.krieger?.fertig; if (!da) return w;
  const t = {}; for (const [k, n] of Object.entries(w)) { const m = k === 'anfuehrer' ? n : Math.min(n, da[k] ?? 0); if (m > 0) t[k] = m; } return t;
}
// Nach dem Kampf: wer abgesetzt wurde, ist weg (auch wer überlebt hat)
export function verbrauche(stand, eingesetzt) { const f = stand.krieger.fertig; for (const [k, n] of Object.entries(ohneAnfuehrer(eingesetzt))) { f[k] = Math.max(0, (f[k] ?? 0) - n); if (!f[k]) delete f[k]; } }

export function truppeMit(truppe, b) { const t = { ...truppe }; for (const [k, n] of Object.entries(b.truppe ?? {})) t[k] = (t[k] ?? 0) + n; return t; }

// Beute mit dem Zuschlag der Methalle (und dem Faktor des überfallenen Dorfs)
export function mehrBeute(stand, beute, faktor = 1) { const f = (1 + DORF_GEBAEUDE.methalle.beute[stand.stufe.methalle ?? 0]) * faktor;
  return Object.fromEntries(ROHSTOFFE.map(r => [r, Math.round((beute[r] ?? 0) * f)])); }
// Beute nach einem Raubzug ins Lager, soweit es passt; gibt zurück, was wirklich angekommen ist (Beute schon mit mehrBeute)
export function verbucheBeute(stand, beute) {
  const da = {}; for (const r of ROHSTOFFE) { const n = Math.max(0, Math.min(beute[r] ?? 0, lagerGrenze(stand, r) - stand.roh[r])); stand.roh[r] += n; da[r] = n; }
  stand.raubzuege++; return da;
}

// Was ein Gebäude auf einer Stufe bewirkt, als kurzer Text fürs Fenster im Dorf
export function wirkung(geb, s, landMin = 0) {
  const g = DORF_GEBAEUDE[geb];
  if (geb === 'langhaus') return `Andere Gebäude bis Stufe ${Math.min(MAX_STUFE, s + 1)}, ${landFelder(s, landMin)} × ${landFelder(s, landMin)} Felder Land, ${WACH_PLAETZE[s]} Plätze für die Dorfwache`;
  if (g.prod) return `${g.proStunde[s]} ${ROH_NAME[g.prod]} je Stunde, Platz für ${Math.round(g.proStunde[s] * LAGER_STUNDEN)}`;
  if (geb === 'vorratshaus') return `${g.lager[s].toLocaleString('de')} je Rohstoff, ${g.gold[s].toLocaleString('de')} Gold`;
  if (geb === 'schmiede') return s > 1 ? `+${Math.round(g.schaden[s] * 100)} % Schaden` : 'noch kein Stahl (Stufe 2: +10 % Schaden)';
  if (geb === 'trainingsplatz') { const n = GRUND_PLAETZE + plaetzeVon(g.truppe[s]); return `${n} Plätze für Krieger` + (s > 1 ? `, +${Math.round(g.leben[s] * 100)} % Leben` : ''); }
  if (geb === 'kaserne') { const neu = g.krieger.slice(1, s + 1).flat().map(k => EINHEITEN[k].name); return !neu.length ? 'noch keine neuen Krieger' : s > 3 ? `Alle Krieger, die neuen mit +${Math.round((g.staerke[s] - 1) * 100)} % Leben und Schaden` : neu.join(', '); }
  if (geb === 'werft') return `Kriegsschrei ${g.schrei[s].toLocaleString('de')} Sekunden`;
  if (geb === 'methalle') return s ? `+${Math.round(g.beute[s] * 100)} % Beute je Raubzug` : 'noch keine Feste';
  if (geb === 'wachturm') return `${g.pfeil[s]} Schaden je Pfeil`;
  if (geb === 'katapult') return `${g.wehr[s]} Schaden je Stein`;
  if (geb === 'speerschleuder') return `${g.wehr[s]} Schaden je Speer`;
  if (geb === 'pechkessel') return `${g.wehr[s]} Schaden alle ${BAUTEN.pechkessel.takt.toLocaleString('de')} Sekunden`;
  if (geb === 'falle') return `${g.wehr[s]} Schaden, hält ${BAUTEN.falle.halt.toLocaleString('de')} Sekunden fest`;
  if (geb === 'palisade') return `${g.mauerLeben[s]} Leben je Mauerstück` + (s === 1 ? ' (Holzpfähle)' : s === 2 ? ' (Pfähle auf Steinfundament)' : s === 3 ? ' (Steinmauer mit Pfählen)' : '');
  return '';
}

// ---------- Karte mit 6 Dörfern (seit 5.12.) ----------
// karte.runen[n] = beste Runen in Dorf n. Ein Dorf ist frei, wenn im vorigen mindestens 1 Rune geholt wurde.
export const dorfFrei = (stand, n) => n === 1 || (stand.karte?.runen?.[dorfVorher(n)] ?? 0) >= 1;
export const freieDoerfer = stand => DOERFER.filter((_, i) => dorfFrei(stand, i + 1)).length;
// Kapitel (seit 9.12.): Kapitel 2 „Eisküste“ wird mit einer Rune in Fürstenhof (Dorf 6) frei
export const kapitelFrei = (stand, k) => { const ab = KAPITEL[k - 1]?.ab; return k === 1 || (!!ab && (stand.karte?.runen?.[ab] ?? 0) >= 1); };

// ---------- Tagesaufgaben (seit 5.12.) ----------
// Jeden Tag 3 Aufgaben, aus der Tagesnummer gewählt (alle Spieler haben am selben Tag dieselben), Lohn 20–40 Gold.
export const AUFGABEN = {
  raubzug: { text: n => `${n} Raubzüge machen`, ziel: [2, 3] },
  turm:    { text: n => `${n} Wachtürme zerstören`, ziel: [2, 3, 4] },
  runen3:  { text: () => 'Ein Dorf mit 3 Runen überfallen', ziel: [1] },
  holz:    { text: n => `${n} Holz erbeuten`, ziel: [300, 500] },
  bauen:   { text: () => 'Ein Gebäude bauen oder verbessern', ziel: [1] },
  schrei:  { text: n => `${n}-mal den Kriegsschrei rufen`, ziel: [2] },
};
export const TAG = 24 * 60 * MIN;
export const tagNr = jetzt => Math.floor(jetzt / TAG);
export function tagesAufgaben(stand, jetzt) {
  const tag = tagNr(jetzt);
  if (stand.aufgaben?.tag !== tag) { const rnd = mulberry32(tag * 7919 + 13), ids = Object.keys(AUFGABEN), liste = [];
    while (liste.length < 3) { const id = ids.splice(Math.floor(rnd() * ids.length), 1)[0], z = AUFGABEN[id].ziel;
      liste.push({ id, ziel: z[Math.floor(rnd() * z.length)], lohn: 20 + Math.floor(rnd() * 21), stand: 0, abgeholt: false }); }
    stand.aufgaben = { tag, liste }; }
  return stand.aufgaben.liste.map(a => ({ ...a, text: AUFGABEN[a.id].text(a.ziel), fertig: a.stand >= a.ziel }));
}
export function meldeAufgabe(stand, jetzt, id, menge) {
  if (!(menge > 0)) return;
  tagesAufgaben(stand, jetzt); for (const a of stand.aufgaben.liste) if (a.id === id) a.stand = Math.min(a.ziel, a.stand + menge);
  wochenAufgaben(stand, jetzt); for (const a of stand.woche.liste) if (a.id === id) a.stand = Math.min(a.ziel, a.stand + menge);
}

// ---------- Wochenaufgaben (seit 9.12., Store-Plan: mehr Inhalt allein) ----------
// Jede Woche (ab Montag) 3 größere Aufgaben, aus der Wochennummer gewählt, Lohn 80–150 Gold plus Holz, Lehm und Eisen.
export const WOCHEN_AUFGABEN = {
  raubzug: { text: n => `${n} Raubzüge machen`, ziel: [8, 10] },
  sieg:    { text: n => `${n} Feldschlachten gewinnen`, ziel: [3, 4] },
  gegner:  { text: n => `${n} Gegner aus „Gegner suchen“ besiegen`, ziel: [3, 5] },
  bauen:   { text: n => `${n}-mal bauen oder verbessern`, ziel: [4, 6] },
  holz:    { text: n => `${n} Holz erbeuten`, ziel: [1500, 2500] },
  turm:    { text: n => `${n} Wachtürme zerstören`, ziel: [8, 12] },
  runen3:  { text: n => `${n} Dörfer mit 3 Runen überfallen`, ziel: [3, 5] },
};
export const WOCHE = 7 * TAG;
export const wocheNr = jetzt => Math.floor((jetzt + 3 * TAG) / WOCHE);   // 1.1.1970 war ein Donnerstag: so beginnt die Woche am Montag
export function wochenAufgaben(stand, jetzt) {
  const w = wocheNr(jetzt);
  if (stand.woche?.nr !== w) { const rnd = mulberry32(w * 104729 + 7), ids = Object.keys(WOCHEN_AUFGABEN), liste = [];
    while (liste.length < 3) { const id = ids.splice(Math.floor(rnd() * ids.length), 1)[0], z = WOCHEN_AUFGABEN[id].ziel, gold = 80 + 10 * Math.floor(rnd() * 8);
      liste.push({ id, ziel: z[Math.floor(rnd() * z.length)], lohn: { gold, holz: gold * 4, lehm: gold * 3, eisen: gold * 2 }, stand: 0, abgeholt: false }); }
    stand.woche = { nr: w, liste }; }
  return stand.woche.liste.map(a => ({ ...a, text: WOCHEN_AUFGABEN[a.id].text(a.ziel), fertig: a.stand >= a.ziel }));
}
export function holeWochenAufgabe(stand, jetzt, i) {
  const a = wochenAufgaben(stand, jetzt)[i]; if (!a || !a.fertig || a.abgeholt) return false;
  for (const [k, n] of Object.entries(a.lohn)) stand.roh[k] = Math.min(Math.max(stand.roh[k], lagerGrenze(stand, k)), stand.roh[k] + n);
  stand.woche.liste[i].abgeholt = true; return true;
}
export function holeAufgabe(stand, jetzt, i) {
  const a = tagesAufgaben(stand, jetzt)[i]; if (!a || !a.fertig || a.abgeholt) return false;
  stand.roh.gold = Math.min(Math.max(stand.roh.gold, lagerGrenze(stand, 'gold')), stand.roh.gold + a.lohn);
  stand.aufgaben.liste[i].abgeholt = true; return true;
}

// Nach dem Raubzug: Runen auf der Karte und Fortschritt der Aufgaben (Beute selbst: verbucheBeute)
export function meldeRaubzug(stand, jetzt, { dorf = 1, runen = 0, tuerme = 0, schreie = 0, holz = 0 }) {
  stand.karte ??= { runen: {} }; stand.karte.runen[dorf] = Math.max(stand.karte.runen[dorf] ?? 0, runen);
  meldeAufgabe(stand, jetzt, 'raubzug', 1); meldeAufgabe(stand, jetzt, 'turm', tuerme); meldeAufgabe(stand, jetzt, 'schrei', schreie);
  meldeAufgabe(stand, jetzt, 'holz', holz); if (runen === 3) meldeAufgabe(stand, jetzt, 'runen3', 1);
  if (dorf === 'spieler' && runen > 0) meldeAufgabe(stand, jetzt, 'gegner', 1);
}

// ---------- Feldschlachten (seit 8.12.) ----------
// karte.schlachten[n] = beste Runen in Schlacht n. Schlacht 1 ist mit dem Vorratshaus frei (wie der Raubzug), jede
// weitere mit mindestens 1 Rune in der vorigen. Lohn: beim ersten Sieg ganz, danach halb (wie Missionen im alten Spiel),
// mit dem Zuschlag der Methalle; Lagergrenze über verbucheBeute.
export const schlachtRunen = (stand, n) => stand.karte?.schlachten?.[n] ?? 0;
// Die erste Schlacht eines neuen Kapitels ist mit dem Kapitel frei (Schlacht 10 ist dafür zu schwer)
export const schlachtFrei = (stand, n) => { const k = SCHLACHTEN[n - 1]?.kapitel ?? 1, erste = (SCHLACHTEN[n - 2]?.kapitel ?? 1) !== k;
  return raubzugFrei(stand) && (n === 1 || (erste ? kapitelFrei(stand, k) : schlachtRunen(stand, n - 1) >= 1)); };
export function schlachtLohn(stand, beute, nr, runen) {
  if (!(runen > 0)) return Object.fromEntries(ROHSTOFFE.map(r => [r, 0]));
  const erst = schlachtRunen(stand, nr) === 0, voll = mehrBeute(stand, beute);
  return Object.fromEntries(ROHSTOFFE.map(r => [r, erst ? voll[r] : Math.round(voll[r] / 2)]));
}
export function meldeSchlacht(stand, jetzt, { nr = 1, runen = 0, schreie = 0, holz = 0 }) {
  stand.karte ??= { runen: {} }; stand.karte.schlachten ??= {};
  stand.karte.schlachten[nr] = Math.max(schlachtRunen(stand, nr), runen);
  meldeAufgabe(stand, jetzt, 'schrei', schreie); meldeAufgabe(stand, jetzt, 'holz', holz); if (runen > 0) meldeAufgabe(stand, jetzt, 'sieg', 1);
}
