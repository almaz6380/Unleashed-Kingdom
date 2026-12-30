// Prüft die Einführung für Neue (js/einfuehrung.js, seit 11.12.): Reihenfolge für ein neues Dorf, nichts für alte
// Dörfer, „gesehen“ überspringt, reine Rechnung. Aufruf im Repo-Ordner:  node vikings/tests/einfuehrung.test.mjs
import fs from 'fs';
import { fileURLToPath } from 'url';
import { naechsterTipp, TIPPS } from '../js/einfuehrung.js';
import { fuehreAus } from '../js/dorfserver.js';
import { freierPlatz, hindernisse, landFuer } from '../js/dorfplan.js';

let fehler = 0;
const ok = (bed, text) => { console.log((bed ? '  ✓ ' : '  ✗ ') + text); if (!bed) fehler++; };
const J = Date.UTC(2026, 11, 11, 12), MIN = 60e3;
const tu = (s, name, daten, jetzt = J) => { const e = fuehreAus(s, { name, daten }, { jetzt, wurf: () => 0.4 }); if (!e.ok) throw new Error(name + ': ' + e.fehler); return e.stand; };
const id = (s, ort, g, z) => naechsterTipp(s, ort, g, z)?.id ?? null;

console.log('Reine Rechnung');
const code = fs.readFileSync(fileURLToPath(new URL('../js/einfuehrung.js', import.meta.url)), 'utf8').replace(/\/\/.*$/gm, '');
for (const v of ['Math.random', 'Date', 'document', 'window', 'localStorage']) ok(!code.includes(v), `kein ${v} in einfuehrung.js`);
ok(new Set(TIPPS.map(t => t.id)).size === TIPPS.length, `${TIPPS.length} Tipps, jede id einmal`);

console.log('Neues Dorf, Schritt für Schritt');
const g = new Set();
let s = tu(null, 'laden', {});
ok(id(s, 'dorf', g) === 'willkommen' && naechsterTipp(s, 'dorf', g).fenster, 'zuerst: Willkommen (als Fenster)');
g.add('willkommen');
let t = naechsterTipp(s, 'dorf', g); ok(t?.id === 'ersterZug' && t.ziel === '#raubzug' && t.merkt.includes('mitgemacht'), 'seit Regeln 12 zuerst: Zeiger auf den Raubzug');
ok(id(s, 'raubzug-start', g) === 'start1', 'im Startfenster des ersten Raubzugs: eigener Tipp');
ok(id({ ...s, server: 11 }, 'dorf', g) === 'bauen', 'alter Server: gleich bauen wie bisher');
{ const n = { ...s, raubzuege: 1 }, g2 = new Set(['willkommen', 'ersterZug', 'mitgemacht']); ok(id(n, 'dorf', g2) === 'ersterSieg', 'nach dem ersten Raubzug ohne Vorratshaus: „Die erste Beute“'); g2.add('ersterSieg'); ok(id(n, 'dorf', g2) === 'bauen', 'danach geht es mit dem Bauen weiter'); }
g.add('ersterZug'); t = naechsterTipp(s, 'dorf', g); ok(t?.id === 'bauen' && t.ziel === '#shopKnopf' && t.text.includes('Holzfällerlager'), `dann: Zeiger auf den Shop („${t?.text}“)`);
t = naechsterTipp(s, 'liste', g); ok(t?.ziel === '[data-bau="holzfaeller"]', 'in der Bauliste: Zeiger auf das Holzfällerlager');
ok(id(s, 'setzen', g) === 'setzen', 'beim Setzen: „Hier bauen“');
s = tu(s, 'setzen', { art: 'holzfaeller', ...freierPlatz(hindernisse(s), 'holzfaeller', 0, 0, 0, landFuer(s)) });
t = naechsterTipp(s, 'dorf', g); ok(t?.id === 'bauzeit', 'erster Bau läuft: Hinweis auf die Bauzeit');
s = tu(s, 'laden', {}, J + 2 * MIN);
ok(s.stufe.holzfaeller === 1 && id(s, 'dorf', g) === 'lohn', 'Holzfällerlager fertig: Zeiger auf den Lohn');
s = tu(s, 'lohn', { geb: 'holzfaeller' }, J + 2 * MIN);
t = naechsterTipp(s, 'dorf', g); ok(t?.id === 'bauen' && t.text.includes('Lehmgrube'), 'Lohn abgeholt: als Nächstes die Lehmgrube');
s = tu(s, 'laden', {}, J + 20 * MIN);
// Lehmgrube gesetzt → Bau läuft, Holzfällerlager hat inzwischen gesammelt
s = tu(s, 'setzen', { art: 'lehmgrube', ...freierPlatz(hindernisse(s), 'lehmgrube', 0, 0, 0, landFuer(s)) }, J + 20 * MIN);
t = naechsterTipp(s, 'dorf', g); ok(t?.id === 'sammeln' && t.ziel?.geb === 'holzfaeller', `nach 18 Minuten: Zeiger auf das Holzfällerlager zum Einsammeln (${Math.floor(s.voll.holzfaeller)} Holz)`);
ok(id(s, 'fenster:holzfaeller', g) === 'einsammeln', 'im Fenster: Zeiger auf „Einsammeln“');
ok(naechsterTipp(s, 'fenster:holzfaeller', g).merkt.includes('sammeln'), 'das Fenster mit „Einsammeln“ hakt „sammeln“ ab'); g.add('sammeln');
ok(id(s, 'dorf', g) !== 'bauzeit', 'Bauzeit-Tipp nur beim ersten Bau');
// restliche ersten Schritte im Schnelldurchlauf
let jetzt = J + 20 * MIN; s = { ...s, roh: { holz: 2000, lehm: 2000, eisen: 500, gold: 300 } };   // Rohstoffe für den Schnelldurchlauf
for (const geb of ['lehmgrube', 'eisenmine', 'vorratshaus']) {
  if (s.stufe[geb] === 0 && !s.bau) s = tu(s, 'setzen', { art: geb, ...freierPlatz(hindernisse(s), geb, 0, 0, 0, landFuer(s)) }, jetzt);
  jetzt += 10 * MIN; s = tu(s, 'laden', {}, jetzt); s = tu(s, 'lohn', { geb }, jetzt); }
ok(s.stufe.vorratshaus === 1, 'alle ersten Schritte gebaut');
t = naechsterTipp(s, 'dorf', g); ok(t?.id === 'raubzug' && t.ziel === '#raubzug', 'Vorratshaus steht: Zeiger auf „Raubzug“');
ok(id(s, 'karte', g) === 'karte' && naechsterTipp(s, 'karte', g).merkt.includes('mitgemacht'), 'auf der Karte: Zeiger auf Moosbucht'); g.add('mitgemacht');
ok(id(s, 'raubzug-start', g) === 'start', 'im Startfenster: Zeiger auf „Raubzug starten“');
ok(id(s, 'raubzug', g, { gesetzt: 0 }) === null, 'im Kampf vor dem ersten Krieger: nur die vorhandene Zeile im Spiel');
ok(id(s, 'raubzug', g, { gesetzt: 1 }) === 'halten', 'nach dem ersten Krieger: „Finger halten“');
ok(id(s, 'raubzug', g, { gesetzt: 6, schrei: true }) === 'schrei', 'Anführer auf dem Feld: Zeiger auf den Kriegsschrei');
const nach = { ...s, raubzuege: 1 };
t = naechsterTipp(nach, 'dorf', g); ok(t?.id === 'geschafft' && t.fenster, 'nach dem ersten Raubzug: einmal „Gut gemacht“');
g.add('geschafft'); ok(['dorf', 'liste', 'karte', 'raubzug-start', 'raubzug'].every(o => id(nach, o, g, { gesetzt: 2, schrei: true }) === null), 'danach: keine Tipps mehr');

console.log('Alte Dörfer und Ausnahmen');
const alt = { ...s, raubzuege: 7 };
ok(['liste', 'setzen', 'karte', 'raubzug-start', 'raubzug'].every(o => id(alt, o, new Set(), { gesetzt: 1, schrei: true }) === null), 'altes Dorf (ohne Tipps-Speicher, z. B. neues Handy): keine Tipps für Neue');
ok(id(alt, 'dorf', new Set(), {}) === 'kriegerNeu' && id(alt, 'dorf', new Set(['kriegerNeu']), {}) === null, 'altes Dorf: nur einmal der Hinweis, dass Krieger jetzt ausgebaut und ausgebildet werden');
{ const n = { ...s, raubzuege: 1, krieger: { ...s.krieger, fertig: {}, reihe: [] } }, g = new Set(['mitgemacht', 'geschafft']); ok(id(n, 'dorf', g, {}) === 'auffuellen', 'nach dem ersten Raubzug: Tipp „Truppe auffüllen“, wenn Krieger fehlen'); }
ok(id(null, 'dorf', new Set()) === null && id({}, 'dorf', new Set()) === null, 'ohne Stand: kein Tipp, kein Absturz');
ok(id(tu(null, 'laden', {}), 'dorf', new Set(TIPPS.map(t => t.id))) === null, 'alles gesehen („Ohne Tipps spielen“): nichts');

console.log(fehler ? `\n${fehler} Fehler` : '\nAlles grün');
process.exit(fehler ? 1 : 0);
