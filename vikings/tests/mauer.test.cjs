// Mauer in einem Zug setzen, 80 Stücke, neue Startansicht (seit 24.12.).
// Aufruf wie die anderen: Server auf 8766, NODE_PATH=$(npm root -g). Etwa 1 bis 2 Minuten.
const { chromium } = require('playwright');
const B = 'http://localhost:8766/vikings/dorf.html'; let schlecht = 0;
const ok = (b, t) => { console.log((b ? '  ✓ ' : '  ✗ ') + t); if (!b) schlecht++; };
(async () => {
  const br = await chromium.launch(), ctx = await br.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, serviceWorkers: 'block' }), p = await ctx.newPage(), fehler = [];
  p.on('pageerror', e => fehler.push(e.message)); await p.addInitScript(() => localStorage.setItem('vk_server', 'lokal'));
  const los = () => p.waitForFunction('window.VD && VD.bereit', null, { timeout: 120000 });
  const oeffne = async () => { await p.goto(B + '?grafik=sparsam'); await los(); };
  await p.goto(B + '?neu&grafik=sparsam'); await los();
  // Spielstand mit nur dem Langhaus und so vielen Mauerstücken in Reihen
  const bereite = (mauer, stufe, holz) => p.evaluate(async ([mauer, stufe, holz]) => {
    const P = await import('./js/dorfplan.js'), d = JSON.parse(localStorage.getItem('vk_dorf') ?? 'null') ?? structuredClone(VD.dorf);
    d.orte = P.startOrte(); d.stufe.langhaus = Math.max(1, stufe); d.stufe.palisade = stufe; d.roh.holz = holz;
    for (let z = -53; z <= 21; z += 4) for (let x = -36; x <= 36; x += 6) { if (P.anzahl(d.orte, 'palisade') >= mauer) break;
      const o = P.rasterOrt({ id: P.neueId(d.orte, 'palisade'), art: 'palisade', x, z, r: 0 }); if (P.passt(d.orte, o).ok) d.orte.push(o); }
    localStorage.setItem('vk_dorf', JSON.stringify(d)); }, [mauer, stufe, holz]);
  const zahl = () => p.evaluate(() => VD.dorf.orte.filter(o => o.art === 'palisade').length), klick = s => p.evaluate(s => document.querySelector(s).click(), s);
  const bereit = () => p.waitForFunction(() => VD.setz()?.ok, null, { timeout: 15000 }).then(() => true, () => false);
  const neu = () => p.evaluate(() => { VD.starteSetzen('palisade'); }), ruhe = () => p.evaluate(() => VD.setz() === null);

  console.log('Ansicht beim Öffnen'); await bereite(0, 1, 500); await oeffne();
  const k = await p.evaluate(() => ({ a: VD.kam.abstand, z: VD.kam.ziel.z }));
  ok(k.a <= 55 && Math.abs(k.z + 12) < 4, `näher dran, Langhaus in der Mitte (Abstand ${k.a.toFixed(0)}, vorher 80)`);

  console.log('Mauer in einem Zug'); await neu(); await bereit(); await p.evaluate(() => VD.bewegeSetz(-20, 8)); await bereit();
  for (let i = 0; i < 4; i++) { await klick('#setzOk'); ok(await bereit() && await zahl() === i + 1, `Stück ${i + 1} steht, das nächste liegt bereit`); }
  const reihe = await p.evaluate(() => VD.dorf.orte.filter(o => o.art === 'palisade').map(o => [o.x, o.z]));
  ok(reihe.every((o, i) => !i || (o[0] - reihe[i - 1][0] === 6 && o[1] === reihe[0][1])), 'lückenlos in einer Reihe');
  await klick('#setzDreh'); await p.evaluate(() => { const o = VD.setz(); VD.bewegeSetz(o.x - 3, o.z - 3); }); await bereit();
  const e = await p.evaluate(() => VD.setz()); await klick('#setzOk'); await bereit(); const n = await p.evaluate(() => VD.setz());
  ok(n.r % 180 === 90 && n.x === e.x && Math.abs(n.z - e.z) === 6, 'nach dem Drehen geht es in der neuen Richtung weiter');
  await p.screenshot({ path: __dirname + '/screenshots/74-mauer-zug.png' });
  for (let i = 0; i < 5; i++) { await klick('#setzOk'); await bereit(); }
  const b = await p.evaluate(() => { const o = VD.setz(); return VD.weltZuBild(o.x, 0, o.z); }); ok(b.x > 60 && b.x < 784 && b.y > 40 && b.y < 330, `auch nach langer Reihe liegt das nächste Stück im Bild (${b.x | 0}, ${b.y | 0})`);
  const vor = await zahl(); await klick('#setzWeg'); ok(await ruhe() && await zahl() === vor, 'Abbrechen beendet den Zug, die Stücke bleiben');

  console.log('Schluss, wenn Holz oder Stücke zu Ende sind');
  await bereite(0, 1, 50); await oeffne(); await neu(); await bereit(); await klick('#setzOk'); await bereit(); await klick('#setzOk'); await p.waitForTimeout(500);
  ok(await zahl() === 2 && await ruhe(), 'Holz für zwei: nach dem zweiten ist Schluss');
  await bereite(59, 1, 500); await oeffne(); await neu(); await bereit(); await klick('#setzOk'); await p.waitForTimeout(500);
  ok(await zahl() === 60 && await ruhe(), `Stufe 1: bei 60 ist Schluss (${await zahl()})`);
  await bereite(80, 4, 500); await oeffne(); await p.waitForTimeout(2000);
  const i = await p.evaluate(() => ({ d: VD.stand.dreiecke, t: VD.info().texturMB }));
  ok(await zahl() === 80 && i.d < 1100000 && i.t < 300, `Stufe 4: ${await zahl()} Stücke, ${Math.round(i.d / 1000)}.000 Flächen im Dorf, ${i.t} MB`);

  console.log('Jedes Stück einzeln verbessern');
  await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('vk_dorf')); d.stufe.langhaus = 4; d.stufe.vorratshaus = 4; d.stufe.palisade = 1; d.roh = { holz: 900, lehm: 900, eisen: 900, gold: 20 }; delete d.bau;
    d.orte = d.orte.filter(o => o.art !== 'palisade'); for (const x of [-15, -9, -3, 3]) d.orte.push({ id: 'palisade' + x, art: 'palisade', x, z: 5, r: 0 }); localStorage.setItem('vk_dorf', JSON.stringify(d)); }); await oeffne();
  const st = () => p.evaluate(() => VD.dorf.orte.filter(o => o.art === 'palisade').map(o => o.s).join());
  await p.evaluate(() => VD.zeigeFenster('palisade-9')); await p.waitForSelector('#fBauen'); await p.screenshot({ path: __dirname + '/screenshots/75-mauerstueck.png' });
  const satz = await p.evaluate(() => document.getElementById('fensterInhalt').textContent); ok(/^Mauerstück/.test(satz) && !/Sek|Min/.test(satz), 'Fenster heißt „Mauerstück“, ohne Bauzeit');
  await klick('#fBauen'); await p.waitForTimeout(300); ok(await st() === '1,2,1,1' && await p.evaluate(() => document.getElementById('fenster').classList.contains('an') && !VD.dorf.bau), `nur dieses Stück ist gestiegen (${await st()}), das Fenster bleibt offen`);
  await klick('#fBauen'); await klick('#fBauen'); await p.waitForTimeout(300); ok(await st() === '1,4,1,1', `gleich weiter bis Stufe 4 (${await st()})`);
  await klick('#fZu'); await p.waitForFunction(() => { const s = id => VD.objekte.get(id)?.si; return s('palisade-9') === 3 && s('palisade-3') === 0; }, null, { timeout: 20000 }).then(() => ok(true, 'im Dorf sieht man den Unterschied'), () => ok(false, 'im Dorf sieht man den Unterschied'));
  await p.waitForTimeout(1500); await p.screenshot({ path: __dirname + '/screenshots/76-mauer-einzeln.png' });
  ok(!fehler.length, 'keine Fehler ' + fehler.join('; '));
  await br.close(); console.log(schlecht ? `\n${schlecht} Fehler` : '\nAlles grün'); process.exit(schlecht ? 1 : 0);
})();
