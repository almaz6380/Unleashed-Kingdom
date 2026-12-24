// Prüft den Shop im Dorf (seit 15.12.) im nachgebauten Handy: Schein-Shop (?kaufvorschau, ohne Store), Kauf eines
// Gold-Sacks und einer Kiste (über die Lager-Grenze), 2. Bauarbeiter für Gold, zwei Bauten gleichzeitig, 3. Bauarbeiter.
// Der Server rechnet im Handy mit (vk_server = 'lokal'). Echte Käufe bei Apple und Google prüft das NICHT.
// Voraussetzung: im Repo-Ordner läuft  python3 -m http.server 8766. Aufruf: node vikings/tests/shop.test.cjs (etwa 2 Minuten)
const { chromium } = require('playwright');
const B = 'http://localhost:8766/vikings/', BILD = __dirname + '/screenshots/';
let fehler = 0; const ok = (b, t) => { console.log((b ? '  ✓ ' : '  ✗ ') + t); if (!b) fehler++; };
(async () => {
  const br = await chromium.launch(), c = await br.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await c.addInitScript(() => { try { localStorage.setItem('vk_server', 'lokal'); localStorage.setItem('vk_hinweisApp', '1'); } catch (_) {} });
  const p = await c.newPage(), fehlerSeite = []; p.on('pageerror', e => fehlerSeite.push(String(e)));
  const warte = (f, arg, ms = 15000) => p.waitForFunction(f, arg, { timeout: ms }).then(() => true).catch(() => false);
  console.log('Ohne App: nur der 2. Bauarbeiter für Gold');
  await p.goto(B + 'dorf.html?neu&grafik=sparsam&still'); await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 240000 });
  ok(await p.evaluate(() => getComputedStyle(document.getElementById('shopKnopf')).display !== 'none'), 'Shop-Knopf auch im Browser');
  await p.click('#shopKnopf'); await p.click('[data-reiter=gold]'); ok(await p.evaluate(() => !document.querySelector('[data-kauf]') && !!document.getElementById('sArbeiter2')), 'im Browser nichts für echtes Geld'); await p.click('#fZu');
  console.log('App-Vorschau (?kaufvorschau)');
  await p.goto(B + 'dorf.html?grafik=sparsam&still&kaufvorschau'); await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 240000 });
  await p.evaluate(() => { const s = VD.server.liesStand(); Object.assign(s.stufe, { holzfaeller: 1, lehmgrube: 1, eisenmine: 1, vorratshaus: 1, schmiede: 1, werft: 1, methalle: 1, langhaus: 3 });
    for (const [art, x] of [['schmiede', 14], ['werft', -14], ['methalle', 0]]) s.orte.push({ id: art + '1', art, x, z: 10, r: 0 });
    Object.assign(s.roh, { holz: 800, lehm: 800, eisen: 800, gold: 1550 }); s.schritte = { holzfaeller: true, lehmgrube: true, eisenmine: true, vorratshaus: true }; s.bau = null; delete s.neben;
    VD.server.ersetze(s); VD.nimm(s); });
  ok(await p.evaluate(() => getComputedStyle(document.getElementById('shopKnopf')).display !== 'none'), 'Shop-Knopf da');
  await p.click('#shopKnopf'); ok(await p.evaluate(() => { const d = [...document.querySelectorAll('[data-bau]')].map(e => e.dataset.bau); return ['trainingsplatz', 'kaserne'].every(g => d.includes(g)) && !['langhaus', 'schmiede', 'werft', 'methalle'].some(g => d.includes(g)); }), 'Gebäude, die schon stehen, fehlen im Shop');
  await p.click('[data-reiter=gold]'); ok(await warte(() => document.querySelectorAll('[data-kauf]').length === 7 && [...document.querySelectorAll('[data-kauf]')].every(b => !b.disabled && /€/.test(b.textContent))), '7 Pakete mit Preisen aus dem Store');
  await p.screenshot({ path: BILD + '62-shop.png' });
  const gold = () => p.evaluate(() => VD.server.liesStand().roh.gold);
  const g0 = await gold(); await p.click('[data-kauf="vikings.gold2"]');
  ok(await warte(g => VD.server.liesStand().roh.gold === g + 600, g0), `Gold-Sack gekauft: ${g0} → ${await gold()} (über der Lager-Grenze)`);
  ok(await p.evaluate(() => /Danke/.test(document.getElementById('fensterInhalt').textContent)), 'Danke-Hinweis');
  await p.click('#fZu'); await p.click('#shopKnopf'); await p.click('[data-reiter=gold]'); await warte(() => !!document.querySelector('[data-kauf="vikings.kiste1"]:not(:disabled)'));
  await p.click('[data-kauf="vikings.kiste1"]'); ok(await warte(() => VD.server.liesStand().roh.holz === 1800), 'Rohstoff-Kiste ganz angekommen (Holz 800 → 1.800)');
  await p.click('#fZu');
  console.log('Bauarbeiter');
  const tu = (n, d) => p.evaluate(([n, d]) => { const e = VD.server.aktion(n, d); if (e.ok) VD.nimm(e.stand); return e.ok; }, [n, d]);
  if (!(await p.evaluate(() => !!VD.server.liesStand().bau))) await tu('verbessern', { geb: 'schmiede' });
  ok(!(await tu('verbessern', { geb: 'werft' })), 'mit einem Bauarbeiter kein zweiter Bau');
  await p.click('#shopKnopf'); await p.click('[data-reiter=gold]'); await warte(() => !!document.getElementById('sArbeiter2'));
  await p.click('#sArbeiter2'); ok(await warte(() => VD.server.liesStand().arbeiter2 === true), '2. Bauarbeiter für Gold gekauft');
  await p.click('#fZu'); ok(await tu('verbessern', { geb: 'werft' }), 'jetzt zweiter Bau gleichzeitig');
  ok(await warte(() => /^0\/2/.test(document.getElementById('arbeiterFrei').textContent.trim()) && document.getElementById('baut').innerHTML.split('<br>').length === 2), 'unten links beide Bauten, oben „0/2 frei“');
  await p.screenshot({ path: BILD + '63-zwei-bauten.png' });
  await p.click('#shopKnopf'); await p.click('[data-reiter=gold]'); await warte(() => !!document.querySelector('[data-kauf="vikings.arbeiter3"]:not(:disabled)'));
  await p.click('[data-kauf="vikings.arbeiter3"]'); ok(await warte(() => VD.server.liesStand().arbeiter3 === true), '3. Bauarbeiter gekauft');
  await p.click('#fZu'); ok(await tu('verbessern', { geb: 'methalle' }), 'drei Bauten gleichzeitig');
  console.log('Gold beim ersten Bau, Auffüllen, Schmuck für Gold');
  await p.evaluate(() => { const s = VD.server.liesStand(); s.roh = { holz: 100, lehm: 100, eisen: 50, gold: 400 }; s.stufe.methalle = 1; delete s.bau; s.neben = []; s.orte = s.orte.filter(o => o.art === 'langhaus'); s.stufe.trainingsplatz = 0; VD.server.ersetze(s); });
  await p.reload(); await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 240000 });
  const roh = () => p.evaluate(() => VD.server.liesStand().roh), an = s => p.evaluate(s => document.querySelector(s).click(), s);
  await an('#shopKnopf'); await an('[data-reiter=haus]');
  ok(await p.evaluate(() => /40/.test(document.querySelector('[data-bau=trainingsplatz] .kosten').textContent) && !!document.querySelector('[data-bau=trainingsplatz] .grund')), 'Karte zeigt 40 Gold für den ersten Bau und den Preis fürs Auffüllen');
  await p.screenshot({ path: BILD + '65-shop-gold.png' });
  await an('[data-bau=trainingsplatz]'); ok(await warte(() => !!document.getElementById('gFuellen')), 'fehlende Rohstoffe: fragt nach dem Auffüllen'); await p.screenshot({ path: BILD + '66-auffuellen.png' });
  await an('#gFuellen'); let r1 = await roh(); ok(r1.gold === 385 && r1.holz >= 250, `aufgefüllt für 15 Gold (${JSON.stringify(r1)})`);   // 150 Holz
  ok(await warte(() => !!VD.setz()?.ok) && await p.evaluate(() => { document.getElementById('setzOk').click(); return VD.server.liesStand().roh.gold; }) === 345, 'gebaut, der erste Bau kostet 40 Gold');
  await an('#shopKnopf'); await an('[data-reiter=schmuck]'); await an('[data-bau=brunnen]');
  ok(await warte(() => !!VD.setz()?.ok) && await p.evaluate(() => { document.getElementById('setzOk').click(); const s = VD.server.liesStand(); return s.roh.gold === 195 && s.besitz.brunnen === 1; }), 'Brunnen für 150 Gold aufgestellt');
  ok(!fehlerSeite.length, 'keine Fehler auf der Seite' + (fehlerSeite.length ? ': ' + fehlerSeite.join(' | ') : ''));
  await br.close();
  console.log(fehler ? `\n${fehler} Fehler` : '\nAlles grün'); process.exit(fehler ? 1 : 0);
})();
