// Prüft das Laden mit zweitem Versuch (seit 11.12., js/nachladen.js): Der User sah im Raubzug Klötze statt Hütten und
// einen schwarzen Boden, weil einzelne Dateien beim ersten Abruf nicht ankamen.
// Vorher im Repo-Ordner starten:  python3 -m http.server 8766
// Aufruf:  node vikings/tests/nachladen.test.cjs   (etwa 5 Minuten)
const { chromium } = require('playwright');
const path = require('path');
const B = (process.env.VK_URL || 'http://localhost:8766/vikings/index.html').replace(/index\.html.*$/, '');
const SHOTS = path.join(__dirname, 'screenshots');
let fehler = 0; const ok = (bed, text) => { console.log((bed ? '  ✓ ' : '  ✗ ') + text); if (!bed) fehler++; };

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  // sperre: { Dateiende: 'einmal' | 'immer' } – diese Abrufe beantwortet der „Server“ mit Fehler 503
  const seite = async sperre => {
    const c = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, serviceWorkers: 'block' });   // sonst holt sw.js den zweiten Versuch an der Sperre vorbei
    c.setDefaultTimeout(120000); c.setDefaultNavigationTimeout(240000);
    await c.addInitScript(() => { try { localStorage.setItem('vk_server', 'lokal'); localStorage.setItem('vk_hinweisApp', '1'); } catch (_) {} });
    const p = await c.newPage(); p.abgewiesen = {};
    await p.route('**/*', r => { const u = r.request().url().split('?')[0], e = Object.keys(sperre).find(k => u.endsWith(k));
      if (e && (sperre[e] === 'immer' || !p.abgewiesen[e])) { p.abgewiesen[e] = (p.abgewiesen[e] || 0) + 1; return r.fulfill({ status: 503, body: 'kurz weg' }); }
      return r.continue(); });
    return p; };
  const raubzug = async sperre => { const p = await seite(sperre); await p.goto(B + 'index.html?seed=5&neu&grafik=hoch'); await p.waitForFunction('window.VK && VK.bereit', null, { timeout: 240000 }); return p; };
  const dorf = async sperre => { const p = await seite(sperre); await p.goto(B + 'dorf.html?neu&grafik=sparsam'); await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 240000 }); return p; };
  const hinweis = p => p.evaluate(() => !!document.getElementById('fehltHinweis'));
  const warte = (p, f, ms = 30000) => p.waitForFunction(f, null, { timeout: ms }).then(() => true).catch(() => false);

  console.log('Raubzug: Hütte, Wachturm und Gras-Bild kommen erst beim zweiten Versuch');
  let p = await raubzug({ 'huette-leicht.glb': 'einmal', 'dorf/wachturm.glb': 'einmal', 'gras.webp': 'einmal' });
  ok(p.abgewiesen['huette-leicht.glb'] === 1 && p.abgewiesen['dorf/wachturm.glb'] === 1, 'der erste Abruf von Hütte und Wachturm schlug fehl');
  await warte(p, () => VK.info().boden.bodenBilder === 3);
  { const i = await p.evaluate(() => VK.info());
    ok(i.gebaeudeModelle === i.bauten.length, `trotzdem alle Gebäude als Modell, keine Klötze (${i.gebaeudeModelle} von ${i.bauten.length})`);
    ok(i.boden.bodenBilder === 3 && i.boden.fehlend.length === 0, 'Gras-Bild im zweiten Versuch geladen, Boden vollständig');
    ok(i.fehlt.length === 0, 'nichts fehlt'); }
  await p.waitForTimeout(7000);
  ok(!(await hinweis(p)), 'kein Hinweis „Seite neu laden“');
  await p.screenshot({ path: path.join(SHOTS, '62-nachladen-ok.png') }); await p.context().close();

  console.log('Raubzug: Hütte und Gras-Bild bleiben weg');
  p = await raubzug({ 'huette-leicht.glb': 'immer', 'gras.webp': 'immer' });
  ok(p.abgewiesen['huette-leicht.glb'] === 2, `die Hütte wurde zweimal versucht (${p.abgewiesen['huette-leicht.glb']})`);
  ok(await warte(p, () => !!document.getElementById('fehltHinweis')), 'Hinweis „Seite neu laden“ erscheint');
  ok(await warte(p, () => VK.info().fehlt.length === 2), 'VK.info().fehlt nennt beide Dateien');
  ok(await p.evaluate(() => /Neu laden/.test(document.getElementById('fehltHinweis').textContent) && !!document.querySelector('#fehltHinweis button')), 'mit Knopf „Neu laden“');
  await p.screenshot({ path: path.join(SHOTS, '63-nachladen-hinweis.png') }); await p.context().close();

  console.log('Raubzug ohne Modelle (gewollt): kein Hinweis');
  p = await raubzug({}); await p.goto(B + 'index.html?seed=5&neu&ohne=modelle&grafik=hoch'); await p.waitForFunction('window.VK && VK.bereit', null, { timeout: 240000 });
  await p.waitForTimeout(7000); ok(!(await hinweis(p)), 'mit ?ohne=modelle kein Hinweis'); await p.context().close();

  console.log('Dorf: Langhaus erst beim zweiten Versuch, Gras-Bild bleibt weg');
  p = await dorf({ 'dorf/langhaus.glb': 'einmal', 'gras.webp': 'immer' });
  ok(p.abgewiesen['dorf/langhaus.glb'] === 1, 'der erste Abruf des Langhauses schlug fehl');
  ok(await warte(p, () => VD.info().gebaeude >= 1), 'Langhaus trotzdem als Modell da');
  ok(await warte(p, () => VD.info().fehlend.length === 1 && /gras\.webp/.test(VD.info().fehlend[0])), 'nur das Gras-Bild fehlt');
  ok(await warte(p, () => !!document.getElementById('fehltHinweis')), 'Hinweis „Seite neu laden“ im Dorf');
  await p.screenshot({ path: path.join(SHOTS, '64-nachladen-dorf.png') }); await p.context().close();

  await browser.close();
  console.log(fehler ? `\n${fehler} Prüfung(en) fehlgeschlagen` : '\nAlles in Ordnung'); process.exit(fehler ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
