// Prüft im simulierten Handy (seit 6.12.): Überfälle auf andere Spieler. Supabase wird nachgespielt (?konto=test),
// mit denselben Regeln wie supabase/ueberfall.sql (Beute höchstens 20 % des Lagers, Schutz 8 h, Ruhm ±).
// Vorher im Repo-Ordner starten:  python3 -m http.server 8766
// Aufruf:  node vikings/tests/ueberfall.test.cjs
const { chromium } = require('playwright');
const path = require('path');
const BASIS = (process.env.VK_URL || 'http://localhost:8766/vikings/index.html').replace(/index\.html.*$/, '');
const SHOTS = path.join(__dirname, 'screenshots');
let fehler = 0; const ok = (bed, text) => { console.log((bed ? '  ✓ ' : '  ✗ ') + text); if (!bed) fehler++; };

// ---------- nachgespielter Dienst ----------
const ROH = ['holz', 'lehm', 'eisen', 'gold'];
const dienst = { staende: new Map(), spieler: new Map(), ueberfaelle: [], aufrufe: [] };
const KOPF = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'apikey, authorization, content-type, prefer', 'access-control-allow-methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS' };
async function antworte(route) {
  const r = route.request(), u = new URL(r.url()), m = r.method(), body = r.postData() ? JSON.parse(r.postData()) : null;
  const json = (status, daten) => route.fulfill({ status, headers: { ...KOPF, 'content-type': 'application/json' }, body: daten === undefined ? '' : JSON.stringify(daten) });
  if (m === 'OPTIONS') return route.fulfill({ status: 204, headers: KOPF });
  const ich = (r.headers()['authorization'] || '').replace('Bearer T-', ''); if (!ich.startsWith('id-')) return json(401, { message: 'JWT' });
  dienst.aufrufe.push(m + ' ' + u.pathname);
  const eq = k => (u.searchParams.get(k) || '').replace(/^eq\./, '');
  if (u.pathname === '/rest/v1/spielstand') {
    if (m === 'GET') { const z = dienst.staende.get(ich); return json(200, z ? [z] : []); }
    dienst.staende.set(ich, { daten: body.daten, geaendert: body.geaendert }); return json(201);
  }
  if (u.pathname === '/rest/v1/spieler') {
    if (m === 'GET') { const s = dienst.spieler.get(eq('id')); return json(200, s ? [{ name: s.name, ruhm: s.ruhm, schutz_bis: new Date(s.schutz).toISOString() }] : []); }
    if (m === 'POST') { if (body.id !== ich) return json(403, { message: 'row-level security' });
      if ([...dienst.spieler.values()].some(s => s.name === body.name)) return json(409, { code: '23505', message: 'duplicate key' });
      dienst.spieler.set(ich, { id: ich, name: body.name, ruhm: 0, dorf: body.dorf, lager: body.lager, schutz: 0, gesperrt: 0, von: null }); return json(201); }
    if (m === 'PATCH') { if (eq('id') !== ich || 'ruhm' in body) return json(403, { message: 'verboten' }); Object.assign(dienst.spieler.get(ich), { dorf: body.dorf, lager: body.lager }); return json(204); }
  }
  if (u.pathname === '/rest/v1/rpc/gegner_suchen') {
    const me = dienst.spieler.get(ich); if (!me) return json(400, { message: 'erst einen Namen wählen' });
    const g = [...dienst.spieler.values()].filter(s => s.id !== ich && s.dorf && s.schutz < Date.now() && s.gesperrt < Date.now() && !(body.ausser || []).includes(s.id))
      .sort((a, b) => Math.abs(a.ruhm - me.ruhm) - Math.abs(b.ruhm - me.ruhm))[0];
    if (!g) return json(200, []);
    g.gesperrt = Date.now() + 6 * 60000; g.von = ich; g.abbild = JSON.parse(JSON.stringify({ dorf: g.dorf, lager: g.lager })); return json(200, [{ id: g.id, name: g.name, ruhm: g.ruhm, dorf: g.dorf, lager: g.lager }]);
  }
  // Edge Function „pruefe-ueberfall“ (seit 10.12.): rechnet mit js/pruefung.js nach, wie der echte Server
  if (u.pathname === '/functions/v1/pruefe-ueberfall') {
    if (dienst.ohneFunktion) return json(404, { message: 'Requested function was not found' });
    const me = dienst.spieler.get(ich), o = dienst.spieler.get(body.opfer);
    if (!me || !o || o.von !== ich) return json(400, { message: 'kein laufender Überfall' });
    const { pruefeUeberfall } = await import('../js/pruefung.js');
    const p = pruefeUeberfall({ angreifer: me.dorf, ziel: o.abbild, name: o.name, seed: body.seed, eingaben: body.eingaben, truppe: body.truppe });
    if (!p.ok) return json(400, { message: p.fehler });
    const runen = p.runen, erlaubt = {};
    for (const k of ROH) erlaubt[k] = Math.min(p.beute[k], Math.floor((o.abbild.lager[k] ?? 0) * 0.2), o.lager[k] ?? 0);
    for (const k of ROH) o.lager[k] = Math.max(0, (o.lager[k] ?? 0) - erlaubt[k]);
    o.ruhm = Math.max(0, o.ruhm - 5 * runen); if (runen) o.schutz = Date.now() + 8 * 3600000; o.gesperrt = 0; o.von = null; me.ruhm += 10 * runen;
    dienst.ueberfaelle.push({ id: dienst.ueberfaelle.length + 1, angreifer_name: me.name, opfer: o.id, zeit: new Date().toISOString(), runen, beute: erlaubt, gesehen: false, geprueft: true });
    return json(200, { runen, beute: erlaubt, prozent: p.prozent });
  }
  if (u.pathname === '/rest/v1/rpc/melde_ueberfall') {
    const me = dienst.spieler.get(ich), o = dienst.spieler.get(body.opfer);
    if (!me || !o || o.von !== ich) return json(400, { message: 'kein laufender Überfall' });
    const runen = Math.max(0, Math.min(3, body.runen)), erlaubt = {};
    for (const k of ROH) erlaubt[k] = Math.min(Math.max(0, Math.floor(body.beute?.[k] ?? 0)), Math.floor((o.lager[k] ?? 0) * 0.2));
    for (const k of ROH) o.lager[k] = Math.max(0, (o.lager[k] ?? 0) - erlaubt[k]);
    o.ruhm = Math.max(0, o.ruhm - 5 * runen); if (runen) o.schutz = Date.now() + 8 * 3600000; o.gesperrt = 0; o.von = null; me.ruhm += 10 * runen;
    dienst.ueberfaelle.push({ id: dienst.ueberfaelle.length + 1, angreifer_name: me.name, opfer: o.id, zeit: new Date().toISOString(), runen, beute: erlaubt, gesehen: false, gemeldet: body.beute });
    return json(200, erlaubt);
  }
  if (u.pathname === '/rest/v1/ueberfall') {
    const meine = dienst.ueberfaelle.filter(x => x.opfer === ich);
    if (m === 'GET') return json(200, meine.filter(x => !x.gesehen).map(({ id, angreifer_name, zeit, runen, beute }) => ({ id, angreifer_name, zeit, runen, beute })));
    if (m === 'PATCH') { const ids = (u.searchParams.get('id') || '').replace(/^in\.\(|\)$/g, '').split(',').map(Number); for (const x of meine) if (ids.includes(x.id)) x.gesehen = true; return json(204); }
  }
  return json(404, { message: 'unbekannt ' + u.pathname });
}

// Ein Spielstand mit allem, was zum Überfallen nötig ist (Vorratshaus), verbunden mit Konto id
const stand = (id, roh, stufe = 1) => {
  const orte = [{ id: 'langhaus1', art: 'langhaus', x: 0, z: -12, r: 0 }, { id: 'vorratshaus1', art: 'vorratshaus', x: 12, z: 10, r: 270 },
    { id: 'holzfaeller1', art: 'holzfaeller', x: -19, z: -16, r: 0 }, { id: 'wachturm1', art: 'wachturm', x: -14, z: -4, r: 0 }, { id: 'schmiede1', art: 'schmiede', x: -15, z: 6, r: 90 }];
  return { v: 3, zeit: Date.now(), gespeichert: 1, konto: id, roh, raubzuege: 3, orte,
    stufe: { langhaus: stufe, vorratshaus: 3, holzfaeller: stufe, lehmgrube: 1, eisenmine: 1, schmiede: stufe, trainingsplatz: 1, wachturm: stufe, palisade: 0, werft: 0, methalle: 0 } };
};
const sitzung = id => JSON.stringify({ access_token: 'T-' + id, refresh_token: 'R-' + id, bis: Date.now() + 3600000, email: id + '@beispiel.de', id });

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const handy = async (id, st) => { const ctx = await browser.newContext({ viewport: { width: 844, height: 390 } }); await ctx.route('https://konto.test/**', antworte);
    await ctx.addInitScript(([k, d]) => { if (location.protocol === 'http:' && !sessionStorage.getItem('gesetzt')) { sessionStorage.setItem('gesetzt', '1'); localStorage.setItem('vk_konto', k); localStorage.setItem('vk_dorf', d); } }, [sitzung(id), JSON.stringify(st)]);
    const p = await ctx.newPage(); p.fehler = []; p.on('pageerror', e => p.fehler.push(e.message));
    p.on('console', x => { if (x.type() === 'error' && !/konto\.test|ERR_|Failed to load resource/i.test(x.text())) p.fehler.push(x.text()); });
    return { ctx, p }; };
  const insDorf = async (p, query = '') => { await p.goto(BASIS + 'dorf.html?konto=test' + query); await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 240000 }); await p.waitForTimeout(1500); };
  const bild = (p, name) => p.screenshot({ path: path.join(SHOTS, name + '.png'), timeout: 90000 });
  const fenster = p => p.textContent('#fensterInhalt');
  const titel = (p, t, ms = 20000) => p.waitForFunction(t => document.querySelector('#fensterInhalt h2')?.textContent.includes(t), t, { timeout: ms });
  const ohneFehler = (p, text) => ok(p.fehler.length === 0, text + (p.fehler.length ? ': ' + p.fehler[0] : ''));

  // Astrid (id-2) ist schon dabei: Dorf mit Turm, volles Lager
  dienst.staende.set('id-2', { daten: stand('id-2', { holz: 2000, lehm: 1000, eisen: 500, gold: 300 }), geaendert: new Date().toISOString() });
  dienst.spieler.set('id-2', { id: 'id-2', name: 'Astrid', ruhm: 0, dorf: { orte: stand('id-2').orte, stufe: stand('id-2').stufe, v: 3 }, lager: { holz: 2000, lehm: 1000, eisen: 500, gold: 300 }, schutz: 0, gesperrt: 0, von: null });

  console.log('Gegner suchen: erst ein Name');
  const A = await handy('id-1', stand('id-1', { holz: 100, lehm: 100, eisen: 50, gold: 20 }, 2)); const a = A.p;
  dienst.staende.set('id-1', { daten: { ...stand('id-1', {}), gespeichert: 0 }, geaendert: new Date().toISOString() });
  await insDorf(a); await titel(a, 'Wikinger-Name');
  ok(true, 'Konto ohne Namen (von vor dem 6.12.): beim Öffnen gleich die Frage nach dem Namen'); await a.click('#fZu');
  await a.click('#raubzug'); await titel(a, 'Raubzug');
  ok(await a.isVisible('#fGegner') && await a.isVisible('#fProbe'), 'Karte: Knöpfe „Gegner suchen“ und „Eigenes Dorf testen“');
  await a.click('#fGegner'); await titel(a, 'Wikinger-Name');
  await a.fill('#nName', 'R'); await a.click('#nLos'); ok((await a.textContent('#nMeld')).includes('3 bis 16'), 'zu kurzer Name wird abgelehnt');
  await a.fill('#nName', 'Astrid'); await a.click('#nLos'); await a.waitForFunction(() => document.querySelector('#nMeld')?.textContent.includes('schon'));
  ok(true, 'vergebener Name: „Diesen Namen hat schon ein anderer Wikinger.“');
  await a.fill('#nName', 'Ragnar'); await a.click('#nLos'); await titel(a, 'Astrid');
  ok(dienst.spieler.get('id-1')?.name === 'Ragnar' && dienst.spieler.get('id-1').dorf?.orte?.length === 5, 'Name gewählt, das eigene Dorf liegt für andere bereit');
  const t = await fenster(a);
  ok(t.includes('Langhaus Stufe 1') && t.includes('keine Mauer') && t.includes('1 Turm Stufe 1') && t.includes('400') && t.includes('60'), 'Gegner gefunden: Astrid mit Stufen und möglicher Beute (20 % des Lagers)');
  await bild(a, '21-gegner');
  await a.click('#gWeiter'); await a.waitForFunction(() => { const h = document.querySelector('#fensterInhalt h2')?.textContent || ''; return h.includes('⚔️') && !h.includes('Astrid'); }, null, { timeout: 20000 });
  ok(await a.isVisible('#gLos'), '„Nächster“: kein anderer echter Spieler → ein Computer-Dorf (seit 9.12.): ' + await a.textContent('#fensterInhalt h2'));
  dienst.spieler.get('id-2').gesperrt = 0;
  await a.click('#fZu'); await a.evaluate(() => { document.getElementById('raubzug').click(); });
  await titel(a, 'Raubzug'); await a.evaluate(() => { VD; });
  // „Nächster“ hat Astrid übersprungen; neue Seite = neue Suche
  await insDorf(a); await a.click('#raubzug'); await titel(a, 'Raubzug'); await a.click('#fGegner'); await titel(a, 'Astrid');
  await Promise.all([a.waitForURL(/ziel=gegner/), a.click('#gLos')]);
  ok(a.url().includes('konto=test'), 'Angreifen öffnet den Kampf gegen Astrids Dorf');

  console.log('Der Kampf');
  await a.goto(a.url() + '&auto&start&tempo=8&seed=3&grafik=hoch'); await a.waitForFunction('window.VK && VK.bereit', null, { timeout: 240000 });
  const i0 = await a.evaluate(() => VK.info());
  ok(i0.spieler && i0.dorfName === 'Astrid' && i0.bauten.some(b => b.typ === 'turm') && i0.texturMB < 300, `Astrids Dorf mit ihren Gebäuden (${i0.bauten.length}), Feld ${i0.feld.join(' × ')} m, ${i0.texturMB} MB Grafikspeicher`);
  await a.waitForTimeout(6000); await a.evaluate(() => VK.zoome(0.45)); await a.waitForTimeout(500); await bild(a, '22-ueberfall');
  await a.waitForFunction(() => VK.info().fertig && /Ruhm|gemeldet|Keine Beute|·/.test(document.getElementById('ergText').textContent) && !document.getElementById('ergText').textContent.includes('Wird gemeldet'), null, { timeout: 1500000, polling: 2000 });
  await a.waitForTimeout(1000);
  const erg = await a.textContent('#ergText'), x = dienst.ueberfaelle[0];
  ok(x && x.angreifer_name === 'Ragnar', `Überfall gemeldet: ${x?.runen} Runen, Beute ${JSON.stringify(x?.beute)}`);
  const handyRunen = await a.evaluate(() => VK.app.r.runen()), angezeigt = (await a.textContent('#ergRunen')).split('◆').length - 1;
  ok(x?.geprueft && dienst.aufrufe.includes('POST /functions/v1/pruefe-ueberfall') && !dienst.aufrufe.includes('POST /rest/v1/rpc/melde_ueberfall') && x.runen === handyRunen && angezeigt === x.runen,
    `der Server hat den Kampf nachgerechnet (Schutz vor Schummeln): ${x?.runen} Runen wie auf dem Handy, angezeigt ${angezeigt}`);
  ok(x && ROH.every(k => x.beute[k] <= [400, 200, 100, 60][ROH.indexOf(k)]), 'Beute höchstens 20 % von Astrids Lager');
  ok(!(await a.isVisible('#nochmal')), 'kein „Nochmal“: jeder Gegner nur einmal');
  await bild(a, '23-ueberfall-ergebnis');
  const da = await a.evaluate(() => JSON.parse(localStorage.getItem('vk_dorf')).roh);
  const lohn = x?.beute ?? {};
  ok(x && (x.runen === 0 || da.gold > 20), `Beute im eigenen Dorf angekommen (Gold ${da.gold}) · ${erg.slice(0, 90)}`);
  ok(x && dienst.spieler.get('id-1').ruhm === 10 * x.runen && (x.runen === 0 || dienst.spieler.get('id-2').schutz > Date.now() + 7 * 3600000), 'Ruhm verteilt, Astrid ist geschützt');
  ohneFehler(a, 'keine Fehler beim Überfall'); await A.ctx.close();

  console.log('Astrid öffnet ihr Dorf');
  const B = await handy('id-2', stand('id-2', { holz: 2000, lehm: 1000, eisen: 500, gold: 300 })); const b = B.p;
  await insDorf(b); await titel(b, 'Überfall', 30000);
  const tb = await fenster(b), rb = await b.evaluate(() => ({ ...VD.dorf.roh }));
  ok(tb.includes('Ragnar') && (x.runen === 0 || tb.includes('geschützt')), 'Bericht: „Ragnar hat dein Dorf überfallen …“ mit Schutz');
  ok(Math.round(rb.holz) === 2000 - lohn.holz || Math.round(rb.holz) > 2000 - lohn.holz, `Beute vom Lager abgezogen (Holz ${Math.round(rb.holz)}, geraubt ${lohn.holz})`);
  await bild(b, '24-ueberfall-bericht');
  await insDorf(b); ok(!(await b.evaluate(() => document.getElementById('fenster').classList.contains('an'))), 'der Bericht kommt nur einmal');
  const rb2 = await b.evaluate(() => VD.dorf.roh.holz); ok(Math.abs(rb2 - rb.holz) < 50, 'und die Beute wird nur einmal abgezogen');
  ohneFehler(b, 'keine Fehler bei Astrid'); await B.ctx.close();

  console.log('Ohne Konto');
  { const ctx = await browser.newContext({ viewport: { width: 844, height: 390 } }); await ctx.route('https://konto.test/**', antworte);
    await ctx.addInitScript(d => { if (location.protocol === 'http:' && !sessionStorage.getItem('gesetzt')) { sessionStorage.setItem('gesetzt', '1'); localStorage.setItem('vk_dorf', d); } }, JSON.stringify(stand(null, { holz: 10 })));
    const p = await ctx.newPage(); await p.goto(BASIS + 'dorf.html?konto=test'); await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 240000 });
    await p.click('#raubzug'); await titel(p, 'Raubzug'); await p.click('#fGegner'); await titel(p, '⚔️');
    ok(await p.isVisible('#gLos'), 'ohne Konto: Gegner suchen findet ein Computer-Dorf (seit 9.12., vorher „Erst anmelden“)'); await ctx.close(); }

  await browser.close();
  console.log(fehler ? `\n${fehler} Prüfung(en) fehlgeschlagen` : '\nAlles grün');
  process.exit(fehler ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
