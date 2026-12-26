// Prüft Version 1.2 (Regeln 8, seit 26.12.): Land nach Langhaus-Stufe, Bäume und Felsen, die nachwachsen, und die eigene
// Dorfwache samt Schwierigkeit. Aufruf im Repo-Ordner:  node vikings/tests/land.test.mjs
import { fuehreAus, neuesDorf, bereinige, abbild, fuerAlte, REGELN } from '../js/dorfserver.js';
import * as W from '../js/wirtschaft.js';
import * as P from '../js/dorfplan.js';
import { Raubzug, botEingaben } from '../js/sim.js';
import { alsZiel, angriffsOrt } from '../js/ziel.js';

let fehler = 0;
const ok = (bed, text) => { console.log((bed ? '  ✓ ' : '  ✗ ') + text); if (!bed) fehler++; };
const J = Date.UTC(2026, 11, 26, 12), H = 3600e3, kopie = x => JSON.parse(JSON.stringify(x));
const tu = (s, name, daten = {}, jetzt = J, mehr = {}) => fuehreAus(s, { name, daten }, { jetzt, wurf: () => 0.37, ...mehr });
const alle = (n, d = W.neuerSpielstand(J)) => { for (const k in d.stufe) d.stufe[k] = n; return d; };

console.log('Land wächst mit dem Langhaus');
const felder = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => P.landFuer({ stufe: { langhaus: n }, landMin: 0 }));
ok(felder.map(l => l.n).join() === '60,66,72,80,86,92,98,106,112,120' && felder.every(l => l.z1 === 25 && l.x1 - l.x0 === l.n && l.z1 - l.z0 === l.n), 'Stufe 1 bis 10: 60 bis 120 Felder je Seite, vorn immer die Küste');
let neu = tu(null, 'laden').stand; ok(P.landFuer(neu).n === 60, 'neues Dorf: 60 × 60');
const alt = kopie(neu); delete alt.landMin; delete alt.wild; const alt2 = tu(alt, 'laden').stand;
ok(P.landFuer(alt2).n === 80 && JSON.stringify(alt2.orte) === JSON.stringify(alt.orte), 'Dorf von vorher: behält 80 × 80, kein Gebäude verschoben');
neu.wild.liste = [];
const weit = { art: 'huette', x: 34, z: -10, r: 0 };
ok(!tu(neu, 'setzen', weit).ok && tu(alt2, 'laden').ok && tu({ ...alt2, wild: { ...alt2.wild, liste: [] } }, 'setzen', weit).ok, 'x = 34: im neuen Dorf noch gesperrt, im alten erlaubt');
{ const s = kopie(neu); s.stufe.langhaus = 10; ok(tu(s, 'setzen', { ...weit, x: 55, z: -85 }).ok, 'Stufe 10: ganz hinten rechts geht'); }
ok(tu(neu, 'laden', {}, J, { regeln: 7 }).stand.landMin === 80, 'ältere App: rechnet mit 80 Feldern, der Server dann auch');

console.log('Bäume und Felsen');
const stoert = s => s.wild.liste.some(w => { const l = P.landFuer(s); return !P.passt(P.hindernisse(s), w, l).ok; });
for (const [name, d] of [['neues Dorf', neuesDorf(J)], ['altes Dorf mit Mauer', Object.assign(alle(3), { orte: P.alteOrte() })]]) {
  let s = tu(d, 'laden').stand, stets = !stoert(s); const n0 = s.wild.liste.length;
  for (let i = 1; i <= 40; i++) { s = tu(s, 'laden', {}, J + i * 5 * H).stand; stets &&= !stoert(s) && s.wild.liste.length <= W.WILD_MAX; }
  ok(n0 > 0 && n0 <= W.WILD_START && stets && s.wild.liste.length > n0, `${name}: ${n0} am Anfang, nach 8 Tagen ${s.wild.liste.length}, nie auf Gebäuden, nie über ${W.WILD_MAX}`); }
{ let s = tu(neuesDorf(J), 'laden').stand; const a = tu(s, 'laden', {}, J + 25 * H).stand; let b = s; for (let i = 1; i <= 25; i++) b = tu(b, 'laden', {}, J + i * H).stand;
  ok(JSON.stringify(a.wild) === JSON.stringify(b.wild) && a.wild.liste.length === s.wild.liste.length + 3, 'nach 25 Stunden drei Stück mehr, egal wie oft man hineinschaut');
  ok(tu(a, 'laden', {}, J).stand.wild.liste.length === a.wild.liste.length, 'Zeit zurück: nichts wächst');
  const lang = tu(s, 'laden', {}, J + 400 * 24 * H).stand; ok(lang.wild.liste.length <= 12, 'nach über einem Jahr Pause höchstens 12');
  let e = lang, z = J + 400 * 24 * H; for (const w of [...lang.wild.liste]) e = tu(e, 'raeumen', { id: w.id }, z).stand;
  ok(e.wild.liste.length === 0 && tu(e, 'laden', {}, z + 7.9 * H).stand.wild.liste.length === 0 && tu(e, 'laden', {}, z + 8.1 * H).stand.wild.liste.length === 1, 'alles weggeräumt: erst nach 8 Stunden wächst wieder eins');
  const w = s.wild.liste[0], roh = kopie(s.roh); const r = tu(s, 'raeumen', { id: w.id }), lohn = W.WILD_LOHN[w.art];
  ok(r.ok && Object.entries(lohn).every(([k, n]) => r.stand.roh[k] === roh[k] + n && r.antwort.da[k] === n), `weggeräumt: Lohn im Lager (${JSON.stringify(r.antwort.da)})`);
  ok(!tu(r.stand, 'raeumen', { id: w.id }).ok && !tu(s, 'raeumen', { id: 'langhaus1' }).ok && !tu(s, 'raeumen').ok, 'zweimal, fremde id oder ohne id: abgewiesen');
  const v = kopie(s); for (const k in v.roh) v.roh[k] = W.lagerGrenze(v, k) + 100; ok(tu(v, 'raeumen', { id: w.id }).stand.roh.holz === v.roh.holz, 'volles Lager: weg ist es trotzdem, nichts geht verloren');
  const mit = kopie(s); mit.orte.push({ id: 'kiefer1', art: 'kiefer', x: 20, z: 0, r: 0 }); ok(!tu(mit, 'raeumen', { id: 'kiefer1' }).ok, 'selbst gesetzte Kiefer ist Schmuck, kein Wildwuchs');
  const drauf = { art: 'huette', x: w.x, z: w.z, r: 0 }, frisch = { ...s, wild: { ...s.wild, liste: [w] } };
  const p = tu(frisch, 'setzen', drauf), q = tu(frisch, 'setzen', drauf, J, { regeln: 7 });
  ok(!p.ok && /Hier steht schon/.test(p.fehler) && q.ok && q.stand.wild.liste.length === 0, 'wo ein Baum steht, kann man erst nach dem Wegräumen bauen; in älteren Apps weicht er');
  const g = kopie(s); g.wild.liste = []; g.stufe.vorratshaus = 1; g.bau = { geb: 'langhaus', stufe: 2, bis: J + H }; const h = tu(g, 'laden', {}, J + 2 * H).stand;
  ok(h.stufe.langhaus === 2 && h.wild.liste.length > 0 && h.wild.liste.every(o => Math.abs(o.x) >= 30 || o.z <= -35), `neues Land bringt ${h.wild.liste.length} Bäume oder Felsen mit`);
  ok(alsZiel({ ...s, wild: s.wild }).deko.length === 0 && !('wild' in abbild(s)), 'beim Überfall sind sie nicht dabei'); }

console.log('Eigene Dorfwache aufstellen');
{ const s = alle(1); s.stufe.kaserne = 0; const los = truppe => tu(s, 'dorfwache', { truppe });
  ok(W.wachPlaetze(s) === 6 && W.wachPlaetze(alle(10)) === 16, '6 Plätze auf Stufe 1, 16 auf Stufe 10');
  ok(los({ axt: 4, schild: 1 }).ok && !los({ axt: 7 }).ok && !los({ berserker: 1 }).ok && !los({ anfuehrer: 1 }).ok && !los({ drache: 1 }).ok && !los({ axt: 'x' }).ok && !los({}).ok, 'nur freie Krieger, nicht zu viele, ohne Anführer');
  const e = los({ axt: 4, schild: 1 }).stand; e.krieger.wache = { axt: 4, schild: 1 };   // seit 25.12. erst ausbilden (krieger.test.mjs)
  ok(JSON.stringify(W.aufstellung(e)) === JSON.stringify(W.aufstellung(s)), 'beim Raubzug fehlt niemand');
  const z = alsZiel(e); ok(z.wachen.length === 5 && z.wachen.filter(w => w.typ === 'axt').length === 4 && abbild(e).wache.axt === 4, 'Angreifer treffen genau auf diese Krieger');
  ok(JSON.stringify(alsZiel({ ...e, wache: { drache: 9 } }).wachen) === JSON.stringify(alsZiel(s).wachen), 'unmögliche Dorfwache zählt nicht: einfache Wachen');
  ok(!tu(e, 'dorfwache').stand.wache && JSON.stringify(alsZiel(tu(e, 'dorfwache').stand)) === JSON.stringify(alsZiel(s)), 'zurücknehmen: wieder die einfachen Wachen');
  const a7 = fuerAlte(e, 7); ok(!('wache' in a7) && !('wild' in a7) && fuerAlte(e, 8).wache && fuerAlte(e, 8).wild && fuerAlte(e, REGELN) === e && REGELN >= 8, 'ältere Apps sehen weder Dorfwache noch Wildwuchs');
  ok(bereinige(e, J).wache.axt === 4 && bereinige(e, J).wild.liste.length > 0, 'Umzug vom Handy: Dorfwache bleibt'); }

console.log('Schwierigkeit: gleich starker Angreifer (kluger Computer-Spieler, 12 Kämpfe je Dorf)');
const DORF = (n, breit) => { const d = alle(n); d.landMin = 0; const l = P.landFuer(d), f = breit ? (l.n - 14) / 56 : 1; d.orte = P.startOrte();
  for (const o of P.alteOrte()) { if (['langhaus', 'kiefer', 'felsen'].includes(o.art) || o.art === 'palisade' || o.art === 'tor') continue; const b = P.freierPlatz(d.orte, o.art, o.x * f, o.art === 'werft' ? o.z : 20 + (o.z - 20) * f, o.r, l); if (b) d.orte.push({ ...b, id: P.neueId(d.orte, o.art) }); }
  const w = breit ? 30 : 24; for (const [x0, x1, z0, z1] of [[-w, w, -w - 9, 15]]) { for (let x = x0 + 3; x < x1; x += 6) for (const z of [z0, z1]) d.orte.push({ id: 'p' + d.orte.length, art: 'palisade', x, z, r: 0, s: n }); for (let z = z0 + 3; z < z1; z += 6) for (const x of [x0, x1]) d.orte.push({ id: 'p' + d.orte.length, art: 'palisade', x, z, r: 90, s: n }); }
  return d; };
const WACHEN = { einfach: () => null, gemischt: d => { const n = W.wachPlaetze(d); return d.stufe.kaserne < 3 ? { schild: 1, axt: n - 4, bogen: 2 } : { schildmaid: 1, axt: n - 8, bogen: 2, seherin: 1, speer: 2 }; },
  beste: d => { const n = W.wachPlaetze(d); return d.stufe.kaserne < 3 ? { axt: n } : { berserker: Math.floor((n - 2) / 2), seherin: 1 }; } };
for (const n of [1, 3, 5, 10]) for (const breit of [false, true]) { const d = DORF(n, breit), zeile = {}; let lang = 0;
  for (const [name, f] of Object.entries(WACHEN)) { const w = f(d), e = kopie(d); if (w) { if (!W.stelleWacheAuf(e, w)) throw new Error('Wache passt nicht'); }
    const z = alsZiel(e), t = W.aufstellung(d), ein = botEingaben('klug', t, angriffsOrt(z)); let r = 0;
    for (let i = 1; i <= 12; i++) { const a = performance.now(); r += Raubzug.wiederhole(i * 41, z, t, ein, W.bonus(d)).runen(); lang = Math.max(lang, performance.now() - a); } zeile[name] = r / 12; }
  ok(Object.values(zeile).every(r => r >= 1) && lang < 900, `Stufe ${n}, ${breit ? 'weit' : 'eng'}: Runen ${Object.entries(zeile).map(([k, r]) => `${k} ${r.toFixed(1)}`).join(', ')} (höchstens ${lang.toFixed(0)} ms)`); }

console.log(fehler ? `\n${fehler} Fehler` : '\nAlles grün');
process.exit(fehler ? 1 : 0);
