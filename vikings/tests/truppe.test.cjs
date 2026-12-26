// Fenster „Truppe“ (seit 26.12.): Raubzug und Dorfwache aufstellen, Dorfwache steht im Dorf, Kampf gegen die eigene Dorfwache (Probe-Überfall).
// Aufruf: im Repo-Ordner python3 -m http.server 8766, dann NODE_PATH=$(npm root -g) node vikings/tests/truppe.test.cjs
const { chromium } = require('playwright');
const B = 'http://localhost:8766/vikings/', BILD = __dirname + '/screenshots/';
let fehler = 0; const ok = (b, t) => { console.log((b ? '  ✓ ' : '  ✗ ') + t); if (!b) fehler++; };
(async () => {
  const br = await chromium.launch(), c = await br.newContext({ viewport: { width: 640, height: 360 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await c.addInitScript(() => { try { localStorage.setItem('vk_server', 'lokal'); localStorage.setItem('vk_hinweisApp', '1'); localStorage.setItem('vk_tipps', 'aus'); } catch (_) {} });
  const p = await c.newPage(), seite = []; p.on('pageerror', e => seite.push(String(e)));
  const los = async q => { await p.goto(B + 'dorf.html?grafik=sparsam&still' + q); await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 120000 }); await p.waitForTimeout(800); };
  await los('&neu');
  await p.evaluate(() => { const s = JSON.parse(JSON.stringify(VD.dorf)); Object.assign(s.stufe, { langhaus: 3, holzfaeller: 2, lehmgrube: 2, eisenmine: 2, vorratshaus: 2, kaserne: 2, trainingsplatz: 2 }); s.wild.liste = [];
    s.orte.push({ id: 'vorratshaus1', art: 'vorratshaus', x: 14, z: -10, r: 0 }, { id: 'kaserne1', art: 'kaserne', x: -16, z: -10, r: 0 }, { id: 'trainingsplatz1', art: 'trainingsplatz', x: -16, z: 8, r: 0 }); VD.server.ersetze(s); });
  await los('&neigung=45&abstand=45');
  const klick = s => p.evaluate(s => document.querySelector(s).click(), s), text = () => p.evaluate(() => document.getElementById('fensterInhalt').textContent), stand = () => p.evaluate(() => { const s = VD.server.liesStand(); return { wache: s.wache ?? null, truppe: s.aufstellung ?? null }; });
  ok(await p.evaluate(() => { const a = document.getElementById('truppeKnopf').getBoundingClientRect(), b = document.getElementById('raubzug').getBoundingClientRect(), h = document.getElementById('anpassKnopf').getBoundingClientRect(); return a.width > 0 && a.right <= b.left && h.bottom <= b.top + 1; }), 'Knopf „Truppe“ frei neben „Raubzug“');
  await p.click('#truppeKnopf'); await p.waitForTimeout(300); ok(/Deine Truppe/.test(await text()), 'Seite Raubzug');
  ok(await p.evaluate(() => { const k = document.getElementById('fensterInhalt'); return k.scrollHeight <= k.clientHeight + 1 && k.getBoundingClientRect().bottom <= innerHeight; }), 'passt bei 640 × 360 ohne Rollen');
  const t0 = JSON.stringify((await stand()).truppe); await klick('[data-k="axt"] [data-m="-1"]'); await p.waitForTimeout(150); ok(JSON.stringify((await stand()).truppe) !== t0, 'Raubzug-Truppe geändert und gespeichert');
  await klick('[data-seite="wache"]'); await p.waitForTimeout(200); ok(/einfache Wachen/.test(await text()) && /0 \/ 8/.test(await text()), 'Dorfwache: noch leer, 8 Plätze auf Langhaus 3');
  await p.screenshot({ path: BILD + '73-truppe-wache-leer.png' });
  for (const k of ['schild', 'schild', 'bogen', 'axt', 'axt', 'bogen']) { await klick(`[data-k="${k}"] [data-m="1"]`); await p.waitForTimeout(60); }
  const w = await stand(); ok(w.wache?.schild === 2 && w.wache?.bogen === 2 && w.wache?.axt === 2, 'zwei Schildträger, zwei Bogenschützen, zwei Axtkämpfer aufgestellt'); ok(await p.evaluate(() => [...document.querySelectorAll('[data-m="1"]')].every(b => b.disabled)), 'alle Plätze voll: kein weiterer Krieger möglich');
  ok(JSON.stringify(w.truppe) !== t0 && !!w.truppe, 'Raubzug-Truppe bleibt unberührt'); await p.screenshot({ path: BILD + '74-truppe-wache.png' });
  await klick('#aFuellen'); await p.waitForTimeout(150); await klick('[data-sofort="reihe"]'); await p.waitForTimeout(150);
  await klick('[data-seite="ausbau"]'); await p.waitForTimeout(150); ok(/Trainingsplatz/.test(await text()), 'Seite Ausbauen mit Gebäuden, die stärker machen'); await klick('[data-werte="kaserne"]'); await p.waitForTimeout(200); ok(/Kaserne/.test(await p.evaluate(() => document.querySelector('#fensterInhalt h2').textContent)), 'Tipp auf einen Wert öffnet das Gebäude'); await klick('#fZu');
  await p.waitForFunction(() => VD.info().wachen > 0, null, { timeout: 60000 }).catch(() => {}); ok((await p.evaluate(() => VD.info().wachen)) === 4, 'die Dorfwache steht im Dorf (sparsam: 4 zu sehen)'); await p.screenshot({ path: BILD + '75-dorfwache-im-dorf.png' });
  // Probe-Überfall auf das eigene Dorf: die Wachen sind die aufgestellten Krieger
  await p.goto(B + 'index.html?ziel=probe&grafik=sparsam&seed=5&still'); await p.waitForFunction('window.VK && VK.bereit', null, { timeout: 120000 }); await klick('#los'); await p.waitForFunction(() => VK.app.läuft, null, { timeout: 60000 }); await p.waitForTimeout(700);
  const feinde = await p.evaluate(() => VK.app.r.figuren.filter(f => f.team === 1).map(f => f.typ).sort().join()); ok(feinde === 'axt,axt,bogen,bogen,schild,schild', 'im Kampf verteidigen genau diese Krieger: ' + feinde);
  await p.screenshot({ path: BILD + '76-kampf-gegen-dorfwache.png' });
  await los(''); await klick('#truppeKnopf'); await klick('[data-seite="wache"]'); await klick('#aStandard'); await p.waitForTimeout(200); ok((await stand()).wache === null, '„Einfache Wachen“ stellt den alten Zustand her');
  ok(!seite.length, 'keine Seiten-Fehler ' + seite.slice(0, 2).join()); await br.close(); console.log(fehler ? `${fehler} Fehler` : 'Truppe in Ordnung'); process.exit(fehler ? 1 : 0);
})();
