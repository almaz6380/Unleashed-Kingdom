// Prüft die Stufen 4 bis 10 (seit 22.12.) ohne Browser: Listen, Kosten, Gold, Gegner wachsen mit, alte App-Fassung.
// Aufruf: node vikings/tests/stufen.test.mjs   (?nur: node … stufen.test.mjs mess 7  misst nur Stufe 7)
import { fork } from 'child_process';
import { fileURLToPath } from 'url';
import { DORF_GEBAEUDE as G, MAX_STUFE, ROHSTOFFE, neuerSpielstand, bonus, plaetze, aufstellung, kampfkraft, kosten, lagerGrenze, goldFuerSofort, wirkung, freieKrieger } from '../js/wirtschaft.js';
import { Raubzug, Feldschlacht, DOERFER, SCHLACHTEN, dorfNr, schlachtNr, botEingaben, botSchlacht, staerkerDorf, staerkereSchlacht, beuteFaktor, plaetzeVon, MAUER_LEBEN, TURM_SCHADEN, EINHEITEN } from '../js/sim.js';
import { alsZiel, angriffsOrt } from '../js/ziel.js';
import { hoechstens, alteOrte, freierPlatz } from '../js/dorfplan.js';
import { fuehreAus, zuAlt } from '../js/dorfserver.js';
import { botLevel, botStand, BOT_ZAHL, BOT_MAX_LEVEL, BOT_GRUPPEN } from '../js/bots.js';

let fehler = 0; const ok = (b, t) => { console.log((b ? '  ✓ ' : '  ✗ ') + t); if (!b) fehler++; };
const alle = n => { const s = neuerSpielstand(0); for (const k in s.stufe) s.stufe[k] = n; return s; };

if (process.argv[2] === 'mess') {   // eigener Prozess je Stufe: misst und meldet zurück
  const s = +process.argv[3], st = alle(s), b = bonus(st), kraft = kampfkraft(st), std = aufstellung(st), e = plaetze(st) - 22;
  const mix = { anfuehrer: 1, schild: 2 + Math.floor(e / 6), berserker: 2 + Math.floor(e / 6), speer: 3, seherin: 1, axt: 0, schildmaid: 2, bogen: 2 + Math.floor(e / 6) }; mix.axt = plaetze(st) - plaetzeVon(mix);
  const miss = (K, f, ein) => Math.max(...[std, mix].map(t => { let r = 0; for (let k = 1; k <= 4; k++) r += K.wiederhole(100 + k, f, t, ein(t), b).runen(); return r / 4; }));
  const doerfer = {}, schlachten = {}; for (const n of [1, 3, 6, 12, 13, 15, 18, 19, 22, 24]) doerfer[n] = miss(Raubzug, staerkerDorf(dorfNr(n), kraft), t => botEingaben('klug', t));
  for (const n of [1, 8, 10, 13, 15, 18, 20]) schlachten[n] = miss(Feldschlacht, staerkereSchlacht(schlachtNr(n), kraft), botSchlacht);
  // gleich starkes Dorf überfallen
  st.orte = alteOrte(); for (const a of ['kaserne', 'methalle']) { const p = freierPlatz(st.orte, a, 0, 8); if (p) st.orte.push({ ...p, id: a + 1 }); }
  const z = alsZiel(st), gleich = [1, 2, 3, 4].map(k => Raubzug.wiederhole(k * 31, z, std, botEingaben('klug', std, angriffsOrt(z)), b).runen());
  process.send ? process.send({ s, doerfer, schlachten, gleich }) : console.log(s, doerfer, schlachten, gleich); process.exit(0);
}

console.log('Werte je Stufe');
ok(MAX_STUFE === 10 && Object.values(G).every(g => [4, 5, 6, 7, 8, 9, 10].every(s => g.kosten[s] && g.zeit[s] > 0)), 'jedes Gebäude hat Kosten und Bauzeit bis Stufe 10');
ok(Object.values(G).every(g => [4, 5, 6, 7, 8, 9, 10].map(s => g.zeit[s] / 60).join() === '2,4,8,16,24,36,48'), 'Bauzeit ab Stufe 4: 2, 4, 8, 16, 24, 36, 48 Stunden');
const listen = Object.entries(G).flatMap(([k, g]) => ['proStunde', 'lager', 'gold', 'schaden', 'leben', 'truppe', 'pfeil', 'mauerLeben', 'schrei', 'beute', 'staerke'].filter(f => g[f]).map(f => [k + '.' + f, f === 'truppe' ? g[f].map(plaetzeVon) : g[f]]));
ok(listen.length === 13 && listen.every(([, l]) => l.length === 11), `alle ${listen.length} Wirkungs-Listen haben 11 Einträge`);
ok(listen.every(([, l]) => l.slice(4).every((v, i) => v > l[i + 3])), 'ab Stufe 4 bringt jede Stufe mehr als die vorige');
ok(G.holzfaeller.proStunde.slice(0, 4).join() === '0,60,120,200' && G.vorratshaus.lager.slice(0, 4).join() === '800,1000,2500,5000' && MAUER_LEBEN.slice(0, 4).join() === '0,300,450,650' && TURM_SCHADEN.slice(0, 4).join() === '0,11,15,20' && kosten('langhaus', 3).holz === 1500, 'Stufe 1–3 unverändert');
ok(JSON.stringify([4, 5, 6, 7, 8, 9, 10].map(s => kosten('langhaus', s).holz)) === '[2250,3400,5100,7600,11400,17100,25600]', 'Langhaus kostet 2.250 bis 25.600 Holz');
ok(Object.values(G).every(g => [4, 5, 6, 7, 8, 9, 10].every(s => ROHSTOFFE.every(r => (g.kosten[s][r] ?? 0) <= lagerGrenze({ stufe: { vorratshaus: s - 1 } }, r)))), 'jede Stufe passt ins Lager der Stufe davor');
ok(plaetze(alle(10)) === 34 && Object.values(G).every(g => true) && Object.keys(G).every(k => [1, 4, 7, 10].every(s => { const t = wirkung(k, s); return t && !/undefined|NaN/.test(t); })), '34 Plätze auf Stufe 10, jeder Wirkungs-Text vollständig');
{ const g = m => goldFuerSofort({ bau: { geb: 'werft', bis: m * 6e4 } }, 0); ok([1, 40, 60, 120, 240, 480, 720, 1080, 1440, 2160, 2880].map(g).join() === '2,80,120,160,240,400,560,800,1040,1520,2000', 'Sofort fertig: 2 Gold je Minute, ab der zweiten Stunde 40 je Stunde'); }
ok(hoechstens('wachturm', { wachturm: 5 }) === 2 && hoechstens('wachturm', { wachturm: 6 }) === 3 && hoechstens('palisade', { palisade: 3 }) === 60 && hoechstens('palisade', { palisade: 4 }) === 80, 'dritter Wachturm ab Stufe 6; 60 Mauerstücke, ab Mauer Stufe 4 80');
{ const r = new Raubzug(1, dorfNr(1), { axt: 1, speer: 1 }, bonus(alle(10))); const a = r.neueFigur('axt', 0, 0, 20), s = r.neueFigur('speer', 0, 1, 20);
  ok(a.maxLeben === Math.round(EINHEITEN.axt.leben * 1.25) && s.maxLeben === Math.round(EINHEITEN.speer.leben * 1.25 * 1.35), 'Kaserne stärkt nur ihre eigenen Krieger'); }

console.log('Gegner wachsen mit');
ok([0, 1, 2, 3].every(n => kampfkraft(alle(n)) === 3) && kampfkraft(alle(10)) === 10, 'bis Stufe 3 bleibt alles gleich');
{ const s = alle(3); s.stufe.holzfaeller = s.stufe.vorratshaus = s.stufe.langhaus = 10; ok(kampfkraft(s) === 3, 'wer nur Rohstoffe und Lager ausbaut, bekommt keine stärkeren Gegner'); }
ok(DOERFER.every((_, i) => JSON.stringify(staerkerDorf(dorfNr(i + 1), 3)) === JSON.stringify(dorfNr(i + 1))) && staerkereSchlacht(SCHLACHTEN[4], 3) === SCHLACHTEN[4], 'Kampfkraft 3: genau die alten Dörfer und Schlachten');
{ const v = JSON.stringify(SCHLACHTEN); const a = staerkereSchlacht(SCHLACHTEN[4], 10); ok(JSON.stringify(SCHLACHTEN) === v && a.staerke > SCHLACHTEN[4].staerke && a.beute.holz === Math.round(SCHLACHTEN[4].beute.holz * beuteFaktor(10)), 'stärkere Schlacht: mehr Lohn, die Vorlage bleibt unberührt'); }

{ // auch die vorgeschlagene Truppe (ohne Krieger der Kaserne) schafft auf Stufe 10 die ersten Dörfer (22.12.: erste Werte waren dafür zu hart)
  const s = alle(10), b = bonus(s), t = aufstellung(s), mittel = n => [1, 2, 3, 4].reduce((a, i) => a + Raubzug.wiederhole(i * 7919, staerkerDorf(dorfNr(n), 10), t, botEingaben('klug', t), b).runen(), 0) / 4, w = [1, 3, 4, 7].map(mittel);
  ok(w.every(x => x >= 1), `vorgeschlagene Truppe auf Stufe 10: Dorf 1, 3, 4, 7 mit ${w.map(x => x.toFixed(1)).join(' / ')} Runen`); }

console.log('Server');
{ const J = Date.UTC(2026, 11, 22), tu = (st, name, daten, u = {}) => fuehreAus(st, { name, daten }, { jetzt: J, wurf: () => 0.3, ...u }), g = alle(10); g.zeit = J; g.orte = alteOrte();
  const a = tu(g, 'kampfStart', { art: 'dorf', nr: 1 }), e = tu(a.stand, 'kampfEnde', { eingaben: botEingaben('klug', a.antwort.truppe) });
  const r = Raubzug.wiederhole(a.antwort.seed, staerkerDorf(dorfNr(1), a.antwort.kraft), a.antwort.truppe, botEingaben('klug', a.antwort.truppe), a.antwort.bonus);
  ok(a.antwort.kraft === 10 && e.antwort.runen === r.runen() && r.runen() > 0, `Server rechnet mit der Kampfkraft vom Start nach (${e.antwort.runen} Runen)`);
  const alt = alle(3); alt.zeit = J; alt.orte = alteOrte(); const gegner = { id: 'x', name: 'X', dorf: { orte: g.orte, stufe: g.stufe }, lager: {} };
  const b = tu(alt, 'kampfStart', { art: 'spieler' }, { regeln: 3, gegner }), c = tu(alt, 'kampfStart', { art: 'spieler' }, { gegner });
  ok(Object.values(b.antwort.ziel.dorf.stufe).every(n => n === 3) && Object.values(c.antwort.ziel.dorf.stufe).every(n => n === 10) && gegner.dorf.stufe.werft === 10, 'App 1.0 bekommt ein starkes Dorf als Stufe 3, die neue App in echt');
  ok(tu(alt, 'kampfStart', { art: 'dorf', nr: 1 }, { regeln: 3 }).antwort.kraft === undefined && zuAlt(g, 3) && !zuAlt(g, 4) && !zuAlt(alt, 3), 'App 1.0: Gegner der Karte wie früher; ein Dorf über Stufe 3 braucht die neue App');
  { const d5 = tu(alt, 'kampfStart', { art: 'spieler' }, { regeln: 5, gegner }).antwort.ziel.dorf, d6 = c.antwort.ziel.dorf; ok(d5.altMauer === true && b.antwort.ziel.dorf.altMauer === true && !d6.altMauer, 'Apps vor Regeln 6: der Server rechnet mit voller Mauer wie sie'); }
  const t3 = freierPlatz(g.orte, 'wachturm', 0, -20); const w = tu(g, 'setzen', { art: 'wachturm', ...t3 }), n = structuredClone(g); n.stufe.wachturm = 5;
  ok(w.ok && !tu(n, 'setzen', { art: 'wachturm', ...t3 }).ok, 'Server erlaubt den dritten Turm erst ab Stufe 6'); }

console.log('Computer-Wikinger');
{ const T = t => Array.from({ length: BOT_ZAHL }, (_, n) => botLevel(n, t)), spaet = T(BOT_GRUPPEN + 120 * 864e5);
  ok(Math.min(...spaet) <= 3 && Math.max(...spaet) === BOT_MAX_LEVEL && Math.max(...T(BOT_GRUPPEN - 1)) <= 38, 'auch nach Monaten gibt es schwache und starke Gegner');
  const n = spaet.indexOf(BOT_MAX_LEVEL); ok(Object.entries(botStand(n, BOT_GRUPPEN + 120 * 864e5).stufe).every(([g, v]) => G[g].wehr || v === 10), 'der stärkste hat alles auf Stufe 10 (Verteidigungen vom 26.12. je nach Dorf)'); }

console.log('Schwierigkeit (kluger Computer-Spieler, je 4 Kämpfe, beste aus zwei Truppen)');
const mess = await Promise.all([3, 5, 7, 10].map(s => new Promise((ja, nein) => { const p = fork(fileURLToPath(import.meta.url), ['mess', s]); let m; p.on('message', x => m = x); p.on('exit', () => m ? ja(m) : nein(new Error('Messung ' + s))); })));
for (const m of mess) console.log(`    Stufe ${m.s}: Dörfer ${Object.entries(m.doerfer).map(([n, r]) => n + ':' + r.toFixed(1)).join(' ')} | Schlachten ${Object.entries(m.schlachten).map(([n, r]) => n + ':' + r.toFixed(1)).join(' ')} | gleich starkes Dorf ${m.gleich.join(' ')}`);
const schnitt = o => { const v = Object.values(o); return v.reduce((a, b) => a + b, 0) / v.length; };
ok(mess.slice(1).every(m => [...Object.values(m.doerfer), ...Object.values(m.schlachten)].every(r => r > 0)), 'auf jeder Stufe ist alles zu schaffen');
ok(mess.every(m => schnitt(m.doerfer) < 2.8 && schnitt(m.schlachten) < 2.8), 'aber nicht überall drei Runen');
ok(mess.slice(1).every(m => schnitt(m.doerfer) >= schnitt(mess[0].doerfer) - 0.2 && schnitt(m.schlachten) >= schnitt(mess[0].schlachten) - 0.1), 'Ausbauen ist nie ein Nachteil');
ok(mess.every(m => m.gleich.reduce((a, b) => a + b, 0) / 4 >= 0.75 && m.gleich.some(r => r < 3)), 'gleich starke Dörfer: weder sicher noch unmöglich');
console.log(fehler ? `\n${fehler} Prüfung(en) fehlgeschlagen` : '\nAlles grün'); process.exit(fehler ? 1 : 0);
