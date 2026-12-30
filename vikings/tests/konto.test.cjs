// Prüft im simulierten Handy (seit 6.12.): Konto (Supabase wird hier nachgespielt, ?konto=test), keine Anzeige
// „Bilder pro Sekunde“, mitwachsende Bildschärfe, Nachbardorf 7.
// Vorher im Repo-Ordner starten:  python3 -m http.server 8766
// Aufruf:  node vikings/tests/konto.test.cjs
const { chromium } = require('playwright');
const path = require('path');
const BASIS = (process.env.VK_URL || 'http://localhost:8766/vikings/index.html').replace(/index\.html.*$/, '');
const SHOTS = path.join(__dirname, 'screenshots');
let fehler = 0; const ok = (bed, text) => { console.log((bed ? '  ✓ ' : '  ✗ ') + text); if (!bed) fehler++; };

// ---------- nachgespielter Dienst: Konten und Spielstände im Speicher ----------
const dienst = { nutzer: new Map(), staende: new Map(), mails: [], aus: false };
const dorf = require('./hilfe/server.cjs')(dienst);   // nachgespielte Edge Function „dorf“ (seit 10.12.)
const KOPF = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'apikey, authorization, content-type, prefer', 'access-control-allow-methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS' };
async function antworte(route) {
  if (dienst.aus) return route.abort('internetdisconnected');
  const r = route.request(), u = new URL(r.url()), m = r.method(), body = r.postData() ? JSON.parse(r.postData()) : null;
  const json = (status, daten) => route.fulfill({ status, headers: { ...KOPF, 'content-type': 'application/json' }, body: daten === undefined ? '' : JSON.stringify(daten) });
  if (m === 'OPTIONS') return route.fulfill({ status: 204, headers: KOPF });
  const wer = () => { const t = (r.headers()['authorization'] || '').replace('Bearer ', ''); return [...dienst.nutzer.values()].find(n => 'T-' + n.id === t); };
  const sitzung = n => ({ access_token: 'T-' + n.id, refresh_token: 'R-' + n.id, expires_in: 3600, user: { id: n.id, email: n.email } });
  if (u.pathname === '/auth/v1/signup' && body.email === 'schon@beispiel.de') return json(200, { id: 'x', email: body.email, identities: [] });   // so antwortet Supabase bei vergebener E-Mail
  if (u.pathname === '/auth/v1/signup' && !body.email) {   // Gast (seit Regeln 12): nur wenn im Projekt erlaubt
    if (!dienst.gaeste) return json(422, { code: 422, error_code: 'anonymous_provider_disabled', msg: 'Anonymous sign-ins are disabled' });
    const name = body.data?.name; if (name && [...dienst.nutzer.values()].some(x => x.name?.toLowerCase() === name.toLowerCase())) return json(500, { code: 500, error_code: 'unexpected_failure', msg: 'Database error saving new user' });
    const n = { id: 'id-' + (dienst.zaehler = (dienst.zaehler ?? 0) + 1), email: '', gast: true, bestaetigt: true, name }; dienst.nutzer.set('gast:' + n.id, n);
    return json(200, { ...sitzung(n), user: { id: n.id, email: '', is_anonymous: true } });
  }
  if (u.pathname === '/auth/v1/signup') {
    if (dienst.nutzer.has(body.email)) return json(422, { code: 422, error_code: 'user_already_exists', msg: 'User already registered' });
    const name = body.data?.name; if (name && [...dienst.nutzer.values()].some(x => x.name?.toLowerCase() === name.toLowerCase())) return json(500, { code: 500, error_code: 'unexpected_failure', msg: 'Database error saving new user' });
    const n = { id: 'id-' + (dienst.zaehler = (dienst.zaehler ?? 0) + 1), email: body.email, pw: body.password, bestaetigt: false, name };
    dienst.nutzer.set(body.email, n); dienst.mails.push({ an: body.email, art: 'signup', sprache: body.data?.sprache, zurueck: u.searchParams.get('redirect_to') });
    return json(200, { id: n.id, email: n.email });
  }
  if (u.pathname === '/auth/v1/token' && u.searchParams.get('grant_type') === 'password') {
    const n = dienst.nutzer.get(body.email);
    if (!n || n.pw !== body.password) return json(400, { error_code: 'invalid_credentials', msg: 'Invalid login credentials' });
    if (!n.bestaetigt) return json(400, { error_code: 'email_not_confirmed', msg: 'Email not confirmed' });
    return json(200, sitzung(n));
  }
  if (u.pathname === '/auth/v1/user') { const n = wer(); if (!n) return json(401, { msg: 'invalid JWT' });
    if (m === 'PUT') { n.pw = body.password; if (body.email) { n.email = body.email; n.gast = false; dienst.gesichert = body.email; } } return json(200, { id: n.id, email: n.email, is_anonymous: !!n.gast }); }
  if (u.pathname === '/auth/v1/resend') { dienst.mails.push({ an: body.email, art: 'nochmal-' + body.type, zurueck: u.searchParams.get('redirect_to') }); return json(200, {}); }
  if (u.pathname === '/rest/v1/rpc/konto_verwerfen') { const n = [...dienst.nutzer.values()].find(x => x.name?.toLowerCase() === body.n.toLowerCase());   // supabase/verwerfen.sql
    if (!n || n.pw !== body.passwort) return json(200, 'falsch'); if (n.bestaetigt) return json(200, 'bestaetigt'); dienst.nutzer.delete(n.email); dienst.zaehler--; return json(200, 'ok'); }
  if (u.pathname === '/auth/v1/logout') return json(204);
  if (u.pathname === '/auth/v1/recover') { dienst.mails.push({ an: body.email, art: 'recovery' }); return json(200, {}); }
  // Namen (supabase/namen.sql) und Wikinger (supabase/ueberfall.sql), so weit dieser Test sie braucht
  if (u.pathname === '/rest/v1/rpc/name_frei') return json(200, /^[A-Za-zÄÖÜäöüß0-9 _-]{3,16}$/.test(body.n) && ![...dienst.nutzer.values()].some(x => x.name?.toLowerCase() === body.n.toLowerCase()));
  if (u.pathname === '/rest/v1/rpc/email_fuer_name') { const n = [...dienst.nutzer.values()].find(x => x.name?.toLowerCase() === body.n.toLowerCase()); return json(200, n && n.pw === body.passwort ? n.email : null); }
  if (u.pathname === '/rest/v1/spieler') { const n = wer(); if (!n) return json(401, { message: 'JWT' });
    if (m === 'GET') return json(200, n.name ? [{ name: n.name, ruhm: 40, schutz_bis: new Date(0).toISOString() }] : []); return json(204); }
  if (u.pathname === '/rest/v1/ueberfall') return json(200, []);
  if (u.pathname === '/rest/v1/rpc/konto_loeschen') { const n = wer(); if (!n) return json(401, { message: 'JWT' }); dienst.nutzer.delete(n.email); dienst.staende.delete(n.id); dienst.geloescht = n.id; return json(204); }
  // seit 10.12.: Handys dürfen den Spielstand nicht mehr schreiben (supabase/server.sql), nur die Funktion „dorf“
  if (u.pathname === '/rest/v1/spielstand') return json(m === 'GET' ? 200 : 403, m === 'GET' ? [] : { message: 'permission denied' });
  if (u.pathname === '/functions/v1/dorf') { const n = wer(); if (!n) return json(401, { message: 'Bitte melde dich neu an.' });
    const [status, daten] = await dorf(n.id, body); return json(status, daten); }
  return json(404, { msg: 'unbekannt ' + u.pathname });
}

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const kontext = async (init) => { const ctx = await browser.newContext({ viewport: { width: 844, height: 390 } }); await ctx.route('https://konto.test/**', antworte);
    if (init) await ctx.addInitScript(init); return ctx; };
  const seite = async (ctx, query) => { const p = await ctx.newPage(); p.fehler = []; p.on('pageerror', e => p.fehler.push(e.message));
    p.on('console', x => { if (x.type() === 'error' && !/konto\.test|internet|ERR_|Failed to load resource/i.test(x.text())) p.fehler.push(x.text()); });
    await p.goto(BASIS + 'dorf.html' + query); await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 240000 }); return p; };
  const ohneFehler = (p, text) => ok(p.fehler.length === 0, text + (p.fehler.length ? ': ' + p.fehler[0] : ''));
  const bild = (p, name) => p.screenshot({ path: path.join(SHOTS, name + '.png'), timeout: 90000 });
  const fenster = p => p.textContent('#fensterInhalt');
  const tippe = async (p, sel) => { await p.click(sel); await p.waitForTimeout(250); };

  const LOKAL = () => { try { localStorage.setItem('vk_server', 'lokal'); } catch (_) {} };   // ohne Server (nur Prüfungen): das Handy rechnet selbst
  console.log('Bilder pro Sekunde und Bildschärfe');
  { const ctx = await kontext(LOKAL); const p = await seite(ctx, '?neu'); await p.waitForTimeout(7000);
    const i = await p.evaluate(() => VD.info());
    ok((await p.textContent('#mess')).trim() === '', 'keine Anzeige „Bilder pro Sekunde“ im Dorf');
    ok(i.schaerfe >= 1 && i.schaerfe <= 2, `Bildschärfe passt sich an: ohne Grafikkarte (${i.bilder} Bilder/s) jetzt ${i.schaerfe}`);
    ohneFehler(p, 'keine Fehler'); await p.close();   // erst schließen: zwei Dörfer nebeneinander sind dem nachgespielten Handy zu viel
    const p2 = await seite(ctx, '?neu&fps'); await p2.waitForFunction(() => document.getElementById('mess').textContent.length > 0, null, { timeout: 60000 }).catch(() => {});
    ok((await p2.textContent('#mess')).includes('Bilder pro Sekunde'), 'mit ?fps erscheint die Messung wie bisher');
    await ctx.close(); }

  console.log('Konto ist Pflicht (seit 10.12.): anlegen, bestätigen, Dorf auf dem Server');
  let ctxA = await kontext(), a = await seite(ctxA, '?neu&konto=test'); await a.waitForTimeout(1000);
  const t0 = await fenster(a);
  ok(t0.includes('Neues Dorf gründen') && t0.includes('Ich habe schon ein Dorf') && !(await a.$('#fZu')) && await a.evaluate(() => getComputedStyle(document.getElementById('lade')).display !== 'none' && document.body.classList.contains('imStart')),
    'beim ersten Öffnen das Startbild mit zwei Knöpfen, ohne Schließen-Knopf');
  await a.evaluate(() => document.getElementById('raubzug').click()); await a.waitForTimeout(400);
  ok(/Dorf gründen|Anmelden/.test(await fenster(a)), 'ohne Konto geht nichts: Raubzug führt zurück zum Konto');
  dienst.nutzer.set('astrid@beispiel.de', { id: 'id-9', email: 'astrid@beispiel.de', pw: 'xxxxxx', bestaetigt: true, name: 'Astrid' });
  ok(await a.evaluate(() => !!document.querySelector('#fensterInhalt a[href="impressum.html"]') && !!document.querySelector('#fensterInhalt a[href="datenschutz.html"]')), 'auch ohne Konto: Links zu Impressum und Datenschutz');
  for (const [datei, titel] of [['impressum.html', 'Impressum'], ['datenschutz.html', 'Datenschutzerklärung']]) {
    const r = await ctxA.newPage(); const antwort = await r.goto(BASIS + datei);
    ok(antwort.ok() && (await r.textContent('h1')).includes(titel) && (await r.textContent('body')).includes('St. Johann'), `${titel}: Seite antwortet, Angaben des Betreibers stehen drin`);
    await r.close(); }
  if (await a.$('#kStartNeu')) await tippe(a, '#kStartNeu'); else await tippe(a, '#kWechsel');
  await tippe(a, '#kLos');
  ok((await a.textContent('#kMeld')).includes('Wikinger-Namen'), 'Schritt 1: ohne Wikinger-Namen geht es nicht weiter');
  await a.fill('#kName', 'astrid'); await a.click('#kLos'); await a.waitForFunction(() => document.querySelector('#kMeld')?.textContent.includes('schon'));
  ok(true, 'vergebener Name (auch klein geschrieben): „Diesen Namen hat schon ein anderer Wikinger.“');
  await a.fill('#kName', 'Ragnar'); await a.click('#kLos'); await a.waitForSelector('#kPw');
  ok(await a.evaluate(() => { const k = document.getElementById('fensterInhalt'); return k.scrollHeight <= k.clientHeight + 1; }), 'Schritt 2 passt ohne Scrollen');
  ok(await a.evaluate(() => !!document.querySelector('#fensterInhalt .recht a[href="datenschutz.html"]')), 'Konto anlegen: Hinweis auf die Datenschutzerklärung');
  await a.fill('#kMail', 'wiking@beispiel.de'); await a.fill('#kPw', '123'); await tippe(a, '#kLos');
  ok((await a.textContent('#kMeld')).includes('mindestens 6'), 'zu kurzes Passwort wird abgelehnt');
  await a.fill('#kMail', 'schon@beispiel.de'); await a.fill('#kPw', 'drachenboot'); await a.click('#kLos');
  ok(await a.waitForFunction(() => /schon ein Konto/.test(document.querySelector('#kMeld')?.textContent ?? ''), null, { timeout: 8000 }).then(() => true, () => false), 'E-Mail mit Konto: sagt es, statt eine Mail zu versprechen'); await a.fill('#kMail', 'wiking@beispiel.de');
  // Hilfe bei falscher E-Mail (seit 23.12.): erst vertippt, dann verwerfen und mit der richtigen E-Mail neu
  const warte = f => a.waitForFunction(f, null, { timeout: 8000 }).then(() => true, () => false), fast = () => warte(() => document.querySelector('#fensterInhalt h2')?.textContent === 'Fast fertig');
  await a.fill('#kMail', 'wikng@beispiel.de'); await a.fill('#kPw', 'drachenboot'); await a.click('#kLos'); await fast();
  ok(await a.evaluate(() => document.getElementById('kNochmal').disabled && /\(\d+\)/.test(document.getElementById('kNochmal').textContent)), '„Mail nochmal schicken“ ist gleich nach dem Registrieren gesperrt und zählt herunter');
  for (const [w, h] of [[640, 360], [844, 390]]) { await a.setViewportSize({ width: w, height: h }); await a.waitForTimeout(400);
    ok(await a.evaluate(() => { const k = document.getElementById('fensterInhalt'), r = k.getBoundingClientRect(); return k.scrollHeight <= k.clientHeight + 1 && r.top >= 0 && r.bottom <= innerHeight && r.right <= innerWidth; }), `„Fast fertig“ passt bei ${w} × ${h}`);
    await bild(a, w === 640 ? '70-email-hilfe-klein' : '70-email-hilfe'); }
  await a.click('#kBestaetigt'); ok(await warte(() => /bestätige zuerst/.test(document.getElementById('kMeld')?.textContent ?? '')), '„Ich habe bestätigt“ ohne Bestätigung: sagt, was fehlt');
  await tippe(a, '#fZu'); if (await a.$('#kStartAn')) await tippe(a, '#kStartAn');
  await a.fill('#kMail', 'wikng@beispiel.de'); await a.fill('#kPw', 'drachenboot'); await a.click('#kLos'); await fast();
  ok(!(await a.$('#kFalsch')), 'mit der E-Mail angemeldet: kein „E-Mail war falsch“'); await tippe(a, '#fZu');
  await a.fill('#kMail', 'Ragnar'); await a.fill('#kPw', 'drachenboot'); await a.click('#kLos');
  ok(await fast() && (await fenster(a)).includes('wikng@beispiel.de'), 'später mit dem Namen angemeldet: dasselbe Fenster mit der falschen Adresse');
  await a.click('#kNochmal'); ok(await warte(() => /unterwegs/.test(document.getElementById('kMeld')?.textContent ?? '') && document.getElementById('kNochmal').disabled) && dienst.mails.some(m => m.art === 'nochmal-signup' && m.an === 'wikng@beispiel.de' && m.zurueck.endsWith('/vikings/dorf.html')), 'Mail nochmal geschickt, Knopf wieder gesperrt');
  ok(await a.evaluate(() => !JSON.stringify({ ...localStorage }).includes('drachenboot')), 'das Passwort wird nirgends gespeichert');
  await a.click('#kFalsch'); ok(await warte(() => document.querySelector('#kMail')?.type === 'email') && !dienst.nutzer.has('wikng@beispiel.de') && await a.inputValue('#kMail') === 'wikng@beispiel.de', '„E-Mail war falsch“: Konto verworfen, zurück zur E-Mail (zum Ausbessern eingetragen)');
  await a.fill('#kMail', 'wiking@beispiel.de'); await a.fill('#kPw', 'drachenboot'); await a.click('#kLos'); ok(await fast(), 'gleicher Name mit der richtigen E-Mail geht');
  await bild(a, '18-konto-mail');
  ok(dienst.mails.some(m => m.art === 'signup' && m.zurueck.endsWith('/vikings/dorf.html')), 'Konto angelegt, Bestätigungs-Mail mit Rücksprung ins Dorf');
  ok(dienst.mails.some(m => m.art === 'signup' && m.sprache === 'de') && (await fenster(a)).includes('Kein Spam'), 'Sprache reist für die Mail mit, Hinweis auf den Spam-Ordner steht da');
  await tippe(a, '#fZu'); ok((await fenster(a)).includes('Anmelden'), '„Fast fertig“ schließen führt zurück zum Konto');
  // der Link aus der Mail: Supabase hängt die Anmeldung hinter # an
  dienst.nutzer.get('wiking@beispiel.de').bestaetigt = true;
  await a.goto(BASIS + 'dorf.html?konto=test#access_token=T-id-1&refresh_token=R-id-1&expires_in=3600&type=signup');
  await a.waitForFunction('window.VD && VD.bereit', null, { timeout: 240000 }); await a.waitForTimeout(1500);
  ok(!a.url().includes('access_token'), 'Zugangsdaten verschwinden aus der Adresse');
  ok((await fenster(a)).includes('Willkommen'), 'nach dem Link: „Willkommen, du bist angemeldet“');
  await a.waitForFunction(() => VD.server.netz.verbunden, null, { timeout: 20000 });
  const zeile = dienst.staende.get('id-1');
  ok(zeile && zeile.daten.server >= 1 && zeile.daten.orte?.length >= 1 && dienst.aktionen.includes('laden'), 'das neue Dorf liegt auf dem Server');
  ok(dienst.nutzer.get('wiking@beispiel.de').name === 'Ragnar', 'der Wikinger-Name reist beim Registrieren mit');
  const oben = await a.evaluate(() => [document.getElementById('obenName').textContent, document.getElementById('obenInfo').textContent]);
  ok(oben[0] === 'Ragnar' && /Level \d+/.test(oben[1]) && oben[1].includes('40 Ruhm'), `oben links: „${oben.join(' / ')}“`);
  await tippe(a, '#fZu'); await tippe(a, '#einst');
  ok((await fenster(a)).includes('wiking@beispiel.de') && (await fenster(a)).includes('auf dem Server'), 'Einstellungen zeigen „Angemeldet als …“');
  await bild(a, '19-konto-angemeldet'); await tippe(a, '#fZu');
  // Bauen geht über den Server
  await a.evaluate(async () => { await VD.starteSetzen('holzfaeller'); VD.setzFertig(); });
  await a.waitForFunction(() => VD.server.netz.wartet === 0, null, { timeout: 20000 });
  ok(dienst.staende.get('id-1').daten.orte.some(o => o.art === 'holzfaeller') && dienst.staende.get('id-1').daten.bau?.geb === 'holzfaeller', 'Holzfällerlager gesetzt: der Server hat es gebaut und gespeichert');
  // Schummeln: Gold im Handy ändern bringt nichts
  await a.evaluate(() => { const s = JSON.parse(localStorage.getItem('vk_dorf')); s.roh.gold = 99999; s.stufe.langhaus = 3; localStorage.setItem('vk_dorf', JSON.stringify(s)); });
  await a.reload(); await a.waitForFunction('window.VD && VD.bereit', null, { timeout: 240000 }); await a.waitForFunction(() => VD.server.netz.verbunden, null, { timeout: 20000 }); await a.waitForTimeout(500);
  const gs = await a.evaluate(() => [VD.dorf.roh.gold, VD.dorf.stufe.langhaus]);
  ok(gs[0] < 1000 && gs[1] === 1 && dienst.staende.get('id-1').daten.roh.gold < 1000, `im Handy auf 99.999 Gold gesetzt: nach dem Laden gilt der Server (${Math.floor(gs[0])} Gold, Langhaus Stufe ${gs[1]})`);
  ohneFehler(a, 'keine Fehler beim Anlegen');
  await ctxA.close();   // ohne Grafikkarte sind zwei Dörfer gleichzeitig zu langsam

  const altesDorf = (raubzuege) => () => { if (location.protocol === 'http:' && !sessionStorage.getItem('gesetzt')) { sessionStorage.setItem('gesetzt', '1');
    localStorage.setItem('vk_dorf', JSON.stringify({ v: 3, zeit: Date.now(), roh: { holz: 10, lehm: 10, eisen: 10, gold: 1 }, stufe: { langhaus: 2, vorratshaus: 1 }, raubzuege: 9,
      orte: [{ id: 'langhaus1', art: 'langhaus', x: 0, z: -12, r: 0 }, { id: 'holzfaeller1', art: 'holzfaeller', x: -19, z: -16, r: 0 }, { id: 'vorratshaus1', art: 'vorratshaus', x: 15, z: -20, r: 0 }] })); } };
  console.log('Zweites Handy mit altem Dorf: anmelden, das Dorf im Konto gilt');
  const ctxB = await kontext(altesDorf());
  const b = await seite(ctxB, '?konto=test'); await b.waitForTimeout(800);
  ok((await fenster(b)).includes('kommt beim ersten Anmelden mit'), 'altes Dorf auf dem Handy: Hinweis, dass es beim ersten Anmelden mitkommt');
  await tippe(b, '#kStartAn'); await b.fill('#kMail', 'ragnar'); await b.fill('#kPw', 'falsch1');
  await b.click('#kLos'); await b.waitForFunction(() => document.querySelector('#kMeld')?.textContent.includes('stimmt nicht'));
  ok(true, 'Anmelden mit Namen, falsches Passwort: „… oder Passwort stimmt nicht.“');
  await b.fill('#kPw', 'drachenboot'); await b.click('#kLos');
  await b.waitForFunction(() => VD.server.netz.verbunden && !(document.getElementById('fenster').classList.contains('an') && document.getElementById('kForm')), null, { timeout: 20000 }); await b.waitForTimeout(500);
  const db = await b.evaluate(() => ({ r: VD.dorf.raubzuege, h: VD.dorf.orte.some(o => o.art === 'holzfaeller') }));
  ok(db.r === 0 && db.h && dienst.staende.get('id-1').daten.raubzuege === 0, `mit „ragnar“ angemeldet: es gilt das Dorf im Konto (${db.r} Raubzüge), das alte Handy-Dorf überschreibt es nicht`);
  ohneFehler(b, 'keine Fehler auf dem zweiten Handy');

  console.log('Passwort vergessen, ohne Netz, abmelden');
  await tippe(b, '#einst'); await tippe(b, '#kAb');
  ok((await fenster(b)).includes('Anmelden') && !(await b.$('#fZu')) && !(await b.evaluate(() => localStorage.getItem('vk_konto'))), 'abgemeldet: gleich wieder „Anmelden“');
  await tippe(b, '#kVerg'); await b.fill('#kMail', 'wiking@beispiel.de'); await b.click('#kLos');
  await b.waitForFunction(() => document.querySelector('#fensterInhalt h2')?.textContent === 'Link verschickt');
  ok(dienst.mails.some(m => m.art === 'recovery'), 'Passwort vergessen: Link verschickt');
  await b.goto('about:blank');   // sonst springt der Browser nur zum # und lädt nicht neu (der Link aus der Mail öffnet eine neue Seite)
  await b.goto(BASIS + 'dorf.html?konto=test#access_token=T-id-1&refresh_token=R-id-1&expires_in=3600&type=recovery');
  await b.waitForFunction('window.VD && VD.bereit', null, { timeout: 240000 }); await b.waitForSelector('#kPw');
  await b.fill('#kPw', 'langschiff'); await b.click('#kLos'); await b.waitForFunction(() => document.querySelector('#fensterInhalt h2')?.textContent === 'Gespeichert');
  ok(dienst.nutzer.get('wiking@beispiel.de').pw === 'langschiff', 'neues Passwort über den Link aus der Mail gespeichert');
  await tippe(b, '#kWeiter'); await b.waitForTimeout(500); await tippe(b, '#einst'); await tippe(b, '#kAb');
  dienst.aus = true; await b.fill('#kMail', 'wiking@beispiel.de'); await b.fill('#kPw', 'langschiff'); await b.click('#kLos');
  await b.waitForFunction(() => document.querySelector('#kMeld')?.textContent.includes('Keine Verbindung'));
  ok(true, 'ohne Netz: „Keine Verbindung zum Internet“');
  dienst.aus = false; ohneFehler(b, 'keine Fehler'); await ctxB.close();

  console.log('Umzug: ein Dorf nur auf dem Handy kommt beim ersten Anmelden einmal mit');
  { dienst.nutzer.set('sigrid@beispiel.de', { id: 'id-7', email: 'sigrid@beispiel.de', pw: 'schildmaid', bestaetigt: true, name: 'Sigrid' });
    const ctx = await kontext(altesDorf()); const p = await seite(ctx, '?konto=test'); await p.waitForTimeout(800);
    await tippe(p, '#kStartAn'); await p.fill('#kMail', 'Sigrid'); await p.fill('#kPw', 'schildmaid'); await p.click('#kLos');
    await p.waitForFunction(() => VD.server.netz.verbunden && !(document.getElementById('fenster').classList.contains('an') && document.getElementById('kForm')), null, { timeout: 20000 }); await p.waitForTimeout(500);
    const d = dienst.staende.get('id-7')?.daten, h = await p.evaluate(() => [VD.dorf.raubzuege, VD.dorf.stufe.langhaus, VD.dorf.server]);
    ok(d?.raubzuege === 9 && d.stufe.langhaus === 2 && h[0] === 9 && h[2] >= 1, `das Handy-Dorf liegt jetzt auf dem Server (9 Raubzüge, Langhaus Stufe ${d?.stufe.langhaus})`);
    ohneFehler(p, 'keine Fehler beim Umzug'); await ctx.close(); }

  console.log('Konto löschen (seit 9.12., Pflicht für die Stores)');
  { const ctx = await kontext(() => { if (!sessionStorage.getItem('gesetzt')) { sessionStorage.setItem('gesetzt', '1');
      localStorage.setItem('vk_konto', JSON.stringify({ access_token: 'T-id-1', refresh_token: 'R-id-1', bis: Date.now() + 3600000, user: { id: 'id-1', email: 'wiking@beispiel.de' } })); } });
    const p = await seite(ctx, '?konto=test'); await p.waitForFunction(() => VD.server.netz.verbunden, null, { timeout: 20000 }); await p.waitForTimeout(1000);
    await p.evaluate(() => document.getElementById('fenster').classList.remove('an'));
    await tippe(p, '#einst'); const t = await fenster(p);
    ok(t.includes('Konto löschen') && t.includes('Nutzungsbedingungen'), 'Einstellungen: Knopf „Konto löschen“ und Link zu den Nutzungsbedingungen');
    await tippe(p, '#kLoesch'); ok((await fenster(p)).includes('nicht rückgängig'), 'Konto löschen fragt nach („lässt sich nicht rückgängig machen“)');
    await bild(p, '21-konto-loeschen');
    await p.click('#kJa'); await p.waitForFunction(() => document.querySelector('#fensterInhalt h2')?.textContent === 'Konto gelöscht', null, { timeout: 20000 });
    ok(dienst.geloescht === 'id-1' && !dienst.nutzer.has('wiking@beispiel.de') && !dienst.staende.has('id-1') && !(await p.evaluate(() => localStorage.getItem('vk_konto'))),
      'Konto gelöscht: im Dienst weg samt Dorf, auf dem Handy abgemeldet');
    ohneFehler(p, 'keine Fehler beim Löschen'); await ctx.close(); }

  console.log('Startbild (seit 22.12.): bleibt, bis alles da ist');
  { const ctx = await kontext(LOKAL); await ctx.route('**/*.glb', async r => { await new Promise(f => setTimeout(f, 1500)); await r.continue().catch(() => {}); });
    const p = await ctx.newPage(); p.goto(BASIS + 'dorf.html?neu&startbild&grafik=sparsam').catch(() => {});
    await p.waitForFunction(() => window.VD && parseInt(document.getElementById('startProzent').textContent) > 0, null, { timeout: 60000 }); await bild(p, '64-startbild');
    const v = await p.evaluate(async () => { const w = []; for (;;) { const l = document.getElementById('lade'); w.push([parseInt(document.getElementById('startProzent').textContent), l.classList.contains('weg'), VD.bereit]);
      if (getComputedStyle(l).display === 'none' || w.length > 900) return w; await new Promise(f => setTimeout(f, 100)); } });
    ok(v.length < 900 && v.every((x, i) => !i || x[0] >= v[i - 1][0]) && v.at(-1)[0] === 100, `der Balken läuft nur vorwärts bis 100 % (erst ${v[0][0]} %)`);
    ok(v.every(x => !x[1] || (x[2] && x[0] === 100)), 'das Startbild geht erst weg, wenn alles geladen ist'); await ctx.close(); }

  console.log('Ton (seit 9.12.): Musik und Geräusche');
  { const ctx = await kontext(LOKAL); const p = await seite(ctx, '?neu');
    // auf die Wiese tippen: in der Bildmitte steht seit 24.12. das Langhaus
    const vor = await p.evaluate(() => VD.info().ton); ok(!vor.entsperrt && !vor.laeuft && vor.titel === 'dorf', 'vor dem ersten Tippen still (Browser verlangen ein Tippen), Dorfmusik vorgemerkt');
    await p.mouse.click(200, 320); await p.waitForFunction(() => VD.info().ton.laeuft, null, { timeout: 60000 }).catch(() => {});
    const t = await p.evaluate(() => VD.info().ton);
    ok(t.laeuft && t.titel === 'dorf' && t.geladen.length >= 17, `nach dem ersten Tippen läuft die Wikinger-Musik, ${t.geladen.length} Ton-Dateien geladen`);
    await tippe(p, '#einst'); ok((await fenster(p)).includes('Musik') && (await fenster(p)).includes('Geräusche'), 'Einstellungen: Musik und Geräusche schaltbar');
    await tippe(p, '[data-musik]'); const aus = await p.evaluate(() => ({ t: VD.info().ton, s: localStorage.getItem('vk_musik') }));
    ok(!aus.t.laeuft && aus.s === '0', 'Musik aus: still und gemerkt'); await tippe(p, '[data-musik]');
    ohneFehler(p, 'keine Fehler mit Ton'); await ctx.close(); }

  console.log('Eingetragenes Supabase');
  { const echt = require('fs').readFileSync(path.join(__dirname, '../js/konto-einstellung.js'), 'utf8').match(/adresse: '([^']*)'/)[1];
    const ctx = await kontext(); const p = await seite(ctx, '?neu'); await p.waitForTimeout(1000); const t = await fenster(p);
    ok(echt ? t.includes('Neues Dorf gründen') : !t.includes('Neues Dorf gründen'), echt ? `echtes Supabase eingetragen (${echt}): beim Öffnen „Konto anlegen“` : 'solange Supabase fehlt: ohne Konto');
    ok(!/sb_secret_[A-Za-z0-9]|eyJ[A-Za-z0-9_-]{20}/.test(require('fs').readFileSync(path.join(__dirname, '../js/konto-einstellung.js'), 'utf8')), 'kein geheimer Schlüssel im Spiel'); await ctx.close(); }

  console.log('Nachbardorf 7 (gedreht aufgebaut)');
  { const ctx = await browser.newContext({ viewport: { width: 844, height: 390 } }); const p = await ctx.newPage(); p.fehler = []; p.on('pageerror', e => p.fehler.push(e.message));
    await p.goto(BASIS + 'index.html?dorf=7&auto&start&tempo=2&seed=3&grafik=hoch'); await p.waitForFunction('window.VK && VK.bereit', null, { timeout: 240000 }); await p.waitForTimeout(8000);
    const i = await p.evaluate(() => VK.info()); const lh = i.bauten.find(x => x.typ === 'langhaus');
    ok(i.dorfName === 'Nebelfjord' && (await p.textContent('#start h1').catch(() => 'Nebelfjord')) === 'Nebelfjord' && i.texturMB < 300, `Dorf 7 Nebelfjord lädt (${i.texturMB} MB Grafikspeicher)`);
    await p.evaluate(() => { VK.zoome(0.1); }); await p.waitForTimeout(400); await bild(p, '17-dorf7');
    ok(p.fehler.length === 0, 'keine Fehler in Dorf 7' + (p.fehler[0] ? ': ' + p.fehler[0] : '')); await ctx.close(); }

  console.log('Als Gast losspielen und das Dorf später sichern (seit Regeln 12)');
  { dienst.gaeste = true; const ctx = await kontext(), p = await seite(ctx, '?neu&konto=test'); await p.waitForTimeout(800);
    await tippe(p, '#kStartNeu'); ok(!(await p.$('#kPw')) && !(await p.$('#kMail')) && !!(await p.$('#fensterInhalt .recht a')), 'nur der Name wird gefragt, mit Hinweis auf Nutzungsbedingungen und Datenschutz');
    await p.fill('#kName', 'Gunnar'); await p.click('#kLos'); await p.waitForFunction(() => !document.getElementById('kForm') && !document.body.classList.contains('imStart'), null, { timeout: 30000 }).catch(() => {});
    const s = await p.evaluate(() => JSON.parse(localStorage.getItem('vk_sitzung') ?? localStorage.getItem('vk_konto') ?? 'null'));
    await p.waitForFunction(() => !!VD.server.liesStand()?.server, null, { timeout: 30000 }).catch(() => {});
    ok(await p.evaluate(() => !document.getElementById('kForm') && !!VD.server.liesStand()?.server), 'nach dem Namen steht gleich das Dorf vom Server, ohne E-Mail und Passwort');
    await p.evaluate(() => document.getElementById('fenster').classList.contains('an') && document.getElementById('fZu')?.click()); await tippe(p, '#einst');
    ok(/als Gast/.test(await fenster(p)) && !!(await p.$('#kSichern')) && !(await p.$('#kAb')), 'Einstellungen: „Du spielst als Gast“ mit Knopf „Dorf sichern“, ohne Abmelden'); await bild(p, '118-gast');
    await tippe(p, '#kSichern'); await p.fill('#kMail', 'gunnar@beispiel.de'); await p.fill('#kPw', 'langschiff'); await p.click('#kLos'); await p.waitForFunction(() => /gesichert/.test(document.getElementById('fensterInhalt').textContent), null, { timeout: 15000 }).catch(() => {});
    ok(dienst.gesichert === 'gunnar@beispiel.de' && /gesichert/.test(await fenster(p)), 'E-Mail und Passwort hängen jetzt am selben Konto'); await tippe(p, '#fZu'); await tippe(p, '#einst');
    ok(/Angemeldet als/.test(await fenster(p)) && !!(await p.$('#kAb')), 'danach ein normales Konto'); ohneFehler(p, 'keine Fehler als Gast'); dienst.gaeste = false; await ctx.close(); }

  await browser.close();
  console.log(fehler ? `\n${fehler} Prüfung(en) fehlgeschlagen` : '\nAlles grün');
  process.exit(fehler ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
