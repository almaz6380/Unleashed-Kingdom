// Wildwuchs und wachsendes Land (seit 26.12.) auf dem nachgebauten Handy: Baum antippen, fällen, Lohn, Platz frei; Langhaus höher = mehr Land.
// Aufruf: im Repo-Ordner python3 -m http.server 8766, dann NODE_PATH=$(npm root -g) node vikings/tests/wild.test.cjs
const { chromium } = require('playwright');
const B = 'http://localhost:8766/vikings/', BILD = __dirname + '/screenshots/';
let fehler = 0; const ok = (b, t) => { console.log((b ? '  ✓ ' : '  ✗ ') + t); if (!b) fehler++; };
(async () => {
  const br = await chromium.launch(), c = await br.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await c.addInitScript(() => { try { localStorage.setItem('vk_server', 'lokal'); localStorage.setItem('vk_hinweisApp', '1'); localStorage.setItem('vk_tipps', 'aus'); } catch (_) {} });
  const p = await c.newPage(), seite = []; p.on('pageerror', e => seite.push(String(e)));
  const los = async q => { await p.goto(B + 'dorf.html?grafik=sparsam&still' + q); await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 120000 }); await p.waitForTimeout(800); };
  await los('&neu');
  const stand = () => p.evaluate(() => { const s = VD.server.liesStand(); return s && { wild: s.wild?.liste ?? [], roh: s.roh, lh: s.stufe.langhaus }; });
  await p.evaluate(() => { const s = JSON.parse(JSON.stringify(VD.dorf)); s.roh = { holz: 100, lehm: 100, eisen: 100, gold: 50 }; s.wild.liste = [{ id: 'wild1', art: 'kiefer', x: -10, z: 8, r: 0 }, { id: 'wild2', art: 'felsen', x: 14, z: 5, r: 0 }]; VD.server.ersetze(s); });
  await los('&neigung=60&abstand=62');
  ok((await p.evaluate(() => VD.wild().da)) === 2, 'Baum und Felsen stehen im Dorf');
  await p.screenshot({ path: BILD + '70-wild.png' });
  const tipp = async (x, z) => { const q = await p.evaluate(([x, z]) => VD.weltZuBild(x, 0.5, z), [x, z]); await p.mouse.click(q.x, q.y); await p.waitForTimeout(300); }, knopf = () => p.evaluate(() => document.getElementById('wWeg')?.textContent ?? null);
  await tipp(-10, 8); ok(await knopf() === 'Fällen', 'Baum antippen: Fenster mit „Fällen“');
  await p.screenshot({ path: BILD + '71-faellen.png' });
  const vor = await stand(); await p.evaluate(() => document.getElementById('wWeg').click()); await p.waitForTimeout(300);
  const nach = await stand(); ok(nach.wild.length === 1 && nach.roh.holz >= vor.roh.holz + 40, `gefällt: Baum weg, 40 Holz mehr (${Math.round(vor.roh.holz)} → ${Math.round(nach.roh.holz)})`);
  ok(!(await p.evaluate(() => document.getElementById('fenster').classList.contains('an'))) && (await p.evaluate(() => VD.wild().da)) === 1, 'Fenster zu, im Bild steht nur noch der Felsen');
  // Setzen: wo ein Felsen liegt, geht es nicht; wo der Baum stand, geht es
  const setz = (x, z) => p.evaluate(async ([x, z]) => { if (!VD.setz()) await VD.starteSetzen('runenstein'); VD.bewegeSetz(x, z); return VD.setz(); }, [x, z]);
  ok((await setz(14, 5)).ok === false, 'auf dem Felsen lässt sich nichts bauen'); ok((await setz(-10, 8)).ok === true, 'wo der Baum stand, ist jetzt Platz');
  const aussen = await setz(40, 0); ok(!aussen.ok && /Langhaus/.test(aussen.grund), 'im Wald außerhalb: Hinweis auf das Langhaus');
  await p.evaluate(() => document.getElementById('setzWeg').click());
  await tipp(14, 5); ok(await knopf() === 'Wegräumen', 'Felsen antippen: „Wegräumen“'); await p.evaluate(() => document.getElementById('fZu').click());
  // Langhaus eine Stufe höher: mehr Land, weniger Wald
  const wald0 = await p.evaluate(() => VD.info().baeume);
  await p.evaluate(() => { const s = JSON.parse(JSON.stringify(VD.server.liesStand())); s.stufe.langhaus = 5; VD.server.ersetze(s); VD.nimm(s); }); await p.waitForTimeout(500);
  const wald1 = await p.evaluate(() => VD.info().baeume); ok(wald1 < wald0, `Langhaus Stufe 5: der Wald weicht zurück (${wald0} → ${wald1} Bäume)`); ok((await setz(40, 0)).ok === true, 'dort lässt sich jetzt bauen');
  await p.evaluate(() => document.getElementById('setzWeg').click());
  await p.evaluate(() => VD.zeigeFenster('langhaus1')); ok(/86 × 86 Felder Land/.test(await p.evaluate(() => document.getElementById('fensterInhalt').textContent)) && /92 × 92/.test(await p.evaluate(() => document.getElementById('fensterInhalt').textContent)), 'Langhaus-Fenster nennt das Land jetzt und auf der nächsten Stufe');
  await p.screenshot({ path: BILD + '72-langhaus-land.png' });
  ok(!seite.length, 'keine Seiten-Fehler ' + seite.slice(0, 2).join()); await br.close(); console.log(fehler ? `${fehler} Fehler` : 'Wildwuchs in Ordnung'); process.exit(fehler ? 1 : 0);
})();
