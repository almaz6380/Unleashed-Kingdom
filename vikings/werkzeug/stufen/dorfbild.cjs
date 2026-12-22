// Ganzes Dorf auf einer Stufe aufnehmen (Server im Repo-Ordner, Port 8791): node dorfbild.cjs <stufe> [''|'ziel=probe&dorf&auto'] <zielordner>
const { chromium } = require('playwright'); const [stufe, raub] = [+process.argv[2], process.argv[3]]; const D = (process.argv[4] || '.') + '/';
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const c = await b.newContext({ viewport: { width: 1280, height: 720 } }); c.setDefaultTimeout(100000); await c.addInitScript(() => localStorage.setItem('vk_server', 'lokal'));
  const p = await c.newPage(); p.on('pageerror', e => console.log(stufe, 'FEHLER', e.message)); p.on('console', m => m.type() === 'error' && console.log(stufe, m.text()));
  p.on('response', r => r.status() >= 400 && console.log(stufe, r.status(), r.url()));
  await p.goto('http://localhost:8791/vikings/js/server.js');
  await p.goto('http://localhost:8791/vikings/dorf.html?still'); await p.waitForFunction('window.VD?.bereit || window.DORF?.bereit || window.VK?.bereit');
  await p.evaluate(async n => { const s = await import('/vikings/js/server.js'), { neuesDorf } = await import('/vikings/js/dorfserver.js'), P = await import('/vikings/js/dorfplan.js'); const st = s.liesStand() ?? neuesDorf(Date.now());
    for (const g in st.stufe) st.stufe[g] = n; for (const art of [...P.ARTEN_GEBAEUDE, 'wachturm', 'tor']) if (!st.orte.some(o => o.art === art)) { const f = P.freierPlatz(st.orte, art, 0, 0); if (f) st.orte.push({ ...f, id: 'z' + art, art }); else console.error('kein Platz ' + art); }
    for (let i = 0; i < 9; i++) { const o = P.rasterOrt({ id: 'pal' + i, art: 'palisade', x: -25 + i * 6, z: 18, r: 0 }); if (P.passt(st.orte, o).ok) st.orte.push(o); } for (const o of st.orte) if (o.art === 'palisade') o.z = Math.min(o.z, 18); st.roh = { holz: 4e4, lehm: 4e4, eisen: 4e4, gold: 4e4 }; s.ersetze(st); }, stufe);
  if (raub) { await p.goto('http://localhost:8791/vikings/index.html?' + raub); await p.waitForFunction('window.VK?.bereit'); await p.evaluate(() => { const g = document.getElementById('los'); g && g.click(); }); await p.waitForTimeout(9000); console.log(await p.evaluate(() => { const i = VK.info(); return JSON.stringify([i.fehlend, i.modelle, i.moeglich]); })); await p.screenshot({ path: D + `raub-${stufe}.jpg`, quality: 80, type: 'jpeg' }); }
  else { await p.goto('http://localhost:8791/vikings/dorf.html?still'); await p.waitForFunction('window.VD?.bereit || window.DORF?.bereit || window.VK?.bereit'); await p.waitForTimeout(8000); await p.screenshot({ path: D + `dorf-${stufe}.jpg`, quality: 80, type: 'jpeg' }); }
  if (!raub) console.log(stufe, await p.evaluate(() => { const i = VD.info(); return JSON.stringify([i.texturMB, i.dreiecke, i.fehlend, i.orte]); }));
  await b.close(); })().catch(e => { console.log(e.message.slice(0, 400)); process.exit(1); });
