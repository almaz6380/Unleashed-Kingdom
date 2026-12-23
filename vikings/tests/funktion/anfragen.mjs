import { Raubzug, botEingaben, dorfNr } from '../../js/sim.js';
import { alsZiel, angriffsOrt } from '../../js/ziel.js';
import { REGELN } from '../../js/dorfserver.js';
import fs from 'fs'; import crypto from 'crypto';
const F = 'http://localhost:8000', A = '00000000-0000-0000-0000-00000000000a', B = '00000000-0000-0000-0000-00000000000b';
let fehler = 0; const ok = (b, t) => { console.log((b ? '  ✓ ' : '  ✗ ') + t); if (!b) fehler++; };
const ruf = async (aktion, daten = {}, tok = 'gut', mehr = {}) => { const r = await fetch(F, { method: 'POST', headers: { authorization: 'Bearer ' + tok, 'content-type': 'application/json' }, body: JSON.stringify({ aktion, daten, regeln: 1, ...mehr }) }); return { status: r.status, j: await r.json() }; };
const zustand = async () => (await fetch('http://localhost:8799/zustand')).json();
const spiele = (seed, feind, truppe, b, plan) => { const r = new Raubzug(seed, feind, truppe, b), p = [...plan].sort((x, y) => x.tick - y.tick); let i = 0;
  while (!r.fertig) { while (i < p.length && p[i].tick <= r.tick) { const e = p[i++]; if (e.art === 'setze') r.setze(e.typ, e.x, e.z); else r.schreie(); } if (!r.fertig) r.step(); } return r; };
let a = await ruf('laden', {}, 'schlecht'); ok(a.status === 401, 'ohne gültige Anmeldung: 401');
a = await ruf('laden'); ok(a.status === 200 && a.j.ok && a.j.stand.server === REGELN && a.j.version === 4, `Laden: Stand mit Server-Marke, Version ${a.j.version}`);
let z = await zustand(); ok(z.spieler[A].dorf?.orte?.length >= 1 && z.spieler[A].lager?.holz >= 0, 'Dorf und Lager für andere sichtbar nachgeführt');
a = await ruf('sammeln', { geb: 'langhaus' }); ok(a.j.ok === false && a.j.stand, 'Unerlaubtes abgewiesen, Stand kommt mit: ' + a.j.fehler);
// Raubzug Dorf 1
a = await ruf('kampfStart', { art: 'dorf', nr: 1 }); ok(a.j.ok && Number.isInteger(a.j.antwort.seed), 'Kampf begonnen, Startzahl ' + a.j.antwort?.seed);
const st = a.j.antwort; let r = spiele(st.seed, dorfNr(1), st.truppe, st.bonus, botEingaben('klug', st.truppe));
let t0 = Date.now(); a = await ruf('kampfEnde', { eingaben: r.eingaben }); const ms = Date.now() - t0;
ok(a.j.ok && a.j.antwort.runen === r.runen() && a.j.stand.karte.runen[1] === r.runen(), `Kampf nachgerechnet: ${a.j.antwort?.runen} Runen wie das Handy (${ms} ms mit Anfrage)`);
a = await ruf('kampfEnde', { eingaben: r.eingaben }); ok(a.j.ok === false, 'zweites Ende abgewiesen');
// Bot
a = await ruf('kampfStart', { art: 'bot', bot: 7 }); { const s = a.j.antwort, f = alsZiel({ ...s.ziel.dorf, roh: s.ziel.lager }, s.name); r = spiele(s.seed, f, s.truppe, s.bonus, botEingaben('klug', s.truppe, angriffsOrt(f)));
  a = await ruf('kampfEnde', { eingaben: r.eingaben }); ok(a.j.ok && a.j.antwort.runen === r.runen() && (r.runen() === 0 || a.j.antwort.ruhmNeu > 0), `Computer-Dorf: ${r.runen()} Runen, Ruhm ${a.j.antwort?.ruhmNeu}`); }
// Spieler B (gesperrt von A)
a = await ruf('kampfStart', { art: 'spieler', opfer: 'quatsch' }); ok(a.status === 400, 'Spieler ohne gültige Kennung abgewiesen');
z = await zustand(); const lagerB = { ...z.spieler[B].lager }, holzB = z.spielstand[B].daten.roh.holz;
a = await ruf('kampfStart', { art: 'spieler', opfer: B }); ok(a.j.ok && a.j.antwort.name === 'Astrid', 'Kampf gegen Astrid begonnen (Gegner vom Server)');
{ const s = a.j.antwort, f = alsZiel({ ...s.ziel.dorf, roh: s.ziel.lager }, s.name); r = spiele(s.seed, f, s.truppe, s.bonus, botEingaben('klug', s.truppe, angriffsOrt(f)));
  await fetch('http://localhost:8799/konflikt');   // ein anderes Gerät speichert dazwischen
  a = await ruf('kampfEnde', { eingaben: r.eingaben }); z = await zustand();
  ok(a.j.ok && a.j.antwort.runen === r.runen() && a.j.antwort.gemeldet, `Überfall: ${r.runen()} Runen, gemeldet, trotz Konflikt`);
  ok(z.log.filter(x => x === 'melde_ueberfall_geprueft').length === 1, 'Überfall genau einmal gemeldet');
  ok(z.spielstand[B].daten.roh.holz < holzB && z.spielstand[B].version === 2, `Astrid verliert Holz im Spielstand (${holzB} → ${z.spielstand[B].daten.roh.holz})`);
  ok(!a.j.antwort.ueberfall, 'Eingaben des Opfers nicht zurück ans Handy'); }
a = await ruf('kampfStart', { art: 'spieler', opfer: B }); ok(a.j.ok === false, 'derselbe Gegner nicht nochmal: ' + a.j.fehler);
// Käufe (15.12.): Apple mit Test-Kette, Google mit nachgebauter API
{ const K = JSON.parse(fs.readFileSync(process.env.KAUF_DATEI, 'utf8')), b64u = b => Buffer.from(b).toString('base64url');
  const jws = d => { const kopf = b64u(JSON.stringify({ alg: 'ES256', x5c: K.x5c })), inhalt = b64u(JSON.stringify(d));
    return kopf + '.' + inhalt + '.' + b64u(crypto.sign('sha256', Buffer.from(kopf + '.' + inhalt), { key: crypto.createPrivateKey(K.blatt), dsaEncoding: 'ieee-p1363' })); };
  const t = { bundleId: 'app.wellapps.vikings', productId: 'vikings.gold2', transactionId: '7001', appAccountToken: A.toUpperCase(), environment: 'Sandbox', signedDate: Date.now() };
  let z = await zustand(); const gold = z.spielstand[A].daten.roh.gold;
  ok((await ruf('gutschrift', { produkt: 'vikings.gold2', transaktion: 'ap:7001' })).j.ok === false, 'Gutschrift direkt vom Handy abgewiesen');
  a = await ruf('kauf', { plattform: 'ios', produkt: 'vikings.gold2', beleg: jws(t) });
  ok(a.j.ok && a.j.stand.roh.gold === gold + 600, `Apple-Kauf geprüft und gutgeschrieben (Gold ${gold} → ${a.j.stand?.roh.gold})`);
  a = await ruf('kauf', { plattform: 'ios', produkt: 'vikings.gold2', beleg: jws(t) }); ok(a.j.ok && a.j.antwort.doppelt && a.j.stand.roh.gold === gold + 600, 'derselbe Beleg nochmal: nichts doppelt');
  ok((await ruf('kauf', { plattform: 'ios', produkt: 'vikings.gold4', beleg: jws(t) })).j.ok === false, 'Beleg für ein anderes Produkt abgewiesen');
  ok((await ruf('kauf', { plattform: 'ios', produkt: 'vikings.gold1', beleg: jws({ ...t, productId: 'vikings.gold1', transactionId: '7002', appAccountToken: B }) })).j.fehler === 'Dieser Kauf gehört zu einem anderen Konto', 'Kauf eines anderen Kontos abgewiesen');
  const [k0, , s0] = jws(t).split('.'); ok((await ruf('kauf', { plattform: 'ios', produkt: 'vikings.gold4', beleg: k0 + '.' + b64u(JSON.stringify({ ...t, productId: 'vikings.gold4' })) + '.' + s0 })).j.ok === false, 'gefälschter Beleg abgewiesen');
  a = await ruf('kauf', { plattform: 'android', produkt: 'vikings.kiste1', beleg: 'tok-gold-0001' }); z = await zustand();
  ok(a.j.ok && a.j.antwort.abgeschlossen && z.play['tok-gold-0001'].consumptionState === 1 && z.kauf.length === 2, 'Google-Kauf geprüft, gutgeschrieben, danach verbraucht und gemerkt');
  ok((await ruf('kauf', { plattform: 'android', produkt: 'vikings.kiste1', beleg: 'tok-fremd-0001' })).j.ok === false, 'Google-Kauf eines anderen Kontos abgewiesen');
  ok((await ruf('kauf', { plattform: 'android', produkt: 'vikings.kiste1', beleg: 'tok-erfunden-01' })).j.fehler === 'Kauf unbekannt', 'erfundener Google-Beleg abgewiesen'); }
console.log(fehler ? fehler + ' Fehler' : 'Alles grün'); process.exit(fehler ? 1 : 0);
