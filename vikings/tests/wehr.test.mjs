// Verteidigungen (seit 26.12.): Katapult, Speerschleuder, Pechkessel, Fallgruben. Regeln, Server, alte Apps, Schwierigkeit.
// Aufruf im Repo-Ordner:  node vikings/tests/wehr.test.mjs
import { Raubzug, BAUTEN, WEHR_SCHADEN, TRUPPE, DOERFER, dorfNr, staerkerDorf, wehrVon, botEingaben, DT, KARTEN, AUSBAU, plaetzeVon, GRUND_PLAETZE } from '../js/sim.js';
import * as W from '../js/wirtschaft.js';
import { BAUARTEN, alteOrte, hoechstens, freierPlatz, landFuer, neueId, passt } from '../js/dorfplan.js';
import { alsZiel, angriffsOrt } from '../js/ziel.js';
import { botStand, botLevel, alsGegner, botUeberfall, BOT_ZAHL } from '../js/bots.js';
import { fuehreAus, fuerAlte, zieheAb, neuesDorf, REGELN, UPDATE_NOETIG } from '../js/dorfserver.js';
let fehler = 0; const ok = (b, t) => { console.log((b ? '  ✓ ' : '  ✗ ') + t); if (!b) fehler++; };
const NEU = ['falle', 'speerschleuder', 'katapult', 'pechkessel'], J = Date.UTC(2026, 11, 26, 12), H = 3600e3, gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// Leeres Feld: ein Langhaus weit hinten und die Verteidigung bei 0/0
const feld = (typ, mehr = {}) => ({ mauer: null, wachen: [], bauten: [{ typ: 'langhaus', x: 0, z: -20 }, { typ, x: 0, z: 0, ...mehr }] });
const lauf = (r, sek, ev = []) => { for (let i = 0; i < sek / DT && !r.fertig; i++) { r.step(); ev.push(...r.ereignisse.map(e => ({ ...e, t: r.zeit }))); } return ev; };

console.log('Wirkung');
{ const r = new Raubzug(1, feld('katapult'), { axt: 6 }); for (const x of [-0.6, 0, 0.6]) r.setze('axt', x, 9); r.setze('axt', 9, 9);
  for (const f of r.figuren) f.zustand = 'steh'; const denke = r.denke; r.denke = () => {}; const ev = lauf(r, 5), e = ev.find(q => q.art === 'einschlag');
  ok(e && r.figuren.slice(0, 3).every(f => f.leben < f.maxLeben) && r.figuren[3].leben === r.figuren[3].maxLeben, 'Katapult: ein Stein trifft die Gruppe, nicht den Einzelnen daneben');
  const n = new Raubzug(1, feld('katapult'), { axt: 1 }); n.setze('axt', 0, 2.5); n.denke = () => {}; ok(!lauf(n, 10).some(q => q.art === 'stein'), 'Katapult: wer dicht daneben steht, ist sicher');
  const w = new Raubzug(1, feld('katapult'), { axt: 1 }); const f = w.setze('axt', 0, 10); w.denke = () => {}; let getroffen = false; for (let i = 0; i < 300; i++) { f.x = Math.sin(i / 12) * 8; w.step(); if (f.leben < f.maxLeben) getroffen = true; }
  ok(!getroffen, 'Katapult: wer schnell weiterläuft, entkommt dem Stein'); }
{ const r = new Raubzug(1, feld('speerschleuder'), { axt: 1, schild: 1 }); const a = r.setze('axt', 0, 3), s = r.setze('schild', 0, 9); r.denke = () => {}; lauf(r, 2); ok(s.leben < s.maxLeben && a.leben === a.maxLeben, 'Speerschleuder: trifft den mit dem meisten Leben, nicht den nächsten');
  const verlust = typ => { const q = new Raubzug(1, feld('speerschleuder'), { [typ]: 1 }), f = q.setze(typ, 0, 6); q.denke = () => {}; const e = lauf(q, 2).find(x => x.art === 'treffer'); return e.schaden; };
  ok(Math.abs(verlust('schildmaid') * 2 - verlust('schild')) <= 1, 'Schildmaid: auch der große Speer macht nur halben Schaden'); }
{ const r = new Raubzug(1, feld('pechkessel'), { schild: 2 }); const n = r.setze('schild', 0, 2), w = r.setze('schild', 0, 5); r.denke = () => {}; lauf(r, 5); ok(n.leben < n.maxLeben - 8 && w.leben === w.maxLeben, `Pechkessel: verbrennt nur, wer nah steht (${n.maxLeben - n.leben} in 5 Sekunden)`); }
{ const r = new Raubzug(1, feld('falle', { id: 'falle1' }), { axt: 2 }); const f = r.setze('axt', 0, 4), ev = lauf(r, 3.2), e = ev.filter(q => q.art === 'falle');
  ok(e.length === 1 && f.leben < f.maxLeben && Math.abs(f.z) < 1.3 && f.haelt > 0, 'Fallgrube: löst aus, verletzt und hält fest'); const z = f.z; lauf(r, 3); ok(f.z < z - 0.5, 'danach geht es weiter');
  const g = r.setze('axt', 0, 4); lauf(r, 3); ok(g.leben === g.maxLeben && gleich(W.ausgeloestIn(r), ['falle1']), 'sie wirkt nur einmal');
  const h = new Raubzug(1, { ...feld('falle'), wachen: [{ x: 0, z: 0 }] }, {}); h.vorrat.axt = 1; lauf(h, 2); ok(!h.bauten[1].aus, 'eigene Wachen lösen sie nicht aus');
  ok(h.haeuser().length === 1 && !h.heil.some(b => b.typ === 'falle'), 'zählt nicht zu „Zerstört %“ und steht niemandem im Weg'); }
for (const t of NEU) { const L = WEHR_SCHADEN[t]; ok(L.length === 11 && L.slice(1).every((v, i) => i === 0 || v > L[i]), `${t}: jede Stufe stärker (${L.slice(1).join(', ')})`); }

console.log('Wiederholbar');
{ const z = dorfNr(24), T = { ...TRUPPE, berserker: 2, seherin: 1 }, e = botEingaben('klug', T), a = Raubzug.wiederhole(5, z, T, e), b = Raubzug.wiederhole(5, dorfNr(24), T, e); ok(a.abdruck() === b.abdruck(), 'gleiche Startzahl, gleicher Kampf'); }

console.log('Karte');
ok([1, 2, 3, 7, 8, 9].every(n => !wehrVon(n).length) && DOERFER.every((_, i) => [0, 1, 2, 6, 7, 8].includes(i) || wehrVon(i + 1).length), 'Dörfer 1–3 und 7–9 bleiben ohne, alle anderen haben neue Verteidigungen');
ok(DOERFER.every((_, i) => { const d = dorfNr(i + 1); return d.bauten.filter(b => BAUTEN[b.typ].wehr).every(b => d.bauten.every(q => q === b || Math.hypot(q.x - b.x, q.z - b.z) >= (q.radius ?? BAUTEN[q.typ].radius) + BAUTEN[b.typ].radius - 0.05)); }), 'nichts steht ineinander');
ok(staerkerDorf(dorfNr(24), 10).bauten.filter(b => BAUTEN[b.typ].wehr).every((b, i) => b.schaden > dorfNr(24).bauten.filter(q => BAUTEN[q.typ].wehr)[i].schaden), 'sie wachsen mit der Kampfkraft');

console.log('Bauen auf dem Server');
const reich = () => { const s = neuesDorf(J); W.ergaenze(s); s.stufe.langhaus = 10; s.stufe.vorratshaus = 10; s.orte.push({ id: 'vorratshaus1', art: 'vorratshaus', x: 20, z: 0, r: 0 }); s.roh = { holz: 45000, lehm: 45000, eisen: 45000, gold: 9000 }; s.arbeiter2 = s.arbeiter3 = true; return s; };
const tue = (s, name, daten, mehr = {}) => fuehreAus(s, { name, daten }, { jetzt: J, ...mehr });
const wo = (s, art) => { const p = freierPlatz([...s.orte, ...(s.wild?.liste ?? [])], art, -15, -5, 0, landFuer(s)); return { art, x: p.x, z: p.z, r: 0 }; };
for (const art of NEU) { const ab = W.DORF_GEBAEUDE[art].ab, s = reich(); s.stufe.langhaus = ab - 1; const nein = tue(s, 'setzen', wo(s, art)); s.stufe.langhaus = ab; const ja = tue(s, 'setzen', wo(s, art));
  ok(!nein.ok && nein.fehler.includes('Langhaus') && ja.ok && ja.stand.bau.geb === art && ja.stand.roh.gold === 9000 - W.ERSTBAU_GOLD[art], `${art}: erst ab Langhaus ${ab}, erster Bau kostet ${W.ERSTBAU_GOLD[art]} Gold`); }
let s = reich(); for (const art of NEU) { s = tue(s, 'setzen', wo(s, art)).stand; s = tue(s, 'sofort', { geb: art }).stand; }
ok(NEU.every(a => s.stufe[a] === 1), 'alle vier gebaut'); while (tue(s, 'setzen', wo(s, 'falle')).ok) s = tue(s, 'setzen', wo(s, 'falle')).stand;
ok(s.orte.filter(o => o.art === 'falle').length === 4 && hoechstens('falle', { falle: 6 }) === 8, 'vier Fallgruben, ab Stufe 6 acht');
const lv = W.dorfLevel(s); ok(lv === W.dorfLevel({ stufe: Object.fromEntries(Object.entries(s.stufe).filter(([k]) => !NEU.includes(k))) }), 'das Level bleibt gleich');
ok(NEU.every(a => alsZiel(s).bauten.some(b => b.typ === a)), 'sie stehen auch im Kampf um das eigene Dorf');

console.log('Fallgruben scharf machen');
{ const t = JSON.parse(JSON.stringify(s)); zieheAb(t, {}, J, ['falle1', 'falle3', 'gibtsnicht']); ok(W.ausgeloeste(t).length === 2 && alsZiel(t).bauten.filter(b => b.typ === 'falle').length === 2, 'nach einem Überfall sind genau die ausgelösten aus');
  const holz = t.roh.holz, a = tue(t, 'scharf', { id: 'falle3' }), b = tue(a.stand, 'scharf', {}); ok(a.ok && a.antwort.zahl === 1 && b.ok && !W.ausgeloeste(b.stand).length && b.stand.roh.holz === holz - 2 * W.scharfPreis(t).holz, 'einzeln oder alle, gegen Holz');
  ok(!tue(b.stand, 'scharf', {}).ok, 'nichts zu tun: kein Preis'); t.roh.holz = W.scharfPreis(t).holz; const c = tue(t, 'scharf', {}); ok(c.antwort.zahl === 1, 'reicht das Holz nur für eine, wird eine scharf'); t.roh.holz = 0; ok(!tue(t, 'scharf', {}).ok, 'ohne Holz geht es nicht'); }
{ const t = JSON.parse(JSON.stringify(s)); t.orte = [...alteOrte().filter(o => passt(t.orte, o).ok || o.art === 'palisade'), ...t.orte.filter(o => o.art !== 'falle')]; let da = 0, i = 0;
  for (; i < 12 && !da; i++) { const q = JSON.parse(JSON.stringify(t)); const z = alsZiel(q), a = angriffsOrt(z); void a; for (const x of [-30, -27, -24, -21]) q.orte.push({ id: 'falle' + (i * 10 - x), art: 'falle', x: x + 0.5, z: -12.5 + i, r: 0 }); const b = botUeberfall(q, J, (i + 0.5) / 12); da = b.fallen ?? 0; if (da) ok(W.ausgeloeste(q).length === da, `Computer-Angriff löst Fallgruben aus (${da}), sie sind danach aus`); }
  ok(da > 0, 'bei Computer-Angriffen kommt das vor'); }

console.log('Ältere Apps (Regeln 10 und davor)');
{ const alt = fuerAlte({ ...s, bau: { geb: 'katapult', stufe: 2, bis: J + H }, neben: [{ geb: 'schmiede', stufe: 1, bis: J + H }] }, 10);
  ok(!alt.orte.some(o => NEU.includes(o.art)) && NEU.every(a => !(a in alt.stufe)) && alt.bau.geb === 'schmiede' && !alt.neben, 'sehen die neuen Verteidigungen nicht'); ok(gleich(fuerAlte(s, REGELN), s), 'neue Apps bekommen alles');
  const k = s.orte.find(o => o.art === 'katapult'), r = tue(s, 'setzen', { art: 'huette', x: k.x, z: k.z, r: 0 }, { regeln: 10 }), q = tue(s, 'setzen', { art: 'huette', x: k.x, z: k.z, r: 0 }); ok(!r.ok && r.fehler === UPDATE_NOETIG && !q.ok && q.fehler !== UPDATE_NOETIG, 'bauen sie darauf, kommt die Bitte um das Update');
  const d = JSON.parse(JSON.stringify(s)); d.karte = { runen: { 1: 1, 2: 1, 3: 1 } }; const ka = tue(d, 'kampfStart', { art: 'dorf', nr: 4 }, { regeln: 10 }), kn = tue(d, 'kampfStart', { art: 'dorf', nr: 4 }); ok(!ka.stand.laufend.wehr && !ka.antwort.wehr && kn.antwort.wehr === true, 'Dorf 4 hat für sie keine Fallgruben, für neue Apps schon');
  const g = tue(d, 'kampfStart', { art: 'spieler', opfer: 'x' }, { regeln: 10, gegner: { id: 'x', name: 'X', dorf: { orte: s.orte, stufe: s.stufe }, lager: {} } }); ok(!g.antwort.ziel.dorf.orte.some(o => NEU.includes(o.art)), 'auch bei einem fremden Dorf rechnen Handy und Server ohne sie'); }
// Vergleich mit den Regeln von Version 1.3 (Ordner in ALT13), falls vorhanden: jeder Kampf bitgleich
if (process.env.ALT13) { const A = await import(process.env.ALT13 + '/js/sim.js'), AZ = await import(process.env.ALT13 + '/js/ziel.js'), AB = await import(process.env.ALT13 + '/js/bots.js'); let n = 0, gut = 0;
  for (let i = 1; i <= 24; i++) for (const kraft of [3, 8]) { const e = botEingaben('klug', TRUPPE); n++; if (Raubzug.wiederhole(i, staerkerDorf(dorfNr(i, false), kraft), TRUPPE, e).abdruck() === A.Raubzug.wiederhole(i, A.staerkerDorf(A.dorfNr(i), kraft), TRUPPE, e).abdruck()) gut++; }
  for (let i = 0; i < 60; i++) { const g = fuerAlte(alsGegner(i * 6, J + 400 * 24 * H).dorf, 10), a = AB.alsGegner(i * 6, J + 400 * 24 * H).dorf, z = alsZiel(g), y = AZ.alsZiel(a), e = botEingaben('klug', TRUPPE, angriffsOrt(z)); n++; if (Raubzug.wiederhole(i, z, TRUPPE, e).abdruck() === A.Raubzug.wiederhole(i, y, TRUPPE, e).abdruck()) gut++; }
  ok(gut === n, `Kämpfe älterer Apps sind bitgleich mit Version 1.3 (${gut} von ${n})`); }

console.log('Computer-Dörfer');
{ const L = Array.from({ length: BOT_ZAHL }, (_, n) => botStand(n, J + 300 * 24 * H)), mit = L.filter(t => t.orte.some(o => BAUARTEN[o.art].wehr)); ok(L.every(t => NEU.every(a => t.orte.filter(o => o.art === a).length <= hoechstens(a, t.stufe) && (!t.stufe[a] || t.stufe.langhaus >= W.DORF_GEBAEUDE[a].ab))), 'halten dieselben Regeln ein wie Spieler');
  ok(L.every(t => t.orte.filter(o => BAUARTEN[o.art].wehr).every(o => passt(t.orte, o).ok)), 'alles steht frei'); console.log(`    ${mit.length} von ${L.length} haben neue Verteidigungen: ` + NEU.map(a => `${a} ${L.filter(t => t.orte.some(o => o.art === a)).length}`).join(', ')); }

console.log('Schwierigkeit');
const miss = (z, T, b, ort, n = 5) => { const e = botEingaben('klug', T, ort); let r = 0, p = 0; for (let i = 1; i <= n; i++) { const x = Raubzug.wiederhole(300 + i, z, T, e, b); r += x.runen(); p += x.prozent(); } return { r: r / n, p: p / n }; };
const staerke = st => { const d = W.neuerSpielstand(0); for (const k of Object.keys(d.stufe)) d.stufe[k] = st; W.ergaenze(d); if (st > 3) for (const [t, a] of Object.entries(AUSBAU)) d.krieger.stufen[t] = Math.max(1, Math.round(a.max * st / 10)); return d; };
const truppeVon = d => W.aufstellung(d);
for (const st of [3, 5, 7, 10]) { const d = staerke(st), T = truppeVon(d), b = W.bonus(d);
  const voll = W.neuerSpielstand(0); W.ergaenze(voll); for (const k of Object.keys(voll.stufe)) voll.stufe[k] = NEU.includes(k) && st < W.DORF_GEBAEUDE[k].ab ? 0 : st; voll.wild = { liste: [], naechster: 9e15, nr: 0, seed: 1 }; voll.orte = alteOrte();
  const ohne = miss(alsZiel(voll), T, b, angriffsOrt(alsZiel(voll))), je = {}; const setze = (o, a) => { const orte = { falle: [[-23, -10], [-23, -2], [23, -6], [0, -24], [-23, -18], [23, 4], [-10, -24], [10, -24]], speerschleuder: [[-10, -22], [10, -22]], katapult: [[8, 0], [-8, 0]], pechkessel: [[-23, -14], [23, -14], [-23, 4]] }[a].slice(0, hoechstens(a, voll.stufe));
    for (const [x, z] of orte) { const p = freierPlatz(o, a, x, z); o.push({ ...p, id: neueId(o, a) }); } return o; };
  for (const a of NEU) if (voll.stufe[a]) { const z = alsZiel({ ...voll, orte: setze([...voll.orte], a) }); je[a] = miss(z, T, b, angriffsOrt(z)); }
  const alles = [...voll.orte]; for (const a of NEU) if (voll.stufe[a]) setze(alles, a); const z = alsZiel({ ...voll, orte: alles }), m = miss(z, T, b, angriffsOrt(z));
  console.log(`    Stufe ${st}: ohne ${ohne.r.toFixed(1)} (${ohne.p.toFixed(0)} %) · ` + Object.entries(je).map(([a, x]) => `${a} ${x.r.toFixed(1)} (${x.p.toFixed(0)} %)`).join(' · ') + ` · alles ${m.r.toFixed(1)} Runen (${m.p.toFixed(0)} %)`);
  ok(m.r >= 1 && m.p <= ohne.p + 1, `Stufe ${st}: mit allen Verteidigungen schwerer, aber im Schnitt mindestens eine Rune`); }
// Karte: bester von drei Angriffsorten und zwei Truppen, ohne und mit den neuen Verteidigungen (die schwersten Dörfer)
{ const zeile = []; let gut = true; for (const kraft of [3, 10]) { const d = staerke(kraft), b = W.bonus(d), k = W.kampfkraft(d), T1 = truppeVon(d), T2 = { ...T1, axt: Math.max(0, T1.axt - 6), berserker: 2, schildmaid: 1 };
  for (const n of [6, 15, 17, 20, 22, 24]) { const best = mit => { let m = 0; for (const z of [-4, -9, 1]) for (const T of [T1, T2]) { m = Math.max(m, miss(staerkerDorf(dorfNr(n, mit), k), T, b, { x: -14.5, z }, 2).r); if (m >= 2) return m; } return m; };
    const o = best(false), m = best(true); zeile.push(`${kraft}/${n}: ${o.toFixed(1)}→${m.toFixed(1)}`); if (m < 1 && o >= 1) gut = false; } }
  console.log('    Karte (Ausbau/Dorf, bis 2 Runen gesucht): ' + zeile.join(' · ')); ok(gut, 'die schwersten Dörfer der Karte bleiben mit passendem Ausbau zu schaffen'); }
console.log(fehler ? `\n${fehler} Fehler` : '\nAlles in Ordnung'); process.exit(fehler ? 1 : 0);
