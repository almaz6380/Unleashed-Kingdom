// Vikings – Regeln des Raubzugs.
// Reine Rechnung: kein Bild, keine Uhrzeit, Zufall nur aus der Startzahl. Gleiche Startzahl und gleiche Eingaben
// ergeben immer denselben Kampf (tests/sim.test.mjs prüft das). Darauf bauen später Kampfberichte und die Prüfung
// auf dem Server auf. In dieser Datei deshalb kein Math.random, kein Date, kein document, kein window.

export const DT = 1 / 30;            // fester Zeitschritt in Sekunden

// Alle Stellschrauben an einer Stelle
export const K = {
  BREITE: 40, TIEFE: 50,             // Feld in Metern: x von −20 bis 20, z von −25 (hinten) bis 25 (vorn, Wasser).
                                     // Seit 1.12. (Wunsch des Users): das Dorf mit Palisade in der Mitte, Angriff von allen Seiten
  STRAND: 5.5,                       // so tief ist der Strand am vorderen Rand
  ABSTAND: 2.5,                      // so weit vor der Palisade darf man frühestens absetzen
  ZEIT: 120,                         // Dauer eines Raubzugs in Sekunden
  SICHT: 5,                          // eigene Krieger greifen Wachen in diesem Umkreis zuerst an
  WACH_SICHT: 6.5, WACH_LEINE: 9,    // Wachen greifen an, was so nah kommt, und bleiben so nah an ihrem Posten
  SCHREI_RADIUS: 7, SCHREI_DAUER: 6, SCHREI_FAKTOR: 1.5,
  PFEIL_TEMPO: 16,                   // Meter je Sekunde
  SCHLAG_VERZUG: 0.25,               // so lange nach dem Ausholen sitzt ein Nahkampf-Treffer
  STREUUNG: 0.1,                     // Schaden schwankt um ±10 %
  UMWEG: 9,                          // so weit (Meter) geht ein Krieger zu einer offenen Stelle in der Mauer
  NEU_ZIELEN: 10,                    // alle so viele Schritte sucht sich jeder ein neues Ziel
  SCHLACHT_ZEIT: 180,                // Feldschlacht (seit 8.12.): Dauer in Sekunden
  FRONT: 3,                          // Feldschlacht: eigene Krieger nur in der eigenen Hälfte absetzen (z ab hier)
};

// Krieger. takt = Sekunden zwischen zwei Schlägen, reichweite = Abstand bis zum Rand des Ziels
export const EINHEITEN = {
  // Lauftempo seit 7.12. ×1,25 (Wunsch des Users: „Figuren könnten sich etwas schneller bewegen“), beide Seiten gleich
  // platz: so viele Plätze im Langschiff braucht der Krieger (seit 8.12., Truppe selbst aufstellen; Anführer ist immer dabei)
  schild:    { name: 'Schildträger', bild: '🛡️', leben: 190, tempo: 3.12, schaden: 7,  takt: 1.0, reichweite: 0.9, radius: 0.45, platz: 2 },
  axt:       { name: 'Axtkämpfer',   bild: '🪓', leben: 70,  tempo: 3.88, schaden: 14, takt: 0.9, reichweite: 0.9, radius: 0.4, platz: 1 },
  anfuehrer: { name: 'Anführer',     bild: '👑', leben: 260, tempo: 4, schaden: 30, takt: 0.8, reichweite: 1.1, radius: 0.5, schrei: true, platz: 0 },
  bogen:     { name: 'Bogenschütze', bild: '🏹', leben: 36,  tempo: 3.75, schaden: 10, takt: 1.1, reichweite: 6.0, radius: 0.35, fern: true, platz: 1 },
  // Neue Krieger aus der Kaserne (seit 8.12., Wunsch des Users; Werte sind ein Vorschlag)
  berserker: { name: 'Berserker',    bild: '🐻', leben: 95, tempo: 4.4, schaden: 20, takt: 0.8, reichweite: 0.9, radius: 0.42, platz: 2 },
  speer:     { name: 'Speerträger',  bild: '🔱', leben: 80,  tempo: 3.6, schaden: 13, takt: 1.0, reichweite: 1.8, radius: 0.4, platz: 1 },
  // pfeilfest: Türme und Schützen machen nur halben Schaden
  schildmaid: { name: 'Schildmaid',  bild: '⚔️', leben: 150, tempo: 3.6, schaden: 11, takt: 0.9, reichweite: 0.9, radius: 0.42, platz: 2, pfeilfest: true },
  // heilt: greift nie an, folgt den eigenen Kriegern und heilt alle takt Sekunden alle Eigenen im Umkreis reichweite
  seherin:   { name: 'Seherin',      bild: '🔮', leben: 60,  tempo: 3.4, schaden: 0, takt: 2.0, reichweite: 4, radius: 0.38, platz: 2, heilt: 15 },
  // Reiter (seit Regeln 13, Wunsch des Users; Werte ein Vorschlag): schnell, hält wenig aus. zuerst: reitet auf Schützen und
  // Türme los, solange einer näher als so viele Meter ist (js: sucheZiel), sonst wie alle anderen
  reiter:    { name: 'Reiter',       bild: '🐎', leben: 160, tempo: 6.4, schaden: 22, takt: 0.9, reichweite: 1.2, radius: 0.45, platz: 2, zuerst: 9 },
  wache:     { name: 'Dorfwache',    bild: '⚔️', leben: 90,  tempo: 3.5, schaden: 12, takt: 1.0, reichweite: 0.9, radius: 0.4 },
  // Gegner der späteren Dörfer (seit 5.12., Karte mit 6 Dörfern)
  feindbogen: { name: 'Feindlicher Bogenschütze', bild: '🏹', leben: 40, tempo: 3.5, schaden: 9, takt: 1.2, reichweite: 5.5, radius: 0.35, fern: true },
  hauptmann: { name: 'Hauptmann',    bild: '🗡️', leben: 240, tempo: 3.5, schaden: 18, takt: 1.0, reichweite: 1.0, radius: 0.45 },
  fuerst:    { name: 'Fürst',        bild: '👑', leben: 480, tempo: 3.62, schaden: 26, takt: 0.9, reichweite: 1.1, radius: 0.5 },
  // Gegner der Schnee-Schlachten (seit 8.12. abends, Wunsch des Users: „Draugr und Frostriese“; Werte ein Vorschlag)
  // Draugr: zäh und langsam, pfeilfest (Pfeile gehen durch die Knochen). Frostriese: Endgegner, langsam, seine Keule
  // trifft mit `wucht` auch alle, die näher als so viele Meter am Getroffenen stehen (halber Schaden)
  draugr:    { name: 'Draugr',       bild: '💀', leben: 100, tempo: 3.0, schaden: 12, takt: 1.1, reichweite: 0.9, radius: 0.4, pfeilfest: true },
  frostriese: { name: 'Frostriese',  bild: '🧊', leben: 1400, tempo: 2.9, schaden: 30, takt: 1.5, reichweite: 1.4, radius: 0.75, wucht: 1.8 },
  // Kapitel 3 „Drachenküste“ (seit 10.12., Wunsch des Users: Seeschlange und Drache; Werte ein Vorschlag)
  // Seeschlange: liegt fest im Meer vor dem Strand (fest = bewegt sich nie), Biss mit Schwanz-Wucht, taucht nach
  // `tauchen` [alle s, für s] unter; dann trifft sie niemand und sie greift nicht an.
  seeschlange: { name: 'Seeschlange', bild: '🐍', leben: 1600, tempo: 0, schaden: 34, takt: 1.6, reichweite: 3.2, radius: 1.4, wucht: 1.6, fest: true, tauchen: [12, 3] },
  // Drache: Endgegner der letzten Schlacht. Fliegt `flug.flug` s (dann treffen ihn nur Pfeile und Speere), speit am Ende
  // Feuer in einem Kegel (`lang` m, halber Öffnungswinkel `winkel`), landet und kämpft `flug.boden` s am Boden.
  drache:    { name: 'Drache',       bild: '🐉', leben: 3000, tempo: 3.4, schaden: 32, takt: 1.3, reichweite: 1.6, radius: 1.2,
    flug: { tempo: 6, flug: 5, boden: 4.5, feuer: 25, lang: 6, winkel: 0.5, abstand: 3 } },
};
// Krieger ausbauen (seit 25.12., Wunsch des Users: „jede kriegerart … nicht immer 1–10“, Stufenzahl und Werte ein Vorschlag).
// max: höchste Stufe; leben und schaden: Zuwachs je Stufe über 1 (bei der Seherin zählt schaden für das Heilen). Die Stufen
// stehen in bonus.stufen; fehlen sie (alte Apps, Computer-Wikinger), rechnet alles genau wie vorher.
export const AUSBAU = {
  anfuehrer:  { max: 10, leben: 0.1,  schaden: 0.07 },
  schild:     { max: 6,  leben: 0.12, schaden: 0.06 },
  axt:        { max: 6,  leben: 0.1,  schaden: 0.1 },
  bogen:      { max: 6,  leben: 0.06, schaden: 0.1 },
  berserker:  { max: 5,  leben: 0.06, schaden: 0.1 },
  speer:      { max: 5,  leben: 0.08, schaden: 0.1 },
  schildmaid: { max: 5,  leben: 0.12, schaden: 0.07 },
  seherin:    { max: 4,  leben: 0.1,  schaden: 0.2 },
  reiter:     { max: 5,  leben: 0.08, schaden: 0.1 },
};
// Faktoren für Leben und Schaden (Heilen) eines eigenen Kriegers: Gebäude, Kaserne und Ausbau zusammen. Einzige Quelle für
// Kampf, Dorfwache (js/ziel.js) und die Anzeige im Fenster „Truppe“.
export function staerkeVon(typ, bonus = {}) {
  const k = AUS_KASERNE.has(typ) ? bonus.kaserne ?? 1 : 1, a = AUSBAU[typ], n = a ? Math.max(0, Math.min(a.max, bonus.stufen?.[typ] ?? 1) - 1) : 0;
  return { leben: (bonus.leben ?? 1) * k * (1 + (n ? a.leben * n : 0)), schaden: (bonus.schaden ?? 1) * k * (1 + (n ? a.schaden * n : 0)), heilt: k * (1 + (n ? a.schaden * n : 0)) };
}
// Leben eines eigenen Kriegers. Reihenfolge der Malnehmen wie vor dem 25.12., sonst rundet es für alte Apps einmal anders.
export function lebenVon(typ, bonus = {}) { const k = AUS_KASERNE.has(typ) ? bonus.kaserne ?? 1 : 1, a = AUSBAU[typ], n = a ? Math.max(0, Math.min(a.max, bonus.stufen?.[typ] ?? 1) - 1) : 0;
  return Math.round(EINHEITEN[typ].leben * (bonus.leben ?? 1) * k * (1 + (n ? a.leben * n : 0))); }
// Fertige Werte zum Anzeigen: genau die, mit denen der Krieger kämpft (Schaden im Mittel)
export function werteVon(typ, bonus) {
  const e = EINHEITEN[typ], f = staerkeVon(typ, bonus);
  return { leben: lebenVon(typ, bonus), schaden: Math.round(e.schaden * f.schaden), heilt: Math.round((e.heilt ?? 0) * f.heilt), tempo: e.tempo, reichweite: e.reichweite, takt: e.takt };
}
// Fähigkeiten (seit Regeln 12, Wunsch des Users: „mehr Spielbarkeit“; Werte ein Vorschlag): jede Krieger-Art hat eine, einmal je Kampf,
// ausgelöst vom Spieler. Sie wirkt auf alle Krieger dieser Art, die gerade auf dem Feld stehen. dauer in Sekunden; eilig: Lauf- und
// Schlagtempo; schaden: teilt mehr aus; nimmt: steckt weniger (oder mehr) ein; wurf: sofort ein Wurf mit so vielfachem Schaden bis `weit` Meter;
// heil: heilt sofort alle Eigenen im Umkreis `weit` um diesen Anteil ihres Lebens. Nur mit bonus.kraft (alte Apps kennen sie nicht).
export const KRAFT = {
  schild:     { name: 'Schildwall', dauer: 6, nimmt: 0.4 },
  axt:        { name: 'Ansturm',    dauer: 5, eilig: 1.6, schaden: 1.3 },
  bogen:      { name: 'Pfeilhagel', dauer: 5, eilig: 2.5 },
  berserker:  { name: 'Raserei',    dauer: 6, schaden: 1.8, nimmt: 1.25 },
  speer:      { name: 'Speerwurf',  wurf: 3, weit: 8 },
  schildmaid: { name: 'Standhaft',  dauer: 8, nimmt: 0.5 },
  seherin:    { name: 'Heilwelle',  heil: 0.4, weit: 8 },
  reiter:     { name: 'Sturmritt',  dauer: 5, eilig: 1.4, schaden: 1.6 },
};
// Zauber (seit Regeln 12): Der Spieler tippt eine Stelle an. Blitz trifft dort Gebäude, Mauer und Gegner, Heilung heilt die eigenen Krieger.
// Je Kampf so oft, wie bonus.zauber sagt ({ blitz: Stufe, heilung: Stufe }, 0 = gesperrt); wert[Stufe] = Schaden bzw. Heilung.
export const ZAUBER = {
  blitz:   { name: 'Blitz',   umkreis: 2.6, wert: [0, 150, 190, 230, 270, 310, 350, 390, 430, 470, 520] },
  heilung: { name: 'Heilung', umkreis: 4,   wert: [0, 50, 60, 70, 80, 90, 100, 110, 120, 130, 150] },
};
// Reihenfolge der Karten und Truppe im Probekampf
export const KARTEN = ['schild', 'axt', 'anfuehrer', 'bogen', 'berserker', 'speer', 'schildmaid', 'seherin', 'reiter'];   // neue nur hinten anfügen
export const AUS_KASERNE = new Set(['berserker', 'speer', 'schildmaid', 'seherin', 'reiter']);   // js/wirtschaft.js kaserne.krieger
export const TRUPPE = { schild: 2, axt: 6, anfuehrer: 1, bogen: 4 };
// Plätze, die eine Truppe belegt (der Anführer zählt nicht)
export const plaetzeVon = truppe => Object.entries(truppe ?? {}).reduce((s, [k, n]) => s + (EINHEITEN[k]?.platz ?? 0) * (n || 0), 0);
export const GRUND_PLAETZE = plaetzeVon(TRUPPE);   // 14: genau die bisherige Truppe

// Gebäude. Türme schießen auf den nächsten Angreifer.
export const BAUTEN = {
  langhaus: { name: 'Langhaus',    leben: 2640, radius: 2.0, haupt: true, beute: { gold: 40 } },
  vorrat:   { name: 'Vorratshaus', leben: 1100, radius: 1.3, beute: { holz: 150, lehm: 120, eisen: 60 } },
  huette:   { name: 'Hütte',       leben: 715,  radius: 1.1 },
  turm:     { name: 'Wachturm',    leben: 935,  radius: 0.9, schaden: 11, takt: 0.8, reichweite: 8 },
  // Palisade: ein Stück von STUECK Metern, hält Krieger auf, zählt nicht zu „Zerstört %“
  palisade: { name: 'Palisade',    leben: 300,  radius: 0.85, mauer: true },
  // seit 6.12. für Dörfer anderer Spieler (js/ziel.js): jedes übrige Gebäude; Leben und Größe stehen am Gebäude selbst
  haus:     { name: 'Gebäude',     leben: 800,  radius: 1.4 },
  // Verteidigungen (seit 26.12., Wunsch des Users; Werte ein Vorschlag, gemessen in tests/wehr.test.mjs). wehr: eigene Methode in Raubzug.
  // Katapult: Stein auf alle im umkreis, nichts näher als mind; er fliegt dahin, wo der Krieger beim Wurf stand
  katapult: { name: 'Katapult',    leben: 600, radius: 1.3, schaden: 6, takt: 5, reichweite: 13, mind: 4, umkreis: 1.7, wehr: 'katapult' },
  // Speerschleuder: auf den Krieger mit dem meisten Leben in Reichweite
  speerschleuder: { name: 'Speerschleuder', leben: 850, radius: 1.0, schaden: 18, takt: 3.6, reichweite: 11, wehr: 'schleuder' },
  // Pechkessel: alle im umkreis, dauernd
  pechkessel: { name: 'Pechkessel', leben: 900, radius: 0.8, schaden: 3, takt: 1.5, reichweite: 3, wehr: 'pech' },
  // Fallgrube: kein Hindernis, kein Ziel, zählt nicht zu „Zerstört %“; wirkt einmal auf alle, die darauf stehen
  falle:    { name: 'Fallgrube',   leben: 1,    radius: 0.8, schaden: 25, halt: 2.5, falle: true, wehr: 'fallgrube' },
};
// Schaden je Stufe (Stelle 0 frei), gemessen so, dass ein gleich starker Angreifer auch gegen alle vier zusammen noch Runen holt
export const WEHR_SCHADEN = {
  katapult: [0, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], speerschleuder: [0, 18, 21, 24, 26, 28, 30, 32, 34, 36, 40],
  pechkessel: [0, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], falle: [0, 25, 30, 35, 38, 41, 44, 47, 50, 55, 60],
};
export const STUECK = 1.6;   // Abstand der Palisaden-Stücke; die Kreise überlappen, niemand schlüpft durch
export const BEUTE = ['holz', 'lehm', 'eisen', 'gold'];   // seit 1.12. wie die Rohstoffe des eigenen Dorfs (js/wirtschaft.js)

// Palisade als Rechteck aus einzelnen Stücken (x0…x1, z0…z1)
export function palisade(x0, x1, z0, z1) {
  // je Seite gleich lange Stücke genau bis zur nächsten Ecke (bündig); die Ecke selbst gehört zur Seite, die dort beginnt
  const teile = [], seite = (ax, az, bx, bz) => { const l = Math.hypot(bx - ax, bz - az), n = Math.ceil(l / STUECK - 1e-9);
    for (let i = 0; i < n; i++) teile.push({ typ: 'palisade', x: ax + (bx - ax) * i / n, z: az + (bz - az) * i / n, r: Math.atan2(bz - az, bx - ax) }); };
  seite(x0, z0, x1, z0); seite(x1, z0, x1, z1); seite(x1, z1, x0, z1); seite(x0, z1, x0, z0);
  return teile;
}
export function beispielDorf() {
  const mauer = { x0: -11, x1: 11, z0: -16, z1: 6 };
  return {
    mauer,
    bauten: [
      // Lage auf die Schwierigkeit abgestimmt (sim.test.mjs); schon 1 m Verschiebung kann das Ergebnis kippen.
      { typ: 'langhaus', x: 0, z: -11.5 },
      { typ: 'vorrat', x: -3.8, z: -7 }, { typ: 'vorrat', x: 4.0, z: -7.8 },
      { typ: 'huette', x: -5.4, z: 2 }, { typ: 'huette', x: 5.2, z: 1.2 }, { typ: 'huette', x: 0.3, z: -1.6 },
      { typ: 'turm', x: -8.2, z: -4 }, { typ: 'turm', x: 8.2, z: -4.6 },
      ...palisade(mauer.x0, mauer.x1, mauer.z0, mauer.z1),
    ],
    wachen: [{ x: -1.6, z: -7.6 }, { x: 1.6, z: -7.6 }, { x: 0, z: -6.2 }, { x: 4.4, z: -0.8 }, { x: -4.4, z: 0 }],
  };
}

// Karte mit 6 Dörfern (seit 5.12., vom User gewählt): von Dorf zu Dorf stärkere Mauern, Türme und Wachen.
// Mauer-Leben und Turm-Schaden je Stufe wie im eigenen Dorf (js/wirtschaft.js: palisade.mauerLeben, wachturm.pfeil).
// Dorf 1 ist genau das Beispiel-Dorf. faktor: so viel mehr Beute bringt das Dorf.
export const MAUER_LEBEN = [0, 300, 450, 650, 750, 870, 1000, 1130, 1270, 1430, 1600], TURM_SCHADEN = [0, 11, 15, 20, 22, 25, 28, 31, 34, 37, 40];   // Stufe 4–10 seit 22.12.
const W = (x, z, typ) => typ ? { x, z, typ } : { x, z };
const SEE = 23.6;   // hier liegt eine Seeschlange: im flachen Wasser am Strand (Feld bis z 25)
const BOGEN3 = [W(-7, -9, 'feindbogen'), W(7, -9, 'feindbogen'), W(0, -4, 'feindbogen')];
export const DOERFER = [
  { name: 'Moosbucht',    mauer: 1, turm: 1, faktor: 1,   extra: [] },
  { name: 'Birkenstrand', mauer: 2, turm: 1, faktor: 1.3, extra: [W(-7, -9, 'feindbogen'), W(7, -9, 'feindbogen')] },
  { name: 'Graufels',     mauer: 2, turm: 1, faktor: 1.6, extra: [W(-7, -9, 'feindbogen'), W(7, -9, 'feindbogen'), W(0, -4, 'feindbogen')], turm3: true },
  { name: 'Rabenhain',    mauer: 2, turm: 2, faktor: 2,   extra: [W(-7, -9, 'feindbogen'), W(7, -9, 'feindbogen'), W(0, -4, 'feindbogen'), W(0, -8.5, 'hauptmann')], turm3: true },
  { name: 'Eisenwacht',   mauer: 3, turm: 2, faktor: 2.5, extra: [W(-7, -9, 'feindbogen'), W(7, -9, 'feindbogen'), W(0, -4, 'feindbogen'), W(0, -8.5, 'hauptmann')], turm3: true },
  { name: 'Fürstenhof',   mauer: 3, turm: 3, faktor: 3,   extra: [W(-7, -9, 'feindbogen'), W(7, -9, 'feindbogen'), W(0, -4, 'feindbogen'), W(-3, -9, 'hauptmann'), W(0, -8.5, 'fuerst')], turm3: true },
  // Seit 6.12. (Wunsch des Users: „Dörfer von Bots“, gewählt: mehr feste Dörfer): je ein Nachbardorf zu Dorf 1–6,
  // etwa so schwer wie sein Partner, aber gedreht aufgebaut (plan 'gedreht': alles um die Mitte der Palisade um 180°
  // gedreht, das Langhaus steht dann vorn am Strand, die Hütten hinten). nach: dieses Dorf wird mit einer Rune dort frei.
  { name: 'Nebelfjord',   mauer: 1, turm: 1, faktor: 1.2, nach: 1, plan: 'gedreht', extra: [W(0, -9, 'feindbogen')] },
  { name: 'Salzklippe',   mauer: 2, turm: 1, faktor: 1.5, nach: 2, plan: 'gedreht', extra: [W(-7, -9, 'feindbogen'), W(7, -9, 'feindbogen')] },
  { name: 'Wolfsgrund',   mauer: 2, turm: 1, faktor: 1.8, nach: 3, plan: 'gedreht', extra: [W(-7, -9, 'feindbogen'), W(7, -9, 'feindbogen')], turm3: true },
  { name: 'Aschenhang',   mauer: 2, turm: 2, faktor: 2.2, nach: 4, plan: 'gedreht', extra: [W(-7, -9, 'feindbogen'), W(7, -9, 'feindbogen'), W(0, -4, 'feindbogen'), W(0, -8.5, 'hauptmann')], turm3: true },
  { name: 'Frostmark',    mauer: 3, turm: 2, faktor: 2.7, nach: 5, plan: 'gedreht', extra: [W(-7, -9, 'feindbogen'), W(7, -9, 'feindbogen'), W(0, -4, 'feindbogen'), W(0, -8.5, 'hauptmann')], turm3: true },
  { name: 'Goldbucht',    mauer: 3, turm: 3, faktor: 3.3, nach: 6, plan: 'gedreht', extra: [W(-7, -9, 'feindbogen'), W(7, -9, 'feindbogen'), W(0, -4, 'feindbogen'), W(-3, -9, 'hauptmann'), W(0, -8.5, 'fuerst')], turm3: true },
  // Kapitel 2 „Eisküste“ (seit 9.12., Wunsch des Users: mehr Inhalt allein): frei mit einer Rune in Fürstenhof, verschneit,
  // Draugr unter den Wachen, in der Jarlsfeste der Frostriese. Nur voll ausgebaut und mit Kriegern aus der Kaserne zu schaffen.
  { name: 'Reifhafen',    mauer: 3, turm: 2, faktor: 3.6, nach: 6,  kapitel: 2, staerke: 1.1, gelaende: 'schnee', extra: [...BOGEN3, W(0, -8.5, 'hauptmann'), W(-4, -6, 'draugr'), W(4, -6, 'draugr')], turm3: true },
  { name: 'Kaltwasser',   mauer: 3, turm: 2, faktor: 3.9, nach: 13, kapitel: 2, staerke: 1.15, gelaende: 'schnee', plan: 'gedreht', extra: [...BOGEN3, W(0, -8.5, 'hauptmann'), W(-4, -6, 'draugr'), W(4, -6, 'draugr'), W(0, -12, 'draugr')], turm3: true },
  { name: 'Eisbruch',     mauer: 3, turm: 3, faktor: 4.2, nach: 14, kapitel: 2, staerke: 1.2, gelaende: 'schnee', extra: [...BOGEN3, W(0, -8.5, 'hauptmann'), W(-4, -6, 'draugr'), W(4, -6, 'draugr'), W(0, -12, 'draugr')], turm3: true },
  { name: 'Sturmklippe',  mauer: 3, turm: 3, faktor: 4.5, nach: 15, kapitel: 2, staerke: 1.2, gelaende: 'schnee', plan: 'gedreht', extra: [...BOGEN3, W(-3, -9, 'hauptmann'), W(3, -9, 'hauptmann'), W(-4, -6, 'draugr'), W(4, -6, 'draugr'), W(0, -12, 'draugr')], turm3: true },
  { name: 'Weißfjord',    mauer: 3, turm: 3, faktor: 4.8, nach: 16, kapitel: 2, staerke: 1.25, gelaende: 'schnee', extra: [...BOGEN3, W(-3, -9, 'hauptmann'), W(0, -8.5, 'fuerst'), W(-4, -6, 'draugr'), W(4, -6, 'draugr'), W(0, -12, 'draugr')], turm3: true },
  { name: 'Jarlsfeste',   mauer: 3, turm: 3, faktor: 5.2, nach: 17, kapitel: 2, staerke: 1, gelaende: 'schnee', plan: 'gedreht', extra: [...BOGEN3, W(-3, -9, 'hauptmann'), W(0, -8.5, 'frostriese'), W(-4, -6, 'draugr'), W(4, -6, 'draugr'), W(0, -12, 'draugr')], turm3: true },
  // Kapitel 3 „Drachenküste“ (seit 10.12.): frei mit einer Rune in der Jarlsfeste, Abendlicht, ab Dorf 20 liegt eine
  // Seeschlange im Meer vor dem Strand (am Strand absetzen wird gefährlich). Die Seeschlange dreht im gedrehten Dorf nicht mit.
  { name: 'Rauchbucht',   mauer: 3, turm: 3, faktor: 5.6, nach: 18, kapitel: 3, staerke: 1.25, licht: 'abend', extra: [...BOGEN3, W(-3, -9, 'hauptmann'), W(3, -9, 'hauptmann'), W(-4, -6, 'wache'), W(4, -6, 'wache')], turm3: true },
  { name: 'Schlangenriff', mauer: 3, turm: 3, faktor: 6.0, nach: 19, kapitel: 3, staerke: 1.25, licht: 'abend', plan: 'gedreht', extra: [...BOGEN3, W(-3, -9, 'hauptmann'), W(3, -9, 'hauptmann'), W(-4, -6, 'wache'), W(4, -6, 'wache'), W(-4, SEE, 'seeschlange')], turm3: true },
  { name: 'Glutstrand',   mauer: 3, turm: 3, faktor: 6.4, nach: 20, kapitel: 3, staerke: 1.3, licht: 'nebel', extra: [...BOGEN3, W(-3, -9, 'hauptmann'), W(0, -8.5, 'fuerst'), W(-4, -6, 'wache'), W(4, -6, 'wache'), W(5, SEE, 'seeschlange')], turm3: true },
  { name: 'Tangfels',     mauer: 3, turm: 3, faktor: 6.8, nach: 21, kapitel: 3, staerke: 1.3, licht: 'abend', plan: 'gedreht', extra: [...BOGEN3, W(-3, -9, 'hauptmann'), W(3, -9, 'hauptmann'), W(0, -8.5, 'fuerst'), W(-4, -6, 'wache'), W(4, -6, 'wache'), W(-6, SEE, 'seeschlange')], turm3: true },
  { name: 'Aschenkap',    mauer: 3, turm: 3, faktor: 7.2, nach: 22, kapitel: 3, staerke: 1.3, licht: 'nebel', extra: [...BOGEN3, W(-3, -9, 'hauptmann'), W(3, -9, 'hauptmann'), W(0, -8.5, 'fuerst'), W(-4, -6, 'wache'), W(4, -6, 'wache'), W(-7, SEE, 'seeschlange'), W(7, SEE, 'seeschlange')], turm3: true },
  { name: 'Drachenwacht', mauer: 3, turm: 3, faktor: 7.6, nach: 23, kapitel: 3, staerke: 1.35, licht: 'abend', plan: 'gedreht', extra: [...BOGEN3, W(-3, -9, 'hauptmann'), W(3, -9, 'hauptmann'), W(0, -8.5, 'fuerst'), W(-4, -6, 'wache'), W(4, -6, 'wache'), W(0, -12, 'wache'), W(-7, SEE, 'seeschlange'), W(7, SEE, 'seeschlange')], turm3: true },
];
export const KAPITEL = [{ nr: 1, name: 'Kapitel 1' }, { nr: 2, name: 'Eisküste', ab: 6 }, { nr: 3, name: 'Drachenküste', ab: 18 }];   // ab: Rune in diesem Dorf macht das Kapitel frei
export const kapitelVon = n => DOERFER[n - 1]?.kapitel ?? 1;
// Lage im gedrehten Dorf: um die Mitte der Palisade (x 0, z −5) um 180° gedreht; die Palisade liegt danach auf sich selbst
export const drehePunkt = (x, z) => ({ x: -x, z: -10 - z });
// Verteidigungen in den Dörfern der Karte (seit 26.12.), nach Schwierigkeit: die leichten Dörfer 1–3 und 7–9 bleiben ohne.
// Dorf → [Stufe, Fallgruben, Speerschleuder, Katapult, Pechkessel]; WEHR_ORTE: Lage im ungedrehten Dorf
const WEHR = { 4: [1, 1, 0, 0, 0], 5: [1, 2, 0, 0, 0], 6: [1, 1, 1, 0, 0], 10: [1, 1, 0, 0, 0], 11: [1, 2, 0, 0, 0], 12: [1, 1, 1, 0, 0],
  13: [1, 2, 0, 0, 0], 14: [1, 2, 0, 0, 0], 15: [1, 1, 1, 0, 0], 16: [1, 1, 1, 0, 0], 17: [1, 1, 0, 1, 0], 18: [1, 2, 0, 0, 0],
  19: [1, 2, 0, 1, 0], 20: [1, 2, 0, 0, 1], 21: [1, 1, 0, 1, 1], 22: [1, 1, 0, 0, 1], 23: [1, 1, 1, 0, 1], 24: [3, 2, 0, 0, 0] };
export const WEHR_ORTE = { falle: [[9.3, -1.2], [-9.3, -7.4]], speerschleuder: [[8.4, 3.2]], katapult: [[8.4, -10.3]], pechkessel: [[2.6, 4.2]] };
export function wehrVon(n) { const w = WEHR[n]; if (!w) return [];
  return Object.entries(WEHR_ORTE).flatMap(([typ, orte], i) => orte.slice(0, w[i + 1]).map(([x, z]) => ({ typ, x, z, schaden: WEHR_SCHADEN[typ][w[0]], st: w[0] }))); }
// Welches Dorf muss eine Rune haben, damit Dorf n frei ist (Dorf 1 ist immer frei)
export const dorfVorher = n => n <= 1 ? 0 : DOERFER[n - 1]?.nach ?? n - 1;
// Das Dorf Nummer n (1…18) für den Raubzug
// wehr false: ohne die Verteidigungen vom 26.12. (Apps vor Regeln 11)
export function dorfNr(n, wehr = true) {   // 1…24
  const d = DOERFER[Math.max(1, Math.min(DOERFER.length, n)) - 1], b = beispielDorf();
  if (d.turm3) b.bauten.splice(b.bauten.findIndex(x => x.typ === 'palisade'), 0, { typ: 'turm', x: d.plan === 'gedreht' ? -7.8 : 7.8, z: -12.6 });   // gedreht: landet vorn rechts, wie im Partner weit weg vom linken Angriff
  for (const x of b.bauten) { if (x.typ === 'palisade') x.leben = Math.round(MAUER_LEBEN[d.mauer] * (d.staerke ?? 1)); if (x.typ === 'turm') x.schaden = Math.round(TURM_SCHADEN[d.turm] * (d.staerke ?? 1)); }
  if (wehr) for (const w of wehrVon(DOERFER.indexOf(d) + 1)) b.bauten.push({ ...w, schaden: Math.round(w.schaden * (d.staerke ?? 1)) });   // ganz hinten: alles davor rechnet unverändert
  let wachen = [...b.wachen, ...d.extra];
  if (d.plan === 'gedreht') { for (const x of b.bauten) Object.assign(x, drehePunkt(x.x, x.z)); wachen = wachen.map(w => EINHEITEN[w.typ]?.fest ? w : ({ ...w, ...drehePunkt(w.x, w.z) })); }
  return { ...b, nr: DOERFER.indexOf(d) + 1, name: d.name, mauerStufe: d.mauer, turmStufe: d.turm, faktor: d.faktor, plan: d.plan ?? 'normal', staerke: d.staerke, kapitel: d.kapitel ?? 1, gelaende: d.gelaende ?? 'wiese', licht: d.licht, wachen };
}

// Alte Kapitel schwerer (seit 22.12., Wunsch des Users): Dörfer und Schlachten der Karte wachsen mit der Kampfkraft des
// eigenen Dorfs (js/wirtschaft.js kampfkraft, 3 … 10). Bis 3 bleibt alles, wie es war. Gemessen in tests/stufen.test.mjs.
// wache/heer: Leben und Schaden der Gegner; bau: Leben der Gebäude und der Mauer; pfeil: Turm-Schaden; mehr: zusätzliche Wachen.
export const beuteFaktor = kraft => 1 + 0.25 * Math.max(0, kraft - 3);
export function staerkerDorf(dorf, kraft = 3) {
  const m = Math.max(0, kraft - 3); if (!m) return dorf;
  const kap = dorf.kapitel ?? 1, [wj, pj, nj] = kap === 3 ? [0.05, 0.04, 0.4] : kap === 2 || dorf.faktor > 2 ? [0.1, 0.08, 1] : [0.16, 0.1, 1.45];   // je Punkt: Wachen, Pfeile, Anzahl; die ersten Dörfer wachsen am meisten
  const wache = wj * m, bau = 1 + 0.1 * m, pfeil = 1 + pj * m, n = Math.round(m * nj);
  const lh = dorf.bauten.find(b => b.typ === 'langhaus'), neu = [];
  for (let i = 0; i < n; i++) { const w = i / n * Math.PI * 2 + 0.7; neu.push({ x: +(lh.x + Math.sin(w) * 3.6).toFixed(3), z: +(lh.z + Math.cos(w) * 3.6).toFixed(3), typ: i % 3 === 2 ? 'hauptmann' : (dorf.gelaende === 'schnee' ? 'draugr' : 'wache') }); }
  return { ...dorf, staerke: (dorf.staerke ?? 1) + wache, faktor: (dorf.faktor ?? 1) * beuteFaktor(kraft), wachen: [...dorf.wachen, ...neu],
    bauten: dorf.bauten.map(b => ({ ...b, leben: Math.round((b.leben ?? BAUTEN[b.typ].leben) * bau), ...(BAUTEN[b.typ].schaden ? { schaden: Math.round((b.schaden ?? BAUTEN[b.typ].schaden) * pfeil) } : null) })) };
}
export function staerkereSchlacht(s, kraft = 3) {
  const m = Math.max(0, kraft - 3); if (!m) return s;
  return { ...s, staerke: s.staerke * (1 + 0.065 * m), beute: Object.fromEntries(Object.entries(s.beute).map(([k, n]) => [k, Math.round(n * beuteFaktor(kraft))])) };
}

export function mulberry32(a) {
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// Darf man hier absetzen? Überall im Feld (Strand und Wiese), nur nicht in der Palisade und nicht dicht davor.
// feld: Breite und Tiefe des Kampfplatzes (seit 6.12.; Dörfer anderer Spieler sind größer), Mitte immer bei 0/0
export const FELD = { b: K.BREITE, t: K.TIEFE };
export function darfAbsetzen(x, z, mauer = beispielDorf().mauer, feld = FELD) {
  if (Math.abs(x) > feld.b / 2 - 0.4 || z > feld.t / 2 - 0.3 || z < -feld.t / 2 + 0.4) return false;
  if (!mauer) return true;
  const a = K.ABSTAND; return !(x > mauer.x0 - a && x < mauer.x1 + a && z > mauer.z0 - a && z < mauer.z1 + a);
}

export class Raubzug {
  // bonus: was das eigene Dorf mitgibt (js/wirtschaft.js bonus()): schaden- und leben-Faktor, Dauer des Kriegsschreis
  constructor(seed = 1, dorf = beispielDorf(), truppe = TRUPPE, bonus = null) {
    this.bonus = { schaden: 1, leben: 1, schrei: K.SCHREI_DAUER, kaserne: 1, ...(bonus ?? {}) }; this.altWeg = !!bonus?.altWeg; this.seed = seed; this.rnd = mulberry32(seed); this.mauer = dorf.mauer ?? null; this.feld = dorf.feld ?? FELD;
    this.tick = 0; this.zeit = 0; this.fertig = false; this.grund = '';
    this.vorrat = { ...truppe };                      // noch nicht abgesetzte Krieger
    this.figuren = []; this.naechsteId = 0;
    this.offen = [];                                  // Treffer, die noch unterwegs sind (Pfeile, ausgeholte Schläge)
    this.ereignisse = [];                             // was in diesem Schritt passiert ist, für Bild und Ton
    this.eingaben = [];                               // alles, was der Spieler getan hat, mit Zeitpunkt
    this.schrei = { frei: true, bis: 0 };
    this.kraefte = {}; this.zauber = { ...(this.bonus.zauber ?? {}) }; for (const k of Object.keys(this.zauber)) this.zauber[k] = this.zauber[k] > 0 ? 1 : 0;   // Fähigkeiten und Zauber: je einmal
    this.beute = Object.fromEntries(BEUTE.map(b => [b, 0]));
    this.bauten = dorf.bauten.map((b, i) => { const t = BAUTEN[b.typ];
      const leben = b.leben ?? t.leben; return { i, typ: b.typ, x: b.x, z: b.z, r: b.r ?? 0, radius: b.radius ?? t.radius, leben, maxLeben: leben, schaden: b.schaden ?? t.schaden,
        beute: b.beute ?? t.beute ?? {}, art: b.art, si: b.si, ...(b.st ? { st: b.st } : null), ...(b.id ? { id: b.id } : null), zerstoert: false, takt: 0.5 + i * 0.13 }; });
    this.heileListe();
    for (const w of dorf.wachen) { const f = this.neueFigur(w.typ ?? 'wache', 1, w.x, w.z, { posten: { x: w.x, z: w.z }, r: 0 });
      if (dorf.staerke) { f.staerke = dorf.staerke; f.leben = f.maxLeben = Math.round(f.leben * dorf.staerke); }   // Kapitel 2: stärkere Wachen
      if (w.leben) { f.staerke = w.schaden; f.heilt = w.schaden; f.leben = f.maxLeben = Math.round(f.leben * w.leben); } }   // eigene Dorfwache eines Spielers (js/ziel.js)
  }

  // Was noch steht, in der Reihenfolge von bauten (seit 24.12. für Dörfer mit 80 Mauerstücken: spart über die Hälfte der Rechenzeit, Ergebnis unverändert)
  heileListe() { this.heil = this.bauten.filter(b => !b.zerstoert && !BAUTEN[b.typ].falle); this.heileMauer = this.heil.filter(b => BAUTEN[b.typ].mauer); this.luecken = this.altWeg ? [] : this.bauten.filter(b => b.zerstoert && BAUTEN[b.typ].mauer); }

  // Kaserne ab Stufe 4: ihre vier Krieger sind zäher und schlagen fester (die Seherin heilt mehr)
  // Dazu kommt seit 25.12. die Ausbau-Stufe jeder Krieger-Art (staerkeVon). Je Kampf einmal gerechnet.
  staerke(typ) { return (this.staerken ??= {})[typ] ??= staerkeVon(typ, this.bonus); }
  eigenesLeben(typ) { return lebenVon(typ, this.bonus); }
  neueFigur(typ, team, x, z, mehr = {}) {
    const t = EINHEITEN[typ], leben = team === 0 ? this.eigenesLeben(typ) : t.leben;
    const f = { id: this.naechsteId++, typ, team, x, z, r: team === 0 ? Math.PI : 0, radius: t.radius, leben, maxLeben: leben,
      zustand: 'steh', takt: 0.2, ziel: null, schreiBis: 0, schlagNr: 0, ...mehr };
    this.figuren.push(f); return f;
  }

  // ---------- Eingaben des Spielers ----------
  setze(typ, x, z) {
    if (this.fertig || !(this.vorrat[typ] > 0) || !this.darfAbsetzen(x, z)) return null;
    this.vorrat[typ]--; this.eingaben.push({ tick: this.tick, art: 'setze', typ, x, z });
    const f = this.neueFigur(typ, 0, x, z); this.ereignisse.push({ art: 'gesetzt', id: f.id, typ, x, z }); return f;
  }
  anfuehrer() { return this.figuren.find(f => f.typ === 'anfuehrer' && f.team === 0 && f.zustand !== 'tot') ?? null; }
  schreiMoeglich() { return !this.fertig && this.schrei.frei && !!this.anfuehrer(); }
  schreie() {
    if (!this.schreiMoeglich()) return false;
    const a = this.anfuehrer(); this.schrei.frei = false; this.schrei.bis = this.zeit + this.bonus.schrei;
    this.eingaben.push({ tick: this.tick, art: 'schrei' });
    for (const f of this.figuren) if (f.team === 0 && f.zustand !== 'tot' && Math.hypot(f.x - a.x, f.z - a.z) <= K.SCHREI_RADIUS) f.schreiBis = this.schrei.bis;
    this.ereignisse.push({ art: 'schrei', x: a.x, z: a.z }); return true;
  }
  // Fähigkeit einer Krieger-Art (seit Regeln 12): einmal je Kampf, braucht mindestens einen lebenden Krieger der Art auf dem Feld
  kraftMoeglich(typ) { return !this.fertig && !!this.bonus.kraft && !!KRAFT[typ] && !this.kraefte[typ] && this.figuren.some(f => f.team === 0 && f.typ === typ && f.zustand !== 'tot'); }
  kraft(typ) {
    if (!this.kraftMoeglich(typ)) return false;
    const k = KRAFT[typ], wer = this.figuren.filter(f => f.team === 0 && f.typ === typ && f.zustand !== 'tot'); this.kraefte[typ] = true;
    this.eingaben.push({ tick: this.tick, art: 'kraft', typ });
    if (k.dauer) for (const f of wer) f.kraftBis = this.zeit + k.dauer;
    if (k.wurf) for (const f of wer) {   // Speerwurf: aufs eigene Ziel, sonst auf den nächsten Gegner, sonst aufs nächste Gebäude in Wurfweite
      let z = this.zielVon(f), ziel = z ? (f.ziel.bau !== undefined ? { bau: f.ziel.bau } : { fig: f.ziel.fig }) : null;
      if (!z || this.abstand(f, z) > k.weit) { z = null; let bd = k.weit;
        for (const g of this.figuren) { if (g.team !== 1 || g.zustand === 'tot' || g.unten) continue; const d = this.abstand(f, g); if (d < bd) { bd = d; z = g; ziel = { fig: g.id }; } }
        if (!z) for (const b of this.heil) { const d = this.abstand(f, b); if (d < bd) { bd = d; z = b; ziel = { bau: b.i }; } } }
      if (!z) continue;
      const dauer = Math.hypot(z.x - f.x, z.z - f.z) / K.PFEIL_TEMPO, schaden = Math.round(EINHEITEN[typ].schaden * this.staerke(typ).schaden * k.wurf);
      this.offen.push({ tick: this.tick + Math.max(1, Math.round(dauer / DT)), ziel, schaden, lang: true });
      this.ereignisse.push({ art: 'pfeil', id: f.id, vx: f.x, vz: f.z, vy: 1.3, nx: z.x, nz: z.z, ny: 0.9, dauer, speer: true });
    }
    if (k.heil) { const geheilt = new Set();
      for (const f of wer) for (const g of this.figuren) { if (g.team !== 0 || g.zustand === 'tot' || g.leben >= g.maxLeben || geheilt.has(g.id) || Math.hypot(g.x - f.x, g.z - f.z) > k.weit) continue;
        g.leben = Math.min(g.maxLeben, g.leben + Math.round(g.maxLeben * k.heil)); geheilt.add(g.id); }
      for (const f of wer) this.ereignisse.push({ art: 'heil', id: f.id, x: f.x, z: f.z, ziele: [...geheilt], gross: k.weit }); }
    this.ereignisse.push({ art: 'kraft', typ, ids: wer.map(f => f.id) }); return true;
  }
  aktiv(f) { return f.kraftBis > this.zeit ? KRAFT[f.typ] : null; }   // die gerade wirkende Fähigkeit dieses Kriegers
  // Zauber (seit Regeln 12): Blitz oder Heilung auf eine Stelle im Feld
  zauberMoeglich(was) { return !this.fertig && !!ZAUBER[was] && this.zauber[was] > 0; }
  zaubere(was, x, z) {
    if (!this.zauberMoeglich(was) || !Number.isFinite(x) || !Number.isFinite(z) || Math.abs(x) > this.feld.b / 2 || Math.abs(z) > this.feld.t / 2) return false;
    const Z = ZAUBER[was], wert = Z.wert[Math.max(1, Math.min(10, Math.floor(this.bonus.zauber[was])))]; this.zauber[was]--;
    this.eingaben.push({ tick: this.tick, art: 'zauber', was, x, z });
    this.ereignisse.push({ art: 'zauber', was, x, z, r: Z.umkreis });
    if (was === 'blitz') {
      for (const g of this.figuren) if (g.team === 1 && g.zustand !== 'tot' && Math.hypot(g.x - x, g.z - z) <= Z.umkreis + g.radius) this.trifft({ ziel: { fig: g.id }, schaden: wert, lang: true });
      for (const b of [...this.heil]) if (!b.zerstoert && Math.hypot(b.x - x, b.z - z) <= Z.umkreis + b.radius) this.trifft({ ziel: { bau: b.i }, schaden: wert });
    } else for (const g of this.figuren) if (g.team === 0 && g.zustand !== 'tot' && Math.hypot(g.x - x, g.z - z) <= Z.umkreis) g.leben = Math.min(g.maxLeben, g.leben + wert);
    return true;
  }
  gibAuf() { if (this.fertig) return; this.eingaben.push({ tick: this.tick, art: 'ende' }); this.beende('aufgegeben'); }

  // ---------- Auskunft ----------
  eigene() { return this.figuren.filter(f => f.team === 0 && f.zustand !== 'tot'); }
  rest() { return KARTEN.reduce((s, k) => s + (this.vorrat[k] ?? 0), 0); }
  darfAbsetzen(x, z) { return darfAbsetzen(x, z, this.mauer, this.feld); }
  haeuser() { return this.bauten.filter(b => !BAUTEN[b.typ].mauer && !BAUTEN[b.typ].falle); }   // alles außer Palisade und Fallgruben
  prozent() { let weg = 0, alle = 0; for (const b of this.haeuser()) { alle += b.maxLeben; if (b.zerstoert) weg += b.maxLeben; } return Math.floor(100 * weg / alle); }
  runen() { const p = this.prozent(), haupt = this.haeuser().some(b => BAUTEN[b.typ].haupt && b.zerstoert); return (p >= 50 ? 1 : 0) + (haupt ? 1 : 0) + (p >= 100 ? 1 : 0); }

  // ---------- ein Zeitschritt ----------
  step() {
    this.ereignisse.length = 0; if (this.fertig) return;
    this.tick++; this.zeit = this.tick * DT;
    // 1. Treffer, die jetzt ankommen
    if (this.offen.length) { const jetzt = this.offen.filter(o => o.tick <= this.tick); this.offen = this.offen.filter(o => o.tick > this.tick); for (const o of jetzt) this.trifft(o); }
    // 2. Krieger und Wachen
    for (const f of this.figuren) if (f.zustand !== 'tot') this.denke(f);
    // 3. Türme
    for (const b of this.bauten) if (!b.zerstoert && BAUTEN[b.typ].schaden) this[BAUTEN[b.typ].wehr ?? 'turm'](b);
    // 4. Niemand steht in einem Gebäude oder in einem anderen, niemand verlässt das Feld
    this.schiebe();
    // 5. Ende?
    this.pruefeEnde();
  }
  pruefeEnde() {
    if (this.haeuser().every(b => b.zerstoert)) this.beende('alles zerstört');
    else if (this.zeit >= K.ZEIT) this.beende('Zeit um');
    else if (this.rest() === 0 && this.eigene().length === 0) this.beende('alle gefallen');
  }

  beende(grund) {
    this.fertig = true; this.grund = grund;
    for (const f of this.figuren) if (f.zustand !== 'tot') { f.zustand = 'steh'; f.ziel = null; }
    this.ereignisse.push({ art: 'ende', grund, runen: this.runen(), prozent: this.prozent() });
  }

  abstand(f, z) { return Math.hypot(z.x - f.x, z.z - f.z) - z.radius - f.radius; }       // bis zum Rand des Ziels
  zielVon(f) { const z = f.ziel; if (!z) return null;
    if (z.bau !== undefined) { const b = this.bauten[z.bau]; return b.zerstoert ? null : b; }
    const g = this.figuren[z.fig]; return g.zustand === 'tot' || !this.trifftBar(f, g) ? null : g; }
  // Kann f die Figur g gerade treffen? Nicht, wenn sie untergetaucht ist (Seeschlange) oder fliegt (Drache: dann nur
  // Schützen und Speere). Für alle Gegner aus Kapitel 1 und 2 immer ja.
  trifftBar(f, g) { if (g.unten) return false; if (!g.fliegt) return true; const t = EINHEITEN[f.typ]; return !!t.fern || t.reichweite >= 1.5; }

  sucheZiel(f) {
    let best = null, bd = Infinity;
    if (f.team === 0) {
      for (const g of this.figuren) { if (g.team !== 1 || g.zustand === 'tot' || !this.trifftBar(f, g)) continue; const d = this.abstand(f, g); if (d < K.SICHT && d < bd) { bd = d; best = { fig: g.id }; } }
      // Reiter: zuerst der nächste Schütze, dann der nächste Turm oder das nächste Geschütz in seiner Sichtweite
      const weit = EINHEITEN[f.typ].zuerst;
      if (weit) { let vor = null, vd = weit;
        for (const g of this.figuren) { if (g.team !== 1 || g.zustand === 'tot' || !EINHEITEN[g.typ].fern || !this.trifftBar(f, g)) continue; const d = this.abstand(f, g); if (d < vd) { vd = d; vor = { fig: g.id }; } }
        if (!vor && !best) for (const b of this.bauten) { if (b.zerstoert || !BAUTEN[b.typ].reichweite || BAUTEN[b.typ].falle) continue; const d = this.abstand(f, b); if (d < vd) { vd = d; vor = { bau: b.i }; } }
        if (vor) { best = vor; bd = vd; } }
      if (!best) for (const b of this.bauten) { if (b.zerstoert || BAUTEN[b.typ].mauer || BAUTEN[b.typ].falle) continue; const d = this.abstand(f, b); if (d < bd) { bd = d; best = { bau: b.i }; } }
      if (!best) return null;
      // Steht ein Stück Palisade im Weg, wird zuerst das eingerissen
      const z = best.bau !== undefined ? this.bauten[best.bau] : this.figuren[best.fig], m = this.mauerImWeg(f, z.x, z.z);
      if (!m) return best;
      if (this.luecken.length) { const w = this.durchLuecke(f, z, m); if (w) return { ...best, ueber: w }; }
      return { bau: m.i };
    }
    for (const g of this.figuren) { if (g.team !== 0 || g.zustand === 'tot') continue;
      const d = this.abstand(f, g); if (d < K.WACH_SICHT && Math.hypot(g.x - f.posten.x, g.z - f.posten.z) < K.WACH_LEINE && d < bd) { bd = d; best = { fig: g.id }; } }
    return best;
  }

  // das erste heile Stück Palisade auf der Strecke von f nach (zx, zz), sonst null
  mauerImWeg(f, zx, zz) {
    if (!this.mauer) return null;
    const dx = zx - f.x, dz = zz - f.z, l2 = dx * dx + dz * dz || 1e-9; let best = null, bt = Infinity;
    for (const b of this.heileMauer) { if (b.zerstoert) continue;
      const t = ((b.x - f.x) * dx + (b.z - f.z) * dz) / l2; if (t < 0 || t > 1) continue;
      const px = f.x + dx * t - b.x, pz = f.z + dz * t - b.z; if (px * px + pz * pz > (b.radius + f.radius * 0.5) ** 2) continue;
      if (t < bt) { bt = t; best = b; } }
    return best;
  }

  // Ist die Mauer in der Nähe schon offen, geht es durch die Lücke statt das nächste Stück einzureißen (seit 26.12., Wunsch des Users;
  // altWeg: Apps vor Regeln 10 rechnen noch ohne). Gibt den nächsten Punkt des Wegs [x, z] zurück oder null.
  durchLuecke(f, z, m) {
    const seite = (b, p) => (p.z - b.z) * Math.cos(b.r) - (p.x - b.x) * Math.sin(b.r);
    // Beide auf derselben Seite dieses Stücks: Der gerade Weg streift die Mauer nur, laufe() gleitet daran vorbei
    if (seite(m, f) * seite(m, z) > 0 && Math.abs(seite(m, z)) > m.radius) return [z.x, z.z];
    let weg = null, bd = Infinity;
    for (const b of this.luecken) {
      const c = Math.cos(b.r), s = Math.sin(b.r), da = seite(b, f), dort = seite(b, z); if (da * dort >= 0) continue;   // beide auf derselben Seite: hilft nicht
      const v = Math.sign(da), davor = Math.hypot(f.x - b.x, f.z - b.z); if (davor > K.UMWEG || davor >= bd) continue;
      if (this.heileMauer.some(q => (q.x - b.x) ** 2 + (q.z - b.z) ** 2 < (q.radius + f.radius) ** 2)) continue;   // zu schmal
      const ab = b.radius + f.radius + 0.1, vx = b.x - s * v * ab, vz = b.z + c * v * ab, laengs = Math.abs((f.x - b.x) * c + (f.z - b.z) * s);
      if (laengs < 0.6 && Math.abs(da) < ab + 0.8) { weg = [b.x + s * v * ab, b.z - c * v * ab]; bd = davor; continue; }   // steht davor: hindurch
      if (this.mauerImWeg(f, vx, vz)) continue;
      weg = [vx, vz]; bd = davor;
    }
    return weg;
  }

  denke(f) {
    const t = EINHEITEN[f.typ], kr = f.kraftBis > this.zeit ? KRAFT[f.typ] : null, eilig = Math.max(f.schreiBis > this.zeit ? K.SCHREI_FAKTOR : 1, kr?.eilig ?? 1);
    if (f.takt > 0) f.takt -= DT * eilig;
    if (f.haelt > this.zeit) { f.zustand = 'steh'; return; }   // steckt in einer Fallgrube
    if (t.heilt) return this.heile(f, t, eilig);
    if (t.tauchen && this.tauche(f, t)) return;
    if (t.flug && this.fliege(f, t)) return;
    if (!this.zielVon(f) || (this.tick + f.id) % K.NEU_ZIELEN === 0) f.ziel = this.sucheZiel(f);
    const z = this.zielVon(f);
    if (!z) { // Wachen gehen zurück auf ihren Posten, eigene Krieger ohne Ziel bleiben stehen
      if (f.posten && Math.hypot(f.posten.x - f.x, f.posten.z - f.z) > 0.3) { f.zustand = 'lauf'; this.laufe(f, f.posten.x, f.posten.z, t.tempo, null); }
      else f.zustand = 'steh';
      return;
    }
    if (this.abstand(f, z) <= t.reichweite) {
      f.zustand = 'kampf'; f.r = Math.atan2(z.x - f.x, z.z - f.z);
      if (f.takt <= 0) { f.takt = t.takt; f.schlagNr++;
        const schaden = Math.round(t.schaden * (f.team === 0 ? this.staerke(f.typ).schaden : f.staerke ?? 1) * (1 + (this.rnd() * 2 - 1) * K.STREUUNG) * (kr?.schaden ?? 1)), ziel = f.ziel.bau !== undefined ? { bau: f.ziel.bau } : { fig: f.ziel.fig };
        if (t.fern) { const dauer = Math.hypot(z.x - f.x, z.z - f.z) / K.PFEIL_TEMPO;
          this.offen.push({ tick: this.tick + Math.max(1, Math.round(dauer / DT)), ziel, schaden, pfeil: true });
          this.ereignisse.push({ art: 'pfeil', id: f.id, vx: f.x, vz: f.z, vy: 1.2, nx: z.x, nz: z.z, ny: z.maxLeben > 400 ? 1.2 : 0.9, dauer }); }
        else this.offen.push({ tick: this.tick + Math.round(K.SCHLAG_VERZUG / DT), ziel, schaden, ...(t.wucht ? { wucht: t.wucht } : null), ...(t.reichweite >= 1.5 ? { lang: true } : null) });
        this.ereignisse.push({ art: 'schlag', id: f.id });
      }
    } else { f.zustand = 'lauf'; const w = f.ziel.ueber; if (w) this.laufe(f, w[0], w[1], t.tempo * eilig, z); else this.laufe(f, z.x, z.z, t.tempo * eilig, z); }
  }

  // Seeschlange (seit 10.12.): taucht nach festem Takt unter (ohne Zufall, versetzt je Figur). Gibt true zurück, solange
  // sie unten ist; dann tut sie nichts.
  tauche(f, t) {
    const [alle, dauer] = t.tauchen, phase = ((this.tick + f.id * 97) * DT) % alle, unten = phase >= alle - dauer;
    if (unten !== !!f.unten) { f.unten = unten; this.ereignisse.push({ art: 'tauch', id: f.id, unten, x: f.x, z: f.z }); if (unten) { f.zustand = 'steh'; f.ziel = null; } else f.takt = Math.max(f.takt, 0.4); }
    return unten;
  }

  // Drache (seit 10.12.): Flug und Boden wechseln sich ab. Im Flug fliegt er über allem auf den nächsten Gegner zu und
  // speit am Ende Feuer in einem Kegel auf alle darin; dann landet er und kämpft wie ein Krieger. Gibt true zurück,
  // solange er fliegt.
  fliege(f, t) {
    const F = t.flug;
    if (f.phase === undefined) { f.phase = 'flug'; f.phaseT = F.flug; f.fliegt = true; }
    f.phaseT -= DT;
    if (f.phase === 'boden') { if (f.phaseT > 0) return false;
      f.phase = 'flug'; f.phaseT = F.flug; f.fliegt = true; f.ziel = null; this.ereignisse.push({ art: 'abheben', id: f.id, x: f.x, z: f.z }); }
    let best = null, bd = Infinity;
    for (const g of this.figuren) { if (g.team === f.team || g.zustand === 'tot') continue; const d = Math.hypot(g.x - f.x, g.z - f.z); if (d < bd) { bd = d; best = g; } }
    if (best) { const dx = best.x - f.x, dz = best.z - f.z; f.r = Math.atan2(dx, dz);
      if (bd > F.abstand) { const v = Math.min(F.tempo * DT, bd - F.abstand); f.x += dx / bd * v; f.z += dz / bd * v; f.zustand = 'lauf'; } else f.zustand = 'kampf'; }
    else f.zustand = 'steh';
    if (f.phaseT > 0) return true;
    // Feuer: alle Gegner im Kegel vor ihm, ein Zufallswert je Feuerstoß
    const schaden = Math.round(F.feuer * (f.staerke ?? 1) * (1 + (this.rnd() * 2 - 1) * K.STREUUNG)), sx = Math.sin(f.r), sz = Math.cos(f.r), ziele = [];
    for (const g of this.figuren) { if (g.team === f.team || g.zustand === 'tot') continue;
      const dx = g.x - f.x, dz = g.z - f.z, d = Math.hypot(dx, dz); if (d > F.lang + g.radius) continue;
      if (d > 0.5 && (dx * sx + dz * sz) / d < Math.cos(F.winkel)) continue; ziele.push(g); }
    this.ereignisse.push({ art: 'feuer', id: f.id, x: f.x, z: f.z, r: f.r, lang: F.lang, winkel: F.winkel, ziele: ziele.map(g => g.id) });
    for (const g of ziele) this.trifft({ ziel: { fig: g.id }, schaden });
    f.phase = 'boden'; f.phaseT = F.boden; f.fliegt = false; f.takt = t.takt; f.ziel = null; f.schlagNr++;
    this.ereignisse.push({ art: 'landung', id: f.id, x: f.x, z: f.z });
    return true;
  }

  // Seherin: geht zum nächsten verwundeten Eigenen (sonst zum nächsten Eigenen) und heilt alle im Umkreis.
  // Verbraucht keinen Zufall, damit Kämpfe ohne Seherin genau gleich bleiben.
  heile(f, t, eilig) {
    let best = null, bd = Infinity, wund = false;
    for (const g of this.figuren) { if (g === f || g.team !== f.team || g.zustand === 'tot' || g.typ === 'seherin') continue;
      const w = g.leben < g.maxLeben, d = Math.hypot(g.x - f.x, g.z - f.z);
      if ((w && !wund) || (w === wund && d < bd)) { best = g; bd = d; wund = w; } }
    if (f.takt <= 0) {
      const geheilt = [];
      for (const g of this.figuren) { if (g.team !== f.team || g.zustand === 'tot' || g.leben >= g.maxLeben) continue;
        if (Math.hypot(g.x - f.x, g.z - f.z) <= t.reichweite) { const v = Math.min(f.team === 0 ? Math.round(t.heilt * this.staerke(f.typ).heilt) : f.heilt ? Math.round(t.heilt * f.heilt) : t.heilt, g.maxLeben - g.leben); g.leben += v; geheilt.push(g.id); } }
      if (geheilt.length) { f.takt = t.takt; f.schlagNr++; this.ereignisse.push({ art: 'heil', id: f.id, x: f.x, z: f.z, ziele: geheilt }, { art: 'schlag', id: f.id }); }
    }
    if (best && bd > 1.6) { f.zustand = 'lauf'; f.ziel = { fig: best.id }; this.laufe(f, best.x, best.z, t.tempo * eilig, null); }
    else { f.zustand = best ? 'kampf' : 'steh'; if (best) f.r = Math.atan2(best.x - f.x, best.z - f.z); }
  }

  // Auf ein Ziel zulaufen. Steht ein anderes Gebäude im Weg, seitlich daran vorbeigleiten.
  laufe(f, zx, zz, tempo, ziel) {
    let dx = zx - f.x, dz = zz - f.z; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
    for (const b of this.heil) { if (b.zerstoert || b === ziel) continue;
      const ox = f.x - b.x, oz = f.z - b.z, weit = b.radius + f.radius + 0.26; if (ox > weit || ox < -weit || oz > weit || oz < -weit) continue;   // sicher zu weit weg
      const od = Math.hypot(ox, oz) || 1e-6;
      if (od < b.radius + f.radius + 0.25 && dx * ox + dz * oz < 0) {
        let tx = -oz / od, tz = ox / od; const seite = tx * dx + tz * dz;
        if (seite < 0 || (seite === 0 && f.id % 2 === 1)) { tx = -tx; tz = -tz; }
        dx = tx; dz = tz; } }
    f.x += dx * tempo * DT; f.z += dz * tempo * DT; f.r = Math.atan2(dx, dz);
  }

  turm(b) {
    const t = BAUTEN[b.typ]; if (b.takt > 0) { b.takt -= DT; return; }
    let best = null, bd = t.reichweite;
    for (const g of this.figuren) { if (g.team !== 0 || g.zustand === 'tot') continue; const d = Math.hypot(g.x - b.x, g.z - b.z); if (d < bd) { bd = d; best = g; } }
    if (!best) return;
    b.takt = t.takt; const dauer = bd / K.PFEIL_TEMPO, schaden = Math.round(b.schaden * (1 + (this.rnd() * 2 - 1) * K.STREUUNG));
    this.offen.push({ tick: this.tick + Math.max(1, Math.round(dauer / DT)), ziel: { fig: best.id }, schaden, pfeil: true });
    this.ereignisse.push({ art: 'pfeil', vx: b.x, vz: b.z, vy: 3.4, nx: best.x, nz: best.z, ny: 0.9, dauer, turm: b.i });
  }

  // ---------- Verteidigungen (seit 26.12.) ----------
  streue(schaden) { return Math.round(schaden * (1 + (this.rnd() * 2 - 1) * K.STREUUNG)); }
  // Katapult: auf die Stelle, an der beim Wurf die meisten Krieger zusammenstehen (bei Gleichstand der nächste)
  katapult(b) {
    const t = BAUTEN[b.typ]; if (b.takt > 0) { b.takt -= DT; return; }
    const da = this.figuren.filter(g => g.team === 0 && g.zustand !== 'tot').map(g => ({ g, d: Math.hypot(g.x - b.x, g.z - b.z) })).filter(e => e.d >= t.mind && e.d <= t.reichweite);
    let best = null, bn = 0, bd = Infinity;
    for (const { g, d } of da) { const n = da.filter(e => Math.hypot(e.g.x - g.x, e.g.z - g.z) <= t.umkreis).length; if (n > bn || (n === bn && d < bd)) { best = g; bn = n; bd = d; } }
    if (!best) return;
    b.takt = t.takt; const dauer = 0.5 + bd / 14;
    this.offen.push({ tick: this.tick + Math.round(dauer / DT), ort: [best.x, best.z], umkreis: t.umkreis, schaden: this.streue(b.schaden) });
    this.ereignisse.push({ art: 'stein', bau: b.i, vx: b.x, vz: b.z, vy: 2.4, nx: best.x, nz: best.z, ny: 0.3, dauer });
  }
  schleuder(b) {
    const t = BAUTEN[b.typ]; if (b.takt > 0) { b.takt -= DT; return; }
    let best = null, bd = 0;
    for (const g of this.figuren) { if (g.team !== 0 || g.zustand === 'tot') continue; const d = Math.hypot(g.x - b.x, g.z - b.z); if (d <= t.reichweite && (!best || g.leben > best.leben)) { best = g; bd = d; } }
    if (!best) return;
    b.takt = t.takt; const dauer = bd / (K.PFEIL_TEMPO * 1.4);
    this.offen.push({ tick: this.tick + Math.max(1, Math.round(dauer / DT)), ziel: { fig: best.id }, schaden: this.streue(b.schaden), pfeil: true });
    this.ereignisse.push({ art: 'bolzen', bau: b.i, vx: b.x, vz: b.z, vy: 1.6, nx: best.x, nz: best.z, ny: 0.9, dauer });
  }
  pech(b) {
    const t = BAUTEN[b.typ]; if (b.takt > 0) { b.takt -= DT; return; }
    const da = this.figuren.filter(g => g.team === 0 && g.zustand !== 'tot' && Math.hypot(g.x - b.x, g.z - b.z) <= t.reichweite); if (!da.length) return;
    b.takt = t.takt; const schaden = this.streue(b.schaden);
    this.ereignisse.push({ art: 'pech', bau: b.i, x: b.x, z: b.z, r: t.reichweite, ziele: da.map(g => g.id) });
    for (const g of da) this.trifft({ ziel: { fig: g.id }, schaden });
  }
  fallgrube(b) {
    if (b.aus) return; const t = BAUTEN[b.typ], da = this.figuren.filter(g => g.team === 0 && g.zustand !== 'tot' && Math.hypot(g.x - b.x, g.z - b.z) <= b.radius); if (!da.length) return;
    b.aus = true; const schaden = this.streue(b.schaden);
    this.ereignisse.push({ art: 'falle', bau: b.i, x: b.x, z: b.z, ziele: da.map(g => g.id) });
    for (const g of da) { g.haelt = this.zeit + t.halt; this.trifft({ ziel: { fig: g.id }, schaden }); }
  }

  trifft(o) {
    if (o.ort) { const [x, z] = o.ort; this.ereignisse.push({ art: 'einschlag', x, z, r: o.umkreis });   // Stein eines Katapults
      for (const g of this.figuren) if (g.team === 0 && g.zustand !== 'tot' && Math.hypot(g.x - x, g.z - z) <= o.umkreis) this.trifft({ ziel: { fig: g.id }, schaden: o.schaden });
      return; }
    if (o.ziel.bau !== undefined) { const b = this.bauten[o.ziel.bau]; if (b.zerstoert) return;
      b.leben -= o.schaden; this.ereignisse.push({ art: 'treffer', x: b.x, z: b.z, bau: b.i, schaden: o.schaden });
      if (b.leben <= 0) { b.leben = 0; b.zerstoert = true; this.heileListe(); const lohn = b.beute;
        for (const k of BEUTE) this.beute[k] += lohn[k] ?? 0;
        this.ereignisse.push({ art: 'einsturz', bau: b.i, typ: b.typ, x: b.x, z: b.z, beute: lohn }); }
      return; }
    const g = this.figuren[o.ziel.fig]; if (g.zustand === 'tot') return;
    if (g.unten || (g.fliegt && !o.pfeil && !o.lang)) { this.ereignisse.push({ art: 'daneben', id: g.id, x: g.x, z: g.z }); return; }   // Seeschlange unten, Drache in der Luft
    if (o.pfeil && EINHEITEN[g.typ].pfeilfest) o.schaden = Math.max(1, Math.round(o.schaden / 2));
    if (g.kraftBis > this.zeit && KRAFT[g.typ].nimmt) o.schaden = Math.max(1, Math.round(o.schaden * KRAFT[g.typ].nimmt));   // Schildwall, Standhaft, Raserei
    g.leben -= o.schaden; this.ereignisse.push({ art: 'treffer', x: g.x, z: g.z, id: g.id, schaden: o.schaden });
    if (g.leben <= 0) { g.leben = 0; g.zustand = 'tot'; g.ziel = null; this.ereignisse.push({ art: 'tod', id: g.id, team: g.team, x: g.x, z: g.z }); }
    // Wucht (Keule des Frostriesen): alle aus derselben Mannschaft nahe am Getroffenen bekommen den halben Schaden
    if (o.wucht) { this.ereignisse.push({ art: 'wucht', x: g.x, z: g.z, r: o.wucht });
      for (const h of this.figuren) { if (h === g || h.team !== g.team || h.zustand === 'tot' || Math.hypot(h.x - g.x, h.z - g.z) > o.wucht) continue;
        this.trifft({ ziel: { fig: h.id }, schaden: Math.max(1, Math.round(o.schaden / 2)) }); } }
  }

  schiebe() {
    const fs = this.figuren, hx = this.feld.b / 2 - 0.3, hz = this.feld.t / 2 - 0.3;
    // Seit 10.12.: Wer fliegt (Drache), schiebt niemanden und wird nicht geschoben; wer fest liegt (Seeschlange), wird
    // nicht geschoben, der andere weicht ganz aus. Zwischen allen anderen wie bisher je die Hälfte.
    for (let a = 0; a < fs.length; a++) { const p = fs[a]; if (p.zustand === 'tot') continue;
      if (p.fliegt) { p.x = Math.max(-hx, Math.min(hx, p.x)); p.z = Math.max(-hz, Math.min(hz, p.z)); continue; }
      const pf = !!EINHEITEN[p.typ].fest;
      for (let b = a + 1; b < fs.length; b++) { const q = fs[b]; if (q.zustand === 'tot' || q.fliegt) continue;
        const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz), min = p.radius + q.radius;
        if (d < min) { const nx = d > 1e-5 ? dx / d : (a % 2 ? 1 : -1), nz = d > 1e-5 ? dz / d : 0, h = (min - d) / 2, qf = !!EINHEITEN[q.typ].fest;
          if (!pf && !qf) { p.x -= nx * h; p.z -= nz * h; q.x += nx * h; q.z += nz * h; }
          else if (pf && !qf) { q.x += nx * h * 2; q.z += nz * h * 2; } else if (!pf) { p.x -= nx * h * 2; p.z -= nz * h * 2; } } }
      if (pf) continue;
      for (const b of this.heil) { if (b.zerstoert) continue;
        const dx = p.x - b.x, dz = p.z - b.z, min = b.radius + p.radius, weit = min + 0.01; if (dx > weit || dx < -weit || dz > weit || dz < -weit) continue;
        const d = Math.hypot(dx, dz);
        if (d < min) { const nx = d > 1e-5 ? dx / d : 0, nz = d > 1e-5 ? dz / d : 1; p.x = b.x + nx * min; p.z = b.z + nz * min; } }
      p.x = Math.max(-hx, Math.min(hx, p.x)); p.z = Math.max(-hz, Math.min(hz, p.z));
    }
  }

  // Kurze Zusammenfassung, an der man zwei Kämpfe vergleichen kann
  abdruck() {
    return [this.tick, this.prozent(), this.runen(), ...this.bauten.map(b => b.leben), ...this.figuren.map(f => `${f.x.toFixed(4)},${f.z.toFixed(4)},${f.leben}`)].join('|');
  }

  // Einen Kampf aus seinen Eingaben nachrechnen
  static dauer = K.ZEIT;
  static wiederhole(seed, dorf, truppe, eingaben, bonus = null) {
    const r = new this(seed, dorf, truppe, bonus), plan = [...eingaben].sort((a, b) => a.tick - b.tick); let i = 0;
    const grenze = Math.ceil(this.dauer / DT) + 5;
    while (!r.fertig && r.tick < grenze) {
      while (i < plan.length && plan[i].tick <= r.tick) { const e = plan[i++];
        if (e.art === 'setze') r.setze(e.typ, e.x, e.z); else if (e.art === 'schrei') r.schreie(); else if (e.art === 'kraft') r.kraft(e.typ); else if (e.art === 'zauber') r.zaubere(e.was, e.x, e.z); else if (e.art === 'ende') r.gibAuf(); }
      if (!r.fertig) r.step();
    }
    return r;
  }
}

// Ein Computer-Spieler für Tests und zum Zuschauen (?auto). Liefert Eingaben mit Zeitpunkt.
// 'klug': alle an einer Ecke der Palisade beim linken Turm, Schildträger zuerst (sie fangen die Pfeile), dann Äxte und
//         Anführer, Bogenschützen dahinter, Kriegsschrei nach dem Durchbruch.
// 'plump': alle auf einmal vorn mitten vor die Palisade, ohne Kriegsschrei.
export const LAUF = 1.25;   // Lauftempo seit 7.12. ×1,25: der kluge Plan schickt die Reihen entsprechend schneller nacheinander los
export const SCHREI_NACH = 10 / LAUF;   // Sekunden nach dem Start, wann der kluge Computer-Spieler ruft (kurz nach dem Ankommen an der Palisade)
export const ANGRIFF = { x: -14.5, z: -4 };   // Stelle des klugen Plans (links neben der Palisade, auf Höhe des Turms)
export function botEingaben(art = 'klug', truppe = TRUPPE, ort = ANGRIFF) {
  const e = [], t = s => Math.round(s / LAUF / DT);
  if (art === 'plump') { let i = 0; for (const typ of KARTEN) for (let k = 0; k < (truppe[typ] ?? 0); k++, i++) e.push({ tick: t(0.5 + i * 0.1), art: 'setze', typ, x: -3 + (i % 7) * 1.0, z: 10 + Math.floor(i / 7) * 0.8 }); return e; }
  // eine Reihe quer zur Anmarschrichtung (nach +x auf die Palisade zu), hinten die Bogenschützen
  const reihe = (typ, n, sek, tiefe, weite) => { for (let i = 0; i < n; i++) e.push({ tick: t(sek + i * 0.25), art: 'setze', typ, x: ort.x - tiefe, z: n === 1 ? ort.z : ort.z - weite / 2 + weite * i / (n - 1) }); };
  reihe('schild', truppe.schild ?? 0, 0.5, 0, 2.5);
  reihe('axt', truppe.axt ?? 0, 2.5, 0.8, 5);
  reihe('anfuehrer', truppe.anfuehrer ?? 0, 4.5, 0.6, 0);
  reihe('bogen', truppe.bogen ?? 0, 6, 2, 4);
  // neue Krieger (seit 8.12.): Schildmaiden vorn bei den Schildträgern, Berserker und Speere hinter den Äxten, Seherin hinten
  reihe('schildmaid', truppe.schildmaid ?? 0, 1.2, 0.3, 3);
  reihe('berserker', truppe.berserker ?? 0, 3.2, 1.0, 4);
  reihe('speer', truppe.speer ?? 0, 3.8, 1.5, 4);
  reihe('seherin', truppe.seherin ?? 0, 5.2, 1.8, 1.5);
  reihe('reiter', truppe.reiter ?? 0, 5.6, 2.6, 5);
  if (truppe.anfuehrer) e.push({ tick: t(SCHREI_NACH), art: 'schrei' });
  return e;
}

// ---------- Feldschlacht (seit 8.12., Wunsch des Users: „Feldschlachten“) ----------
// Offenes Feld ohne Gebäude. Der Gegner schickt sein Heer in Wellen vom hinteren Rand (z −22) los, der Spieler setzt
// seine Krieger in der vorderen Hälfte ab (z ab K.FRONT). Sieg, wenn alle Gegner besiegt sind; nach K.SCHLACHT_ZEIT
// gewinnt, wer anteilig mehr Leben übrig hat. Runen: 1 Sieg, 2 mit mindestens der Hälfte der Truppe, 3 mit 80 %.
// wellen: [Sekunde, { typ: Anzahl }]; staerke: Leben und Schaden der Gegner; beute: Lohn für einen Sieg.
// Werte ein Vorschlag (gemessen mit dem klugen Computer-Spieler, tests/sim.test.mjs).
// Im Schnee kämpfen Draugr statt Wachen und in Schlacht 8 und 10 der Frostriese statt des Fürsten (seit 8.12. abends).
const WL = (t, heer, z) => z === undefined ? [t, heer] : [t, heer, z];   // z: Welle tritt weiter vorn auf (Frostriese, seit 9.12.)
export const RIESE_VORN = -7;   // hier tritt die Welle mit dem Frostriesen auf (Wunsch des Users: „weiter vorn auftreten“), statt am fernen Rand
export const SCHLACHTEN = [
  { name: 'Wolfswiese',     gelaende: 'wiese',  licht: 'morgen', staerke: 1,    wellen: [WL(0, { wache: 3 }), WL(15, { wache: 2, feindbogen: 2 }), WL(30, { wache: 3 })] },
  { name: 'Birkenfeld',     gelaende: 'wiese',  licht: 'tag',    staerke: 1,    wellen: [WL(0, { wache: 3, feindbogen: 1 }), WL(15, { wache: 3, feindbogen: 2 }), WL(30, { wache: 3, feindbogen: 1 })] },
  { name: 'Schneehang',     gelaende: 'schnee', licht: 'tag',    staerke: 1,    wellen: [WL(0, { draugr: 4, feindbogen: 2 }), WL(15, { draugr: 3, feindbogen: 2 }), WL(30, { draugr: 4, feindbogen: 1 })] },
  { name: 'Rabenfurt',      gelaende: 'wiese',  licht: 'abend',  staerke: 1,    wellen: [WL(0, { wache: 4, feindbogen: 2 }), WL(15, { wache: 3, feindbogen: 2, hauptmann: 1 }), WL(30, { wache: 4, feindbogen: 2 })] },
  { name: 'Steinacker',     gelaende: 'wiese',  licht: 'nebel',  staerke: 1.05, wellen: [WL(0, { wache: 4, feindbogen: 2 }), WL(15, { wache: 4, feindbogen: 2, hauptmann: 1 }), WL(30, { wache: 4, feindbogen: 2, hauptmann: 1 })] },
  { name: 'Eisfeld',        gelaende: 'schnee', licht: 'morgen', staerke: 1.1,  wellen: [WL(0, { draugr: 5, feindbogen: 2, hauptmann: 1 }), WL(15, { draugr: 4, feindbogen: 3 }), WL(30, { draugr: 4, feindbogen: 2, hauptmann: 1 })] },
  { name: 'Fürstenwiese',   gelaende: 'wiese',  licht: 'abend',  staerke: 1.1,  wellen: [WL(0, { wache: 5, feindbogen: 3 }), WL(15, { wache: 4, feindbogen: 2, hauptmann: 1 }), WL(30, { wache: 4, feindbogen: 2 }), WL(45, { fuerst: 1, wache: 2 })] },
  { name: 'Frostebene',     gelaende: 'schnee', licht: 'nebel',  staerke: 1.1,  wellen: [WL(0, { draugr: 5, feindbogen: 3, hauptmann: 1 }), WL(15, { draugr: 5, feindbogen: 3 }), WL(30, { draugr: 4, feindbogen: 2, hauptmann: 1 }), WL(45, { frostriese: 1, draugr: 3 }, RIESE_VORN)] },
  { name: 'Nebelmoor',      gelaende: 'wiese',  licht: 'nebel',  staerke: 1.2,  wellen: [WL(0, { wache: 6, feindbogen: 3, hauptmann: 1 }), WL(15, { wache: 5, feindbogen: 3, hauptmann: 1 }), WL(30, { wache: 5, feindbogen: 3, hauptmann: 1 }), WL(45, { fuerst: 1, wache: 3 })] },
  { name: 'Winterschlacht', gelaende: 'schnee', licht: 'abend',  staerke: 1.2,  wellen: [WL(0, { draugr: 6, feindbogen: 3, hauptmann: 1 }), WL(15, { draugr: 5, feindbogen: 3, hauptmann: 1 }), WL(30, { draugr: 5, feindbogen: 3, hauptmann: 1 }), WL(45, { frostriese: 1, draugr: 3 }, RIESE_VORN)] },
  // Kapitel 2 „Eisküste“ (seit 9.12.): frei mit dem Kapitel (Rune in Fürstenhof), danach wie gehabt eine Rune in der vorigen
  { name: 'Eiswacht',       gelaende: 'schnee', licht: 'morgen', staerke: 1.2,  kapitel: 2, wellen: [WL(0, { draugr: 6, feindbogen: 3, hauptmann: 1 }), WL(15, { draugr: 5, feindbogen: 3, hauptmann: 1 }), WL(30, { draugr: 5, feindbogen: 2, hauptmann: 2 })] },
  { name: 'Rabenhöhe',      gelaende: 'wiese',  licht: 'abend',  staerke: 1.25, kapitel: 2, wellen: [WL(0, { wache: 6, feindbogen: 4, hauptmann: 1 }), WL(15, { wache: 5, feindbogen: 3, hauptmann: 1 }), WL(30, { wache: 5, feindbogen: 3, fuerst: 1 }), WL(45, { fuerst: 1, wache: 3 })] },
  { name: 'Nordlichtfeld',  gelaende: 'schnee', licht: 'nebel',  staerke: 1.2,  kapitel: 2, wellen: [WL(0, { draugr: 6, feindbogen: 3, hauptmann: 1 }), WL(15, { draugr: 6, feindbogen: 3, hauptmann: 1 }), WL(30, { draugr: 5, feindbogen: 3, hauptmann: 1 }), WL(45, { frostriese: 1, draugr: 4 }, RIESE_VORN)] },
  { name: 'Jarlswiese',     gelaende: 'wiese',  licht: 'tag',    staerke: 1.25, kapitel: 2, wellen: [WL(0, { wache: 6, feindbogen: 4, hauptmann: 1 }), WL(15, { wache: 5, feindbogen: 3, hauptmann: 1 }), WL(30, { wache: 5, feindbogen: 3, hauptmann: 1 }), WL(45, { fuerst: 2, wache: 3 })] },
  { name: 'Eisthron',       gelaende: 'schnee', licht: 'abend',  staerke: 1.2,  kapitel: 2, wellen: [WL(0, { draugr: 6, feindbogen: 4, hauptmann: 1 }), WL(15, { draugr: 6, feindbogen: 3, hauptmann: 1 }), WL(30, { frostriese: 1, draugr: 3 }, RIESE_VORN), WL(45, { frostriese: 1, draugr: 4 }, RIESE_VORN)] },
  // Kapitel 3 „Drachenküste“ (seit 10.12.): frei mit dem Kapitel (Rune in der Jarlsfeste); in Schlacht 20 „Drachenhort“
  // kommt zuletzt der Drache (tritt wie der Frostriese weiter vorn auf)
  { name: 'Aschenfeld',     gelaende: 'wiese',  licht: 'abend',  staerke: 1.25,  kapitel: 3, wellen: [WL(0, { wache: 6, feindbogen: 4, hauptmann: 1 }), WL(15, { wache: 6, feindbogen: 3, hauptmann: 1 }), WL(30, { wache: 5, feindbogen: 3, fuerst: 1 })] },
  { name: 'Glutwiese',      gelaende: 'wiese',  licht: 'nebel',  staerke: 1.25,  kapitel: 3, wellen: [WL(0, { wache: 6, feindbogen: 4, hauptmann: 1 }), WL(15, { wache: 6, feindbogen: 3, hauptmann: 1 }), WL(30, { wache: 5, feindbogen: 3, hauptmann: 1 }), WL(45, { fuerst: 1, wache: 3 })] },
  { name: 'Rabenklippe',    gelaende: 'schnee', licht: 'abend',  staerke: 1.3,  kapitel: 3, wellen: [WL(0, { draugr: 6, feindbogen: 4, hauptmann: 1 }), WL(15, { draugr: 6, feindbogen: 3, hauptmann: 1 }), WL(30, { draugr: 5, feindbogen: 3, hauptmann: 1 }), WL(45, { frostriese: 1, draugr: 4 }, RIESE_VORN)] },
  { name: 'Feuerhang',      gelaende: 'wiese',  licht: 'abend',  staerke: 1.3,  kapitel: 3, wellen: [WL(0, { wache: 7, feindbogen: 4, hauptmann: 1 }), WL(15, { wache: 6, feindbogen: 4, hauptmann: 1 }), WL(30, { wache: 5, feindbogen: 3, hauptmann: 1 }), WL(45, { fuerst: 1, wache: 3 })] },
  { name: 'Drachenhort',    gelaende: 'wiese',  licht: 'abend',  staerke: 1.3,  kapitel: 3, wellen: [WL(0, { wache: 6, feindbogen: 4, hauptmann: 1 }), WL(15, { wache: 6, feindbogen: 3, hauptmann: 1 }), WL(30, { wache: 4, feindbogen: 3, hauptmann: 1 }), WL(45, { drache: 1, wache: 2 }, RIESE_VORN)] },
];
for (const [i, s] of SCHLACHTEN.entries()) { const f = 1 + 0.3 * i; s.nr = i + 1; s.beute = { holz: Math.round(220 * f), lehm: Math.round(180 * f), eisen: Math.round(80 * f), gold: Math.round(15 * f) }; }
export const SCHLACHT_HINTEN = -22;   // hier stellt sich das gegnerische Heer auf
// Das Heer einer Schlacht als Liste { t, typ, x, z }: Nahkämpfer vorn in einer Reihe, Schützen dahinter
export function heerVon(schlacht) {
  const h = [];
  for (const [t, teile, z0 = SCHLACHT_HINTEN] of schlacht.wellen) {
    const nah = Object.entries(teile).filter(([k]) => !EINHEITEN[k].fern), fern = Object.entries(teile).filter(([k]) => EINHEITEN[k].fern);
    for (const [liste, z] of [[nah, z0], [fern, z0 - 1.6]]) {
      const typen = liste.flatMap(([k, n]) => Array(n).fill(k)), n = typen.length;
      typen.forEach((typ, i) => h.push({ t, typ, x: (i - (n - 1) / 2) * 1.5, z }));
    }
  }
  return h.sort((a, b) => a.t - b.t);
}
export const schlachtNr = n => SCHLACHTEN[Math.max(1, Math.min(SCHLACHTEN.length, n)) - 1];

export class Feldschlacht extends Raubzug {
  static dauer = K.SCHLACHT_ZEIT;
  constructor(seed = 1, schlacht = SCHLACHTEN[0], truppe = TRUPPE, bonus = null) {
    super(seed, { bauten: [], wachen: [], mauer: null }, truppe, bonus);
    this.schlacht = schlacht; this.heer = heerVon(schlacht); this.heerI = 0; this.sieg = false;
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
      this.ereignisse.push({ art: 'gesetzt', id: f.id, typ: h.typ, x: h.x, z: h.z, team: 1 });
    }
  }
  step() { if (this.fertig) { this.ereignisse.length = 0; return; } super.step(); if (!this.fertig) this.ruecke(); }
  darfAbsetzen(x, z) { return darfAbsetzen(x, z, null, this.feld) && z >= K.FRONT; }
  feinde() { return this.figuren.filter(f => f.team === 1 && f.zustand !== 'tot'); }
  feindeUebrig() { return this.feinde().length + this.heer.length - this.heerI; }
  // eigene Krieger suchen den nächsten Gegner auf dem ganzen Feld, Gegner den nächsten eigenen Krieger
  sucheZiel(f) {
    let best = null, bd = Infinity;
    for (const g of this.figuren) { if (g.team === f.team || g.zustand === 'tot' || !this.trifftBar(f, g)) continue; const d = this.abstand(f, g); if (d < bd) { bd = d; best = { fig: g.id }; } }
    const weit = f.team === 0 && EINHEITEN[f.typ].zuerst;   // Reiter: zuerst der nächste Schütze in seiner Sichtweite
    if (weit) { let vd = weit; for (const g of this.figuren) { if (g.team !== 1 || g.zustand === 'tot' || !EINHEITEN[g.typ].fern || !this.trifftBar(f, g)) continue; const d = this.abstand(f, g); if (d < vd) { vd = d; best = { fig: g.id }; } } }
    return best;
  }
  lebenAnteil(team) {
    if (team === 0) { let l = 0; for (const f of this.eigene()) l += f.leben;
      for (const [k, n] of Object.entries(this.vorrat)) l += this.eigenesLeben(k) * (n || 0); return l / (this.truppeLeben || 1); }
    let l = 0; for (const f of this.feinde()) l += f.leben;
    for (let i = this.heerI; i < this.heer.length; i++) l += Math.round(EINHEITEN[this.heer[i].typ].leben * this.schlacht.staerke);
    return l / (this.heerLeben || 1);
  }
  pruefeEnde() {
    if (this.feindeUebrig() === 0) { this.sieg = true; this.beende('alle besiegt'); }
    else if (this.rest() === 0 && this.eigene().length === 0) this.beende('alle gefallen');
    else if (this.zeit >= K.SCHLACHT_ZEIT) { this.sieg = this.lebenAnteil(0) > this.lebenAnteil(1); this.beende('Zeit um'); }
  }
  beende(grund) { if (this.sieg) for (const k of BEUTE) this.beute[k] = this.schlacht.beute[k] ?? 0; super.beende(grund); }
  haeuser() { return []; }
  prozent() { return Math.floor(100 * (1 - this.lebenAnteil(1)) + 1e-9); }
  // Anteil der Truppe, der noch lebt (nicht abgesetzte zählen mit)
  ueberlebt() { return (this.eigene().length + this.rest()) / (this.truppeAnzahl || 1); }
  runen() { if (!this.fertig || !this.sieg) return 0; const u = this.ueberlebt(); return u >= 0.8 ? 3 : u >= 0.5 ? 2 : 1; }
}

// Kluger Computer-Spieler für die Feldschlacht: Reihen quer über das Feld vor der eigenen Hälfte, Schildträger und
// Schildmaiden vorn, Schützen hinten, Kriegsschrei, wenn die Heere aufeinandertreffen.
export const SCHLACHT_SCHREI = 7.5;
export function botSchlacht(truppe = TRUPPE) {
  const e = [], t = s => Math.round(s / DT);
  const reihe = (typ, n, sek, z, weite) => { for (let i = 0; i < n; i++) e.push({ tick: t(sek + i * 0.2), art: 'setze', typ, x: n === 1 ? 0 : -weite / 2 + weite * i / (n - 1), z }); };
  reihe('schild', truppe.schild ?? 0, 0.5, 4, 3);
  reihe('schildmaid', truppe.schildmaid ?? 0, 0.8, 4.2, 5);
  reihe('axt', truppe.axt ?? 0, 1.5, 5.2, 7);
  reihe('berserker', truppe.berserker ?? 0, 1.8, 5.4, 5);
  reihe('anfuehrer', truppe.anfuehrer ?? 0, 2.2, 5.5, 0);
  reihe('speer', truppe.speer ?? 0, 2.4, 6.2, 6);
  reihe('bogen', truppe.bogen ?? 0, 2.8, 8, 6);
  reihe('seherin', truppe.seherin ?? 0, 3.2, 7.5, 2);
  reihe('reiter', truppe.reiter ?? 0, 3.5, 8.6, 8);
  if (truppe.anfuehrer) e.push({ tick: t(SCHLACHT_SCHREI), art: 'schrei' });
  return e;
}
