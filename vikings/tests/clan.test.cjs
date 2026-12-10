// Prüft im simulierten Handy (seit 7.12.): Clans mit Chat, zwei Spieler gleichzeitig. Supabase wird nachgespielt
// (?konto=test), mit den Regeln aus supabase/clans.sql in vereinfachter Form (die echten Regeln prüft tests/datenbank.test.sh).
// Vorher im Repo-Ordner starten:  python3 -m http.server 8766
// Aufruf:  node vikings/tests/clan.test.cjs
const { chromium } = require('playwright');
const path = require('path');
const BASIS = (process.env.VK_URL || 'http://localhost:8766/vikings/index.html').replace(/index\.html.*$/, '');
const SHOTS = path.join(__dirname, 'screenshots');
let fehler = 0; const ok = (bed, text) => { console.log((bed ? '  ✓ ' : '  ✗ ') + text); if (!bed) fehler++; };

// ---------- nachgespielter Dienst ----------
const d = { spieler: new Map(), clans: new Map(), nachrichten: [], meldungen: [], naechsterClan: 1, naechste: 1 };
const dorf = require('./hilfe/server.cjs')(d);   // das Dorf auf dem Server (seit 10.12.)
const KOPF = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'apikey, authorization, content-type, prefer', 'access-control-allow-methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS' };
const sauber = t => t.replace(/(https?:\/\/|www\.)\S*/gi, '★★★').replace(/\+?(\d[ /().-]{0,2}){7,}\d/g, '★★★').replace(/\b(arsch|fuck)\w*/gi, '★★★').trim();
const fuehrer = c => { const k = d.clans.get(c); const m = [...d.spieler.values()].filter(s => s.clan === c).sort((a, b) => a.seit - b.seit);
  return m.some(s => s.id === k?.anfuehrer) ? k.anfuehrer : m[0]?.id ?? null; };
const info = (c, t) => d.nachrichten.push({ id: d.naechste++, clan: c, von: null, von_name: '', zeit: new Date().toISOString(), art: 'info', inhalt: t, versteckt: false });
async function antworte(route) {
  const r = route.request(), u = new URL(r.url()), m = r.method(), body = r.postData() ? JSON.parse(r.postData()) : {};
  const json = (status, daten) => route.fulfill({ status, headers: { ...KOPF, 'content-type': 'application/json' }, body: daten === undefined ? '' : JSON.stringify(daten) });
  const nein = t => json(400, { message: t });
  if (m === 'OPTIONS') return route.fulfill({ status: 204, headers: KOPF });
  const id = (r.headers()['authorization'] || '').replace('Bearer T-', ''); if (!id.startsWith('id-')) return json(401, { message: 'JWT' });
  const ich = d.spieler.get(id), p = u.pathname;
  if (p === '/rest/v1/spielstand') return m === 'GET' ? json(200, []) : json(403, { message: 'permission denied' });   // seit 10.12. schreibt nur der Server
  if (p === '/functions/v1/dorf') { const [status, daten] = await dorf(id, body); return json(status, daten); }
  if (p === '/rest/v1/spieler') {
    if (m === 'GET') return json(200, ich ? [{ name: ich.name, ruhm: ich.ruhm, schutz_bis: new Date(0).toISOString() }] : []);
    return json(204);
  }
  if (p === '/rest/v1/ueberfall') return json(200, []);
  if (p === '/rest/v1/clan_nachricht') {
    const nach = +(u.searchParams.get('id') || 'gt.0').replace('gt.', '');
    return json(200, d.nachrichten.filter(x => ich?.clan && x.clan === ich.clan && !x.versteckt && x.id > nach).slice(-60).reverse().map(({ id, von, von_name, zeit, art, inhalt }) => ({ id, von, von_name, zeit, art, inhalt })));
  }
  const fn = p.replace('/rest/v1/rpc/', '');
  if (fn === 'mein_clan') {
    if (!ich?.clan) return json(200, null); const k = d.clans.get(ich.clan);
    return json(200, { id: k.id, name: k.name, zeichen: k.zeichen, anfuehrer: fuehrer(k.id), ich: id,
      mitglieder: [...d.spieler.values()].filter(s => s.clan === k.id).map(s => ({ id: s.id, name: s.name, ruhm: s.ruhm })) });
  }
  if (fn === 'clan_liste') return json(200, [...d.clans.values()].map(k => { const ms = [...d.spieler.values()].filter(s => s.clan === k.id);
    return { id: k.id, name: k.name, zeichen: k.zeichen, mitglieder: ms.length, ruhm: ms.reduce((a, s) => a + s.ruhm, 0) }; })
    .filter(k => k.mitglieder && k.name.toLowerCase().includes((body.suche || '').toLowerCase())));
  if (fn === 'clan_gruenden') {
    if (ich.clan) return nein('schon in einem Clan'); if (!/^[A-Za-zÄÖÜäöüß0-9 _-]{3,20}$/.test(body.n)) return nein('Clan-Name ungültig');
    if (sauber(body.n) !== body.n) return nein('Clan-Name nicht erlaubt');
    if ([...d.clans.values()].some(k => k.name.toLowerCase() === body.n.toLowerCase())) return nein('Clan-Name vergeben');
    const k = { id: d.naechsterClan++, name: body.n, zeichen: body.z, anfuehrer: id }; d.clans.set(k.id, k); Object.assign(ich, { clan: k.id, seit: Date.now() });
    info(k.id, ich.name + ' hat den Clan gegründet.'); return json(200, k.id);
  }
  if (fn === 'clan_beitreten') {
    if (ich.clan) return nein('schon in einem Clan'); if (!d.clans.has(body.c)) return nein('Clan gibt es nicht mehr');
    Object.assign(ich, { clan: body.c, seit: Date.now() }); info(body.c, ich.name + ' ist dem Clan beigetreten.'); return json(204);
  }
  if (fn === 'clan_verlassen') {
    const c = ich.clan, f = fuehrer(c); ich.clan = null; const rest = [...d.spieler.values()].filter(s => s.clan === c);
    if (!rest.length) { d.clans.delete(c); d.nachrichten = d.nachrichten.filter(x => x.clan !== c); return json(204); }
    info(c, ich.name + ' hat den Clan verlassen.'); if (f === id) { d.clans.get(c).anfuehrer = fuehrer(c); info(c, d.spieler.get(fuehrer(c)).name + ' ist jetzt Anführer.'); }
    return json(204);
  }
  if (fn === 'clan_rauswerfen') {
    if (fuehrer(ich.clan) !== id) return nein('nur der Anführer'); const o = d.spieler.get(body.wer);
    if (!o || o.clan !== ich.clan || o.id === id) return nein('nicht in deinem Clan'); o.clan = null; info(ich.clan, o.name + ' wurde aus dem Clan geworfen.'); return json(204);
  }
  if (fn === 'clan_senden') {
    if (!ich?.clan) return nein('in keinem Clan');
    if (d.nachrichten.some(x => x.von === id && Date.now() - Date.parse(x.zeit) < 2000)) return nein('zu schnell');
    const t = body.art === 'satz' ? body.inhalt : sauber(body.inhalt.slice(0, 200)); if (!t) return nein('leere Nachricht');
    const x = { id: d.naechste++, clan: ich.clan, von: id, von_name: ich.name, zeit: new Date().toISOString(), art: body.art, inhalt: t, versteckt: false };
    d.nachrichten.push(x); return json(200, x);
  }
  if (fn === 'clan_melden') { const x = d.nachrichten.find(n => n.id === body.nachricht); if (!x || x.von === id) return nein('nicht meldbar');
    d.meldungen.push({ nachricht: x.id, melder: id, grund: body.grund, inhalt: x.inhalt }); return json(204); }
  if (fn === 'clan_loeschen') { if (fuehrer(ich.clan) !== id) return nein('nur der Anführer'); const x = d.nachrichten.find(n => n.id === body.nachricht); if (x) x.versteckt = true; return json(204); }
  return json(404, { message: 'unbekannt ' + p });
}

const stand = id => ({ v: 3, zeit: Date.now(), gespeichert: 1, konto: id, roh: { holz: 100, lehm: 100, eisen: 50, gold: 50 }, raubzuege: 3,
  orte: [{ id: 'langhaus1', art: 'langhaus', x: 0, z: -12, r: 0 }, { id: 'vorratshaus1', art: 'vorratshaus', x: 12, z: 10, r: 270 }],
  stufe: { langhaus: 1, vorratshaus: 1, holzfaeller: 0, lehmgrube: 0, eisenmine: 0, schmiede: 0, trainingsplatz: 0, wachturm: 0, palisade: 0, werft: 0, methalle: 0 } });
const sitzung = id => JSON.stringify({ access_token: 'T-' + id, refresh_token: 'R-' + id, bis: Date.now() + 3600000, email: id + '@beispiel.de', id });

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const handy = async (id, mitKonto = true) => { const ctx = await browser.newContext({ viewport: { width: 844, height: 390 } }); await ctx.route('https://konto.test/**', antworte);
    await ctx.addInitScript(([k, s]) => { if (location.protocol === 'http:' && !sessionStorage.getItem('gesetzt')) { sessionStorage.setItem('gesetzt', '1'); if (k) localStorage.setItem('vk_konto', k); localStorage.setItem('vk_dorf', s); } },
      [mitKonto ? sitzung(id) : null, JSON.stringify(stand(mitKonto ? id : null))]);
    const p = await ctx.newPage(); p.fehler = []; p.on('pageerror', e => p.fehler.push(e.message)); p.on('crash', () => console.log('  (Seite abgestürzt: ' + id + ')'));
    p.on('console', x => { if (x.type() === 'error' && !/konto\.test|ERR_|Failed to load resource/i.test(x.text())) p.fehler.push(x.text()); });
    await p.goto(BASIS + 'dorf.html?konto=test&grafik=sparsam&still&ansicht=bild'); await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 240000 }); await p.waitForTimeout(1500);
    return { ctx, p }; };
  const bild = (p, name) => p.screenshot({ path: path.join(SHOTS, name + '.png'), timeout: 90000 });
  const titel = (p, t, ms = 20000) => p.waitForFunction(t => document.querySelector('#fensterInhalt h2')?.textContent.includes(t), t, { timeout: ms });
  const chatHat = (p, t, ms = 15000) => p.waitForFunction(t => document.getElementById('clanChat')?.textContent.includes(t), t, { timeout: ms }).then(() => true, () => false);
  const ohneFehler = (p, text) => ok(p.fehler.length === 0, text + (p.fehler.length ? ': ' + p.fehler[0] : ''));
  d.spieler.set('id-1', { id: 'id-1', name: 'Ragnar', ruhm: 40, clan: null });
  d.spieler.set('id-2', { id: 'id-2', name: 'Astrid', ruhm: 25, clan: null });

  console.log('Ragnar gründet einen Clan');
  const A = await handy('id-1'), a = A.p;
  ok(await a.isVisible('#clanKnopf'), 'Knopf 🛡️ oben rechts');
  await a.click('#clanKnopf'); await titel(a, 'Clans');
  await a.waitForFunction(() => document.getElementById('clanListe')?.textContent.includes('Gründe den ersten'));
  ok(true, 'noch kein Clan: „Gründe den ersten!“');
  await a.click('#clanGruenden'); await titel(a, 'Clan gründen');
  await a.fill('#clanName', 'X'); await a.click('#clanLos'); ok((await a.textContent('#clanMeld')).includes('3 bis 20'), 'zu kurzer Name wird abgelehnt');
  await a.fill('#clanName', 'Fuck Wikinger'); await a.click('#clanLos'); await a.waitForFunction(() => document.getElementById('clanMeld')?.textContent.includes('nicht erlaubt'));
  ok(true, 'Schimpfwort im Namen: „nicht erlaubt“');
  await a.click('[data-zeichen="🐻"]'); await a.fill('#clanName', 'Die Wölfe'); await bild(a, '30-clan-gruenden'); await a.click('#clanLos');
  await titel(a, 'Die Wölfe'); ok(await chatHat(a, 'Ragnar hat den Clan gegründet'), 'Chat offen mit „Ragnar hat den Clan gegründet.“');
  ok((await a.textContent('#obenInfo')).includes('🐻 Die Wölfe'), 'oben links steht der Clan');
  await a.click('[data-satz="0"]'); ok(await chatHat(a, 'Hallo, Clan!'), 'fester Satz „Hallo, Clan! 👋“');
  await a.waitForTimeout(2100); await a.fill('#clanText', 'Schau auf www.beispiel.de');
  await a.evaluate(() => { document.querySelector('[data-satz="1"]').click(); document.getElementById('clanSenden').click(); });   // zwei auf einmal
  await a.waitForFunction(() => document.getElementById('clanMeld')?.textContent.includes('schnell'));
  ok(await a.inputValue('#clanText') === 'Schau auf www.beispiel.de', 'zu schnell hintereinander: Hinweis, Text bleibt stehen');
  await a.waitForTimeout(2100); await a.click('#clanSenden');
  ok(await chatHat(a, 'Schau auf ★★★') && await a.inputValue('#clanText') === '', 'freier Text, Link durch ★★★ ersetzt, Eingabefeld leer');

  console.log('Astrid tritt bei');
  const B = await handy('id-2'), b = B.p;
  await b.click('#clanKnopf'); await titel(b, 'Clans'); await b.waitForSelector('[data-clan]');
  ok((await b.textContent('#clanListe')).includes('Die Wölfe') && (await b.textContent('#clanListe')).includes('1/30'), 'Liste: 🐻 Die Wölfe, 1/30, mit Ruhm');
  await bild(b, '31-clan-liste');
  await b.click('[data-clan]'); await titel(b, 'Die Wölfe'); await b.click('#clanJa');
  ok(await chatHat(b, 'Astrid ist dem Clan beigetreten') && await chatHat(b, 'Schau auf'), 'beigetreten, sieht die alten Nachrichten');
  await b.fill('#clanText', 'Hi Ragnar, wann greifen wir an?'); await b.click('#clanSenden');
  ok(await chatHat(a, 'wann greifen wir an', 12000), 'Ragnar sieht Astrids Nachricht ohne Neuladen (alle 4 Sekunden)');
  ok(await a.waitForFunction(() => document.querySelector('h2.clanKopf')?.textContent.includes('2/30'), null, { timeout: 10000 }).then(() => true, () => false), 'Kopf zeigt jetzt 2 Mitglieder');
  await bild(a, '32-clan-chat');

  console.log('Neue Nachrichten, Melden, Blockieren');
  await a.click('#fZu'); await b.waitForTimeout(2100); await b.click('[data-satz="3"]');
  for (let i = 0; i < 100 && !d.nachrichten.some(x => x.von === 'id-2' && x.art === 'satz'); i++) await b.waitForTimeout(200);
  await a.evaluate(() => VD.clan.zaehle()); await a.waitForFunction(() => document.getElementById('clanZahl').textContent === '1');
  ok(true, 'Chat zu, Astrid schreibt: rote 1 am Knopf');
  await a.click('#clanKnopf'); await titel(a, 'Die Wölfe'); await a.waitForFunction(() => document.getElementById('clanZahl').style.display === 'none');
  ok(await chatHat(a, 'Viel Glück beim Raubzug'), 'Chat geöffnet: Satz da, Zahl weg');
  const ragnarsNachricht = d.nachrichten.find(x => x.von === 'id-1' && x.art === 'text').id;
  await b.click(`[data-msg="${ragnarsNachricht}"]`); await b.click('[data-melde]'); await b.click('[data-grund="Spam"]');
  await b.waitForFunction(() => document.getElementById('clanMeld').textContent.includes('gemeldet'));
  ok(d.meldungen.length === 1 && d.meldungen[0].grund === 'Spam', 'Astrid meldet eine Nachricht (Grund „Spam“)');
  await b.click(`[data-msg="${ragnarsNachricht}"]`); await b.click('[data-block]');
  ok(!(await b.textContent('#clanChat')).includes('Hallo, Clan') && (await b.evaluate(() => VD.dorf.blockiert?.[0]?.name)) === 'Ragnar', 'Astrid blockiert Ragnar: seine Nachrichten sind weg');
  await b.click('[data-reiter="leute"]'); await b.waitForSelector('[data-frei="id-1"]');
  ok(!(await b.isVisible('[data-raus]')), 'Mitglieder: „Freigeben“ bei Ragnar, kein „Rauswerfen“ (Astrid ist nicht Anführerin)');
  await b.click('[data-frei="id-1"]'); ok(!(await b.evaluate(() => VD.dorf.blockiert?.length)), 'wieder freigegeben');

  console.log('Anführer');
  await a.click('[data-reiter="leute"]'); await a.waitForSelector('[data-raus="id-2"]'); await bild(a, '33-clan-mitglieder');
  ok((await a.textContent('#clanLeute')).includes('👑 Ragnar'), 'Ragnar ist Anführer (👑)');
  await a.click('[data-reiter="chat"]'); await chatHat(a, 'wann greifen');
  const astrids = d.nachrichten.find(x => x.von === 'id-2' && x.art === 'text').id;
  await a.click(`[data-msg="${astrids}"]`); await a.click('[data-weg]');
  ok(await a.waitForFunction(() => !document.getElementById('clanChat').textContent.includes('wann greifen'), null, { timeout: 10000 }).then(() => true, () => false) && d.nachrichten.find(x => x.id === astrids).versteckt, 'Anführer löscht Astrids Nachricht');
  await b.click('[data-reiter="chat"]');
  await a.click('[data-reiter="leute"]'); await a.click('[data-raus="id-2"]'); await titel(a, 'Rauswerfen'); await a.click('#clanJa');
  await a.waitForFunction(() => document.getElementById('clanMeld')?.textContent.includes('nicht mehr im Clan'));
  ok(d.spieler.get('id-2').clan === null, 'Ragnar wirft Astrid raus');
  await titel(b, 'Clans', 30000); ok((await b.textContent('#clanMeld')).includes('nicht mehr in diesem Clan'), 'Astrids Fenster: „Du bist nicht mehr in diesem Clan.“');
  ohneFehler(b, 'keine Fehler bei Astrid'); await B.ctx.close();
  await a.click('#clanGehen'); await titel(a, 'verlassen'); ok((await a.textContent('#fensterInhalt')).includes('Letzte'), 'Verlassen als Letzter: Hinweis, dass der Clan gelöscht wird');
  await a.click('#clanJa'); await titel(a, 'Clans');
  ok(d.clans.size === 0 && !(await a.textContent('#obenInfo')).includes('Wölfe'), 'Clan gelöscht, oben links kein Clan mehr');
  ohneFehler(a, 'keine Fehler bei Ragnar'); await A.ctx.close();

  console.log('Ohne Konto');
  { const C = await handy('id-3', false); await titel(C.p, 'Konto anlegen');
    ok((await C.p.textContent('#fensterInhalt')).includes('brauchst du deshalb ein Konto'), 'ohne Konto (seit 10.12.): gleich „Konto anlegen“, kein Clan'); await C.ctx.close(); }

  await browser.close();
  console.log(fehler ? `\n${fehler} Prüfung(en) fehlgeschlagen` : '\nAlles grün');
  process.exit(fehler ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
