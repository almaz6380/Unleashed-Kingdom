// Prüft die Wirtschaft des eigenen Dorfs ohne Browser.  Aufruf im Repo-Ordner: node vikings/tests/wirtschaft.test.mjs
import fs from 'fs';
import { fileURLToPath } from 'url';
import { neuerSpielstand, aktualisiere, sammle, kannVerbessern, verbessere, sofort, goldFuerSofort, bonus, truppeMit, verbucheBeute,
  lagerGrenze, eigenesLager, DORF_GEBAEUDE, ROHSTOFFE } from '../js/wirtschaft.js';
import { Raubzug, TRUPPE, botEingaben, beispielDorf, BEUTE, BAUTEN } from '../js/sim.js';

let fehler = 0; const ok = (b, t) => { console.log((b ? '  ✓ ' : '  ✗ ') + t); if (!b) fehler++; };
const H = 3600000, M = 60000;
console.log('Reine Rechnung');
const code = fs.readFileSync(fileURLToPath(new URL('../js/wirtschaft.js', import.meta.url)), 'utf8').replace(/\/\/.*$/gm, '');
for (const v of ['Math.random', 'Date', 'document', 'window', 'localStorage']) ok(!new RegExp('\\b' + v.replace('.', '\\.') + '\\b').test(code), `kein ${v} in wirtschaft.js`);

console.log('Sammeln');
let s = neuerSpielstand(0);
ok(ROHSTOFFE.every(r => s.roh[r] >= 0) && Object.values(s.stufe).every(v => v === 1), 'neuer Spielstand: Rohstoffe da, alle Gebäude Stufe 1');
aktualisiere(s, 2 * H);
ok(Math.round(s.voll.holzfaeller) === 120 && Math.round(s.voll.lehmgrube) === 100 && Math.round(s.voll.eisenmine) === 60, 'nach 2 Stunden: 120 Holz, 100 Lehm, 60 Eisen bereit');
aktualisiere(s, 100 * H);
ok(s.voll.holzfaeller === eigenesLager(s, 'holzfaeller'), `das Gebäude füllt sich nur bis zu seinem Lager (${eigenesLager(s, 'holzfaeller')} Holz)`);
const vorher = s.roh.holz, n = sammle(s, 'holzfaeller');
ok(n > 0 && s.roh.holz === vorher + n && s.roh.holz <= lagerGrenze(s, 'holz'), `Einsammeln bringt ${n} Holz ins Lager`);
s.roh.holz = lagerGrenze(s, 'holz') - 10; aktualisiere(s, 200 * H); const n2 = sammle(s, 'holzfaeller');
ok(n2 === 10 && s.voll.holzfaeller > 0 && s.roh.holz === lagerGrenze(s, 'holz'), 'volles Lager: nur so viel, wie passt; der Rest bleibt im Gebäude');

console.log('Bauen');
s = neuerSpielstand(0);
ok(!kannVerbessern(s, 'schmiede').ok && kannVerbessern(s, 'schmiede').grund.includes('Es fehlt'), 'zu wenig Rohstoffe: verbessern geht nicht, der Grund wird genannt');
ok(kannVerbessern(s, 'holzfaeller').ok, 'das Holzfällerlager lässt sich mit den Start-Rohstoffen verbessern');
const h0 = s.roh.holz; ok(verbessere(s, 'holzfaeller', 0) && s.roh.holz === h0 - 200 && s.bau?.geb === 'holzfaeller', 'Verbessern zieht die Kosten ab und beginnt den Bau');
ok(!kannVerbessern(s, 'lehmgrube').ok, 'nur ein Bau zur selben Zeit');
aktualisiere(s, 2 * M); ok(s.stufe.holzfaeller === 1, 'nach 2 Minuten noch Stufe 1 (Bau dauert 3 Minuten)');
aktualisiere(s, 3 * M); ok(s.stufe.holzfaeller === 2 && !s.bau, 'nach 3 Minuten Stufe 2');
s.roh = { holz: 9999, lehm: 9999, eisen: 9999, gold: 9999 };
ok(!kannVerbessern(s, 'holzfaeller').ok && kannVerbessern(s, 'holzfaeller').grund.includes('Langhaus'), 'Stufe 3 erst, wenn das Langhaus Stufe 2 hat');
verbessere(s, 'langhaus', 10 * M); const g = goldFuerSofort(s, 10 * M);
ok(g === 20 && sofort(s, 10 * M) && s.stufe.langhaus === 2 && s.roh.gold === 9999 - 20, 'Gold macht den Bau sofort fertig (2 Gold je Minute)');

console.log('Raubzug');
s = neuerSpielstand(0); const b1 = bonus(s);
ok(b1.schaden === 1 && b1.leben === 1 && b1.schrei === 6, 'Stufe 1: kein Bonus, Kriegsschrei 6 s');
s.stufe.schmiede = 3; s.stufe.trainingsplatz = 3; s.stufe.werft = 2; const b3 = bonus(s), t3 = truppeMit(TRUPPE, b3);
ok(Math.abs(b3.schaden - 1.2) < 1e-9 && Math.abs(b3.leben - 1.1) < 1e-9 && b3.schrei === 7 && t3.axt === TRUPPE.axt + 4, 'ausgebaut: +20 % Schaden, +10 % Leben, 4 Axtkämpfer mehr, Schrei 7 s');
const klug = botEingaben('klug'), mit = Raubzug.wiederhole(101, beispielDorf(), TRUPPE, klug, b3), ohne = Raubzug.wiederhole(101, beispielDorf(), TRUPPE, klug);
ok(mit.zeit < ohne.zeit || mit.eigene().length > ohne.eigene().length, `der Bonus wirkt im Raubzug (${Math.round(mit.zeit)} s statt ${Math.round(ohne.zeit)} s, ${mit.eigene().length} statt ${ohne.eigene().length} überleben)`);
ok(BEUTE.join() === ROHSTOFFE.join() && BAUTEN.langhaus.beute.gold > 0 && BAUTEN.vorrat.beute.lehm > 0, 'Beute: Holz, Lehm, Eisen aus Vorratshäusern, Gold aus dem Langhaus');
s = neuerSpielstand(0); const da = verbucheBeute(s, ohne.beute);
ok(ROHSTOFFE.every(r => da[r] === (ohne.beute[r] ?? 0)) && s.raubzuege === 1, `Beute kommt im Dorf an (${ROHSTOFFE.map(r => da[r] + ' ' + r).join(', ')})`);
// nach wie vielen klugen Raubzügen ist das erste teure Gebäude drin?
s = neuerSpielstand(0); let z = 0; while (!kannVerbessern(s, 'schmiede').ok && z < 10) { verbucheBeute(s, ohne.beute); z++; }
console.log(`    Schmiede auf Stufe 2: nach ${z} Raubzügen (ohne Sammeln)`);
ok(z >= 1 && z <= 4, 'nach 1 bis 4 Raubzügen lässt sich das erste teure Gebäude verbessern');
console.log(fehler ? `\n${fehler} Prüfung(en) fehlgeschlagen` : '\nAlles grün'); process.exit(fehler ? 1 : 0);
