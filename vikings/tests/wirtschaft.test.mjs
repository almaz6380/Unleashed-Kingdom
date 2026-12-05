// Prüft die Wirtschaft des eigenen Dorfs ohne Browser.  Aufruf im Repo-Ordner: node vikings/tests/wirtschaft.test.mjs
import fs from 'fs';
import { fileURLToPath } from 'url';
import { neuerSpielstand, aktualisiere, sammle, kannVerbessern, verbessere, sofort, goldFuerSofort, bonus, truppeMit, verbucheBeute,
  lagerGrenze, eigenesLager, DORF_GEBAEUDE, ROHSTOFFE, ergaenze, kosten, fehlt, bezahle, ersteSchritte, holeLohn, raubzugFrei, mehrBeute, wirkung } from '../js/wirtschaft.js';
import { alteOrte } from '../js/dorfplan.js';
import { Raubzug, TRUPPE, botEingaben, beispielDorf, BEUTE, BAUTEN } from '../js/sim.js';

let fehler = 0; const ok = (b, t) => { console.log((b ? '  ✓ ' : '  ✗ ') + t); if (!b) fehler++; };
const H = 3600000, M = 60000;
console.log('Reine Rechnung');
const code = fs.readFileSync(fileURLToPath(new URL('../js/wirtschaft.js', import.meta.url)), 'utf8').replace(/\/\/.*$/gm, '');
for (const v of ['Math.random', 'Date', 'document', 'window', 'localStorage']) ok(!new RegExp('\\b' + v.replace('.', '\\.') + '\\b').test(code), `kein ${v} in wirtschaft.js`);

// ein Dorf, in dem alles schon steht (wie vor dem 1.12.)
const stufe1 = () => { const s = neuerSpielstand(0); for (const k of Object.keys(s.stufe)) s.stufe[k] = 1; return s; };

console.log('Neues Dorf (seit 1.12.: leer, nur das Langhaus)');
let s = neuerSpielstand(0);
ok(ROHSTOFFE.every(r => s.roh[r] >= 0) && s.stufe.langhaus === 1 && s.stufe.palisade === 1 && ['holzfaeller', 'lehmgrube', 'eisenmine', 'vorratshaus', 'schmiede', 'trainingsplatz', 'wachturm', 'werft'].every(k => s.stufe[k] === 0),
  'neuer Spielstand: nur das Langhaus steht (Stufe 1), alles andere Stufe 0; die Mauer hat Stufe 1, ihre Stücke kauft man einzeln');
ok(s.orte.length === 1 && s.orte[0].art === 'langhaus', 'nur ein Ort: das Langhaus');
aktualisiere(s, 5 * H); ok(s.voll.holzfaeller === 0 && s.voll.lehmgrube === 0, 'ungebaute Gebäude sammeln nichts');
const b0 = bonus(s); ok(b0.schaden === 1 && b0.leben === 1 && b0.schrei === 6 && Object.keys(b0.truppe).length === 0, 'Stufe 0: kein Bonus, normaler Kriegsschrei (6 s), keine Extra-Krieger');
ok(lagerGrenze(s, 'holz') >= s.roh.holz && lagerGrenze(s, 'gold') >= s.roh.gold, `ohne Vorratshaus passt der Start-Vorrat ins Lager (${lagerGrenze(s, 'holz')} je Rohstoff)`);
const k1 = kosten('holzfaeller', 1); ok(k1 && verbessere(s, 'holzfaeller', 0) && s.bau.stufe === 1 && s.roh.holz === 500 - k1.holz, `erster Bau des Holzfällerlagers: ${k1.holz} Holz, ${k1.lehm} Lehm, ${DORF_GEBAEUDE.holzfaeller.zeit[1]} Minute`);
aktualisiere(s, 1 * M); ok(s.stufe.holzfaeller === 1 && !s.bau, 'danach Stufe 1');
let t = 1 * M; for (const g of ['lehmgrube', 'eisenmine']) { const ok1 = verbessere(s, g, t); t += DORF_GEBAEUDE[g].zeit[1] * M; aktualisiere(s, t); ok(ok1 && s.stufe[g] === 1, `der Start-Vorrat reicht auch für: ${DORF_GEBAEUDE[g].name}`); }
ok(fehlt(s, { holz: 99999 }).startsWith('Es fehlt') && !fehlt(s, { holz: 1 }) && bezahle(s, { holz: 1 }) && !bezahle(s, { holz: 99999 }), 'fehlt() und bezahle() für Mauerstücke, Türme und Tor');
const alt = ergaenze({ v: 1, zeit: 0, roh: { holz: 1, lehm: 2, eisen: 3, gold: 4 }, stufe: { langhaus: 2, holzfaeller: 3, lehmgrube: 1, eisenmine: 1, vorratshaus: 1, schmiede: 1, trainingsplatz: 1, werft: 1 },
  voll: { holzfaeller: 0, lehmgrube: 0, eisenmine: 0 }, bau: null, raubzuege: 7 });
ok(alt.orte.length === alteOrte().length && alt.stufe.holzfaeller === 3 && alt.stufe.wachturm === 1 && alt.stufe.palisade === 1 && alt.raubzuege === 7,
  `alter Spielstand läuft weiter: Stufen bleiben, fehlende Gebäude Stufe 1, alles auf den bisherigen ${alt.orte.length} Plätzen`);

console.log('Erste Schritte (geführter Start)');
s = neuerSpielstand(0);
ok(ersteSchritte(s).map(e => e.geb).join() === 'holzfaeller,lehmgrube,eisenmine,vorratshaus' && ersteSchritte(s).every(e => !e.fertig && !e.abgeholt) && !raubzugFrei(s),
  'neues Dorf: vier Schritte offen (Holzfäller, Lehmgrube, Mine, Vorratshaus), Raubzug gesperrt');
ok(!holeLohn(s, 'holzfaeller'), 'Belohnung gibt es erst, wenn das Gebäude steht');
verbessere(s, 'holzfaeller', 0); aktualisiere(s, 2 * M); const g0 = s.roh.gold;
ok(holeLohn(s, 'holzfaeller') && s.roh.gold === g0 + 20 && !holeLohn(s, 'holzfaeller') && s.roh.gold === g0 + 20, 'Holzfällerlager fertig: 20 Gold, nur einmal');
s.roh.holz = 900; s.roh.lehm = 700; verbessere(s, 'vorratshaus', 3 * M); ok(!raubzugFrei(s), 'Vorratshaus im Bau: Raubzug noch gesperrt');
aktualisiere(s, 6 * M); ok(raubzugFrei(s) && holeLohn(s, 'vorratshaus'), 'Vorratshaus fertig: Raubzug frei, 40 Gold abholbar');
ok(ersteSchritte(alt).every(e => e.fertig && e.abgeholt) && raubzugFrei(alt), 'alter Spielstand: alles erledigt, kein Gold geschenkt, Raubzug frei');

console.log('Sammeln');
s = stufe1();
aktualisiere(s, 2 * H);
ok(Math.round(s.voll.holzfaeller) === 120 && Math.round(s.voll.lehmgrube) === 100 && Math.round(s.voll.eisenmine) === 60, 'nach 2 Stunden: 120 Holz, 100 Lehm, 60 Eisen bereit');
aktualisiere(s, 100 * H);
ok(s.voll.holzfaeller === eigenesLager(s, 'holzfaeller'), `das Gebäude füllt sich nur bis zu seinem Lager (${eigenesLager(s, 'holzfaeller')} Holz)`);
const vorher = s.roh.holz, n = sammle(s, 'holzfaeller');
ok(n > 0 && s.roh.holz === vorher + n && s.roh.holz <= lagerGrenze(s, 'holz'), `Einsammeln bringt ${n} Holz ins Lager`);
s.roh.holz = lagerGrenze(s, 'holz') - 10; aktualisiere(s, 200 * H); const n2 = sammle(s, 'holzfaeller');
ok(n2 === 10 && s.voll.holzfaeller > 0 && s.roh.holz === lagerGrenze(s, 'holz'), 'volles Lager: nur so viel, wie passt; der Rest bleibt im Gebäude');

console.log('Bauen');
s = stufe1();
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
s = stufe1(); const b1 = bonus(s);
ok(b1.schaden === 1 && b1.leben === 1 && b1.schrei === 6, 'Stufe 1: kein Bonus, Kriegsschrei 6 s');
s.stufe.schmiede = 3; s.stufe.trainingsplatz = 3; s.stufe.werft = 2; const b3 = bonus(s), t3 = truppeMit(TRUPPE, b3);
ok(Math.abs(b3.schaden - 1.2) < 1e-9 && Math.abs(b3.leben - 1.1) < 1e-9 && b3.schrei === 7 && t3.axt === TRUPPE.axt + 4, 'ausgebaut: +20 % Schaden, +10 % Leben, 4 Axtkämpfer mehr, Schrei 7 s');
const klug = botEingaben('klug'), mit = Raubzug.wiederhole(101, beispielDorf(), TRUPPE, klug, b3), ohne = Raubzug.wiederhole(101, beispielDorf(), TRUPPE, klug);
ok(mit.zeit < ohne.zeit || mit.eigene().length > ohne.eigene().length, `der Bonus wirkt im Raubzug (${Math.round(mit.zeit)} s statt ${Math.round(ohne.zeit)} s, ${mit.eigene().length} statt ${ohne.eigene().length} überleben)`);
ok(BEUTE.join() === ROHSTOFFE.join() && BAUTEN.langhaus.beute.gold > 0 && BAUTEN.vorrat.beute.lehm > 0, 'Beute: Holz, Lehm, Eisen aus Vorratshäusern, Gold aus dem Langhaus');
s = neuerSpielstand(0); const da = verbucheBeute(s, ohne.beute);
ok(ROHSTOFFE.every(r => da[r] === (ohne.beute[r] ?? 0)) && s.raubzuege === 1, `Beute kommt im Dorf an (${ROHSTOFFE.map(r => da[r] + ' ' + r).join(', ')})`);
// nach wie vielen klugen Raubzügen ist das erste teure Gebäude drin?
s = stufe1(); let z = 0; while (!kannVerbessern(s, 'schmiede').ok && z < 10) { verbucheBeute(s, ohne.beute); z++; }
console.log(`    Schmiede auf Stufe 2: nach ${z} Raubzügen (ohne Sammeln)`);
ok(z >= 1 && z <= 4, 'nach 1 bis 4 Raubzügen lässt sich das erste teure Gebäude verbessern');
// Methalle (seit 5.12.): +10/20/30 % Beute
s = stufe1(); s.stufe.methalle = 0; const roh = { holz: 100, lehm: 50, eisen: 20, gold: 10 };
ok(s.stufe.methalle === 0 && mehrBeute(s, roh).holz === 100, 'ohne Methalle keine Extra-Beute');
s.stufe.methalle = 3; const m3 = mehrBeute(s, roh);
ok(m3.holz === 130 && m3.gold === 13 && wirkung('methalle', 3) === '+30 % Beute je Raubzug', `Methalle Stufe 3: +30 % Beute (${m3.holz} statt 100 Holz)`);
ok(mehrBeute(s, roh, 2).holz === 260, 'der Faktor des überfallenen Dorfs kommt dazu');
console.log(fehler ? `\n${fehler} Prüfung(en) fehlgeschlagen` : '\nAlles grün'); process.exit(fehler ? 1 : 0);
