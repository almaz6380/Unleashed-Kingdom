// Bildschirmfotos für Google Play (1920 × 1080) und den App Store (iPhone 6,9 Zoll quer: 2868 × 1320), seit 9.12.2026.
// Vorher im Repo-Ordner: python3 -m http.server 8766. Aufruf: NODE_PATH=$(npm root -g) node vikings-app/werkzeug/store-bilder.cjs  Nur eine Szene: NUR=3 …
// Ergebnis: vikings-app/store-assets/play/<sprache>/*.jpg und …/ios/<sprache>/*.jpg (die Stores nehmen JPG; Aufbau wie bei der Planeten-App).
// Sprache: SPRACHE=en (Vorgabe de; Name wie die Dateien in store-assets/texte und vikings/sprachen). Braucht Schriften für
// Chinesisch, Japanisch, Koreanisch, Arabisch, Thai, Hindi (im Container: apt-get install fonts-noto-cjk fonts-noto-core).
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const BASIS = process.env.VK_BASIS || 'http://localhost:8766/vikings/';
const SPRACHE = process.env.SPRACHE || 'de';
const ZIEL = path.join(__dirname, '..', 'store-assets'), ORDNER = { google: `play/${SPRACHE}`, apple: `ios/${SPRACHE}` };
const GROESSEN = { google: { width: 960, height: 540 }, apple: { width: 1434, height: 660 } };
const VOLL = { v: 1, zeit: 0, roh: { holz: 2400, lehm: 1900, eisen: 1100, gold: 260 },
  stufe: { langhaus: 3, holzfaeller: 3, lehmgrube: 3, eisenmine: 3, vorratshaus: 3, schmiede: 3, trainingsplatz: 3, wachturm: 3, palisade: 3, werft: 3, methalle: 3, kaserne: 3 },
  voll: { holzfaeller: 0, lehmgrube: 0, eisenmine: 0 }, bau: null, raubzuege: 12, karte: { runen: { 1: 3, 2: 3, 3: 3, 4: 2, 5: 2, 6: 1, 7: 3, 8: 2 }, schlachten: { 1: 3, 2: 3, 3: 2 } } };
// Jede Szene: Seite, Vorbereitung, Wartezeit, Kamera
const SZENEN = [
  { name: '1-dorf', seite: 'dorf.html?grafik=hoch&still', vorher: async p => { await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 300000 }); await p.waitForTimeout(3000); } },
  { name: '2-raubzug', seite: 'index.html?grafik=hoch&dorf=4&auto&tempo=1&seed=7', vorher: async p => { await bereit(p); await p.click('#los'); await p.waitForTimeout(26000);
    await p.evaluate(() => { VK.zoome(0.1); VK.schiebe(-VK.kam.x - 8, -VK.kam.s - 4); }); await p.waitForTimeout(800); } },
  { name: '3-schlacht-schnee', seite: 'index.html?grafik=hoch&schlacht=3&auto&tempo=1&seed=4', vorher: async p => { await bereit(p); await p.click('#los'); await p.waitForTimeout(24000);
    // ins Getümmel: Kamera auf die Mitte aller Lebenden, nah heran
    await p.evaluate(() => { const l = VK.app.r.figuren.filter(f => f.leben > 0 && f.abgesetzt !== false); const mx = l.reduce((a, f) => a + f.x, 0) / l.length, mz = l.reduce((a, f) => a + f.z, 0) / l.length;
      VK.zoome(0.1); VK.schiebe(mx - VK.kam.x, mz - VK.kam.s); }); await p.waitForTimeout(800); } },
  { name: '4-karte', seite: 'dorf.html?grafik=hoch&still', vorher: async p => { await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 300000 }); await p.evaluate(() => VD.zeigeKarte(1)); await p.waitForTimeout(1500); } },
  { name: '5-truppe', seite: 'index.html?grafik=hoch&dorf=5', vorher: async p => { await bereit(p); await p.waitForTimeout(1500); } },
  { name: '6-eiskueste', seite: 'index.html?grafik=hoch&dorf=13&auto&tempo=1&seed=3', vorher: async p => { await bereit(p); await p.click('#los'); await p.waitForTimeout(20000);
    await p.evaluate(() => { VK.zoome(0.1); VK.schiebe(-VK.kam.x - 9, -VK.kam.s - 5); }); await p.waitForTimeout(800); } },
];
const bereit = p => p.waitForFunction('window.VK && VK.bereit', null, { timeout: 300000 });
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const [store, vp] of Object.entries(GROESSEN)) {
    fs.mkdirSync(path.join(ZIEL, ORDNER[store]), { recursive: true });
    for (const s of SZENEN.filter(s => !process.env.NUR || s.name.startsWith(process.env.NUR))) {
      const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2 }); ctx.setDefaultTimeout(300000);
      await ctx.addInitScript(d => { if (!sessionStorage.getItem('gesetzt')) { sessionStorage.setItem('gesetzt', '1'); localStorage.setItem('vk_dorf', JSON.stringify({ ...d, zeit: Date.now() }));
        localStorage.setItem('vk_hinweisApp', '1'); localStorage.setItem('vk_kapitel', '1');
        localStorage.setItem('vk_server', 'lokal'); } }, { ...VOLL, kapitel2Gesehen: true });
      // vk_server = lokal: ohne Pflicht-Anmeldung, sonst liegt das Konto-Fenster über dem Dorf
      const p = await ctx.newPage(); await p.goto(BASIS + s.seite + '&sprache=' + SPRACHE, { timeout: 300000 }); await s.vorher(p);
      const datei = path.join(ZIEL, ORDNER[store], s.name + '.jpg'); await p.screenshot({ path: datei, type: 'jpeg', quality: 88, timeout: 120000 });
      console.log(SPRACHE, store, s.name, fs.statSync(datei).size); await ctx.close();
    }
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
