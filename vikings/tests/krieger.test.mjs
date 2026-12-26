// Prüft Ausbau und Ausbildung der Krieger (seit 25.12.) ohne Browser. Aufruf: node vikings/tests/krieger.test.mjs
import * as W from '../js/wirtschaft.js';
import { AUSBAU, EINHEITEN, Raubzug, Feldschlacht, dorfNr, staerkerDorf, botEingaben, werteVon, plaetzeVon, schlachtNr } from '../js/sim.js';
import { alsZiel, WACHE_TEIL } from '../js/ziel.js';
import { fuehreAus, neuesDorf, abbild, fuerAlte, KAMPF_MINUTEN } from '../js/dorfserver.js';
let fehler = 0; const ok = (b, t) => { console.log((b ? '  ✓ ' : '  ✗ ') + t); if (!b) fehler++; };
const J = Date.UTC(2026, 11, 25, 12), S = 1000, MIN = 60 * S, H = 60 * MIN;
const tu = (st, name, daten = {}, t = J, u = {}) => fuehreAus(st, { name, daten }, { jetzt: t, wurf: () => 0.3, ...u });
const dorf = (n, roh = 40000) => { const s = neuesDorf(J); for (const k in s.stufe) s.stufe[k] = n; for (const r in s.roh) s.roh[r] = roh; s.schritte = {}; return W.ergaenze(s); };
const summe = t => Object.values(t).reduce((a, b) => a + b, 0), gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);

console.log('Werte');
{ const soll = { anfuehrer: [494, 49], axt: [105, 21], schild: [304, 9], bogen: [47, 15], berserker: [118, 28], speer: [106, 18], schildmaid: [222, 14] };
  ok(Object.entries(soll).every(([k, [l, d]]) => { const w = werteVon(k, { stufen: { [k]: AUSBAU[k].max } }); return w.leben === l && w.schaden === d; }) && gleich([werteVon('seherin', { stufen: { seherin: 4 } }).leben, werteVon('seherin', { stufen: { seherin: 4 } }).heilt], [78, 24]), 'höchste Stufe hat die Werte aus dem Plan');
  ok(Object.keys(AUSBAU).every(k => Array.from({ length: AUSBAU[k].max - 1 }, (_, i) => [werteVon(k, { stufen: { [k]: i + 1 } }), werteVon(k, { stufen: { [k]: i + 2 } })]).every(([a, b]) => b.leben > a.leben && b.schaden + b.heilt >= a.schaden + a.heilt)), 'jede Stufe bringt mehr');
  const s = dorf(8); s.krieger.stufen = { axt: 4, speer: 3 }; const b = W.bonus(s), r = new Raubzug(1, dorfNr(1), { axt: 1 }, b);
  ok(['axt', 'speer', 'schild'].every(k => r.eigenesLeben(k) === werteVon(k, b).leben), 'Fenster zeigt genau die Werte aus dem Kampf');
  ok(!('stufen' in W.bonus(dorf(8))), 'ohne Ausbau bleibt der Bonus wie früher'); }

console.log('Ausbauen');
{ let s = dorf(1); ok(tu(s, 'kriegerAusbau', { typ: 'axt' }).ok && !tu(s, 'kriegerAusbau', { typ: 'speer' }).ok && !tu(s, 'kriegerAusbau', { typ: 'anfuehrer' }).ok, 'Kaserne 1: Axtkämpfer ja, Speerträger gesperrt, Anführer braucht Langhaus 2');
  ok(!tu(s, 'kriegerAusbau', { typ: 'wache' }).ok && !tu(s, 'kriegerAusbau', { typ: '__proto__' }).ok && !tu(s, 'kriegerAusbau', {}).ok, 'unbekannte Krieger abgewiesen');
  const vor = s.roh.holz, a = tu(s, 'kriegerAusbau', { typ: 'axt' }).stand; ok(vor - a.roh.holz === 500 && a.krieger.bau.bis === J + 30 * MIN, 'kostet 500 Holz und 30 Minuten');
  ok(!tu(a, 'kriegerAusbau', { typ: 'schild' }).ok && tu(a, 'verbessern', { geb: 'langhaus' }).ok, 'immer nur einer zugleich, Bauarbeiter bleiben frei');
  ok(W.kriegerStufe(tu(a, 'laden', {}, J + 29 * MIN).stand, 'axt') === 1 && W.kriegerStufe(tu(a, 'laden', {}, J + 30 * MIN).stand, 'axt') === 2, 'fertig nach 30 Minuten, auch wenn niemand spielt');
  const g = tu(a, 'kriegerSofort', { was: 'ausbau' }); ok(g.ok && a.roh.gold - g.stand.roh.gold === 60 && W.kriegerStufe(g.stand, 'axt') === 2 && !g.stand.krieger.bau, 'sofort fertig für 60 Gold');
  ok(!tu(g.stand, 'kriegerSofort', { was: 'ausbau' }).ok && !tu(g.stand, 'kriegerSofort', { was: 'quatsch' }).ok, 'nichts zu beschleunigen: kein Gold weg');
  ok(!tu(g.stand, 'kriegerAusbau', { typ: 'axt' }).ok, 'Stufe 3 braucht Kaserne 3');
  let v = dorf(10), dauer = 0; for (const typ of Object.keys(AUSBAU)) for (let i = 1; i < AUSBAU[typ].max; i++) { for (const r in v.roh) v.roh[r] = 45000; const e = tu(v, 'kriegerAusbau', { typ }); if (!e.ok) { ok(false, typ + ': ' + e.fehler); break; } dauer += e.stand.krieger.bau.bis - J; e.stand.krieger.bau.bis = J; v = tu(e.stand, 'laden').stand; }
  ok(Object.keys(AUSBAU).every(k => W.kriegerStufe(v, k) === AUSBAU[k].max) && Object.keys(AUSBAU).every(k => !tu(v, 'kriegerAusbau', { typ: k }).ok), `alles bis zur höchsten Stufe, danach Schluss (zusammen ${(dauer / 24 / H).toFixed(1)} Tage)`);
  ok(Math.abs(W.kampfkraft(v) - 15) < 1e-9 && W.kampfkraft(dorf(3)) === 3, 'die Gegner der Karte wachsen mit dem Ausbau mit'); }

console.log('Ausbilden');
{ let s = dorf(1); ok(gleich(s.krieger.fertig, { schild: 2, axt: 6, bogen: 4 }) || summe(s.krieger.fertig) > 0, 'jedes Dorf beginnt mit voller Truppe'); ok(!tu(s, 'ausbilden', { art: 'truppe' }).ok, 'volle Truppe: nichts auszubilden');
  s.krieger.fertig = {}; const f = W.fehlende(s), zeit = W.zeitFuer(s, f), k = W.kostenFuer(s, f), a = tu(s, 'ausbilden', { art: 'truppe' });
  console.log(`    ganze Truppe am Anfang: ${JSON.stringify(k)}, ${(zeit / MIN).toFixed(1)} Minuten, sofort ${W.goldFuerZeit(zeit)} Gold; größte Truppe ${(() => { const g = dorf(10); g.krieger.fertig = {}; return (W.zeitFuer(g, W.fehlende(g)) / MIN).toFixed(1); })()} Minuten`);
  ok(a.ok && a.antwort.zahl === summe(f) && s.roh.holz - a.stand.roh.holz === k.holz && s.roh.eisen - a.stand.roh.eisen === k.eisen, 'ein Tipp bestellt alles und kostet genau so viel wie angezeigt');
  ok(!tu(a.stand, 'ausbilden', { art: 'truppe' }).ok, 'zweiter Tipp bestellt nichts doppelt');
  const halb = tu(a.stand, 'laden', {}, J + zeit / 2).stand, ganz = tu(a.stand, 'laden', {}, J + zeit + 9 * S).stand; ok(summe(halb.krieger.fertig) > 0 && halb.krieger.reihe.length > 0 && gleich(Object.entries(ganz.krieger.fertig).sort(), Object.entries(f).sort()) && !ganz.krieger.reihe.length, 'einer nach dem anderen, läuft weiter, wenn niemand spielt');
  const g = tu(a.stand, 'kriegerSofort', { was: 'reihe' }); ok(g.ok && a.stand.roh.gold - g.stand.roh.gold === W.goldFuerZeit(zeit) && !g.stand.krieger.reihe.length, 'sofort fertig mit Gold');
  s.roh = { holz: 25, lehm: 0, eisen: 0, gold: 0 }; const arm = tu(s, 'ausbilden', { art: 'truppe' }); ok(arm.ok && arm.antwort.zahl === 2 && arm.stand.krieger.reihe.every(r => r.typ === 'axt'), 'ohne Eisen gehen Axtkämpfer immer noch');
  s.roh.holz = 5; ok(!tu(s, 'ausbilden', { art: 'truppe' }).ok && !tu(s, 'ausbilden', { art: 'x' }).ok, 'ohne Holz: Hinweis statt Bestellung');
  const t = dorf(10); t.krieger.fertig = {}; ok(W.ausbildungsZeit(t, 'axt') === 10 * S, 'Kaserne 10 bildet doppelt so schnell aus'); t.krieger.stufen.axt = 6; ok(W.ausbildungsPreis(t, 'axt').holz === 23, 'ausgebaute Krieger kosten mehr'); }

console.log('Kampf');
{ const s = dorf(2), voll = { ...s.krieger.fertig }, a = tu(s, 'kampfStart', { art: 'dorf', nr: 1 }), ein = botEingaben('klug', a.antwort.truppe).filter(e => e.art !== 'setze' || e.typ === 'axt' || e.typ === 'anfuehrer');
  const e = tu(a.stand, 'kampfEnde', { eingaben: ein }, J + 3 * MIN);
  ok(e.ok && !e.stand.krieger.fertig.axt && e.stand.krieger.fertig.schild === voll.schild && e.antwort.weg.axt === voll.axt && Object.keys(e.antwort.weg).length === 1, 'nur Abgesetzte sind weg, der Rest bleibt');
  const b = tu(e.stand, 'kampfStart', { art: 'dorf', nr: 1 }, J + 4 * MIN); ok(b.antwort.truppe.anfuehrer === 1 && !b.antwort.truppe.axt && b.antwort.truppe.schild === voll.schild, 'mit dem Rest losziehen geht, der Anführer ist immer dabei');
  const leer = structuredClone(s); leer.krieger.fertig = {}; ok(gleich(tu(leer, 'kampfStart', { art: 'dorf', nr: 1 }).antwort.truppe, { anfuehrer: 1 }), 'ganz ohne Krieger zieht nur der Anführer los');
  const spaet = tu(a.stand, 'kampfEnde', { eingaben: ein }, J + (KAMPF_MINUTEN + 5) * MIN); ok(spaet.antwort.runen === 0 && gleich(spaet.stand.krieger.fertig, e.stand.krieger.fertig) && !summe(spaet.antwort.da), 'zu spät gemeldet: keine Beute, aber nur Abgesetzte sind weg');
  ok(summe(tu(a.stand, 'kampfEnde', {}, J + 20 * MIN).stand.krieger.fertig) === 0 && summe(tu(a.stand, 'kampfStart', { art: 'dorf', nr: 1 }, J + MIN).stand.krieger.fertig) === 0 && summe(tu(a.stand, 'laden', {}, J + 2 * H).stand.krieger.fertig) === 0, 'nie gemeldeter Kampf: die ganze Truppe gilt als eingesetzt');
  const auf = tu(a.stand, 'kampfEnde', { eingaben: [{ tick: 3, art: 'ende' }] }, J + MIN); ok(gleich(auf.stand.krieger.fertig, s.krieger.fertig), 'aufgegeben, bevor jemand abgesetzt wurde: niemand ist weg');
  const c = tu(s, 'kampfStart', { art: 'schlacht', nr: 1 }), d = tu(c.stand, 'kampfEnde', { eingaben: [{ tick: 3, art: 'ende' }] }, J + MIN); ok(c.ok && d.ok && gleich(d.stand.krieger.fertig, s.krieger.fertig), 'Feldschlacht verbucht genauso'); }

console.log('Dorfwache');
{ let s = dorf(3); s = tu(s, 'dorfwache', { truppe: { axt: 2, schild: 1 } }).stand; ok(W.dorfwache(s) === null && W.wacheWunsch(s).axt === 2, 'neu gewählte Wachen müssen erst ausgebildet werden');
  const a = tu(s, 'ausbilden', { art: 'wache' }), f = tu(a.stand, 'laden', {}, J + 10 * MIN).stand; ok(a.antwort.zahl === 3 && W.dorfwache(f).axt === 2 && gleich(f.krieger.fertig, s.krieger.fertig), 'danach wachen sie, die Truppe bleibt unberührt');
  f.krieger.stufen.axt = 3; const z = alsZiel(abbild(f)).wachen.find(w => w.typ === 'axt'), b = W.bonus(f); ok(Math.abs(z.leben - b.leben * 1.2 * WACHE_TEIL) < 1e-9 && Math.abs(z.schaden - b.schaden * 1.2 * WACHE_TEIL) < 1e-9, 'der Ausbau gilt auch für die Wache, andere Spieler sehen ihn');
  ok(!abbild(f).krieger.fertig && !abbild(s).wache, 'andere sehen nur fertige Wachen, nicht den Vorrat'); }

console.log('Ältere Apps');
{ const s = dorf(5); s.wache = { axt: 2 }; s.krieger.wache = { axt: 2 }; s.krieger.stufen = { axt: 4 }; s.krieger.fertig = {}; const a = tu(s, 'kampfStart', { art: 'dorf', nr: 1 }, J, { regeln: 9 });
  ok(gleich(a.antwort.truppe, W.aufstellung(s)) && !a.antwort.bonus.stufen && a.antwort.kraft === W.kampfkraft({ ...s, krieger: undefined }), 'volle Truppe, kein Ausbau, Gegner wie früher');
  const r = Raubzug.wiederhole(a.antwort.seed, staerkerDorf(dorfNr(1), a.antwort.kraft), a.antwort.truppe, botEingaben('klug', a.antwort.truppe), a.antwort.bonus), e = tu(a.stand, 'kampfEnde', { eingaben: r.eingaben }, J + 3 * MIN, { regeln: 9 });
  ok(e.antwort.runen === r.runen() && gleich(e.stand.krieger.fertig, {}), 'Handy und Server kommen zum selben Ergebnis, niemand wird abgezogen');
  ok(!fuerAlte(s, 9).krieger && fuerAlte(s, 9).wache && fuerAlte(s, 11) === s, 'der neue Teil des Dorfs bleibt für sie unsichtbar');
  const g = tu(s, 'kampfStart', { art: 'spieler' }, J, { regeln: 9, gegner: { id: 'x', name: 'X', dorf: abbild(s), lager: {} } }); ok(!g.stand.laufend.ziel.dorf.krieger && g.antwort.ziel.dorf.wache, 'beim Überfall rechnen beide ohne Ausbau des Gegners');
  ok(W.dorfwache(tu(s, 'dorfwache', { truppe: { schild: 1 } }, J, { regeln: 9 }).stand)?.schild === 1, 'Dorfwache aus der alten App steht sofort');
  const alt = structuredClone(s); delete alt.krieger; alt.server = 9; const u = tu(alt, 'laden').stand; ok(gleich(u.krieger.fertig, Object.fromEntries(Object.entries(W.aufstellung(alt)).filter(([k]) => k !== 'anfuehrer'))) && u.krieger.wache.axt === 2, 'Umstieg: volle Truppe und bisherige Dorfwache'); }

console.log('Lohnt es sich?');
for (const [st, nrs] of [[1, [1, 2]], [4, [1, 4]], [7, [4, 8]], [10, [8, 12]]]) { const s = dorf(st), t = W.aufstellung(s), kosten = summe(W.kostenFuer(s, Object.fromEntries(Object.entries(t).filter(([k]) => k !== 'anfuehrer'))));
  const beute = nrs.map(n => { let b = 0; for (let k = 1; k <= 3; k++) { const f = staerkerDorf(dorfNr(n), W.kampfkraft(s)), r = Raubzug.wiederhole(k * 77, f, t, botEingaben('klug', t), W.bonus(s)), m = W.mehrBeute(s, r.beute, f.faktor ?? 1); b += m.holz + m.lehm + m.eisen; } return b / 3; });
  ok(beute.every(b => b >= 2 * kosten), `Stufe ${st}: Truppe kostet ${kosten}, Beute in Dorf ${nrs.join('/')}: ${beute.map(Math.round).join('/')}`); }
console.log(fehler ? `\n${fehler} Prüfung(en) fehlgeschlagen` : '\nAlles grün'); process.exit(fehler ? 1 : 0);
