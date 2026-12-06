// Prüft, wie aus einem selbst gebauten Dorf ein Kampfplatz für andere Spieler wird (js/ziel.js).
// Aufruf im Repo-Ordner:  node vikings/tests/ziel.test.mjs
import fs from 'fs';
import { fileURLToPath } from 'url';
import { Raubzug, botEingaben, TRUPPE, K, BAUTEN } from '../js/sim.js';
import { neuerSpielstand, bonus, truppeMit } from '../js/wirtschaft.js';
import { startOrte, alteOrte } from '../js/dorfplan.js';
import { alsZiel, angriffsOrt, BEUTE_ANTEIL } from '../js/ziel.js';

let fehler = 0;
const ok = (bed, text) => { console.log((bed ? '  ✓ ' : '  ✗ ') + text); if (!bed) fehler++; };

console.log('Reine Rechnung');
const code = fs.readFileSync(fileURLToPath(new URL('../js/ziel.js', import.meta.url)), 'utf8').replace(/\/\/.*$/gm, '');
for (const v of ['Math.random', 'Date', 'document', 'window']) ok(!new RegExp('\\b' + v.replace('.', '\\.') + '\\b').test(code), `kein ${v} in ziel.js`);

// Drei typische Dörfer: ganz neu, halb ausgebaut, voll ausgebaut
const neu = neuerSpielstand(0); neu.orte = startOrte(); neu.roh = { holz: 500, lehm: 300, eisen: 100, gold: 50 };
const halb = neuerSpielstand(0); halb.orte = alteOrte().filter(o => !['palisade', 'tor', 'wachturm'].includes(o.art) || o.art === 'wachturm' && o.x < 0);
for (const k of Object.keys(halb.stufe)) halb.stufe[k] = 1; halb.stufe.langhaus = 2; halb.stufe.wachturm = 1;
halb.roh = { holz: 1000, lehm: 1000, eisen: 400, gold: 300 };
const voll = neuerSpielstand(0); voll.orte = alteOrte(); for (const k of Object.keys(voll.stufe)) voll.stufe[k] = 3;
voll.roh = { holz: 5000, lehm: 5000, eisen: 3000, gold: 2000 };

console.log('Umwandlung');
for (const [name, st] of [['neu', neu], ['halb', halb], ['voll', voll]]) {
  const z = alsZiel(st, name);
  const typen = new Set(z.bauten.map(b => b.typ));
  ok(z.bauten.filter(b => b.typ === 'langhaus').length === 1, `${name}: genau ein Langhaus`);
  ok([...typen].every(t => BAUTEN[t]), `${name}: nur bekannte Bautypen (${[...typen].join(', ')})`);
  ok(z.feld.b >= K.BREITE && z.feld.t >= K.TIEFE, `${name}: Feld ${z.feld.b} × ${z.feld.t} m, mindestens ${K.BREITE} × ${K.TIEFE}`);
  ok(z.bauten.every(b => Math.abs(b.x) < z.feld.b / 2 - 2 && b.z > -z.feld.t / 2 + 2 && b.z < z.feld.t / 2 - K.STRAND - 2), `${name}: alle Gebäude auf dem Feld, vor dem Strand`);
  const r = new Raubzug(1, z, TRUPPE);
  const sz = z.feld.t / 2 - K.STRAND / 2;
  ok(r.darfAbsetzen(0, sz) && r.darfAbsetzen(z.mauer.x0 - 3, 0), `${name}: am Strand und neben dem Dorf darf man absetzen`);
  const lh = z.bauten.find(b => b.typ === 'langhaus');
  ok(!r.darfAbsetzen(lh.x, lh.z), `${name}: im Dorf nicht`);
  ok(r.darfAbsetzen(angriffsOrt(z).x, angriffsOrt(z).z), `${name}: am Angriffsort des Computers schon`);
  const beute = {}; for (const b of z.bauten) for (const [k, n] of Object.entries(b.beute ?? {})) beute[k] = (beute[k] ?? 0) + n;
  ok(['holz', 'lehm', 'eisen', 'gold'].every(k => beute[k] === Math.floor(st.roh[k] * BEUTE_ANTEIL)), `${name}: Beute ist ${BEUTE_ANTEIL * 100} % des Lagers (${JSON.stringify(beute)})`);
  console.log(`    ${z.bauten.length} Gebäude (${z.bauten.filter(b => b.typ === 'palisade').length} Palisaden-Stücke, ${z.bauten.filter(b => b.typ === 'turm').length} Türme), ${z.wachen.length} Wachen`);
}
ok(JSON.stringify(alsZiel(voll)) === JSON.stringify(alsZiel(JSON.parse(JSON.stringify(voll)))), 'gleiches Dorf ergibt denselben Kampfplatz');

console.log('Schwierigkeit (kluger Computer-Spieler, 20 Kämpfe je Dorf)');
const vollerAngreifer = neuerSpielstand(0); for (const k of Object.keys(vollerAngreifer.stufe)) vollerAngreifer.stufe[k] = 3;
const B = bonus(vollerAngreifer), T = truppeMit(TRUPPE, B);
const miss = (z, t, b) => { const e = botEingaben('klug', t, angriffsOrt(z)); let runen = 0, proz = 0;
  for (let s = 1; s <= 20; s++) { const x = Raubzug.wiederhole(200 + s, z, t, e, b); runen += x.runen(); proz += x.prozent(); }
  return { runen: runen / 20, proz: proz / 20 }; };
const erg = {};
for (const [name, st] of [['neu', neu], ['halb', halb], ['voll', voll]]) {
  const z = alsZiel(st, name), o = miss(z, TRUPPE), m = miss(z, T, B); erg[name] = { o, m };
  console.log(`    ${name.padEnd(5)} ohne Ausbau ${o.runen.toFixed(1)} Runen (${o.proz.toFixed(0)} %) · voll ausgebaut ${m.runen.toFixed(1)} Runen (${m.proz.toFixed(0)} %)`);
}
ok(erg.neu.o.runen >= 2, 'ein neues Dorf ist leicht zu überfallen');
ok(erg.voll.o.runen < erg.neu.o.runen && erg.voll.o.runen < erg.halb.o.runen + 0.01, 'ein voll ausgebautes Dorf wehrt sich besser');
ok(erg.voll.m.runen >= 1, 'mit vollem Ausbau schafft man auch ein starkes Dorf zumindest teilweise');

console.log(fehler ? `\n${fehler} Fehler` : '\nAlles grün');
process.exit(fehler ? 1 : 0);
