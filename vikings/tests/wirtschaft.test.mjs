// Prüft die Wirtschaft des eigenen Dorfs ohne Browser.  Aufruf im Repo-Ordner: node vikings/tests/wirtschaft.test.mjs
import fs from 'fs';
import { fileURLToPath } from 'url';
import { neuerSpielstand, aktualisiere, sammle, kannVerbessern, verbessere, sofort, goldFuerSofort, bonus, truppeMit, verbucheBeute,
  lagerGrenze, eigenesLager, DORF_GEBAEUDE, ROHSTOFFE, ergaenze, kosten, fehlt, bezahle, ersteSchritte, holeLohn, raubzugFrei, mehrBeute, wirkung, dorfFrei, freieDoerfer, tagesAufgaben, meldeAufgabe, holeAufgabe, meldeRaubzug, TAG, freieKrieger, aufstellung, stelleAuf, plaetze, standardAufstellung, ARBEITER2_GOLD, kaufeArbeiter2, arbeiter, baustellen, imBau, SHOP, schreibeGut } from '../js/wirtschaft.js';
import { alteOrte, passt, grundflaeche } from '../js/dorfplan.js';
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
console.log('Karte und Tagesaufgaben');
s = neuerSpielstand(0);
ok(dorfFrei(s, 1) && !dorfFrei(s, 2) && freieDoerfer(s) === 1, 'neu: nur Dorf 1 ist frei');
meldeRaubzug(s, 0, { dorf: 1, runen: 0 }); ok(!dorfFrei(s, 2), 'ohne Rune bleibt Dorf 2 gesperrt');
meldeRaubzug(s, 0, { dorf: 1, runen: 2 }); meldeRaubzug(s, 0, { dorf: 1, runen: 1 });
ok(dorfFrei(s, 2) && !dorfFrei(s, 3) && s.karte.runen[1] === 2, 'eine Rune in Dorf 1 macht Dorf 2 frei, die beste Runenzahl bleibt');
ok(ergaenze({ ...neuerSpielstand(0), karte: undefined, aufgaben: undefined }).karte.runen && true, 'alte Spielstände bekommen eine leere Karte');
const T1 = 20000 * TAG + 5000, A = tagesAufgaben(s, T1);
ok(A.length === 3 && new Set(A.map(a => a.id)).size === 3 && A.every(a => a.lohn >= 20 && a.lohn <= 40 && a.stand === 0), `3 verschiedene Aufgaben am Tag (${A.map(a => a.text + ' · ' + a.lohn + ' Gold').join(' | ')})`);
ok(JSON.stringify(tagesAufgaben(neuerSpielstand(0), T1 + 3600000).map(a => a.id)) === JSON.stringify(A.map(a => a.id)), 'am selben Tag dieselben Aufgaben');
let anders = false; for (let t = 1; t < 10 && !anders; t++) anders = JSON.stringify(tagesAufgaben(neuerSpielstand(0), T1 + t * TAG).map(a => a.id + a.ziel)) !== JSON.stringify(A.map(a => a.id + a.ziel));
ok(anders, 'an anderen Tagen andere Aufgaben');
{ const a0 = A[0]; meldeAufgabe(s, T1, a0.id, a0.ziel - 1 || 0); const vorher = tagesAufgaben(s, T1)[0];
  ok(a0.ziel === 1 || !vorher.fertig && !holeAufgabe(s, T1, 0), 'unfertige Aufgabe gibt keinen Lohn');
  meldeAufgabe(s, T1, a0.id, 999); const g = s.roh.gold;
  ok(tagesAufgaben(s, T1)[0].fertig && holeAufgabe(s, T1, 0) && s.roh.gold === g + a0.lohn && !holeAufgabe(s, T1, 0), `fertige Aufgabe: ${a0.lohn} Gold, nur einmal`);
  tagesAufgaben(s, T1 + TAG); ok(s.aufgaben.liste.every(a => a.stand === 0 && !a.abgeholt), 'am nächsten Tag beginnt alles neu'); }
{ const t = neuerSpielstand(0); for (const k of Object.keys(t.stufe)) t.stufe[k] = 1; t.roh = { holz: 5000, lehm: 5000, eisen: 5000, gold: 0 }; t.stufe.vorratshaus = 3;
  const tag = 777 * TAG; tagesAufgaben(t, tag); t.aufgaben.liste = [{ id: 'bauen', ziel: 1, lohn: 30, stand: 0 }, { id: 'turm', ziel: 3, lohn: 20, stand: 0 }, { id: 'runen3', ziel: 1, lohn: 25, stand: 0 }];
  verbessere(t, 'schmiede', tag); meldeRaubzug(t, tag, { dorf: 1, runen: 3, tuerme: 2 }); const L = tagesAufgaben(t, tag);
  ok(L[0].fertig && L[1].stand === 2 && !L[1].fertig && L[2].fertig, 'Bauen, zerstörte Türme und 3 Runen zählen für die Aufgaben'); }
console.log('Kaserne und eigene Aufstellung (seit 8.12.)');
{ const d = neuerSpielstand(0), alt = ergaenze({ v: 1, zeit: 0, roh: { holz: 0, lehm: 0, eisen: 0, gold: 0 }, stufe: { langhaus: 2, holzfaeller: 1, lehmgrube: 1, eisenmine: 1, vorratshaus: 1, schmiede: 1, trainingsplatz: 1, werft: 1 } });
  ok(d.stufe.kaserne === 0 && alt.stufe.kaserne === 0, 'Kaserne: neue und alte Dörfer beginnen ohne');
  ok(freieKrieger(d).join() === 'schild,axt,bogen', 'ohne Kaserne: Schildträger, Axtkämpfer, Bogenschützen');
  d.stufe.kaserne = 2; ok(freieKrieger(d).join() === 'schild,axt,bogen,berserker,speer,schildmaid', 'Kaserne Stufe 2: Berserker, Speerträger, Schildmaid');
  d.stufe.kaserne = 3; ok(freieKrieger(d).includes('seherin') && wirkung('kaserne', 3).includes('Seherin'), 'Stufe 3: Seherin');
  ok(JSON.stringify(aufstellung(d)) === JSON.stringify({ ...TRUPPE }) && plaetze(d) === 14, 'ohne eigene Aufstellung: die bisherige Truppe, 14 Plätze');
  d.stufe.trainingsplatz = 3; ok(plaetze(d) === 22 && JSON.stringify(aufstellung(d)) === JSON.stringify(truppeMit(TRUPPE, bonus(d))), 'Trainingsplatz Stufe 3: 22 Plätze, Vorschlag wie bisher mit Extra-Kriegern');
  ok(!stelleAuf(d, { axt: 23 }), 'zu viele Plätze werden abgewiesen');
  d.stufe.kaserne = 1; ok(!stelleAuf(d, { seherin: 1 }), 'gesperrte Krieger werden abgewiesen');
  d.stufe.trainingsplatz = 2; ok(stelleAuf(d, { berserker: 4, axt: 9, anfuehrer: 5 }) && JSON.stringify(aufstellung(d)) === JSON.stringify({ anfuehrer: 1, berserker: 4, axt: 9 }), 'eigene Aufstellung gilt, der Anführer ist genau einmal dabei');
  d.stufe.trainingsplatz = 3; ok(aufstellung(d).axt === 14, 'neue Plätze vom Trainingsplatz füllen Axtkämpfer auf');
  d.stufe.kaserne = 0; ok(JSON.stringify(aufstellung(d)) === JSON.stringify({ anfuehrer: 1, axt: 14 }), 'nicht mehr freie Krieger fallen weg');
  ok(kosten('kaserne', 1).holz === 300 && DORF_GEBAEUDE.kaserne.zeit[1] === 4, 'Kaserne kostet Rohstoffe und Bauzeit wie jedes Gebäude'); }
console.log('Feldschlachten (seit 8.12.)');
{ const { schlachtFrei, schlachtRunen, schlachtLohn, meldeSchlacht } = await import('../js/wirtschaft.js');
  const { SCHLACHTEN } = await import('../js/sim.js');
  const d = neuerSpielstand(0); ok(!schlachtFrei(d, 1), 'ohne Vorratshaus keine Feldschlacht');
  d.stufe.vorratshaus = 1; ok(schlachtFrei(d, 1) && !schlachtFrei(d, 2), 'mit Vorratshaus Schlacht 1 frei, Schlacht 2 noch nicht');
  const b = SCHLACHTEN[0].beute, l0 = schlachtLohn(d, b, 1, 0), l1 = schlachtLohn(d, b, 1, 2);
  ok(ROHSTOFFE.every(r => l0[r] === 0) && l1.holz === b.holz, 'verloren: kein Lohn; erster Sieg: voller Lohn');
  meldeSchlacht(d, 0, { nr: 1, runen: 2 }); ok(schlachtRunen(d, 1) === 2 && schlachtFrei(d, 2), 'eine Rune macht die nächste Schlacht frei');
  ok(schlachtLohn(d, b, 1, 3).holz === Math.round(b.holz / 2), 'nochmal gewonnen: halber Lohn');
  meldeSchlacht(d, 0, { nr: 1, runen: 1 }); ok(schlachtRunen(d, 1) === 2, 'die besten Runen bleiben');
  d.stufe.methalle = 3; ok(schlachtLohn(neuerSpielstand(0), b, 1, 1).holz < schlachtLohn(d, b, 5, 1).holz, 'die Methalle gibt mehr Lohn');
  const alt = ergaenze({ ...neuerSpielstand(0), karte: { runen: { 1: 3 } } }); alt.stufe.vorratshaus = 1;
  ok(schlachtRunen(alt, 1) === 0 && schlachtFrei(alt, 1) && !schlachtFrei(alt, 2), 'alte Spielstände ohne Schlachten gehen'); }
console.log('Kapitel 2 und Wochenaufgaben (seit 9.12.)');
{ const { kapitelFrei, schlachtFrei, meldeSchlacht, wochenAufgaben, holeWochenAufgabe, wocheNr, WOCHE } = await import('../js/wirtschaft.js');
  const d = neuerSpielstand(0); d.stufe.vorratshaus = 1;
  ok(kapitelFrei(d, 1) && !kapitelFrei(d, 2) && !dorfFrei(d, 13) && !schlachtFrei(d, 11), 'neu: Kapitel 2 gesperrt, Dorf 13 und Schlacht 11 auch');
  meldeRaubzug(d, 0, { dorf: 6, runen: 1 });
  ok(kapitelFrei(d, 2) && dorfFrei(d, 13) && !dorfFrei(d, 14) && schlachtFrei(d, 11) && !schlachtFrei(d, 12), 'eine Rune in Fürstenhof: Kapitel 2, Dorf 13 und Schlacht 11 frei (ohne Schlacht 10)');
  meldeRaubzug(d, 0, { dorf: 13, runen: 1 }); meldeSchlacht(d, 0, { nr: 11, runen: 1 });
  ok(dorfFrei(d, 14) && !dorfFrei(d, 15) && schlachtFrei(d, 12) && !schlachtFrei(d, 13), 'danach der Reihe nach');
  ok(schlachtFrei(d, 1) && !schlachtFrei(d, 2), 'Kapitel 1 bleibt wie es war');
  ok(!kapitelFrei(d, 3) && !dorfFrei(d, 19) && !schlachtFrei(d, 16), 'Kapitel 3 noch gesperrt');
  meldeRaubzug(d, 0, { dorf: 18, runen: 1 });
  ok(kapitelFrei(d, 3) && dorfFrei(d, 19) && !dorfFrei(d, 20) && schlachtFrei(d, 16) && !schlachtFrei(d, 17), 'eine Rune in der Jarlsfeste: Kapitel 3, Dorf 19 und Schlacht 16 frei');
  // Wochenaufgaben
  const T = 3000 * WOCHE + 5 * TAG, W = wochenAufgaben(d, T);
  ok(W.length === 3 && new Set(W.map(a => a.id)).size === 3 && W.every(a => a.lohn.gold >= 80 && a.lohn.gold <= 150 && a.lohn.holz > 0 && !a.fertig), '3 verschiedene Wochenaufgaben mit Gold und Rohstoffen');
  ok(wocheNr(T) === wocheNr(T + TAG) || wocheNr(T) + 1 === wocheNr(T + TAG), 'Wochennummer zählt hoch');
  ok(JSON.stringify(wochenAufgaben(neuerSpielstand(0), T + TAG).map(a => a.id)) === JSON.stringify(W.map(a => a.id)) || wocheNr(T) !== wocheNr(T + TAG), 'in derselben Woche dieselben Aufgaben');
  let anders = false; for (let w = 1; w < 6 && !anders; w++) anders = JSON.stringify(wochenAufgaben(neuerSpielstand(0), T + w * WOCHE).map(a => a.id + a.ziel)) !== JSON.stringify(W.map(a => a.id + a.ziel));
  ok(anders, 'in anderen Wochen andere Aufgaben');
  ok(new Date(wocheNr(Date.UTC(2026, 11, 7)) * WOCHE - 3 * TAG).getUTCDay() === 1 && wocheNr(Date.UTC(2026, 11, 13, 23)) === wocheNr(Date.UTC(2026, 11, 7)) && wocheNr(Date.UTC(2026, 11, 14)) === wocheNr(Date.UTC(2026, 11, 13)) + 1, 'die Woche beginnt am Montag');
  const e = neuerSpielstand(0); wochenAufgaben(e, T);
  e.woche.liste = [{ id: 'sieg', ziel: 2, lohn: { gold: 100, holz: 400, lehm: 300, eisen: 200 }, stand: 0 }, { id: 'gegner', ziel: 1, lohn: { gold: 90, holz: 1, lehm: 1, eisen: 1 }, stand: 0 }, { id: 'raubzug', ziel: 2, lohn: { gold: 80, holz: 1, lehm: 1, eisen: 1 }, stand: 0 }];
  meldeSchlacht(e, T, { nr: 1, runen: 2 }); meldeSchlacht(e, T, { nr: 1, runen: 0 }); meldeRaubzug(e, T, { dorf: 'spieler', runen: 1 }); meldeRaubzug(e, T, { dorf: 3, runen: 0 });
  const L = wochenAufgaben(e, T);
  ok(L[0].stand === 1 && L[1].fertig && L[2].fertig, 'gezählt: gewonnene Schlachten (nicht verlorene), besiegte Gegner aus „Gegner suchen“, Raubzüge');
  const g = e.roh.gold, h = e.roh.holz; ok(!holeWochenAufgabe(e, T, 0) && holeWochenAufgabe(e, T, 1) && e.roh.gold === g + 90 && e.roh.holz === h + 1 && !holeWochenAufgabe(e, T, 1), 'Lohn nur für fertige Aufgaben und nur einmal');
  wochenAufgaben(e, T + WOCHE); ok(e.woche.liste.every(a => a.stand === 0 && !a.abgeholt), 'in der nächsten Woche beginnt alles neu'); }
console.log('Vorratshaus-Platz 8 m (11.12.)');
{ const st = neuerSpielstand(0); st.v = 3; st.stufe.vorratshaus = 2;
  st.orte = [{ id: 'langhaus1', art: 'langhaus', x: 0, z: -12, r: 0 }, { id: 'vorratshaus1', art: 'vorratshaus', x: 12, z: 4, r: 0 }, { id: 'huette1', art: 'huette', x: 18, z: 4, r: 0 }];
  ok(grundflaeche('vorratshaus').join() === '8,8', 'Platz des Vorratshauses 8 × 8');
  ergaenze(st); const v = st.orte.find(o => o.id === 'vorratshaus1');
  ok(v && (v.x !== 12 || v.z !== 4) && passt(st.orte.filter(o => o !== v), v).ok, 'zu dicht an der Hütte: das Vorratshaus rückt auf einen freien Platz');
  const vorher = JSON.stringify(st.orte); ergaenze(st); ok(JSON.stringify(st.orte) === vorher, 'danach bleibt es stehen'); }
console.log('Bauarbeiter (15.12.)');
{ const st = stufe1(); st.stufe.langhaus = 3; Object.assign(st.roh, { holz: 5000, lehm: 5000, eisen: 5000, gold: 2000 });
  ok(arbeiter(st) === 1 && verbessere(st, 'schmiede', 0) && !verbessere(st, 'werft', 0) && kannVerbessern(st, 'werft').grund.startsWith('Es wird schon gebaut'), 'ein Bauarbeiter: nur ein Bau zur Zeit (wie bisher)');
  const g = st.roh.gold; ok(kaufeArbeiter2(st) && st.roh.gold === g - ARBEITER2_GOLD && arbeiter(st) === 2 && !kaufeArbeiter2(st), `2. Bauarbeiter für ${ARBEITER2_GOLD} Gold, nur einmal`);
  ok(verbessere(st, 'werft', 0) && baustellen(st).length === 2 && st.bau.geb === 'schmiede' && st.neben[0].geb === 'werft', 'jetzt zwei Bauten gleichzeitig');
  ok(!verbessere(st, 'methalle', 0) && kannVerbessern(st, 'methalle').grund === 'Alle Bauarbeiter sind beschäftigt', 'ein dritter Bau wartet');
  st.arbeiter3 = true; ok(kannVerbessern(st, 'schmiede').grund === 'Wird schon gebaut' && verbessere(st, 'methalle', 0) && baustellen(st).length === 3, 'mit dem 3. Bauarbeiter drei Bauten, dasselbe Gebäude nie doppelt');
  const z = { s: DORF_GEBAEUDE.schmiede.zeit[2], w: DORF_GEBAEUDE.werft.zeit[2], m: DORF_GEBAEUDE.methalle.zeit[2] };
  aktualisiere(st, Math.min(z.s, z.w, z.m) * M); ok(baustellen(st).length === 2, 'der kürzeste Bau ist zuerst fertig');
  aktualisiere(st, 100 * M); ok(!baustellen(st).length && !st.bau && !st.neben && st.stufe.schmiede === 2 && st.stufe.werft === 2 && st.stufe.methalle === 2, 'alle fertig, alles auf Stufe 2');
  verbessere(st, 'schmiede', 200 * M); verbessere(st, 'werft', 200 * M); const gw = goldFuerSofort(st, 200 * M, 'werft'), g2 = st.roh.gold;
  ok(sofort(st, 200 * M, 'werft') && st.roh.gold === g2 - gw && st.stufe.werft === 3 && st.stufe.schmiede === 2 && imBau(st, 'schmiede'), 'Sofort für einen bestimmten Bau, der andere läuft weiter');
  ok(!sofort(st, 200 * M, 'werft'), 'nichts mehr sofort für die Werft'); }
console.log('Shop: Gutschrift (15.12.)');
{ const st = neuerSpielstand(0); st.stufe.vorratshaus = 1; st.roh.gold = lagerGrenze(st, 'gold');
  ok(schreibeGut(st, 'vikings.gold2') && st.roh.gold === lagerGrenze(st, 'gold') + 600, 'gekauftes Gold kommt ganz an, auch über der Lager-Grenze');
  st.roh.holz = 700; ok(schreibeGut(st, 'vikings.kiste1') && st.roh.holz === 1700 && st.roh.eisen === 150 + 400, 'Rohstoff-Kiste ganz im Lager');
  st.voll.holzfaeller = 50; st.stufe.holzfaeller = 1; ok(sammle(st, 'holzfaeller') === 0 && st.voll.holzfaeller === 50, 'über der Grenze sammelt man nichts, es bleibt im Gebäude');
  ok(verbucheBeute(st, { holz: 500 }).holz === 0 && st.roh.holz === 1700, 'Beute über der Grenze geht nicht ins Lager, das Gekaufte bleibt');
  ok(!st.arbeiter3 && schreibeGut(st, 'vikings.arbeiter3') && arbeiter(st) === 2, '3. Bauarbeiter dauerhaft');
  ok(!schreibeGut(st, 'vikings.quatsch'), 'unbekanntes Produkt: nichts');
  const g = Object.values(SHOP).filter(p => p.art === 'gold'); ok(g.every((p, i) => i === 0 || p.inhalt.gold / p.preis > g[i - 1].inhalt.gold / g[i - 1].preis), 'größere Gold-Pakete geben mehr je Euro'); }
console.log(fehler ? `\n${fehler} Prüfung(en) fehlgeschlagen` : '\nAlles grün'); process.exit(fehler ? 1 : 0);
