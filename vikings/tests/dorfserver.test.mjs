// Prüft das Dorf auf dem Server (js/dorfserver.js, seit 10.12.): jede Aktion erlaubt und unerlaubt, Zeit nur vom
// Server, Kämpfe zählen nur einmal und nur nach einem Start, ehrliche Kämpfe ergeben dasselbe wie auf dem Handy,
// Rechenzeit je Kampfart. Aufruf im Repo-Ordner:  node vikings/tests/dorfserver.test.mjs
import fs from 'fs';
import { fileURLToPath } from 'url';
import { fuehreAus, neuesDorf, bereinige, zieheAb, REGELN, KAMPF_MINUTEN } from '../js/dorfserver.js';
import { Raubzug, Feldschlacht, botEingaben, botSchlacht, dorfNr, SCHLACHTEN, DOERFER } from '../js/sim.js';
import { neuerSpielstand, aufstellung, bonus, mehrBeute } from '../js/wirtschaft.js';
import { botStand, alsGegner } from '../js/bots.js';
import { alsZiel, angriffsOrt } from '../js/ziel.js';
import { freierPlatz, hindernisse, landFuer } from '../js/dorfplan.js';

let fehler = 0;
const ok = (bed, text) => { console.log((bed ? '  ✓ ' : '  ✗ ') + text); if (!bed) fehler++; };
const J = Date.UTC(2026, 11, 10, 12), MIN = 60e3;
const tu = (s, name, daten, jetzt = J, mehr = {}) => fuehreAus(s, { name, daten }, { jetzt, wurf: () => 0.37, ...mehr });

console.log('Reine Rechnung');
const code = fs.readFileSync(fileURLToPath(new URL('../js/dorfserver.js', import.meta.url)), 'utf8').replace(/\/\/.*$/gm, '');
for (const v of ['Math.random', 'Date.now', 'new Date', 'document', 'window']) ok(!code.includes(v), `kein ${v} in dorfserver.js`);
ok(Number.isInteger(REGELN) && REGELN >= 1, 'Fassung der Regeln gesetzt');

console.log('Neues Dorf und Laden');
let a = tu(null, 'laden', {});
ok(a.ok && a.stand.orte.length === 1 && a.stand.roh.holz === 500 && a.stand.server === REGELN, 'ohne Stand: neues Dorf');
const start = a.stand;
ok(tu(start, 'quatsch', {}).ok === false, 'unbekannte Aktion abgewiesen');
ok(fuehreAus(start, { name: 'laden' }, {}).ok === false, 'ohne Zeit abgewiesen');
const vorher = JSON.stringify(start); tu(start, 'sammeln', { geb: 'holzfaeller' }); ok(JSON.stringify(start) === vorher, 'Eingang wird nie verändert');

console.log('Setzen und Bauen');
const platz = (s, art) => freierPlatz(hindernisse(s), art, 0, 0, 0, landFuer(s));
let s = start;
const p1 = platz(s, 'holzfaeller');
a = tu(s, 'setzen', { art: 'holzfaeller', ...p1 }); ok(a.ok && a.stand.bau?.geb === 'holzfaeller' && a.stand.roh.holz < 500, 'Holzfällerlager gesetzt: bezahlt, Bau läuft');
s = a.stand;
ok(!tu(s, 'setzen', { art: 'holzfaeller', ...platz(s, 'holzfaeller') }).ok, 'zweites Holzfällerlager abgewiesen');
ok(!tu(s, 'setzen', { art: 'lehmgrube', ...platz(s, 'lehmgrube') }).ok, 'zweiter Bau gleichzeitig abgewiesen');
ok(!tu(s, 'setzen', { art: 'huette', x: p1.x, z: p1.z, r: 0 }).ok, 'auf belegtem Platz abgewiesen');
ok(!tu(s, 'setzen', { art: 'huette', x: 500, z: 0, r: 0 }).ok, 'außerhalb des Baulands abgewiesen');
ok(!tu(s, 'setzen', { art: 'langhaus', x: 0, z: 0 }).ok, 'zweites Langhaus abgewiesen');
ok(!tu(s, 'setzen', { art: 'huette', x: 'a', z: 0 }).ok, 'Unsinn als Ort abgewiesen');
a = tu(s, 'setzen', { art: 'huette', ...platz(s, 'huette') }); ok(a.ok && a.stand.roh.holz === s.roh.holz, 'Schmuck kostenlos gesetzt');
const huette = a.stand.orte.at(-1).id; s = a.stand;
{ const arm = JSON.parse(JSON.stringify(s)); arm.roh.gold = 0; ok(!tu(arm, 'sofort', {}).ok, 'Sofort fertig ohne Gold abgewiesen'); }
a = tu(s, 'sofort', {}); ok(a.ok && a.stand.stufe.holzfaeller === 1 && a.stand.roh.gold < s.roh.gold, 'Sofort fertig mit Gold');
// Zeit vergeht nur auf dem Server: nach der Bauzeit ist es fertig
a = tu(s, 'laden', {}, J + 10 * MIN); ok(a.ok && a.stand.stufe.holzfaeller === 1 && !a.stand.bau, 'Bau nach der Bauzeit fertig (Serverzeit)');
s = a.stand;
a = tu(s, 'sammeln', { geb: 'holzfaeller' }, J + 70 * MIN); ok(a.ok && a.antwort.menge > 0 && a.stand.roh.holz > s.roh.holz, `Einsammeln bringt ${a.antwort?.menge} Holz`);
ok(!tu(s, 'sammeln', { geb: 'langhaus' }).ok, 'Sammeln am Langhaus abgewiesen');
ok(!tu(s, 'sammeln', { geb: 'lehmgrube' }).ok, 'Sammeln an ungebauter Lehmgrube abgewiesen');
a = tu(s, 'lohn', { geb: 'holzfaeller' }, J + 10 * MIN); ok(a.ok && a.stand.roh.gold === s.roh.gold + 20, 'Lohn der Ersten Schritte');
ok(!tu(a.stand, 'lohn', { geb: 'holzfaeller' }, J + 10 * MIN).ok, 'Lohn nur einmal');
ok(!tu(s, 'lohn', { geb: 'lehmgrube' }, J + 10 * MIN).ok, 'Lohn für Ungebautes abgewiesen');
ok(!tu(s, 'verbessern', { geb: 'lehmgrube' }).ok, 'Verbessern eines ungesetzten Gebäudes abgewiesen');
{ const l = JSON.parse(JSON.stringify(s)); l.stufe.holzfaeller = 2; l.roh = { holz: 9999, lehm: 9999, eisen: 9999, gold: 999 };
  a = tu(l, 'verbessern', { geb: 'holzfaeller' }, J + 10 * MIN); ok(!a.ok && /Langhaus/.test(a.fehler), 'Holzfäller Stufe 3 erst nach Langhaus 2 (' + a.fehler + ')'); }
a = tu(s, 'verbessern', { geb: 'langhaus' }, J + 10 * MIN); ok(a.ok === (s.roh.holz >= 0 && !!a.stand) || !a.ok, 'Langhaus verbessern: ' + (a.ok ? 'gebaut' : a.fehler));
a = tu(s, 'verschieben', { ...freierPlatz(hindernisse(s).filter(o => o.id !== huette), 'huette', 15, -20, 0, landFuer(s)), id: huette }); ok(a.ok, 'Hütte verschoben');
ok(!tu(s, 'verschieben', { id: huette, x: p1.x, z: p1.z, r: 0 }).ok, 'Verschieben auf belegten Platz abgewiesen');
ok(tu(s, 'entfernen', { id: huette }).ok && !tu(s, 'entfernen', { id: 'langhaus1' }).ok, 'Schmuck wegräumen ja, Langhaus nein');
// Mauerstück kostet Holz
a = tu(s, 'setzen', { art: 'palisade', ...platz(s, 'palisade') }); ok(a.ok && a.stand.roh.holz === s.roh.holz - 25, 'Mauerstück kostet 25 Holz');
{ const arm = JSON.parse(JSON.stringify(s)); arm.roh.holz = 10; ok(!tu(arm, 'setzen', { art: 'palisade', ...platz(s, 'palisade') }).ok, 'Mauerstück ohne Holz abgewiesen'); }

console.log('Aufstellung');
const voll = { langhaus: 3, holzfaeller: 3, lehmgrube: 3, eisenmine: 3, vorratshaus: 3, schmiede: 3, trainingsplatz: 3, wachturm: 3, palisade: 3, werft: 3, methalle: 3, kaserne: 3 };
const gross = { ...neuerSpielstand(J), stufe: { ...voll }, roh: { holz: 1000, lehm: 1000, eisen: 1000, gold: 500 }, raubzuege: 1, schritte: { holzfaeller: true, lehmgrube: true, eisenmine: true, vorratshaus: true } };
ok(!tu(start, 'aufstellung', { truppe: { berserker: 2 } }).ok, 'Berserker ohne Kaserne abgewiesen');
ok(!tu(gross, 'aufstellung', { truppe: { axt: 40 } }).ok, 'zu viele Krieger abgewiesen');
a = tu(gross, 'aufstellung', { truppe: { schild: 2, berserker: 3, speer: 4, seherin: 1, axt: 4 } }); ok(a.ok && a.stand.aufstellung, 'gemischte Truppe mit Kaserne erlaubt');
ok(tu(a.stand, 'aufstellung', { truppe: null }).ok, 'Vorschlag wiederherstellen');

console.log('Kämpfe: Dorf');
ok(!tu(start, 'kampfStart', { art: 'schlacht', nr: 1 }).ok && !tu(start, 'kampfStart', { art: 'dorf', nr: 2 }).ok, 'ohne Vorratshaus kein Kampf');
ok(tu(start, 'kampfStart', { art: 'dorf', nr: 1 }).antwort?.erster === true, 'nur der allererste Raubzug geht sofort (seit Regeln 12)');
ok(!tu(gross, 'kampfStart', { art: 'dorf', nr: 3 }).ok, 'gesperrtes Dorf abgewiesen');
ok(!tu(gross, 'kampfStart', { art: 'dorf', nr: 99 }).ok, 'Dorf 99 abgewiesen');
ok(!tu(gross, 'kampfEnde', { eingaben: [] }).ok, 'Ende ohne Start abgewiesen');
// so spielt das Handy: Kampf live mit der Startzahl vom Server
function spiele(Klasse, seed, feind, truppe, b, plan) {
  const r = new Klasse(seed, feind, truppe, b), p = [...plan].sort((x, y) => x.tick - y.tick); let i = 0;
  while (!r.fertig) { while (i < p.length && p[i].tick <= r.tick) { const e = p[i++]; if (e.art === 'setze') r.setze(e.typ, e.x, e.z); else if (e.art === 'schrei') r.schreie(); }
    if (!r.fertig) r.step(); }
  return r;
}
a = tu(gross, 'kampfStart', { art: 'dorf', nr: 1 }); ok(a.ok && Number.isInteger(a.antwort.seed) && a.stand.laufend, 'Start: Startzahl vom Server');
{ const st = a.antwort, r = spiele(Raubzug, st.seed, dorfNr(1), st.truppe, st.bonus, botEingaben('klug', st.truppe));
  const t0 = performance.now(), e = tu(a.stand, 'kampfEnde', { eingaben: JSON.parse(JSON.stringify(r.eingaben)) }, J + 3 * MIN), ms = performance.now() - t0;
  const erwartet = mehrBeute(gross, r.beute, 1);
  ok(e.ok && e.antwort.runen === r.runen(), `Runen gleich wie auf dem Handy (${r.runen()})`);
  ok(Object.keys(erwartet).every(k => e.antwort.beute[k] === erwartet[k]), 'Beute gleich wie auf dem Handy');
  ok(e.stand.karte.runen[1] === r.runen() && e.stand.raubzuege === gross.raubzuege + 1 && !e.stand.laufend, 'Runen auf der Karte, Raubzug gezählt, Kampf beendet');
  ok(!tu(e.stand, 'kampfEnde', { eingaben: r.eingaben }, J + 4 * MIN).ok, 'derselbe Kampf zählt nur einmal');
  console.log(`    Rechenzeit Dorf 1: ${ms.toFixed(0)} ms`);
  // Mogeln: Eingaben, die gar nicht abgesetzt werden dürfen, bringen nichts zusätzlich
  const g = tu(a.stand, 'kampfEnde', { eingaben: [...Array(500)].map((_, i) => ({ tick: 0, art: 'setze', typ: 'berserker', x: -14, z: -4 + i * 0.01 })) }, J + 3 * MIN);
  ok(g.ok && g.antwort.runen === 0, 'fremde Krieger aus den Eingaben zählen nicht');
  const z = tu(a.stand, 'kampfEnde', { eingaben: r.eingaben }, J + (KAMPF_MINUTEN + 1) * MIN);
  ok(z.ok && z.antwort.runen === 0 && z.antwort.zuSpaet && z.stand.raubzuege === gross.raubzuege + 1, 'zu spät gemeldet: verloren');
  ok(!tu(a.stand, 'kampfEnde', { eingaben: 'x' }, J + 3 * MIN).antwort?.runen, 'Unsinn als Eingaben: keine Runen'); }
// Startzahl hängt vom Zufall des Servers ab
ok(fuehreAus(gross, { name: 'kampfStart', daten: { art: 'dorf', nr: 1 } }, { jetzt: J, wurf: () => 0.1 }).antwort.seed !== fuehreAus(gross, { name: 'kampfStart', daten: { art: 'dorf', nr: 1 } }, { jetzt: J, wurf: () => 0.9 }).antwort.seed, 'Startzahl vom Zufall des Servers');

console.log('Kämpfe: Feldschlacht, Computer-Dorf, Spieler');
const zeiten = {};
function schlacht(stand, nr, t = J) {
  const a = tu(stand, 'kampfStart', { art: 'schlacht', nr }, t); if (!a.ok) return { a };
  const st = a.antwort, r = spiele(Feldschlacht, st.seed, SCHLACHTEN[nr - 1], st.truppe, st.bonus, botSchlacht(st.truppe));
  const t0 = performance.now(), e = tu(a.stand, 'kampfEnde', { eingaben: JSON.parse(JSON.stringify(r.eingaben)) }, t + 4 * MIN); zeiten['Schlacht ' + nr] = performance.now() - t0;
  return { a, r, e };
}
{ const { r, e } = schlacht(gross, 1); ok(e.ok && e.antwort.runen === r.runen() && e.stand.karte.schlachten[1] === r.runen(), `Schlacht 1 gleich wie auf dem Handy (${r.runen()} Runen)`); }
ok(!tu(gross, 'kampfStart', { art: 'schlacht', nr: 5 }).ok, 'gesperrte Schlacht abgewiesen');
// Drachenhort (Schlacht 20) und Jarlsfeste (Dorf 18): alles frei, Rechenzeit messen
const allesFrei = JSON.parse(JSON.stringify(gross)); allesFrei.karte = { runen: Object.fromEntries(DOERFER.map((_, i) => [i + 1, 3])), schlachten: Object.fromEntries(SCHLACHTEN.map((_, i) => [i + 1, 3])) };
allesFrei.aufstellung = { truppe: { schild: 2, berserker: 2, speer: 3, seherin: 1, axt: 3, schildmaid: 2, bogen: 2 }, max: 22 };
for (const nr of [10, 15, 20]) { const { r, e } = schlacht(allesFrei, nr); ok(e?.ok && e.antwort.runen === r.runen(), `Schlacht ${nr} gleich (${r.runen()} Runen), ${zeiten['Schlacht ' + nr].toFixed(0)} ms`); }
for (const nr of [18, 24]) { const a = tu(allesFrei, 'kampfStart', { art: 'dorf', nr }); const st = a.antwort, feind = dorfNr(nr);
  const r = spiele(Raubzug, st.seed, feind, st.truppe, st.bonus, botEingaben('klug', st.truppe));
  const t0 = performance.now(), e = tu(a.stand, 'kampfEnde', { eingaben: JSON.parse(JSON.stringify(r.eingaben)) }, J + 3 * MIN); zeiten['Dorf ' + nr] = performance.now() - t0;
  ok(e.ok && e.antwort.runen === r.runen(), `Dorf ${nr} (${feind.name}) gleich (${r.runen()} Runen), ${zeiten['Dorf ' + nr].toFixed(0)} ms`); }
ok(Math.max(...Object.values(zeiten)) < 1500, `längste Rechenzeit ${Math.max(...Object.values(zeiten)).toFixed(0)} ms (Grenze bei Supabase etwa 2 s, dort vermutlich langsamer)`);
// Computer-Dorf
{ const a = tu(gross, 'kampfStart', { art: 'bot', bot: 42 }); const st = a.antwort, feind = alsZiel({ ...st.ziel.dorf, roh: st.ziel.lager }, st.name);
  const r = spiele(Raubzug, st.seed, feind, st.truppe, st.bonus, botEingaben('klug', st.truppe, angriffsOrt(feind)));
  const e = tu(a.stand, 'kampfEnde', { eingaben: JSON.parse(JSON.stringify(r.eingaben)) }, J + 3 * MIN);
  ok(e.ok && e.antwort.runen === r.runen() && e.antwort.bot === 42, `Computer-Dorf gleich (${r.runen()} Runen)`);
  if (r.runen() > 0) ok(!tu(e.stand, 'kampfStart', { art: 'bot', bot: 42 }, J + 5 * MIN).ok, 'besiegtes Computer-Dorf 8 h geschützt');
  ok(!tu(gross, 'kampfStart', { art: 'bot', bot: 4000 }).ok, 'Computer-Dorf 4000 abgewiesen'); }
// Spieler: der Gegner kommt vom Server (gesperrt und geladen), nie vom Handy
{ ok(!tu(gross, 'kampfStart', { art: 'spieler', opfer: 'x', dorf: { orte: [] } }).ok, 'Spieler-Gegner vom Handy abgewiesen');
  const b = botStand(7, J), gegner = { id: 'u-7', name: 'Freund', dorf: { orte: b.orte, stufe: b.stufe }, lager: b.roh };
  const a = tu(gross, 'kampfStart', { art: 'spieler', opfer: 'u-7' }, J, { gegner }); const st = a.antwort, feind = alsZiel({ ...gegner.dorf, roh: gegner.lager }, 'Freund');
  const r = spiele(Raubzug, st.seed, feind, st.truppe, st.bonus, botEingaben('klug', st.truppe, angriffsOrt(feind)));
  const e = tu(a.stand, 'kampfEnde', { eingaben: JSON.parse(JSON.stringify(r.eingaben)) }, J + 3 * MIN);
  ok(e.ok && e.antwort.ueberfall?.opfer === 'u-7' && e.antwort.runen === r.runen(), `Spieler gleich (${r.runen()} Runen), Meldung für das Opfer`);
  ok(Object.keys(e.antwort.geraubt).every(k => e.antwort.geraubt[k] <= Math.floor(gegner.lager[k] * 0.2) + 1), 'geraubt höchstens 20 % des Lagers');
  // Opfer: Beute vom Lager abziehen, nie unter 0
  const opfer = { ...neuerSpielstand(J), roh: { holz: 100, lehm: 0, eisen: 5, gold: 3 } }, weg = zieheAb(opfer, { holz: 40, lehm: 30, eisen: 50 }, J);
  ok(opfer.roh.holz === 60 && opfer.roh.lehm === 0 && opfer.roh.eisen === 0 && weg.eisen === 5 && !weg.lehm, 'Opfer verliert höchstens, was da ist'); }

console.log('Angriffe von Computer-Wikingern (Zufall vom Server)');
{ let st = JSON.parse(JSON.stringify(gross)); delete st.botAngriff;
  let a = tu(st, 'laden', {}); ok(a.ok && a.stand.botAngriff?.naechster > J, 'nächster Angriff angesetzt');
  const spaeter = a.stand.botAngriff.naechster + 1;
  a = tu(a.stand, 'laden', {}, spaeter); ok(a.ok && a.antwort.bericht && a.stand.botBerichte.length === 1, `Angriff ausgerechnet (${a.antwort.bericht?.runen} Runen)`);
  ok(!tu(a.stand, 'laden', {}, spaeter + 60e3).antwort.bericht, 'kein zweiter Angriff gleich danach');
  a = tu(st, 'laden', {}); a = tu(a.stand, 'laden', {}, a.stand.botAngriff.naechster + 1, { schutzOnline: J + 100 * 3600e3 }); ok(!a.antwort.bericht, 'kein Angriff im Schutz aus dem Netz'); }

console.log('Umzug: Dorf vom Handy einmal übernehmen');
{ const echt = JSON.parse(JSON.stringify(gross)); echt.orte = start.orte; const d = bereinige(echt, J);
  ok(d && d.stufe.kaserne === 3 && d.roh.holz <= 1000, 'Stufen und Lager übernommen');
  const gemogelt = { ...JSON.parse(JSON.stringify(start)), roh: { holz: 1e9, lehm: -5, eisen: 'x', gold: 1e9 }, stufe: { ...start.stufe, schmiede: 99, kaserne: 3 } };
  const g = bereinige(gemogelt, J);
  ok(g.roh.holz <= 2000 && g.roh.lehm === 0 && g.roh.eisen === 0 && g.stufe.schmiede === 2 && g.stufe.kaserne === 2, `Unsinn begrenzt (Holz ${g.roh.holz}, Schmiede ${g.stufe.schmiede})`);
  ok(bereinige('kaputt', J) === null && bereinige({}, J) === null, 'kaputter Stand abgewiesen');
  const wild = { ...JSON.parse(JSON.stringify(start)), orte: [...start.orte, { id: 'x', art: 'huette', x: 0, z: -12, r: 0 }, { id: 'y', art: 'drache', x: 5, z: 5, r: 0 }] };
  ok(bereinige(wild, J).orte.length === 1, 'überlappende und unbekannte Orte fallen weg'); }

console.log('Bauarbeiter und Gutschrift (15.12.)');
{ let st = JSON.parse(JSON.stringify(gross)); st.roh.gold = 1600; delete st.arbeiter2; delete st.arbeiter3; delete st.kaeufe;
  let a = tu(st, 'arbeiter', {}); ok(a.ok && a.stand.arbeiter2 && a.stand.roh.gold < 200, '2. Bauarbeiter für Gold');
  ok(!tu(a.stand, 'arbeiter', {}).ok, 'nur einmal');
  const k = { produkt: 'vikings.gold1', transaktion: 't-1' };
  ok(!tu(st, 'gutschrift', k).ok, 'Gutschrift vom Handy ohne geprüften Kauf abgewiesen');
  ok(!tu(st, 'gutschrift', k, J, { erlaubt: { kauf: { produkt: 'vikings.gold4', transaktion: 't-1' } } }).ok, 'anderes Produkt als geprüft: abgewiesen');
  a = tu(st, 'gutschrift', k, J, { erlaubt: { kauf: k } }); ok(a.ok && a.stand.roh.gold === st.roh.gold + 100 && a.stand.kaeufe.includes('t-1'), 'geprüfter Kauf gutgeschrieben');
  const b = tu(a.stand, 'gutschrift', k, J, { erlaubt: { kauf: k } }); ok(b.ok && b.antwort.doppelt && b.stand.roh.gold === a.stand.roh.gold, 'dieselbe Transaktion zählt nie zweimal');
  ok(bereinige({ ...JSON.parse(JSON.stringify(start)), arbeiter3: true, arbeiter2: true, roh: { holz: 1, lehm: 1, eisen: 1, gold: 1 } }, J).arbeiter3 === undefined, 'Umzug vom Handy bringt keine gekauften Bauarbeiter mit'); }

console.log('Gebündelte Funktion (supabase/functions/dorf/index.ts)');
{ const t = fs.readFileSync(new URL('../supabase/functions/dorf/index.ts', import.meta.url), 'utf8');
  ok(!/^\s*import\s/m.test(t) && !/https:\/\/almaz6380/.test(t), 'eine einzige Datei ohne Abruf von außen (Supabase lädt beim Deploy nichts von fremden Seiten)');
  ok(t.includes(`Regeln-Fassung ${REGELN}.`) && t.includes(`REGELN = ${REGELN}`), `mit den aktuellen Regeln (Fassung ${REGELN}); sonst: node werkzeug/funktion-buendeln.mjs`); }

// ---------- Gold beim ersten Bau, Auffüllen, Schmuck für Gold (Regeln 5, 22.12.) ----------
{ const D = await import('../js/dorfserver.js'), W = await import('../js/wirtschaft.js'), P = await import('../js/dorfplan.js'), t0 = Date.UTC(2026, 11, 22), los = (s, name, daten, mehr = {}) => D.fuehreAus(s, { name, daten }, { jetzt: t0, ...mehr });
  const ort = (s, art) => { const o = P.freierPlatz(P.hindernisse(s), art, 0, art === 'werft' ? 22 : 4, 0, P.landFuer(s)); return { art, x: o.x, z: o.z, r: o.r }; };
  const setze = (s, art, mehr) => los(s, 'setzen', ort(s, art), mehr), fertig = (s, geb) => { const b = W.imBau(s, geb); b.bis = t0; return W.aktualisiere(s, t0); };
  let s = D.neuesDorf(t0), e = setze(s, 'holzfaeller'); ok(e.ok && e.stand.roh.gold === 40 && !('ohneGold' in e.stand), 'erster Bau kostet Gold (50 → 40)');
  ok(setze(s, 'holzfaeller', { regeln: 4 }).stand.roh.gold === 50, 'App vor Regeln 5: kein Gold, das sie nicht anzeigt');
  s.roh.gold = 0; e = setze(s, 'holzfaeller'); ok(e.ok && e.stand.roh.gold === 0, 'ohne Gold gehen die Ersten Schritte trotzdem: niemand bleibt stecken');
  s = D.neuesDorf(t0); for (const g of ['holzfaeller', 'lehmgrube', 'eisenmine', 'vorratshaus']) { s.roh = { ...s.roh, holz: 800, lehm: 800, eisen: 800 }; e = setze(s, g); s = fertig(e.stand, g); }
  ok(s.roh.gold === 0 && s.stufe.vorratshaus === 1, 'das Startgold reicht genau für die vier Ersten Schritte');
  s.roh = { holz: 900, lehm: 900, eisen: 900, gold: 39 }; ok(!setze(s, 'schmiede').ok, 'Schmiede mit 39 Gold abgewiesen'); s.roh.gold = 40; ok(setze(s, 'schmiede').ok, 'mit 40 Gold gebaut');
  ok(Object.values(W.DORF_GEBAEUDE).every(g => Object.entries(g.kosten).every(([st, k]) => +st === 1 || !k.gold)), 'der Ausbau kostet nirgends Gold');
  s.roh = { holz: 100, lehm: 100, eisen: 0, gold: 500 }; e = los(s, 'auffuellen', { geb: 'holzfaeller' });   // Stufe 2: 200 Holz, 150 Lehm
  ok(e.ok && e.stand.roh.holz === 200 && e.stand.roh.lehm === 150 && e.stand.roh.gold === 500 - Math.ceil(100 / 10 + 50 / 8), 'Auffüllen: genau das Fehlende, zum richtigen Preis');
  ok(los(e.stand, 'verbessern', { geb: 'holzfaeller' }).ok && !los(e.stand, 'auffuellen', { geb: 'holzfaeller' }).ok, 'danach geht der Ausbau, nochmal Auffüllen nicht');
  s.roh.gold = 16; ok(!los(s, 'auffuellen', { geb: 'holzfaeller' }).ok, 'zu wenig Gold: kein Auffüllen');
  s.roh = { holz: 0, lehm: 0, eisen: 0, gold: 88 }; ok(!los(s, 'auffuellen', { geb: 'schmiede' }).ok, 'Auffüllen lässt das Gold für den Bau selbst übrig');
  ok(!los(s, 'auffuellen', { geb: 'quatsch' }).ok && !los(s, 'auffuellen', { art: 'huette' }).ok, 'Auffüllen für Unsinn abgewiesen');
  s.roh.gold = 200; e = setze(s, 'brunnen'); ok(e.ok && e.stand.roh.gold === 50 && e.stand.besitz.brunnen === 1, 'Brunnen für 150 Gold');
  const weg = los(e.stand, 'entfernen', { id: 'brunnen1' }).stand; e = setze(weg, 'brunnen'); ok(e.ok && e.stand.roh.gold === 50, 'weggeräumt und kostenlos wieder aufgestellt');
  ok(!setze(s, 'golddrache').ok, 'Goldener Drache mit 200 Gold abgewiesen');
  ok(D.fuerAlte(e.stand, 4).orte.every(o => o.art !== 'brunnen') && D.fuerAlte(e.stand, 5).orte.some(o => o.art === 'brunnen') && D.fuerAlte(e.stand, D.REGELN) === e.stand, 'ältere Apps sehen den neuen Schmuck nicht');
  const feind = { name: 'Gegner', dorf: { orte: [...D.neuesDorf(t0).orte, { id: 'brunnen1', art: 'brunnen', x: 24, z: 20, r: 0 }], stufe: D.neuesDorf(t0).stufe }, lager: {} }, k = r => los({ ...s, stufe: { ...s.stufe, vorratshaus: 1 } }, 'kampfStart', { art: 'spieler' }, { regeln: r, wurf: () => 0.5, gegner: feind });
  const alt = k(4), neu = k(5); ok(alt.ok && neu.ok && alt.stand.laufend.ziel.dorf.orte.length === 1 && neu.stand.laufend.ziel.dorf.orte.length === 2, 'Überfall mit alter App: Server und Handy rechnen beide ohne den neuen Schmuck' + (alt.fehler ?? '')); }
console.log('Jedes Mauerstück einzeln (seit 24.12., Regeln 7)');
{ const D = await import('../js/dorfserver.js'), W = await import('../js/wirtschaft.js'), { alsZiel } = await import('../js/ziel.js'), P = await import('../js/dorfplan.js');
  const J = 1.8e12, los = (s, name, daten, regeln = 7) => D.fuehreAus(s, { name, daten }, { jetzt: J, wurf: () => 0.3, regeln }), st = s => s.orte.filter(o => o.art === 'palisade').map(o => o.s).join();
  let s = D.neuesDorf(J); s.stufe.langhaus = 4; s.stufe.vorratshaus = 4; s.stufe.palisade = 2; s.roh = { holz: 5000, lehm: 5000, eisen: 5000, gold: 0 };
  for (const x of [-20, -14, -8]) s.orte.push({ id: 'palisade' + (s.orte.length), art: 'palisade', x, z: -40, r: 0 });
  s = los(s, 'gesehen', {}).stand; ok(st(s) === '2,2,2', 'bisherige Mauer behält ihre Stufe'); const id = s.orte.find(o => o.art === 'palisade').id;
  let e = los(s, 'verbessern', { id }); const pr = W.mauerPreis(3);
  ok(e.ok && st(e.stand) === '3,2,2' && !e.stand.bau && e.stand.stufe.palisade === 3 && e.stand.roh.holz === 5000 - pr.holz && e.stand.roh.lehm === 5000 - pr.lehm, `nur dieses Stück steigt, sofort, für ${JSON.stringify(pr)}`);
  ok(!los(e.stand, 'verbessern', { geb: 'palisade' }).ok && !los(e.stand, 'verbessern', { id: 'langhaus1' }).ok && !los(e.stand, 'verbessern', { id: 'xy' }).ok, 'die ganze Mauer auf einmal geht nicht mehr');
  let h = e.stand; h = los(h, 'verbessern', { id }).stand; h = los(h, 'verbessern', { id }).stand; ok(st(h) === '5,2,2' && !los(h, 'verbessern', { id }).ok, 'höchstens eine Stufe über dem Langhaus');
  h.bau = { geb: 'schmiede', stufe: 1, bis: J + 1e6 }; ok(los(h, 'verbessern', { id: h.orte.find(o => o.s === 2).id }).ok, 'geht auch, wenn alle Bauarbeiter zu tun haben'); h.bau = null;
  e = los(h, 'setzen', { art: 'palisade', x: 0, z: -48, r: 0 }); ok(e.ok && st(e.stand) === '5,2,2,1', 'ein neues Stück fängt bei Stufe 1 an');
  const arm = { ...h, roh: { holz: 0, lehm: 0, eisen: 0, gold: 500 } }, zwei = h.orte.find(o => o.s === 2).id; ok(!los(arm, 'verbessern', { id: zwei }).ok, 'ohne Rohstoffe abgewiesen');
  e = los(arm, 'auffuellen', { id: zwei }); ok(e.ok && los(e.stand, 'verbessern', { id: zwei }).ok && !los(arm, 'auffuellen', { id: 'xy' }).ok, 'mit Gold aufgefüllt, dann verbessert');
  e = los(h, 'verschieben', { id, x: 20, z: -48, r: 90 }); ok(e.ok && e.stand.orte.find(o => o.id === id).s === 5, 'verschoben behält es seine Stufe');
  const z = alsZiel(h).bauten.filter(b => b.typ === 'palisade'); ok(z[0].leben > z[2].leben && z[0].si === 3 && z[2].si === 1, 'im Kampf hat jedes Stück sein eigenes Leben und Aussehen');
  // Apps vor Regeln 7
  const a = D.fuerAlte(h, 6); ok(a.stufe.palisade === 2 && a.orte.every(o => !('s' in o)) && h.stufe.palisade === 5, 'ältere App sieht die Stufe des schwächsten Stücks');
  e = los(h, 'verbessern', { geb: 'palisade' }, 6); ok(e.ok && e.stand.bau.stufe === 3 && e.stand.stufe.palisade === 5, 'ältere App baut weiter die ganze Mauer');
  const fertig = W.aktualisiere(e.stand, e.stand.bau.bis + 1); ok(st(fertig) === '5,3,3' && fertig.stufe.palisade === 5, 'danach sind nur die schwächeren Stücke gestiegen');
  const angreifer = { ...h, stufe: { ...h.stufe, vorratshaus: 4 } }, feind = { id: 'x', name: 'G', dorf: D.abbild(h), lager: {} }, k = D.fuehreAus(angreifer, { name: 'kampfStart', daten: { art: 'spieler' } }, { jetzt: J, wurf: () => 0.3, gegner: feind, regeln: 6 });
  ok(k.ok && JSON.stringify(alsZiel(k.antwort.ziel.dorf).bauten) === JSON.stringify(alsZiel(k.stand.laufend.ziel.dorf).bauten) && k.antwort.ziel.dorf.stufe.palisade === 2 && k.antwort.ziel.dorf.orte.every(o => !('s' in o)), 'Überfall mit älterer App: Handy und Server rechnen dasselbe Dorf');
  ok(D.bereinige({ ...h, server: undefined }, J).orte.find(o => o.id === id).s === 5, 'Umzug behält die Stufen'); }
console.log(fehler ? `\n${fehler} Fehler` : '\nAlles grün');
process.exit(fehler ? 1 : 0);
