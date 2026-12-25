// Modus „Dorf anpassen“ (seit 22.12.) auf dem nachgebauten Handy: antippen, ziehen, drehen, rückgängig, wegräumen, neuer Schmuck, fertig.
// Aufruf wie die anderen: im Repo-Ordner python3 -m http.server 8766, dann NODE_PATH=$(npm root -g) node vikings/tests/anpassen.test.cjs
const { chromium } = require('playwright');
const B = 'http://localhost:8766/vikings/', BILD = __dirname + '/screenshots/';
let fehler = 0; const ok = (b, t) => { console.log((b ? '  ✓ ' : '  ✗ ') + t); if (!b) fehler++; };
(async () => {
  const br = await chromium.launch(), c = await br.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await c.addInitScript(() => { try { localStorage.setItem('vk_server', 'lokal'); localStorage.setItem('vk_hinweisApp', '1'); } catch (_) {} });
  const p = await c.newPage(), seite = []; p.on('pageerror', e => seite.push(String(e)));
  const los = async () => { await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 240000 }); };
  await p.goto(B + 'dorf.html?neu&grafik=sparsam&still'); await los();
  await p.evaluate(() => { const s = VD.server.liesStand(); s.stufe.holzfaeller = 1; s.roh.gold = 200; s.landMin = 80; s.wild.liste = [];   // Dorf von vor 1.2 mit 80 × 80 Feldern, ohne eigene Bäume
    s.orte.push({ id: 'holzfaeller1', art: 'holzfaeller', x: -14, z: 8, r: 0 }, { id: 'felsen1', art: 'felsen', x: 12, z: 10, r: 0 }); VD.server.ersetze(s); });
  await p.goto(B + 'dorf.html?grafik=sparsam&still&neigung=60&abstand=70'); await los(); await p.waitForTimeout(1000);
  const ort = id => p.evaluate(id => VD.server.liesStand().orte.find(o => o.id === id), id), bild = (x, z) => p.evaluate(([x, z]) => VD.weltZuBild(x, 1, z), [x, z]), klick = s => p.evaluate(s => document.querySelector(s).click(), s);
  const da = () => p.evaluate(() => [...document.querySelectorAll('#setz button')].filter(b => b.offsetWidth).map(b => b.id).join()), tipp = async (x, z) => { const q = await bild(x, z); await p.mouse.click(q.x, q.y); await p.waitForTimeout(300); };
  const h0 = await ort('holzfaeller1'), f0 = await ort('felsen1');
  ok(await p.evaluate(() => { const a = document.getElementById('anpassKnopf').getBoundingClientRect(), b = document.getElementById('raubzug').getBoundingClientRect(); return a.width > 0 && a.bottom <= b.top + 1; }), 'Knopf „Anpassen“ frei über „Raubzug“');
  await p.screenshot({ path: BILD + '67-anpassen-knopf.png' });
  await klick('#anpassKnopf'); ok(await p.evaluate(() => VD.gitter() && !!VD.anpassen()) && await da() === 'apSchmuck,apFertig', 'Modus an: Felder sichtbar, Schmuck und Fertig');
  await tipp(h0.x, h0.z); ok(await p.evaluate(() => VD.setz()?.id) === 'holzfaeller1' && !(await p.evaluate(() => document.getElementById('fenster').classList.contains('an'))), 'Antippen wählt aus, kein Fenster');
  ok(!(await da()).includes('apWeg'), 'Gebäude lassen sich nicht wegräumen');
  let a = await p.evaluate(o => { const m = VD.weltZuBild(o.x, 0, o.z), n = VD.weltZuBild(o.x + 5, 0, o.z + 3); return [m, n]; }, h0);
  await p.mouse.move(a[0].x, a[0].y); await p.mouse.down(); await p.mouse.move((a[0].x + a[1].x) / 2, (a[0].y + a[1].y) / 2); await p.mouse.move(a[1].x, a[1].y); await p.mouse.up(); await p.waitForTimeout(300);
  const h1 = await ort('holzfaeller1'); ok(Math.abs(h1.x - h0.x - 5) <= 1 && Math.abs(h1.z - h0.z - 3) <= 1, `ziehen: bleibt dort, wo man loslässt (${h0.x}/${h0.z} → ${h1.x}/${h1.z})`);
  await p.screenshot({ path: BILD + '68-anpassen.png' });
  await klick('#setzDreh'); ok((await ort('holzfaeller1')).r === (h1.r + 90) % 360, 'drehen gilt sofort');
  await tipp(f0.x, f0.z); ok(await p.evaluate(() => VD.setz()?.id) === 'felsen1' && (await da()).includes('apWeg'), 'direkt das nächste antippen, Schmuck lässt sich wegräumen');
  // auf ein Gebäude ziehen: rot, nichts wird gespeichert, beim Auswählen eines anderen springt es zurück
  a = await p.evaluate(([f, h]) => [VD.weltZuBild(f.x, 0, f.z), VD.weltZuBild(h.x, 0, h.z)], [f0, h1]);
  await p.mouse.move(a[0].x, a[0].y); await p.mouse.down(); await p.mouse.move(a[1].x, a[1].y); await p.mouse.up(); await p.waitForTimeout(200);
  ok(await p.evaluate(() => VD.setz()?.ok === false) && (await ort('felsen1')).x === f0.x, 'kein Platz: rot, nicht gespeichert');
  await klick('#apZurueck'); ok(await p.evaluate(() => !VD.setz()) && (await ort('felsen1')).x === f0.x, 'Rückgängig bei Rot: zurück an den alten Platz');
  await klick('#apZurueck'); await klick('#apZurueck'); const h2 = await ort('holzfaeller1'); ok(h2.x === h0.x && h2.z === h0.z && h2.r === h0.r && !(await da()).includes('apZurueck'), 'zweimal Rückgängig: Holzfällerlager wie am Anfang');
  await tipp(f0.x, f0.z); await klick('#apWeg'); ok(!(await ort('felsen1')), 'Felsen weggeräumt');
  await klick('#apSchmuck'); ok(await p.evaluate(() => !!document.querySelector('[data-bau=brunnen]:not(:disabled)')), 'Schmuck öffnet den Shop'); await klick('[data-bau=brunnen]');
  await p.waitForFunction(() => VD.setz()?.ok); ok(await da() === 'setzDreh,setzOk,setzWeg', 'Neues setzen: Hier bauen / Abbrechen'); await klick('#setzOk');
  ok(!!(await ort('brunnen1')) && await p.evaluate(() => !!VD.anpassen()) && await da() === 'apSchmuck,apFertig', 'Brunnen steht, weiter im Modus');
  await klick('#apFertig'); ok(await p.evaluate(() => !VD.anpassen() && !VD.gitter() && getComputedStyle(document.getElementById('setz')).display === 'none' && getComputedStyle(document.getElementById('shopKnopf')).display !== 'none'), 'Fertig: alles wieder normal');
  await tipp(h0.x, h0.z); ok(await p.evaluate(() => document.getElementById('fenster').classList.contains('an')), 'danach öffnet Antippen wieder das Fenster');
  // größere Insel (seit 23.12.): zwei Finger schieben die Kamera, am hinteren Rand ist Bauland
  const cdp = await c.newCDPSession(p), z0 = await p.evaluate(() => [VD.kam.ziel.x, VD.kam.ziel.z]), wisch = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 350, y, id: 1 }, { x: 450, y, id: 2 }] });
  await p.evaluate(() => document.getElementById('fZu')?.click()); await wisch('touchStart', 120); for (const y of [150, 190, 230]) await wisch('touchMove', y); await wisch('touchEnd');
  const z1 = await p.evaluate(() => [VD.kam.ziel.x, VD.kam.ziel.z]); ok(z1[1] < z0[1] - 5, `zwei Finger schieben das Dorf (${z0.map(Math.round)} → ${z1.map(Math.round)})`);
  ok(await p.evaluate(() => VD.tu('verschieben', { id: 'holzfaeller1', x: -34, z: -48, r: 0 }) !== null) && (await ort('holzfaeller1')).z < -45, 'Bauland bis weit nach hinten');
  for (const [w, h, s] of [[640, 360, 'de'], [640, 360, 'ru']]) { await p.setViewportSize({ width: w, height: h }); await p.goto(B + 'dorf.html?grafik=sparsam&still&neigung=60&abstand=70&sprache=' + s); await los(); await p.waitForTimeout(500);
    ok(await p.evaluate(() => { const a = document.getElementById('anpassKnopf').getBoundingClientRect(), b = document.getElementById('raubzug').getBoundingClientRect(); return a.bottom <= b.top + 1; }), `${w} × ${h} ${s}: Knopf frei`);
    await klick('#anpassKnopf'); const b = await ort('brunnen1'); await tipp(b.x, b.z); await klick('#setzDreh');
    ok(await p.evaluate(() => { const r = document.getElementById('setz').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && document.querySelectorAll('#setz button').length > 0; }) && (await da()) === 'setzDreh,apWeg,apZurueck,apFertig', `${w} × ${h} ${s}: Leiste passt ins Bild`);
    await p.screenshot({ path: BILD + `69-anpassen-klein-${s}.png` }); }
  ok(!seite.length, 'keine Fehler auf der Seite ' + seite.join(' | ')); await br.close();
  console.log(fehler ? `\n${fehler} Fehler` : '\nAlles grün'); process.exit(fehler ? 1 : 0);
})();
