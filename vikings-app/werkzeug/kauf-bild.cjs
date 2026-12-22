// Prüfungsbild für die Käufe im App Store (seit 15.12.2026): der Shop im Dorf, englisch, iPhone 6,9 Zoll quer (2868 × 1320).
// Apple verlangt es je Paket; asc.py --kaeufe lädt dasselbe Bild für alle 7 hoch. Zeigt den Schein-Shop (?kaufvorschau,
// Preise wie im Store). Vorher im Repo-Ordner: python3 -m http.server 8766. Aufruf: node vikings-app/werkzeug/kauf-bild.cjs
const { chromium } = require('playwright');
const path = require('path');
const ZIEL = path.join(__dirname, '..', 'store-assets', 'ios', 'kauf-pruefung.png');
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const c = await br.newContext({ viewport: { width: 1434, height: 660 }, deviceScaleFactor: 2 });
  await c.addInitScript(() => { try { localStorage.setItem('vk_server', 'lokal'); localStorage.setItem('vk_hinweisApp', '1'); } catch (_) {} });
  const p = await c.newPage();
  await p.goto('http://localhost:8766/vikings/dorf.html?grafik=hoch&still&kaufvorschau&sprache=en');
  await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 300000 }); await p.waitForTimeout(2000);
  await p.evaluate(() => { document.getElementById('shopKnopf').click(); document.querySelector('[data-reiter=gold]').click(); });
  await p.waitForFunction(() => document.querySelectorAll('[data-kauf]').length === 7 && [...document.querySelectorAll('[data-kauf]')].every(b => !b.disabled), null, { timeout: 30000 });
  await p.waitForTimeout(500);
  await p.screenshot({ path: ZIEL, timeout: 120000 });
  console.log('geschrieben:', ZIEL);
  await br.close();
})();
