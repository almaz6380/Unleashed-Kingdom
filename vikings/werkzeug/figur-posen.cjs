// Haltungen einer Figur mit Waffe auf der Ansichts-Seite (figur.html), als ein Bild zum Prüfen.
// Voraussetzung: Prüf-Server auf Port 8766 im Repo-Ordner. Haltungen als JSON in POSEN: [[bewegung, zeit, dreh], …]
// Aufruf: NODE_PATH=$(npm root -g) node figur-posen.cjs <zielordner> <name> [weitere Schalter, z. B. &waffe=100k]
const { chromium } = require('playwright'); const sharp = require('sharp');
const [OUT, NAME, EXTRA = ''] = process.argv.slice(2);
const POSEN = JSON.parse(process.env.POSEN || "null") || [["steh", 1.0, 0.0], ["steh", 1.0, 1.4], ["lauf", 0.25, 1.4], ["schlag1", 0.2, 1.4], ["schlag1", 0.33, 1.4], ["schlag1", 0.33, 0.3], ["schlag2", 0.2, 0.3], ["schlag2", 0.33, 1.0], ["schrei", 1.0, 0.4], ["tod", 1.5, 1.4]];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const teile = [];
  for (const [bew, zeit, dreh] of POSEN) {
    const page = await (await b.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 1 })).newPage();
    await page.goto(`http://localhost:8766/vikings/figur.html?still&bewegung=${bew}&zeit=${zeit}&dreh=${dreh}${EXTRA}`); await page.waitForFunction('window.VF && VF.bereit', null, { timeout: 240000 });
    await page.waitForTimeout(800); const f = `${OUT}/${NAME}-${bew}-${zeit}-${dreh}.png`; await page.screenshot({ path: f, clip: { x: 0, y: 40, width: 390, height: 640 } }); teile.push(f); await page.context().close();
  }
  await b.close();
  await sharp({ create: { width: 390 * 5, height: 640 * 2, channels: 3, background: '#1c2632' } })
    .composite(teile.map((f, i) => ({ input: f, left: (i % 5) * 390, top: Math.floor(i / 5) * 640 }))).jpeg({ quality: 85 }).toFile(`${OUT}/${NAME}.jpg`);
  console.log('fertig', `${OUT}/${NAME}.jpg`);
})();
