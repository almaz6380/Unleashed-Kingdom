// Prüft die Regeln des Raubzugs ohne Browser.
// Aufruf im Repo-Ordner:  node vikings/tests/sim.test.mjs
import fs from 'fs';
import { fileURLToPath } from 'url';
import { Raubzug, botEingaben, beispielDorf, darfAbsetzen, TRUPPE, KARTEN, EINHEITEN, BAUTEN, K, DT, DOERFER, dorfNr, plaetzeVon, GRUND_PLAETZE } from '../js/sim.js';
import { neuerSpielstand, bonus, truppeMit } from '../js/wirtschaft.js';

let fehler = 0;
const ok = (bed, text) => { console.log((bed ? '  ✓ ' : '  ✗ ') + text); if (!bed) fehler++; };
const pz = q => Math.round(q * 100) + ' %';

console.log('Regeln bleiben reine Rechnung');
const code = fs.readFileSync(fileURLToPath(new URL('../js/sim.js', import.meta.url)), 'utf8').replace(/\/\/.*$/gm, '');
for (const verboten of ['Math.random', 'Date', 'document', 'window', 'performance'])
  ok(!new RegExp('\\b' + verboten.replace('.', '\\.') + '\\b').test(code), `kein ${verboten} in sim.js`);

console.log('Wiederholbarkeit');
const klug = botEingaben('klug');
const a = Raubzug.wiederhole(7, beispielDorf(), TRUPPE, klug), b = Raubzug.wiederhole(7, beispielDorf(), TRUPPE, klug);
ok(a.abdruck() === b.abdruck(), 'gleiche Startzahl und gleiche Eingaben ergeben denselben Kampf');
ok(a.abdruck() !== Raubzug.wiederhole(8, beispielDorf(), TRUPPE, klug).abdruck(), 'andere Startzahl ergibt einen anderen Kampf');
// Ein Kampf, der Schritt für Schritt gespielt wurde, lässt sich aus seinen aufgezeichneten Eingaben nachrechnen
const live = new Raubzug(21); let i = 0; const plan = [...klug].sort((x, y) => x.tick - y.tick);
while (!live.fertig) { while (i < plan.length && plan[i].tick <= live.tick) { const e = plan[i++]; if (e.art === 'setze') live.setze(e.typ, e.x, e.z); else live.schreie(); } live.step(); }
ok(Raubzug.wiederhole(21, beispielDorf(), TRUPPE, live.eingaben).abdruck() === live.abdruck(), 'ein gespielter Kampf lässt sich aus der Aufzeichnung exakt nachrechnen');

console.log('Absetzen');
const r = new Raubzug(1);
const sz = K.TIEFE / 2 - K.STRAND / 2;      // Mitte des Strands
const m = beispielDorf().mauer;
ok(darfAbsetzen(0, sz) && darfAbsetzen(m.x0 - 4, -5) && darfAbsetzen(m.x1 + 4, -5) && darfAbsetzen(0, m.z0 - 4), 'absetzen geht am Strand und auf der Wiese an allen vier Seiten');
ok(!darfAbsetzen(0, -5) && !darfAbsetzen(m.x0 - 1, -5) && !darfAbsetzen(0, K.TIEFE / 2 + 0.2) && !darfAbsetzen(K.BREITE / 2 + 1, sz), 'nicht in der Palisade, nicht dicht davor, nicht außerhalb des Felds');
ok(r.setze('axt', 0, -5) === null && r.figuren.filter(f => f.team === 0).length === 0, 'im Dorf lässt sich niemand absetzen');
ok(r.setze('axt', 0, sz) !== null && r.vorrat.axt === TRUPPE.axt - 1, 'am Strand schon, die Karte zählt herunter');
ok(r.setze('anfuehrer', 1, sz) !== null && r.setze('anfuehrer', 2, sz) === null, 'den Anführer gibt es nur einmal');
ok(!new Raubzug(1).schreiMoeglich() && r.schreiMoeglich() && r.schreie() && !r.schreiMoeglich(), 'Kriegsschrei nur mit Anführer auf dem Feld und nur einmal');

console.log('Verlauf');
const leer = Raubzug.wiederhole(3, beispielDorf(), TRUPPE, []);
ok(leer.fertig && leer.grund === 'Zeit um' && leer.runen() === 0 && Math.abs(leer.zeit - K.ZEIT) < 0.1, 'ohne Krieger endet der Raubzug nach der Zeit mit 0 Runen');
const einer = Raubzug.wiederhole(3, beispielDorf(), { axt: 1 }, [{ tick: 5, art: 'setze', typ: 'axt', x: 0, z: sz }]);
ok(einer.grund === 'alle gefallen' && einer.runen() === 0, 'ein einzelner Axtkämpfer fällt, der Raubzug endet');
{ // die Palisade hält auf: ein Axtkämpfer vor der Mauer schlägt zuerst ein Stück heraus, erst dann geht es zu den Häusern
  const w = new Raubzug(4, beispielDorf(), { axt: 1 }); w.setze('axt', 0, m.z1 + 3); let erst = null;
  while (!w.fertig && w.zeit < 40) { w.step(); for (const e of w.ereignisse) if (e.art === 'einsturz' && !erst) erst = e.typ; }
  const fig = w.figuren.find(f => f.team === 0);
  ok(erst === 'palisade', `die Palisade hält Krieger auf, sie reißen zuerst ein Stück ein (erstes zerstörtes: ${erst})`);
  ok(w.prozent() === 0 || w.haeuser().some(b => b.zerstoert), 'Palisaden-Stücke zählen nicht zu „Zerstört %“'); }
{ // Lücke in der Mauer (seit 26.12., Wunsch des Users): wer in der Nähe steht, geht hindurch und reißt kein weiteres Stück ein; weit weg wird weiter eingerissen
  const lauf = (abstand, bonus) => { const w = new Raubzug(4, { ...beispielDorf(), wachen: [] }, { axt: 6 }, bonus), i = w.bauten.findIndex(b => b.typ === 'palisade' && Math.abs(b.z - m.z1) < 0.1 && Math.abs(b.x) < 1), b = w.bauten[i]; b.leben = 0; b.zerstoert = true; w.heileListe();
    for (let k = 0; k < 6; k++) w.setze('axt', b.x + abstand + (k % 3) * 0.8, m.z1 + 2.6 + (k > 2 ? 0.8 : 0)); while (!w.fertig && w.prozent() === 0) w.step();
    return { mauer: w.bauten.filter(x => x.typ === 'palisade' && x.zerstoert).length - 1, haus: w.haeuser().some(x => x.leben < x.maxLeben), zeit: w.zeit }; };
  const nah = lauf(4), links = lauf(-6), alt = lauf(4, { altWeg: true });
  ok(!nah.mauer && !links.mauer && nah.haus && links.haus, `offene Mauer: sechs Krieger laufen durch die Lücke (${nah.mauer} und ${links.mauer} weitere Stücke, Haus nach ${nah.zeit.toFixed(0)} s)`);
  ok(alt.mauer > 0, `ältere Apps (altWeg) rechnen wie bisher (${alt.mauer} weitere Stücke)`); }
let schlecht = false; const p = new Raubzug(5); let j = 0;
while (!p.fertig) { while (j < plan.length && plan[j].tick <= p.tick) { const e = plan[j++]; if (e.art === 'setze') p.setze(e.typ, e.x, e.z); else p.schreie(); } p.step();
  for (const f of p.figuren) if (![f.x, f.z, f.r, f.leben].every(Number.isFinite) || Math.abs(f.x) > K.BREITE / 2 || Math.abs(f.z) > K.TIEFE / 2) schlecht = true;
  for (const f of p.figuren) if (f.zustand !== 'tot') for (const g of p.bauten) if (!g.zerstoert && Math.hypot(f.x - g.x, f.z - g.z) < g.radius + f.radius - 0.05) schlecht = true; }
ok(!schlecht, 'keine ungültigen Werte, niemand verlässt das Feld oder steht in einem Gebäude');

console.log('Schwierigkeit des Beispiel-Dorfs (je 20 Raubzüge)');
function reihe(eingaben, n = 20) { let runen = 0, proz = 0, zeit = 0, leb = 0, voll = 0;
  for (let s = 1; s <= n; s++) { const x = Raubzug.wiederhole(100 + s, beispielDorf(), TRUPPE, eingaben); runen += x.runen(); proz += x.prozent(); zeit += x.zeit; leb += x.eigene().length; if (x.runen() === 3) voll++; }
  return { runen: runen / n, proz: proz / n, zeit: zeit / n, leb: leb / n, voll: voll / n }; }
const zeig = (name, x) => console.log(`  ${name}: ${x.runen.toFixed(1)} Runen, ${x.proz.toFixed(0)} % zerstört, ${x.zeit.toFixed(0)} s, ${x.leb.toFixed(1)} von 13 überleben, alles zerstört in ${pz(x.voll)}`);
const gut = reihe(klug), ohneSchrei = reihe(klug.filter(e => e.art !== 'schrei')), plump = reihe(botEingaben('plump'));
zeig('kluger Plan mit Kriegsschrei ', gut); zeig('kluger Plan ohne Kriegsschrei', ohneSchrei); zeig('alle auf einmal vorn mitten   ', plump);
ok(gut.runen >= 2.5 && gut.zeit > 45, 'mit einem klugen Plan ist das Dorf zu schaffen, aber nicht in Sekunden');
ok(gut.leb < 10, 'auch ein kluger Plan kostet Krieger');
ok(gut.proz > ohneSchrei.proz + 5 || gut.zeit < ohneSchrei.zeit - 5, 'der Kriegsschrei hilft messbar');
ok(plump.runen < gut.runen - 0.7 && plump.proz < gut.proz - 10, 'planloses Absetzen ist deutlich schlechter');

console.log('Karte mit 12 Dörfern (je 20 Raubzüge des klugen Plans, ohne und mit voll ausgebautem eigenem Dorf)');
ok(Raubzug.wiederhole(7, dorfNr(1), TRUPPE, klug).abdruck() === a.abdruck(), 'Dorf 1 ist genau das Beispiel-Dorf');
{ const d6 = dorfNr(6), r6 = new Raubzug(3, d6);
  ok(r6.figuren.some(f => f.typ === 'fuerst') && r6.figuren.filter(f => f.typ === 'feindbogen').length === 3 && r6.bauten.filter(b => b.typ === 'turm').length === 3
    && r6.bauten.find(b => b.typ === 'palisade').maxLeben === 650 && r6.bauten.find(b => b.typ === 'turm').schaden === 20, 'Dorf 6: Fürst, 3 feindliche Schützen, 3 Türme, Steinmauer (650 Leben), Pfeile 20 Schaden'); }
{ const voll = neuerSpielstand(0); for (const k of Object.keys(voll.stufe)) voll.stufe[k] = 3; const B = bonus(voll), T = truppeMit(TRUPPE, B), kT = botEingaben('klug', T);
  const miss = (n, t, e, b) => { let runen = 0, eins = 0; for (let s = 1; s <= 20; s++) { const x = Raubzug.wiederhole(100 + s, dorfNr(n), t, e, b); runen += x.runen(); if (x.runen() >= 1) eins++; } return { runen: runen / 20, eins: eins / 20 }; };
  const ohne = [], mit = [];
  for (let n = 1; n <= 12; n++) { ohne.push(miss(n, TRUPPE, klug, null)); mit.push(miss(n, T, kT, B));
    console.log(`    ${n} ${DOERFER[n - 1].name.padEnd(13)} ohne Ausbau ${ohne[n - 1].runen.toFixed(1)} Runen (${pz(ohne[n - 1].eins)} mit Rune) · voll ausgebaut ${mit[n - 1].runen.toFixed(1)} Runen (${pz(mit[n - 1].eins)} mit Rune)`); }
  // 0,2 Runen Spielraum zwischen Nachbarn (seit 7.12., Tempo ×1,25: Dorf 1 und 2 liegen fast gleich, 2,6 und 2,7)
  ok(ohne.slice(0, 6).every((x, i) => i === 0 || x.runen <= ohne[i - 1].runen + 0.2) && ohne[0].runen >= ohne[3].runen + 1 && ohne[5].runen < 0.5, 'ohne Ausbau wird es Dorf für Dorf schwerer, Dorf 6 ist dann kaum zu schaffen');
  ok(mit.every((x, i) => x.runen >= ohne[i].runen) && mit[5].eins >= 0.5, 'mit voll ausgebautem Dorf schafft der kluge Plan auch Dorf 6 knapp (mindestens 1 Rune)');
  // ohne Ausbau 1,3 statt 0,8 seit 26.12.: Krieger laufen durch Mauerlücken, dadurch ist Dorf 5 ohne Ausbau leichter (1,2 statt 0,2), Dorf 11 nicht
  ok(DOERFER.slice(6, 12).every((d, i) => d.nach === i + 1 && Math.abs(ohne[6 + i].runen - ohne[i].runen) <= 1.3 && Math.abs(mit[6 + i].runen - mit[i].runen) <= 0.8),
    'Nachbardörfer 7–12 sind etwa so schwer wie ihr Partner (ausgebaut höchstens 0,8 Runen Unterschied, ohne Ausbau 1,3)'); }
{ const d = dorfNr(7), b = dorfNr(1); const lh = x => x.bauten.find(y => y.typ === 'langhaus');
  ok(d.plan === 'gedreht' && lh(d).z === -10 - lh(b).z && d.bauten.length === b.bauten.length && d.bauten.filter(x => x.typ === 'palisade').every(p => darfAbsetzen(p.x, p.z) === false),
    'Dorf 7 ist gedreht aufgebaut: Langhaus vorn, Palisade an derselben Stelle'); }
console.log('Kapitel 2 „Eisküste“ (seit 9.12., je 20 Raubzüge, voll ausgebautes Dorf)');
{ const { KAPITEL, kapitelVon, dorfVorher } = await import('../js/sim.js');
  ok(DOERFER.length === 24 && DOERFER.slice(12, 18).every((d, i) => d.kapitel === 2 && d.gelaende === 'schnee' && dorfVorher(13 + i) === (i ? 12 + i : 6)) && kapitelVon(12) === 1 && kapitelVon(13) === 2 && KAPITEL[1].ab === 6,
    'Kapitel 2 hat 6 verschneite Dörfer, Dorf 13 wird mit Fürstenhof frei, danach der Reihe nach');
  { const d = dorfNr(18), r = new Raubzug(1, d); ok(r.figuren.some(f => f.typ === 'frostriese') && r.figuren.filter(f => f.typ === 'draugr').length >= 3, 'in der Jarlsfeste wartet der Frostriese mit Draugr');
    const w = new Raubzug(1, dorfNr(15)), dr = w.figuren.find(f => f.typ === 'draugr');
    ok(dr.maxLeben === Math.round(EINHEITEN.draugr.leben * DOERFER[14].staerke) && dr.staerke === DOERFER[14].staerke && w.bauten.find(b => b.typ === 'palisade').maxLeben > 650, 'Wachen, Mauern und Türme der Eisküste sind stärker');
    ok(new Raubzug(1, dorfNr(6)).figuren.every(f => f.staerke === undefined), 'Kapitel 1 bleibt unverändert (keine Stärke)'); }
  const voll = neuerSpielstand(0); for (const k of Object.keys(voll.stufe)) voll.stufe[k] = 3; const B = bonus(voll), T = truppeMit(TRUPPE, B);
  const tg = { anfuehrer: 1, schild: 2, berserker: 2, speer: 3, seherin: 1, axt: 3, schildmaid: 2, bogen: 2 };
  const miss = (n, t, b) => { const e = botEingaben('klug', t); let ru = 0, eins = 0; for (let s = 1; s <= 20; s++) { const x = Raubzug.wiederhole(100 + s, dorfNr(n), t, e, b); ru += x.runen(); if (x.runen()) eins++; } return { runen: ru / 20, eins: eins / 20 }; };
  const ohne = [], std = [], gem = [], best = [];
  for (let n = 13; n <= 18; n++) { const o = miss(n, TRUPPE, null), a = miss(n, T, B), g = miss(n, tg, B); ohne.push(o); std.push(a); gem.push(g); best.push(Math.max(a.runen, g.runen));
    console.log(`    ${n} ${DOERFER[n - 1].name.padEnd(12)} ohne Ausbau ${o.runen.toFixed(1)} · voll ausgebaut ${a.runen.toFixed(1)} (${pz(a.eins)} mit Rune) · gemischt ${g.runen.toFixed(1)} (${pz(g.eins)} mit Rune)`); }
  ok(ohne.every(x => x.runen <= 0.3), 'ohne Ausbau ist die Eisküste nicht zu schaffen');
  ok(best.every((x, i) => i === 0 || x <= best[i - 1] + 0.2) && best[0] >= 2 && best[5] < best[0] - 1, 'Dorf für Dorf schwerer (bestes aus Standard- und gemischter Truppe)');
  ok(gem[5].eins >= 0.4 && std[5].eins <= 0.2, 'die Jarlsfeste schafft nur eine Truppe mit Kriegern aus der Kaserne, und dann knapp'); }
console.log('Neue Krieger aus der Kaserne (seit 8.12.)');
{ const mix = { schild: 2, berserker: 2, speer: 2, seherin: 1, axt: 2, anfuehrer: 1 }, e = botEingaben('klug', mix);
  ok(GRUND_PLAETZE === 14 && plaetzeVon(TRUPPE) === 14 && plaetzeVon(mix) === 14, 'die bisherige Truppe belegt 14 Plätze, der Anführer keinen');
  const x = Raubzug.wiederhole(5, dorfNr(2), mix, e), y = Raubzug.wiederhole(5, dorfNr(2), mix, e);
  ok(x.abdruck() === y.abdruck(), 'gemischte Truppe mit Seherin: gleicher Kampf bei gleicher Startzahl');
  ok(['berserker', 'speer', 'seherin'].every(k => x.figuren.some(f => f.typ === k)), 'der kluge Plan setzt auch die neuen Krieger ab');
  // Heilen: eine Seherin neben einem verwundeten Axtkämpfer
  const r = new Raubzug(1, { bauten: [{ typ: 'huette', x: 0, z: -20 }], wachen: [] }, {}), a = r.neueFigur('axt', 0, 5, 10), s = r.neueFigur('seherin', 0, 6, 10);
  a.leben = 20; s.takt = 0; let heil = 0; for (let i = 0; i < 70; i++) { r.step(); heil += r.ereignisse.filter(e => e.art === 'heil').length; }
  ok(heil >= 2 && a.leben === 20 + heil * EINHEITEN.seherin.heilt && r.bauten[0].leben === r.bauten[0].maxLeben, `Seherin heilt alle 2 s um ${EINHEITEN.seherin.heilt} (${heil}× in gut 2 s, Leben 20 → ${a.leben}) und greift nicht an`);
  // pfeilfest: Pfeil auf Schildmaid und Axtkämpfer
  const q = new Raubzug(1, { bauten: [{ typ: 'huette', x: 0, z: -20 }], wachen: [] }, {}), m = q.neueFigur('schildmaid', 0, 5, 10), b = q.neueFigur('axt', 0, -5, 10);
  for (const f of [m, b]) q.offen.push({ tick: 1, ziel: { fig: f.id }, schaden: 10, pfeil: true }); q.offen.push({ tick: 1, ziel: { fig: m.id }, schaden: 10 }); q.step();
  ok(m.maxLeben - m.leben === 15 && b.maxLeben - b.leben === 10, 'Schildmaid: Pfeile machen halben Schaden, Schläge vollen');
  // Gleichgewicht: keine Aufstellung ist in allen Dörfern klar besser als die bisherige Truppe
  const A = { bisher: { schild: 2, axt: 6, bogen: 4 }, berserker: { schild: 2, berserker: 5 }, speer: { schild: 2, speer: 10 }, schildmaid: { schildmaid: 4, axt: 6 },
    seherin: { schild: 2, axt: 6, bogen: 2, seherin: 1 }, gemischt: { schild: 2, berserker: 2, speer: 2, seherin: 1, axt: 2 } }, N = 10, R = {};
  for (const [name, t0] of Object.entries(A)) { const t = { ...t0, anfuehrer: 1 }; R[name] = [];
    for (let d = 1; d <= 6; d++) { let ru = 0; for (let k = 1; k <= N; k++) ru += Raubzug.wiederhole(k * 7 + d, dorfNr(d), t, botEingaben('klug', t)).runen(); R[name].push(ru / N); }
    console.log(`    ${name.padEnd(10)} Dorf 1–6: ${R[name].map(v => v.toFixed(1)).join(' / ')} Runen`); }
  ok(Object.keys(A).every(n => n === 'bisher' || R[n].some((v, i) => v <= R.bisher[i] + 0.3)), 'keine Aufstellung schlägt die bisherige Truppe in allen Dörfern deutlich');
  ok(Object.keys(A).every(n => n === 'bisher' || R[n].some((v, i) => v >= R.bisher[i])), 'jede neue Aufstellung ist irgendwo mindestens so gut wie die bisherige'); }
console.log('Feldschlachten (seit 8.12.)');
{ const { Feldschlacht, SCHLACHTEN, heerVon, botSchlacht, schlachtNr } = await import('../js/sim.js');
  const { DORF_GEBAEUDE, aufstellung } = await import('../js/wirtschaft.js');
  ok(SCHLACHTEN.length === 20 && SCHLACHTEN.every((s, i) => s.nr === i + 1 && ['wiese', 'schnee'].includes(s.gelaende) && heerVon(s).length > 0 && s.beute.holz > 0), '20 Schlachten mit Gelände, Heer und Lohn');
  ok(SCHLACHTEN.some(s => s.gelaende === 'schnee') && SCHLACHTEN.some(s => s.gelaende === 'wiese'), 'Wiese und Schnee kommen vor');
  ok(SCHLACHTEN.every((s, i) => i === 0 || s.beute.holz > SCHLACHTEN[i - 1].beute.holz), 'jede Schlacht bringt mehr Lohn als die vorige');
  const p = botSchlacht(TRUPPE), x = Feldschlacht.wiederhole(5, schlachtNr(2), TRUPPE, p), y = Feldschlacht.wiederhole(5, schlachtNr(2), TRUPPE, p);
  ok(x.abdruck() === y.abdruck(), 'gleiche Startzahl und Eingaben ergeben dieselbe Schlacht');
  // Schritt für Schritt gespielt und aus der Aufzeichnung nachgerechnet
  const l = new Feldschlacht(9, schlachtNr(3)); let j = 0; const pl = [...p].sort((u, v) => u.tick - v.tick);
  while (!l.fertig) { while (j < pl.length && pl[j].tick <= l.tick) { const e = pl[j++]; if (e.art === 'setze') l.setze(e.typ, e.x, e.z); else l.schreie(); } l.step(); }
  ok(Feldschlacht.wiederhole(9, schlachtNr(3), TRUPPE, l.eingaben).abdruck() === l.abdruck(), 'eine gespielte Schlacht lässt sich exakt nachrechnen');
  const f = new Feldschlacht(1, schlachtNr(1));
  ok(!f.setze('axt', 0, K.FRONT - 1) && !!f.setze('axt', 0, K.FRONT + 1), 'absetzen nur in der eigenen Hälfte');
  ok(f.feinde().length > 0 && f.feinde().every(g => g.z < -15) && f.feindeUebrig() === heerVon(schlachtNr(1)).length, 'die erste Welle steht am fernen Rand, der Rest kommt später');
  const z0 = Math.max(...f.feinde().map(g => g.z)); for (let k = 0; k < 90; k++) f.step();
  ok(Math.max(...f.feinde().map(g => g.z)) > z0 + 5, 'das Gegnerheer marschiert auf die Truppe zu');
  for (let k = 0; k < 35 * 30 && f.heerI < f.heer.length; k++) f.step();
  ok(f.heerI === f.heer.length || f.fertig, 'spätere Wellen kommen nach');
  const leer = new Feldschlacht(1, schlachtNr(1)); while (!leer.fertig) leer.step();
  ok(leer.grund === 'Zeit um' && !leer.sieg && leer.runen() === 0 && Math.abs(leer.zeit - K.SCHLACHT_ZEIT) < 0.1, 'ohne Krieger: nach 3 Minuten verloren, keine Runen');
  const weg = new Feldschlacht(1, schlachtNr(1), { axt: 1 }); weg.setze('axt', 0, 8); while (!weg.fertig) weg.step();
  ok(weg.grund === 'alle gefallen' && !weg.sieg && weg.runen() === 0, 'alle eigenen gefallen: verloren');
  ok(x.fertig && x.sieg && x.grund === 'alle besiegt' && x.runen() >= 1 && x.feindeUebrig() === 0 && x.prozent() === 100 && x.beute.holz === schlachtNr(2).beute.holz, 'alle Gegner besiegt: Sieg, Runen und Lohn');
  ok(x.runen() === (x.ueberlebt() >= 0.8 ? 3 : x.ueberlebt() >= 0.5 ? 2 : 1), `Runen nach Überlebenden (${pz(x.ueberlebt())} → ${x.runen()})`);
  // Schwierigkeit: kluger Computer-Spieler, je 10 Schlachten
  const voll = neuerSpielstand(0); for (const k of Object.keys(DORF_GEBAEUDE)) voll.stufe[k] = 3;
  const tv = aufstellung(voll), bv = bonus(voll), miss = (s, t, b) => { let ru = 0, si = 0; for (let k = 0; k < 10; k++) { const r = Feldschlacht.wiederhole(100 + k, s, t, botSchlacht(t), b); ru += r.runen(); si += r.sieg ? 1 : 0; } return { ru: ru / 10, si: si / 10 }; };
  const neu = SCHLACHTEN.map(s => miss(s, TRUPPE, null)), vo = SCHLACHTEN.map(s => miss(s, tv, bv));
  console.log('    Runen ohne Ausbau: ' + neu.map(m => m.ru.toFixed(1)).join(' / ')); console.log('    Runen voll ausgebaut: ' + vo.map(m => m.ru.toFixed(1)).join(' / '));
  ok(neu[0].ru >= 2.5 && neu[1].ru >= 2.5, 'ein neues Dorf schafft Schlacht 1 und 2 sicher');
  // Schlacht 10: Draugr sind pfeilfest, die Standard-Truppe mit 6 Schützen reicht nicht; eine gemischte Truppe aus der Kaserne gewinnt knapp
  const tg = { anfuehrer: 1, schild: 2, berserker: 2, speer: 3, seherin: 1, axt: 3, schildmaid: 2, bogen: 2 }, gm = [6, 8, 10].map(n => miss(schlachtNr(n), tg, bv));
  console.log('    Runen voll ausgebaut, gemischte Truppe (Schlacht 6, 8, 10): ' + gm.map(m => m.ru.toFixed(1)).join(' / '));
  ok(plaetzeVon(tg) <= plaetzeVon(tv), 'die gemischte Truppe passt ins Langschiff');
  ok(neu[9].si === 0 && gm[2].si > 0 && gm[2].ru < 2.5 && vo[9].ru <= gm[2].ru, 'Schlacht 10 nur voll ausgebaut mit gemischter Truppe, und dann knapp');
  // Draugr und Frostriese (seit 8.12. abends)
  ok(SCHLACHTEN.every(s => (s.gelaende === 'schnee') === heerVon(s).some(h => h.typ === 'draugr')) && SCHLACHTEN.filter(s => heerVon(s).some(h => h.typ === 'frostriese')).map(s => s.nr).join() === '8,10,13,15,18',
    'Draugr kämpfen in allen Schnee-Schlachten und nur dort, der Frostriese in Schlacht 8, 10, 13, 15 (dort zweimal) und 18');
  ok([8, 10].every(n => heerVon(schlachtNr(n)).filter(h => h.t === 45).every(h => h.z > -10 && h.z < 0)) && heerVon(schlachtNr(7)).every(h => h.z <= -22), 'die Welle mit dem Frostriesen tritt weiter vorn auf (Feldmitte), alle anderen am fernen Rand');
  { const w = new Feldschlacht(3, schlachtNr(8), { axt: 3 }); const [a, b, c] = [w.setze('axt', 0, 5), w.setze('axt', 1, 5), w.setze('axt', 9, 5)];
    const l0 = [a.leben, b.leben, c.leben]; w.trifft({ ziel: { fig: a.id }, schaden: 20, wucht: 1.8 });
    ok(l0[0] - a.leben === 20 && l0[1] - b.leben === 10 && c.leben === l0[2] && w.ereignisse.some(e => e.art === 'wucht'), 'die Keule des Frostriesen trifft auch die Nachbarn mit halbem Schaden, entfernte nicht');
    const d = w.figuren.find(f => f.typ === 'draugr'), ld = d.leben; w.trifft({ ziel: { fig: d.id }, schaden: 20, pfeil: true });
    ok(ld - d.leben === 10 && EINHEITEN.frostriese.wucht > 0 && !EINHEITEN.frostriese.pfeilfest, 'Draugr sind pfeilfest (halber Schaden durch Pfeile), der Frostriese nicht'); }
  ok(neu.every((m, i) => i === 0 || m.ru <= neu[i - 1].ru + 0.2), 'ohne Ausbau wird jede Schlacht schwerer (0,2 Runen Spielraum)');
  ok(vo.every((m, i) => m.ru >= neu[i].ru), 'mit Ausbau nirgends schlechter');
  // Kapitel 2 (seit 9.12.): Schlacht 11–15 nur voll ausgebaut mit gemischter Truppe, Schlacht 11 etwa wie Schlacht 8
  const g2 = [11, 12, 13, 14, 15].map(n => miss(schlachtNr(n), tg, bv));
  console.log('    Kapitel 2, voll ausgebaut, gemischte Truppe (Schlacht 11–15): ' + g2.map(m => `${m.ru.toFixed(1)} (${pz(m.si)} Sieg)`).join(' / '));
  ok(SCHLACHTEN.slice(10, 15).every(s => s.kapitel === 2) && neu.slice(10).every(m => m.si === 0), 'Kapitel 2 und 3: ohne Ausbau keine Schlacht zu gewinnen');
  ok(g2.every(m => m.si >= 0.3) && g2[4].ru < g2[0].ru - 0.8 && Math.abs(g2[0].ru - gm[1].ru) <= 0.6, 'Kapitel 2: jede Schlacht mit gemischter Truppe zu gewinnen, Schlacht 15 deutlich schwerer als 11, Schlacht 11 etwa wie 8'); }
console.log('Kapitel 3 „Drachenküste“ mit Seeschlange und Drache (seit 10.12.)');
{ const { KAPITEL, kapitelVon, dorfVorher, Feldschlacht, SCHLACHTEN, heerVon, botSchlacht, schlachtNr } = await import('../js/sim.js');
  ok(DOERFER.slice(18).every((d, i) => d.kapitel === 3 && dorfVorher(19 + i) === 18 + i) && kapitelVon(19) === 3 && KAPITEL[2].ab === 18 && SCHLACHTEN.slice(15).every(s => s.kapitel === 3),
    'Kapitel 3 hat 6 Dörfer und 5 Schlachten, Dorf 19 wird mit der Jarlsfeste frei');
  // Seeschlange: liegt im Meer vor dem Strand, auch im gedrehten Dorf; bewegt sich nicht, taucht unter
  const d20 = dorfNr(20), w20 = d20.wachen.find(w => w.typ === 'seeschlange');
  ok(!dorfNr(19).wachen.some(w => w.typ === 'seeschlange') && DOERFER.slice(19).every((_, i) => dorfNr(20 + i).wachen.some(w => w.typ === 'seeschlange')) && d20.plan === 'gedreht' && w20.z > K.TIEFE / 2 - K.STRAND,
    'ab Dorf 20 liegt eine Seeschlange vor dem Strand, im gedrehten Dorf nicht mitgedreht');
  { const r = new Raubzug(3, dorfNr(21), { axt: 6, schild: 2 }), s = r.figuren.find(f => f.typ === 'seeschlange'), x0 = s.x, z0 = s.z;
    for (let k = 0; k < 8; k++) r.setze(k < 2 ? 'schild' : 'axt', 2 + k * 0.8, 21);
    let tauch = 0, wucht = 0, unten = 0, unterTreffer = 0;
    while (!r.fertig && r.zeit < 40) { r.step(); for (const e of r.ereignisse) { if (e.art === 'tauch') tauch++; if (e.art === 'wucht') wucht++; if (e.art === 'treffer' && e.id === s.id && s.unten) unterTreffer++; } if (s.unten) unten++; }
    ok(s.x === x0 && s.z === z0 && s.leben < s.maxLeben && wucht > 0, 'die Seeschlange bleibt liegen, beißt mit Wucht und wird am Strand getroffen');
    ok(tauch >= 4 && Math.abs(unten * DT / Math.min(r.zeit, 40) - 3 / 12) < 0.08 && unterTreffer === 0, `sie taucht regelmäßig unter (${tauch} Wechsel, ${pz(unten * DT / r.zeit)} der Zeit), dann trifft sie niemand`);
    ok(r.eigene().length <= 5, `wer vor ihr am Strand absetzt, verliert Krieger (${8 - r.eigene().length} von 8 gefallen)`); }
  // Drache: fliegt, speit Feuer, landet; in der Luft treffen ihn nur Pfeile und Speere
  ok(heerVon(schlachtNr(20)).some(h => h.typ === 'drache' && h.t === 45 && h.z > -10) && SCHLACHTEN.every((s, i) => i === 19 || !heerVon(s).some(h => h.typ === 'drache')), 'der Drache kommt nur in Schlacht 20, zuletzt und weiter vorn');
  { const f = new Feldschlacht(2, schlachtNr(20), { axt: 1, bogen: 1, speer: 1 }), dr = f.neueFigur('drache', 1, 0, -5, { frei: true, posten: { x: 0, z: 12 } });
    const [ax, bo, sp] = [f.setze('axt', 0, 4), f.setze('bogen', 1, 6), f.setze('speer', -1, 5)];
    ok(dr.fliegt === undefined && (f.step(), dr.fliegt) && !f.trifftBar(ax, dr) && f.trifftBar(bo, dr) && f.trifftBar(sp, dr), 'der Drache fliegt: Axtkämpfer erreichen ihn nicht, Bogen und Speer schon');
    for (const g of [ax, bo, sp]) g.leben = g.maxLeben = 5000;   // damit sie die ersten Wellen überstehen
    const l0 = dr.leben; f.trifft({ ziel: { fig: dr.id }, schaden: 10 }); f.trifft({ ziel: { fig: dr.id }, schaden: 10, pfeil: true }); f.trifft({ ziel: { fig: dr.id }, schaden: 10, lang: true });
    ok(l0 - dr.leben === 20, 'Schläge gehen in der Luft daneben, Pfeil und Speer treffen');
    let feuer = null, landung = 0, abheben = 0; for (let k = 0; k < 12 * 30 && !f.fertig; k++) { f.step(); for (const e of f.ereignisse) { if (e.art === 'feuer' && !feuer) feuer = { ...e, t: f.zeit }; if (e.art === 'landung') landung++; if (e.art === 'abheben') abheben++; } }
    ok(feuer && Math.abs(feuer.t - EINHEITEN.drache.flug.flug) < 0.2 && feuer.ziele.length >= 1 && landung >= 1 && abheben >= 1, `nach ${EINHEITEN.drache.flug.flug} s Flug speit er Feuer (${feuer?.ziele.length} getroffen), landet und hebt wieder ab`); }
  { const p = botSchlacht({ anfuehrer: 1, bogen: 4, axt: 6 }), x = Feldschlacht.wiederhole(4, schlachtNr(20), { anfuehrer: 1, bogen: 4, axt: 6 }, p), y = Feldschlacht.wiederhole(4, schlachtNr(20), { anfuehrer: 1, bogen: 4, axt: 6 }, p);
    const z = Raubzug.wiederhole(4, dorfNr(24), TRUPPE, klug), z2 = Raubzug.wiederhole(4, dorfNr(24), TRUPPE, klug);
    ok(x.abdruck() === y.abdruck() && z.abdruck() === z2.abdruck(), 'mit Drache und Seeschlange: gleiche Startzahl, gleicher Kampf'); }
  // Schwierigkeit: voll ausgebaut, bestes aus Standard- und gemischter Truppe
  const { aufstellung } = await import('../js/wirtschaft.js');
  const voll = neuerSpielstand(0); for (const k of Object.keys(voll.stufe)) voll.stufe[k] = 3; const B = bonus(voll), T = aufstellung(voll);
  const tg = { anfuehrer: 1, schild: 2, berserker: 2, speer: 3, seherin: 1, axt: 3, schildmaid: 2, bogen: 2 }, N = 10;
  const dorfMiss = (n, t) => { let ru = 0; for (let s = 1; s <= N; s++) ru += Raubzug.wiederhole(100 + s, dorfNr(n), t, botEingaben('klug', t), B).runen(); return ru / N; };
  const best = []; for (let n = 19; n <= 24; n++) { const a = dorfMiss(n, T), g = dorfMiss(n, tg), o = dorfMiss(n, TRUPPE); best.push(Math.max(a, g));
    console.log(`    ${n} ${DOERFER[n - 1].name.padEnd(13)} voll ausgebaut ${a.toFixed(1)} · gemischt ${g.toFixed(1)} · ohne Ausbau ${o.toFixed(1)}`); if (o > 0.3) ok(false, `Dorf ${n} ohne Ausbau zu leicht`); }
  // Spielraum 0,6 statt 0,2 seit 26.12. (Weg durch Mauerlücken): Dorf 23 und 24 liegen dadurch andersherum, alle bleiben zu schaffen
  ok(best.every((x, i) => i === 0 || x <= best[i - 1] + 0.6) && best[0] >= 1.8 && best[5] >= 0.5 && best[5] < best[0] - 0.3, 'Dorf für Dorf schwerer, auch Drachenwacht noch zu schaffen');
  const sm = n => { let ru = 0, si = 0; for (let k = 0; k < N; k++) { const r = Feldschlacht.wiederhole(100 + k, schlachtNr(n), tg, botSchlacht(tg), B); ru += r.runen(); si += r.sieg ? 1 : 0; } return { ru: ru / N, si: si / N }; };
  const g3 = [16, 17, 18, 19, 20].map(sm);
  console.log('    Schlacht 16–20, voll ausgebaut, gemischt: ' + g3.map(m => `${m.ru.toFixed(1)} (${pz(m.si)} Sieg)`).join(' / '));
  ok(g3.every(m => m.si >= 0.4) && g3[4].ru < g3[0].ru - 0.5 && g3[4].si <= 0.8, 'jede Schlacht des Kapitels zu gewinnen, der Drachenhort deutlich schwerer als die erste'); }
console.log('Angaben stimmen');
ok(KARTEN.every(k => EINHEITEN[k] && EINHEITEN[k].platz >= 0) && Object.values(BAUTEN).every(t => t.leben > 0 && t.radius > 0), 'jede Karte hat Werte, jedes Gebäude hat Leben');
ok(Math.abs(1 / DT - 30) < 1e-9, '30 Rechenschritte je Sekunde');

console.log(fehler ? `\n${fehler} Prüfung(en) fehlgeschlagen` : '\nAlles grün');
process.exit(fehler ? 1 : 0);
