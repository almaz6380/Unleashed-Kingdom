// Bilder der Krieger je Ausbau-Stufe für die Karten und den Vergleich im Fenster „Truppe“ (seit 26.12.), aus den 3D-Modellen (js/stufenlook.js).
// Aufruf im Repo-Ordner: python3 -m http.server 8766, dann NODE_PATH=$(npm root -g) node vikings/werkzeug/krieger-bilder.cjs [typ,typ]
// Danach: python3 vikings/werkzeug/krieger-bilder.py <ordner>  → bilder/figuren/stufen/<typ>-<n>.webp (Brustbild), <typ>-<n>-ganz.webp
const { chromium } = require('playwright'), fs = require('fs'), os = require('os'), path = require('path');
const MAX = { anfuehrer: 10, schild: 6, axt: 6, bogen: 6, berserker: 5, speer: 5, schildmaid: 5, seherin: 4 }, DREH = { seherin: 0.75, speer: 0.5, bogen: 0.35 };
(async () => {
  const ziel = process.env.ZIEL ?? fs.mkdtempSync(path.join(os.tmpdir(), 'krieger-')); fs.mkdirSync(ziel, { recursive: true }); const br = await chromium.launch(), L = [];
  for (const t of (process.argv[2] ?? Object.keys(MAX).join()).split(',')) for (let s = 1; s <= MAX[t]; s++) for (const b of ['brust', 'ganz']) L.push([t, s, b]);
  await Promise.all([0, 1, 2, 3].map(async () => { for (let x; (x = L.shift());) { const [t, s, b] = x, p = await br.newPage({ viewport: b === 'brust' ? { width: 336, height: 420 } : { width: 432, height: 560 } });
    await p.goto(`http://localhost:8766/vikings/werkzeug/krieger-ansicht.html?t=${t}&s=${s}&bild=${b}&dreh=${DREH[t] ?? 0.3}`); await p.waitForFunction('window.fertig', null, { timeout: 100000 });
    await p.screenshot({ path: path.join(ziel, `${t}-${s}-${b}.png`), omitBackground: true }); await p.close(); } }));
  await br.close(); console.log(ziel);
})();
