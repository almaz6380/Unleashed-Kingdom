// Bildschirmfotos für Google Play (1920 × 1080) und den App Store (iPhone 6,9 Zoll quer: 2868 × 1320), seit 9.12.2026.
// Vorher im Repo-Ordner: python3 -m http.server 8766. Aufruf: NODE_PATH=$(npm root -g) node vikings-app/werkzeug/store-bilder.cjs  Nur eine Szene: NUR=3 …  Nur ein Store: STORE=google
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
  // seit Regeln 12: das eigene Dorf mit den vier Verteidigungen, näher und von vorn
  { name: '7-verteidigung', seite: 'dorf.html?grafik=hoch&still&abend=0', vorher: async p => { await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 300000 });
    await p.evaluate(() => { const s = JSON.parse(JSON.stringify(VD.server.liesStand())); Object.assign(s.stufe, { langhaus: 5, katapult: 3, speerschleuder: 3, pechkessel: 3, falle: 3 }); const frei = (x, z) => !s.orte.some(o => Math.hypot(o.x - x, o.z - z) < 5);
      const setze = (art, liste) => { for (const [x, z] of liste) if (frei(x, z)) { s.orte.push({ id: art + '1', art, x, z, r: 0 }); return; } };
      setze('katapult', [[0.5, 6.5], [3.5, 8.5], [-3.5, 8.5]]); setze('speerschleuder', [[-9.5, 7.5], [-11.5, 4.5], [-7.5, 9.5]]); setze('pechkessel', [[9, 8], [11, 5], [7, 10]]);
      [[-12.5, 13.5], [-4.5, 13.5], [4.5, 13.5], [12.5, 13.5]].forEach(([x, z], i) => s.orte.push({ id: 'falle' + (i + 1), art: 'falle', x, z, r: 0 })); VD.server.ersetze(s); });
    await p.goto(p.url() + '&neigung=44&abstand=58&dreh=8', { timeout: 300000 }); await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 300000 });
    await p.addStyleTag({ content: '#schilder { display: none !important; }' }); await p.waitForTimeout(3000); } },   // ohne Stufen-Schilder: sie verdeckten die Verteidigungen
  // seit Regeln 12: Raubzug mit Fähigkeiten-Knöpfen und einem Blitz auf einen Wachturm
  { name: '8-faehigkeiten', seite: 'index.html?grafik=hoch&dorf=6&tempo=1&seed=7', vorher: async p => { await bereit(p); await p.click('#los'); await p.waitForFunction(() => VK.app.läuft, null, { timeout: 300000 });
    await p.evaluate(() => { const r = VK.app.r; let i = 0; for (const [k, n] of Object.entries(VK.app.truppe)) for (let j = 0; j < n; j++) VK.absetzenWelt(k, -7 + (i++ % 8) * 2, (r.strandZ ?? 17) - (i % 2)); });
    // der Rechner ohne Grafikkarte schafft in dieser Größe kaum ein Bild je Sekunde: bis zum Getümmel schneller rechnen lassen
    await p.evaluate(() => { VK.app.tempo = 8; }); await p.waitForFunction(() => VK.app.r.tick > 20 * 14, null, { timeout: 900000, polling: 500 }); await p.evaluate(() => { VK.app.tempo = 1; });
    await p.evaluate(() => { const r = VK.app.r, t = r.bauten.find(b => !b.zerstoert && /turm/.test(b.art ?? b.typ ?? '')) ?? r.bauten.find(b => !b.zerstoert); VK.zoome(0.2); VK.schiebe(t.x - VK.kam.x, t.z + 5 - VK.kam.s); window.zielTurm = t; });
    await p.waitForTimeout(500); await p.evaluate(() => document.querySelector('[data-zauber="blitz"]')?.click()); await p.waitForTimeout(150);
    const q = await p.evaluate(() => VK.weltZuBild(zielTurm.x, zielTurm.z)); await p.mouse.click(q.x, q.y);
    await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); } },   // genau zwei Bilder nach dem Einschlag: der Blitz ist noch zu sehen
];
const bereit = p => p.waitForFunction('window.VK && VK.bereit', null, { timeout: 300000 });
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const [store, vp] of Object.entries(GROESSEN).filter(([n]) => !process.env.STORE || n === process.env.STORE)) {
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
