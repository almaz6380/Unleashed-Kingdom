// Prüft die Regeln des Raubzugs ohne Browser.
// Aufruf im Repo-Ordner:  node vikings/tests/sim.test.mjs
import fs from 'fs';
import { fileURLToPath } from 'url';
import { Raubzug, botEingaben, beispielDorf, darfAbsetzen, TRUPPE, KARTEN, EINHEITEN, BAUTEN, K, DT, DOERFER, dorfNr } from '../js/sim.js';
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
  for (let n = 1; n <= DOERFER.length; n++) { ohne.push(miss(n, TRUPPE, klug, null)); mit.push(miss(n, T, kT, B));
    console.log(`    ${n} ${DOERFER[n - 1].name.padEnd(13)} ohne Ausbau ${ohne[n - 1].runen.toFixed(1)} Runen (${pz(ohne[n - 1].eins)} mit Rune) · voll ausgebaut ${mit[n - 1].runen.toFixed(1)} Runen (${pz(mit[n - 1].eins)} mit Rune)`); }
  // 0,2 Runen Spielraum zwischen Nachbarn (seit 7.12., Tempo ×1,25: Dorf 1 und 2 liegen fast gleich, 2,6 und 2,7)
  ok(ohne.slice(0, 6).every((x, i) => i === 0 || x.runen <= ohne[i - 1].runen + 0.2) && ohne[0].runen >= ohne[3].runen + 1 && ohne[5].runen < 0.5, 'ohne Ausbau wird es Dorf für Dorf schwerer, Dorf 6 ist dann kaum zu schaffen');
  ok(mit.every((x, i) => x.runen >= ohne[i].runen) && mit[5].eins >= 0.5, 'mit voll ausgebautem Dorf schafft der kluge Plan auch Dorf 6 knapp (mindestens 1 Rune)');
  ok(DOERFER.slice(6).every((d, i) => d.nach === i + 1 && Math.abs(ohne[6 + i].runen - ohne[i].runen) <= 0.8 && Math.abs(mit[6 + i].runen - mit[i].runen) <= 0.8),
    'Nachbardörfer 7–12 sind etwa so schwer wie ihr Partner (höchstens 0,8 Runen Unterschied)'); }
{ const d = dorfNr(7), b = dorfNr(1); const lh = x => x.bauten.find(y => y.typ === 'langhaus');
  ok(d.plan === 'gedreht' && lh(d).z === -10 - lh(b).z && d.bauten.length === b.bauten.length && d.bauten.filter(x => x.typ === 'palisade').every(p => darfAbsetzen(p.x, p.z) === false),
    'Dorf 7 ist gedreht aufgebaut: Langhaus vorn, Palisade an derselben Stelle'); }
console.log('Angaben stimmen');
ok(KARTEN.every(k => EINHEITEN[k] && TRUPPE[k] > 0) && Object.values(BAUTEN).every(t => t.leben > 0 && t.radius > 0), 'jede Karte hat Werte, jedes Gebäude hat Leben');
ok(Math.abs(1 / DT - 30) < 1e-9, '30 Rechenschritte je Sekunde');

console.log(fehler ? `\n${fehler} Prüfung(en) fehlgeschlagen` : '\nAlles grün');
process.exit(fehler ? 1 : 0);
