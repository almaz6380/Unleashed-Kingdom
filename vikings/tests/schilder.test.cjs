// Schilder über den Häusern: scharf (HTML), richtig platziert, antippbar. Dazu die Anzeige der freien Bauarbeiter (seit 24.12.).
// Aufruf wie die anderen: Server auf 8766, NODE_PATH=$(npm root -g). Etwa 1 Minute.
const { chromium } = require('playwright');
const B = 'http://localhost:8766/vikings/dorf.html'; let schlecht = 0;
const ok = (b, t) => { console.log((b ? '  ✓ ' : '  ✗ ') + t); if (!b) schlecht++; };
(async () => {
  const br = await chromium.launch(), ctx = await br.newContext({ viewport: { width: 932, height: 430 }, deviceScaleFactor: 3, serviceWorkers: 'block' }), p = await ctx.newPage(), fehler = [];
  p.on('pageerror', e => fehler.push(e.message)); await p.addInitScript(() => localStorage.setItem('vk_server', 'lokal'));
  const los = () => p.waitForFunction('window.VD && VD.bereit', null, { timeout: 120000 });
  await p.goto(B + '?neu&grafik=sparsam'); await los();
  await p.evaluate(async () => { const P = await import('./js/dorfplan.js'), d = JSON.parse(localStorage.getItem('vk_dorf') ?? 'null') ?? structuredClone(VD.dorf);
    for (const [a, x, z] of [['holzfaeller', -16, 0], ['lehmgrube', -18, 12], ['vorratshaus', 14, 4]]) { d.orte.push({ ...P.freierPlatz(d.orte, a, x, z), id: a + '1' }); d.stufe[a] = 1; }
    d.stufe.langhaus = 2; d.voll.holzfaeller = 180; d.voll.lehmgrube = 95; d.arbeiter2 = d.arbeiter3 = true; d.roh = { holz: 900, lehm: 900, eisen: 900, gold: 100 }; localStorage.setItem('vk_dorf', JSON.stringify(d)); });
  await p.goto(B + '?grafik=sparsam'); await los(); await p.waitForTimeout(1500);
  const bilder = n => p.evaluate(n => new Promise(r => { const l = () => n-- > 0 ? requestAnimationFrame(l) : r(); l(); }), n);
  // Soll-Lage und Breite wie früher das Bild in der Szene: 8 m breit, 1,6 m über dem Haus
  const lage = () => p.evaluate(() => { const s = [...document.querySelectorAll('.schild')].find(e => /1[89]\d/.test(e.textContent)); if (!s) return null; const r = s.getBoundingClientRect(), ob = VD.objekte.get('holzfaeller1'), h = ob.g.position.y + ob.hoehe + 1.6, m = VD.weltZuBild(ob.ort.x, h, ob.ort.z);
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, b: r.width, mx: m.x, my: m.y, tr: s.style.transform, f: s.style.fontSize, ev: getComputedStyle(s).pointerEvents }; });
  const passt = l => l && Math.hypot(l.x - l.mx, l.y - l.my) < 3 && !/scale/.test(l.tr);
  console.log('Schilder'); let l = await lage(); ok(passt(l), `die 180 steht als echte Schrift über dem Haus (${JSON.stringify(l)})`);
  await p.screenshot({ path: __dirname + '/screenshots/77-schilder-scharf.png' });
  const f1 = parseFloat(l.f); await p.mouse.move(466, 215); await p.mouse.wheel(0, -400); await bilder(4); l = await lage(); ok(passt(l) && parseFloat(l.f) > f1, `näher heran: größer und noch am Platz (${f1} → ${l?.f})`);
  await p.mouse.wheel(0, 700); await bilder(4); l = await lage(); ok(passt(l), 'weiter weg: am Platz');
  const vor = await lage(); await p.mouse.move(vor.x, vor.y); await p.mouse.down(); await p.mouse.move(vor.x + 60, vor.y + 20, { steps: 4 }); await p.mouse.up(); await bilder(4); l = await lage(); ok(passt(l) && Math.abs(l.x - vor.x) > 10 && !(await p.evaluate(() => document.getElementById('fenster').classList.contains('an'))), 'Wischen über das Schild bewegt das Dorf');
  await p.mouse.click(l.x, l.y); ok(await p.waitForFunction(() => /Holzfäller/.test(document.querySelector('#fenster.an h2')?.textContent ?? ''), null, { timeout: 5000 }).then(() => true, () => false), 'Tipp auf das Schild öffnet das Holzfällerlager');
  ok(await p.evaluate(() => { const s = document.querySelector('.schild').getBoundingClientRect(), t = document.elementFromPoint(s.left + s.width / 2, s.top + s.height / 2); return !t.closest('#schilder'); }), 'liegt unter dem Fenster');
  await p.evaluate(() => document.getElementById('fSammeln').click()); await p.waitForTimeout(400); ok(await lage() === null, 'nach dem Einsammeln ist die 180 weg');
  await p.evaluate(() => document.getElementById('fZu').click());

  console.log('Freie Bauarbeiter'); const frei = () => p.evaluate(() => document.getElementById('arbeiterFrei').textContent.trim());
  ok(await frei() === '3/3 frei', `ohne Bau: ${await frei()}`);
  await p.evaluate(() => VD.tu('verbessern', { geb: 'holzfaeller' })); ok(await frei() === '2/3 frei', `ein Bau: ${await frei()}`);
  await p.evaluate(() => { VD.tu('verbessern', { geb: 'lehmgrube' }); VD.tu('verbessern', { geb: 'vorratshaus' }); }); ok(await frei() === '0/3 frei' && await p.evaluate(() => document.getElementById('arbeiterFrei').classList.contains('keiner')), `drei Bauten: ${await frei()}`);
  await p.screenshot({ path: __dirname + '/screenshots/78-bauarbeiter-frei.png' });
  for (const [w, h] of [[640, 360], [844, 390]]) { await p.setViewportSize({ width: w, height: h }); await bilder(3);
    const eng = await p.evaluate(() => { const r = id => document.getElementById(id).getBoundingClientRect(), a = r('arbeiterFrei'); return ['roh', 'einst', 'shopKnopf', 'oben', 'schritte'].filter(i => { const b = r(i); return b.width && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; }); });
    ok(!eng.length, `${w} × ${h}: Anzeige überdeckt nichts ${eng}`); }
  await p.click('#arbeiterFrei'); ok(await p.waitForFunction(() => document.querySelector('.shopFenster [data-reiter=gold].an, .shopFenster [data-reiter=gold][aria-selected=true]') || /Bauarbeiter/.test(document.getElementById('fensterInhalt').textContent), null, { timeout: 5000 }).then(() => true, () => false), 'Tipp darauf öffnet die Bauarbeiter im Shop');
  ok(!fehler.length, 'keine Fehler ' + fehler.join('; '));
  await br.close(); console.log(schlecht ? `\n${schlecht} Fehler` : '\nAlles grün'); process.exit(schlecht ? 1 : 0);
})();
