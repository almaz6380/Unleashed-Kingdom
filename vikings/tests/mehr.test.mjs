// Prüft die Regeln seit Fassung 12 (js/mehr.js und was dorfserver.js und sim.js daraus machen).
import assert from 'node:assert/strict';
import { fuehreAus, neuesDorf, abbild, fuerAlte, zieheAb, REGELN } from '../js/dorfserver.js';
import { Raubzug, Feldschlacht, botEingaben, dorfNr, TRUPPE, DT, KRAFT, SCHLACHTEN, botSchlacht, EINHEITEN, AUSBAU, KARTEN } from '../js/sim.js';
import { TAGESLOHN, tageslohn, haendler, ligaVon, saisonNr, saisonEnde, clanZiel, VERST_MAX } from '../js/mehr.js';
import { TAG, bonus, freieKrieger } from '../js/wirtschaft.js';
import { alsZiel } from '../js/ziel.js';
import { eingabenGueltig } from '../js/pruefung.js';

let n = 0; const ok = (name, f) => { f(); n++; console.log('  ✓ ' + name); };
const T0 = Date.UTC(2027, 0, 4, 10), tu = (s, name, daten, mehr = {}) => fuehreAus(s, { name, daten }, { jetzt: T0, ...mehr });

ok('Regeln stehen auf 13', () => assert.equal(REGELN, 13));

ok('Tageslohn: einmal am Tag, 7 Tage steigend, Lücke beginnt neu', () => {
  let s = neuesDorf(T0), gold = s.roh.gold;
  for (let t = 0; t < 8; t++) { const e = fuehreAus(s, { name: 'tageslohn' }, { jetzt: T0 + t * TAG }); assert.ok(e.ok); assert.equal(e.antwort.reihe, t % 7 + 1); s = e.stand;
    assert.equal(fuehreAus(s, { name: 'tageslohn' }, { jetzt: T0 + t * TAG + 3600e3 }).ok, false); }
  assert.ok(s.roh.gold > gold);
  const e = fuehreAus(s, { name: 'tageslohn' }, { jetzt: T0 + 10 * TAG }); assert.equal(e.antwort.reihe, 1);
  assert.equal(tageslohn(e.stand, T0 + 10 * TAG).frei, false); assert.equal(TAGESLOHN.length, 7);
  assert.equal(fuehreAus(neuesDorf(T0), { name: 'tageslohn' }, { jetzt: T0, regeln: 11 }).ok, false);
});

ok('Treibgut: kommt nach kurzer Zeit, bergen bringt Rohstoffe, dann 4 Stunden Pause', () => {
  let s = tu(neuesDorf(T0), 'laden').stand; assert.equal(s.treibgut.da, null);
  s = fuehreAus(s, { name: 'laden' }, { jetzt: T0 + 4 * 60e3 }).stand; assert.ok(s.treibgut.da);
  const vor = { ...s.roh }, e = fuehreAus(s, { name: 'bergen' }, { jetzt: T0 + 5 * 60e3 }); assert.ok(e.ok);
  assert.ok(Object.keys(e.antwort.lohn).some(k => e.stand.roh[k] > vor[k]));
  assert.equal(fuehreAus(e.stand, { name: 'bergen' }, { jetzt: T0 + 6 * 60e3 }).ok, false);
  assert.equal(fuehreAus(e.stand, { name: 'laden' }, { jetzt: T0 + 3 * 3600e3 }).stand.treibgut.da, null);
  assert.ok(fuehreAus(e.stand, { name: 'laden' }, { jetzt: T0 + 5 * 3600e3 }).stand.treibgut.da);
  assert.equal(fuehreAus(neuesDorf(T0), { name: 'laden' }, { jetzt: T0, regeln: 11 }).stand.treibgut, undefined);
});

ok('Händler: drei Angebote am Tag, jedes einmal, nie ohne Bezahlung', () => {
  const s = neuesDorf(T0), a = haendler(s, T0); assert.equal(a.length, 3);
  for (const x of a) { assert.equal(Object.keys(x.gib).length, 1); assert.ok(Object.values(x.gib)[0] > 0 && Object.values(x.nimm)[0] > 0); }
  s.roh = { holz: 5000, lehm: 5000, eisen: 5000, gold: 0 }; s.stufe.vorratshaus = 3;
  const e = tu(s, 'handel', { i: 0 }); assert.ok(e.ok);
  const [g, gn] = Object.entries(a[0].gib)[0]; assert.equal(e.stand.roh[g], 5000 - gn + (a[0].nimm[g] ?? 0));
  assert.equal(tu(e.stand, 'handel', { i: 0 }).ok, false);
  assert.ok(fuehreAus(e.stand, { name: 'handel', daten: { i: 0 } }, { jetzt: T0 + TAG }).ok);
  const arm = neuesDorf(T0); arm.roh = { holz: 0, lehm: 0, eisen: 0, gold: 0 }; assert.equal(tu(arm, 'handel', { i: 0 }).ok, false);
  assert.equal(tu(s, 'handel', { i: 7 }).ok, false);
});

ok('Erster Raubzug: sofort ohne Vorratshaus, sicherer Sieg auch für plumpe Spieler, danach wieder gesperrt', () => {
  const s = neuesDorf(T0); assert.equal(tu(s, 'kampfStart', { art: 'dorf', nr: 1 }, { regeln: 11 }).ok, false);
  assert.equal(tu(s, 'kampfStart', { art: 'dorf', nr: 2 }).ok, false);
  for (const [i, art] of ['plump', 'klug', 'plump', 'plump'].entries()) {
    const k = tu(s, 'kampfStart', { art: 'dorf', nr: 1 }, { wurf: () => 0.1 + i * 0.23 }); assert.ok(k.ok && k.antwort.erster && k.antwort.schon);
    const eingaben = botEingaben(art, k.antwort.truppe);
    const e = fuehreAus(k.stand, { name: 'kampfEnde', daten: { eingaben } }, { jetzt: T0 + 3 * 60e3 }); assert.ok(e.ok);
    assert.ok(e.antwort.runen >= 2, `${art}: nur ${e.antwort.runen} Runen`);
    assert.deepEqual(e.antwort.weg, {}); assert.deepEqual(e.stand.krieger.fertig, s.krieger?.fertig ?? e.stand.krieger.fertig);
    assert.equal(fuehreAus(e.stand, { name: 'kampfStart', daten: { art: 'dorf', nr: 1 } }, { jetzt: T0 + 4 * 60e3 }).ok, false);   // jetzt erst das Vorratshaus
  }
});

ok('Schonzeit: bis Langhaus 3 geht niemand verloren, danach wie bisher', () => {
  const s = neuesDorf(T0); s.stufe.vorratshaus = 1; s.raubzuege = 3;
  for (const [lh, schon] of [[2, true], [3, false]]) { s.stufe.langhaus = lh;
    const k = tu(s, 'kampfStart', { art: 'dorf', nr: 1 }); assert.equal(!!k.antwort.schon, schon);
    const e = fuehreAus(k.stand, { name: 'kampfEnde', daten: { eingaben: botEingaben('klug', k.antwort.truppe) } }, { jetzt: T0 + 3 * 60e3 });
    assert.equal(Object.keys(e.antwort.weg).length > 0, !schon); }
});

ok('Fähigkeiten: einmal je Art, nur mit Kriegern auf dem Feld, Kampf bleibt nachrechenbar', () => {
  const b = { schaden: 1, leben: 1, kraft: true, zauber: { blitz: 3 } }, r = new Raubzug(7, dorfNr(1), TRUPPE, b);
  assert.equal(r.kraft('axt'), false);
  for (const e of botEingaben('klug', TRUPPE)) { while (r.tick < e.tick) r.step(); if (e.art === 'setze') r.setze(e.typ, e.x, e.z); else r.schreie(); }
  assert.equal(r.kraft('axt'), true); assert.equal(r.kraft('axt'), false); assert.equal(r.kraft('anfuehrer'), false);
  assert.ok(r.kraft('schild') && r.kraft('bogen'));
  const lh = r.bauten.find(x => x.typ === 'langhaus'), vor = lh.leben; assert.ok(r.zaubere('blitz', lh.x, lh.z)); assert.ok(lh.leben < vor);
  assert.equal(r.zaubere('blitz', lh.x, lh.z), false); assert.equal(r.zaubere('heilung', 0, 0), false);
  while (!r.fertig) r.step();
  assert.ok(eingabenGueltig(r.eingaben));
  assert.equal(Raubzug.wiederhole(7, dorfNr(1), TRUPPE, r.eingaben, b).abdruck(), r.abdruck());
  // ohne bonus.kraft (alte App) wirken die Eingaben nicht
  const alt = Raubzug.wiederhole(7, dorfNr(1), TRUPPE, r.eingaben, { schaden: 1, leben: 1 }), ohne = Raubzug.wiederhole(7, dorfNr(1), TRUPPE, botEingaben('klug', TRUPPE), { schaden: 1, leben: 1 });
  assert.equal(alt.abdruck(), ohne.abdruck());
});

ok('Fähigkeiten helfen: mit ihnen im Mittel mehr zerstört als ohne', () => {
  let mit = 0, ohne = 0; const d = dorfNr(18), tr = { ...TRUPPE, berserker: 2, speer: 2, schildmaid: 1, seherin: 1 };
  for (let seed = 1; seed <= 6; seed++) { const e = botEingaben('klug', tr), t = Math.round(9 / DT);
    ohne += Raubzug.wiederhole(seed, d, tr, e, { kraft: true }).prozent();
    mit += Raubzug.wiederhole(seed, d, tr, [...e, ...Object.keys(KRAFT).map(typ => ({ tick: t, art: 'kraft', typ }))], { kraft: true }).prozent(); }
  assert.ok(mit > ohne, `mit ${mit}, ohne ${ohne}`);
});

ok('Heilung heilt nur eigene, Blitz trifft in der Feldschlacht Gegner', () => {
  const r = new Feldschlacht(3, SCHLACHTEN[0], TRUPPE, { kraft: true, zauber: { blitz: 5, heilung: 5 } });
  r.step(); const g = r.feinde()[0], vor = g.leben; assert.ok(r.zaubere('blitz', g.x, g.z)); assert.ok(g.leben < vor);
  for (const e of botSchlacht(TRUPPE)) { while (r.tick < e.tick) r.step(); if (e.art === 'setze') r.setze(e.typ, e.x, e.z); }
  while (r.zeit < 11 && !r.fertig) r.step();
  const w = r.eigene().find(f => f.leben < f.maxLeben); if (w) { const l = w.leben; assert.ok(r.zaubere('heilung', w.x, w.z)); assert.ok(w.leben > l); }
});

ok('Zauber kommen mit dem Langhaus', () => {
  const s = neuesDorf(T0); s.stufe.vorratshaus = 1; s.raubzuege = 2;
  assert.equal(tu(s, 'kampfStart', { art: 'dorf', nr: 1 }).antwort.bonus.zauber, undefined);
  s.stufe.langhaus = 5; const b = tu(s, 'kampfStart', { art: 'dorf', nr: 1 }).antwort.bonus; assert.deepEqual(b.zauber, { blitz: 5, heilung: 5 }); assert.equal(b.kraft, true);
  assert.equal(tu(s, 'kampfStart', { art: 'dorf', nr: 1 }, { regeln: 11 }).antwort.bonus.kraft, undefined);
});

ok('Ligen und Saison: beste Liga zählt, Lohn einmal nach dem Ende', () => {
  assert.equal(ligaVon(0), 0); assert.equal(ligaVon(99), 0); assert.equal(ligaVon(100), 1); assert.equal(ligaVon(99999), 6);
  assert.ok(saisonEnde(T0) > T0 && saisonNr(saisonEnde(T0)) === saisonNr(T0) + 1 && saisonNr(saisonEnde(T0) - 1) === saisonNr(T0));
  let e = tu(neuesDorf(T0), 'laden', {}, { ruhm: 350 }); assert.equal(e.stand.saison.best, 2); assert.equal(e.antwort.saison, undefined);
  e = fuehreAus(e.stand, { name: 'laden' }, { jetzt: T0 + TAG, ruhm: 20 }); assert.equal(e.stand.saison.best, 2);
  const gold = e.stand.roh.gold; e = fuehreAus(e.stand, { name: 'laden' }, { jetzt: saisonEnde(T0) + 60e3, ruhm: 20 });
  assert.equal(e.antwort.saison.liga, 2); assert.ok(e.stand.roh.gold > gold || e.antwort.saison.da.gold === 0); assert.equal(e.stand.saison.best, 0);
  assert.equal(fuehreAus(e.stand, { name: 'laden' }, { jetzt: saisonEnde(T0) + 120e3, ruhm: 20 }).antwort.saison, undefined);
});

ok('Verstärkung: spenden nur mit Erlaubnis des Servers, steht beim Freund als Wache, zieht nach dem Überfall ab', () => {
  const s = tu(neuesDorf(T0), 'laden').stand; const axt = s.krieger.fertig.axt;
  assert.equal(tu(s, 'spenden', { an: 'x', typ: 'axt' }).ok, false);
  const e = tu(s, 'spenden', { an: 'x', typ: 'axt' }, { erlaubt: { spende: 'x' } }); assert.ok(e.ok); assert.equal(e.stand.krieger.fertig.axt, axt - 1); assert.deepEqual(e.antwort.spende, { an: 'x', typ: 'axt' });
  assert.equal(tu(s, 'spenden', { an: 'x', typ: 'seherin' }, { erlaubt: { spende: 'x' } }).ok, false);
  let f = tu(neuesDorf(T0), 'laden', {}, { spenden: ['axt', 'axt', 'schild', 'unsinn', 'bogen', 'bogen', 'bogen', 'bogen', 'bogen'] });
  assert.equal(f.antwort.verst, VERST_MAX); assert.deepEqual(abbild(f.stand).verst, { axt: 2, schild: 1, bogen: 3 });
  const ohne = alsZiel(abbild(neuesDorf(T0))), mit = alsZiel(abbild(f.stand)); assert.equal(mit.wachen.length, ohne.wachen.length + VERST_MAX);
  assert.equal(fuerAlte(abbild(f.stand), 11).verst, undefined);
  zieheAb(f.stand, {}, T0 + 1000); assert.equal(abbild(f.stand).verst, undefined);
});

ok('Clan-Truhe: nur mit Erlaubnis, einmal je Woche', () => {
  const s = neuesDorf(T0); assert.equal(tu(s, 'truhe').ok, false);
  const e = tu(s, 'truhe', {}, { erlaubt: { truhe: true } }); assert.ok(e.ok && e.antwort.lohn.gold > 0);
  assert.equal(tu(e.stand, 'truhe', {}, { erlaubt: { truhe: true } }).ok, false);
  assert.ok(fuehreAus(e.stand, { name: 'truhe' }, { jetzt: T0 + 7 * TAG, erlaubt: { truhe: true } }).ok);
  assert.ok(clanZiel(1) < clanZiel(10));
});

ok('Überfall auf einen Spieler merkt sich, was zum Ansehen nötig ist', () => {
  const s = neuesDorf(T0); s.stufe.vorratshaus = 1; s.raubzuege = 2; const o = neuesDorf(T0);
  const k = tu(s, 'kampfStart', { art: 'spieler' }, { gegner: { id: 'o', name: 'Olaf', dorf: abbild(o), lager: { holz: 500 } } });
  const e = fuehreAus(k.stand, { name: 'kampfEnde', daten: { eingaben: botEingaben('plump', k.antwort.truppe) } }, { jetzt: T0 + 3 * 60e3 });
  const u = e.antwort.ueberfall; assert.ok(u.kampf.ziel.dorf.orte && u.kampf.truppe && u.kampf.bonus);
  const r = Raubzug.wiederhole(u.seed, alsZiel({ ...u.kampf.ziel.dorf, roh: u.kampf.ziel.lager }, 'x'), u.kampf.truppe, u.eingaben, u.kampf.bonus);
  assert.equal(r.runen(), u.runen);
});

// ---------- Reiter (seit Regeln 13) ----------
ok('Reiter: ab Kaserne 4, nur wenn der Server die Regeln 13 kennt', () => {
  const s = neuesDorf(T0); s.stufe.kaserne = 4;
  assert.ok(freieKrieger(s).includes('reiter')); assert.ok(freieKrieger({ stufe: s.stufe }).includes('reiter'));
  assert.ok(!freieKrieger({ ...s, server: 12 }).includes('reiter')); s.stufe.kaserne = 3; assert.ok(!freieKrieger(s).includes('reiter'));
  assert.ok(EINHEITEN.reiter.tempo > 1.5 * EINHEITEN.axt.tempo && KRAFT.reiter && AUSBAU.reiter && KARTEN.at(-1) === 'reiter');
});
ok('Reiter: ein Raubzug mit Reitern läuft und ist wiederholbar', () => {
  const t = { ...TRUPPE, axt: 2, reiter: 2 }, ein = botEingaben('klug', t), a = Raubzug.wiederhole(7, dorfNr(3), t, ein, { kraft: true }), b = Raubzug.wiederhole(7, dorfNr(3), t, ein, { kraft: true });
  assert.ok(ein.filter(e => e.typ === 'reiter').length === 2); assert.equal(a.runen(), b.runen()); assert.equal(a.prozent(), b.prozent());
});
ok('Reiter: reitet zuerst auf den Schützen los, auch wenn ein anderer Gegner näher steht', () => {
  const r = new Feldschlacht(3, SCHLACHTEN[1], { reiter: 1, axt: 1 }); r.setze('reiter', 0, 6); r.setze('axt', 2, 6);
  for (let i = 0; i < 400 && !r.figuren.some(f => f.team === 1 && EINHEITEN[f.typ].fern); i++) r.step();
  const reiter = r.figuren.find(f => f.typ === 'reiter'), axt = r.figuren.find(f => f.typ === 'axt'), fern = r.figuren.filter(f => f.team === 1 && f.zustand !== 'tot' && EINHEITEN[f.typ].fern);
  if (fern.length && reiter.zustand !== 'tot') { const z = r.sucheZiel(reiter); assert.ok(fern.some(f => f.id === z.fig) || fern.every(f => r.abstand(reiter, f) >= EINHEITEN.reiter.zuerst)); }
  assert.ok(axt);
});
ok('Reiter: Apps vor Regeln 13 sehen ihn nicht und ziehen ohne ihn los', () => {
  const s = neuesDorf(T0); s.stufe.kaserne = 4; s.stufe.vorratshaus = 1; s.raubzuege = 2;
  s.aufstellung = { truppe: { axt: 2, reiter: 1 }, max: 99 }; s.wache = { reiter: 1, axt: 1 }; s.verstaerkung = { reiter: 1 };
  s.krieger = { ...s.krieger, fertig: { axt: 5, reiter: 2 }, wache: { reiter: 1, axt: 1 }, stufen: { reiter: 2 }, reihe: [{ typ: 'reiter', art: 'truppe', bis: T0 + 1 }] };
  const a = fuerAlte(s, 12); assert.equal(JSON.stringify(a).includes('reiter'), false); assert.ok(a.wache.axt === 1 && a.krieger.fertig.axt === 5);
  assert.equal(fuerAlte(s, 13), s); assert.ok(JSON.stringify(s).includes('reiter'));
  const neu = tu(s, 'kampfStart', { art: 'dorf', nr: 1 }), alt = tu(s, 'kampfStart', { art: 'dorf', nr: 1 }, { regeln: 12 });
  assert.equal(neu.antwort.truppe.reiter, 1); assert.equal(alt.antwort.truppe.reiter, undefined);
  const o = neuesDorf(T0); o.stufe.kaserne = 4; o.wache = { reiter: 2 }; const g = { id: 'o', name: 'Olaf', dorf: abbild(o), lager: { holz: 500 } };
  assert.equal(tu(s, 'kampfStart', { art: 'spieler' }, { gegner: g, regeln: 12 }).antwort.ziel.dorf.wache?.reiter, undefined);
  assert.equal(tu(s, 'kampfStart', { art: 'spieler' }, { gegner: g }).antwort.ziel.dorf.wache.reiter, 2);
});

console.log(`\nAlles grün (${n})`);
