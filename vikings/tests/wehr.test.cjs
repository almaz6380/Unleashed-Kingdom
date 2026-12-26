// Verteidigungen in der Anzeige (seit 26.12., Version 1.4): Shop-Reiter, aufstellen, Fenster mit Werten und Kreis, Ausbau, ausgelöste
// Fallgruben, Kampf mit Stein, Speer, Pech und Falle (Probe-Überfall), Dorf auf der Karte.
// Aufruf: im Repo-Ordner python3 -m http.server 8766, dann NODE_PATH=$(npm root -g) node vikings/tests/wehr.test.cjs [dorf|kampf|karte|sprachen] (NUR=ru,fr nur diese Sprachen)
const { chromium } = require('playwright');
const B = 'http://localhost:8766/vikings/', BILD = __dirname + '/screenshots/';
let fehler = 0; const ok = (b, t) => { console.log((b ? '  ✓ ' : '  ✗ ') + t); if (!b) fehler++; };
(async () => {
  const br = await chromium.launch(), seite = [];
  const neu = async () => { const c = await br.newContext({ viewport: { width: 640, height: 360 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await c.addInitScript(() => { try { localStorage.setItem('vk_server', 'lokal'); localStorage.setItem('vk_hinweisApp', '1'); localStorage.setItem('vk_tipps', 'aus'); } catch (_) {} });
    const p = await c.newPage(); p.on('pageerror', e => seite.push(String(e)));
    const los = async q => { await p.goto(B + 'dorf.html?grafik=sparsam&still' + q, { waitUntil: 'commit', timeout: 90000 }); await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 120000 }); await p.waitForTimeout(600); };
    const kampf = async q => { await p.goto(B + 'index.html?grafik=sparsam&still' + q, { waitUntil: 'commit', timeout: 90000 }); await p.waitForFunction('window.VK && VK.bereit', null, { timeout: 120000 }); };
    return { p, los, kampf, klick: s => p.evaluate(s => document.querySelector(s).click(), s), text: () => p.evaluate(() => document.getElementById('fensterInhalt').textContent),
      passt: () => p.evaluate(() => { const k = document.getElementById('fensterInhalt'); return k.scrollHeight <= k.clientHeight + 1 && k.getBoundingClientRect().bottom <= innerHeight; }) }; };
  // Dorf mit Langhaus 5, viel im Lager, je Art ein Stück außer Fallgruben
  const setze = (p, mit) => p.evaluate(mit => { const s = JSON.parse(JSON.stringify(VD.dorf)); Object.assign(s.stufe, { langhaus: 5, holzfaeller: 3, lehmgrube: 3, eisenmine: 3, vorratshaus: 5, trainingsplatz: 3 }); s.wild.liste = []; s.bau = null; s.neben = []; s.orte = s.orte.filter(o => o.art === 'langhaus'); s.raubzuege = 3; for (let n = 1; n < 9; n++) s.karte.runen[n] = 1; s.arbeiter2 = s.arbeiter3 = true;
    Object.assign(s.roh, { holz: 9000, lehm: 9000, eisen: 9000, gold: 3000 }); s.orte.push({ id: 'vorratshaus1', art: 'vorratshaus', x: 14, z: -14, r: 0 });
    if (mit) { Object.assign(s.stufe, { katapult: 4, speerschleuder: 4, pechkessel: 4, falle: 4 }); s.orte.push({ id: 'katapult1', art: 'katapult', x: 0.5, z: 4.5, r: 0 }, { id: 'speerschleuder1', art: 'speerschleuder', x: -9.5, z: 5.5, r: 0 }, { id: 'pechkessel1', art: 'pechkessel', x: 9, z: 6, r: 0 });
      [[-14.5, 11.5], [-6.5, 12.5], [2.5, 12.5], [10.5, 12.5]].forEach(([x, z], i) => s.orte.push({ id: 'falle' + (i + 1), art: 'falle', x, z, r: 0 })); }
    VD.server.ersetze(s); }, mit);
  const teile = { async dorf() {
    const { p, los, klick, text, passt } = await neu(); await los('&neu'); await setze(p, false); await los('&neigung=48&abstand=48');
    await p.evaluate(() => VD.zeigeShop('wehr')); await p.waitForTimeout(500); ok((await p.$$('[data-bau]')).length === 4, 'Shop, Reiter „Verteidigung“: vier Karten');
    ok(await passt(), 'passt bei 640 × 360 ohne Rollen'); ok(await p.evaluate(() => [...document.querySelectorAll('.ware img')].every(i => i.naturalWidth > 0)), 'alle Bilder da'); await p.screenshot({ path: BILD + '80-wehr-shop.png' });
    ok(await p.evaluate(() => { const b = [...document.querySelectorAll('.reiter button')].map(k => k.getBoundingClientRect()); return b.length === 5 && b.every((r, i) => r.left >= 0 && r.right <= innerWidth && (!i || r.left >= b[i - 1].right - 1)); }), 'fünf Reiter nebeneinander im Bild');
    await klick('[data-bau="katapult"]'); await p.waitForTimeout(700); ok(await p.evaluate(() => VD.setz()?.art === 'katapult' && VD.kreis()), 'Katapult zum Setzen bereit, Kreis für die Reichweite an'); await p.evaluate(() => VD.setzFertig()); await p.waitForTimeout(400);
    ok(await p.evaluate(() => VD.dorf.orte.some(o => o.art === 'katapult') && !VD.kreis()), 'Katapult steht, Kreis wieder aus');
    await setze(p, true); await los('&neigung=48&abstand=44'); await p.evaluate(() => VD.zeigeFenster('katapult1')); await p.waitForTimeout(400);
    ok(/Jetzt/.test(await text()) && /Nach dem Ausbau/.test(await text()) && /26 m/.test(await text()), 'Fenster: Werte jetzt und nach dem Ausbau, Reichweite'); ok(await p.evaluate(() => document.querySelectorAll('#fensterInhalt .kosten span').length >= 3), 'Kosten des Ausbaus stehen da'); ok(await passt(), 'Fenster passt ohne Rollen'); ok(await p.evaluate(() => VD.kreis()), 'Kreis zeigt die Reichweite'); for (const id of ['speerschleuder1', 'pechkessel1', 'falle4', 'falle1', 'katapult1']) { await p.evaluate(id => VD.zeigeFenster(id), id); await p.waitForTimeout(150); ok(await p.evaluate(id => { const k = document.getElementById('fensterInhalt').getBoundingClientRect(), b = VD.bildpunkt(id); return b.x > 0 && b.x < innerWidth && (b.x < k.left - 15 || b.x > k.right + 15); }, id), id + ' steht frei neben dem Fenster'); } await p.screenshot({ path: BILD + '81-wehr-fenster.png' });
    await klick('#fBauen'); await p.waitForTimeout(200); ok(await p.evaluate(() => VD.dorf.bau?.geb === 'katapult'), 'Ausbau läuft'); await klick('#fZu'); ok(await p.evaluate(() => !VD.kreis()), 'Schließen nimmt den Kreis weg'); await p.waitForTimeout(300); await p.screenshot({ path: BILD + '82-wehr-dorf.png' });
    // ausgelöst und wieder scharf
    await p.evaluate(() => { const s = VD.server.liesStand(); for (const o of s.orte) if (o.id === 'falle2' || o.id === 'falle3') o.aus = true; VD.server.ersetze(s); VD.nimm(s); }); await p.waitForTimeout(500);
    ok(await p.evaluate(() => [...document.querySelectorAll('#schilder .schild')].filter(e => /Ausgelöst/.test(e.textContent)).length) === 2, 'zwei Schilder „Ausgelöst“'); await p.screenshot({ path: BILD + '83-wehr-ausgeloest.png' });
    const h = await p.evaluate(() => VD.dorf.roh.holz); await p.evaluate(() => VD.zeigeFenster('falle2')); await p.waitForTimeout(200); ok(/Ausgelöst/.test(await text()) && await passt(), 'Fallgrube: Hinweis „Ausgelöst“, passt ohne Rollen'); await p.screenshot({ path: BILD + '84-wehr-falle.png' }); await klick('#fScharf'); await p.waitForTimeout(300);
    const n = await p.evaluate(() => [VD.dorf.orte.filter(o => o.aus).length, VD.dorf.roh.holz]); ok(n[0] === 0 && Math.round(h - n[1]) >= 118 && h - n[1] <= 121, 'ein Tipp macht beide scharf, 120 Holz bezahlt (' + Math.round(h - n[1]) + ')');
    ok(await p.evaluate(() => VD.stand.fehlend.length === 0), 'alle Modelle geladen');
  }, async kampf() {
    const { p, los, kampf } = await neu(); await los('&neu'); await setze(p, true); await kampf('&ziel=probe&seed=5&auto=klug&dorf&start'); await p.waitForFunction(() => VK.app.läuft, null, { timeout: 60000 });
    ok(await p.evaluate(() => VK.app.r.bauten.every((b, i) => b.typ !== 'falle' || !VK.app.bauBild[i].haus.visible)), 'Fallgruben sind am Anfang unsichtbar'); ok(await p.evaluate(() => VK.app.r.bauten.every((b, i) => !VK.BAUTEN[b.typ].wehr || VK.app.bauBild[i].modell)), 'alle Verteidigungen mit Modell');
    // eine Fallgrube unter den ersten Krieger legen, sonst hängt es vom Weg der Truppe ab
    await p.waitForFunction(() => { const g = VK.app.r.figuren.find(f => f.team === 0), b = VK.app.r.bauten.find((b, i) => b.typ === 'falle'); if (!g || !b) return false; b.x = g.x; b.z = g.z; const i = VK.app.r.bauten.indexOf(b); VK.app.bauBild[i].grp.position.set(b.x, 0, b.z); return true; }, null, { timeout: 60000, polling: 100 });
    let bild = 0; const bis = Date.now() + 100000;
    while (Date.now() < bis) { const s = await p.evaluate(() => ({ s: VK.app.wehrSchuesse, f: VK.app.fallen, e: VK.app.r.fertig })); if (s.s >= 3 && s.f && !bild) { bild = 1; await p.screenshot({ path: BILD + '85-wehr-kampf.png' }); break; } if (s.e) break; await p.waitForTimeout(150); }
    const e = await p.evaluate(() => ({ s: VK.app.wehrSchuesse, f: VK.app.fallen, sicht: VK.app.r.bauten.filter((b, i) => b.typ === 'falle' && VK.app.bauBild[i].haus.visible).length })); ok(e.s >= 3, `die Verteidigungen schießen (${e.s})`); ok(e.f >= 1 && e.sicht === e.f, `Fallgrube schnappt zu und wird sichtbar (${e.f})`);
  }, async sprachen() {   // Shop-Reiter und Fenster in allen Sprachen bei 640 × 360 ohne Rollen
    const L = ['ar', 'en', 'es', 'fr', 'hi', 'id', 'it', 'ja', 'ko', 'nl', 'pl', 'pt', 'ru', 'sv', 'th', 'tr', 'uk', 'vi', 'zh-Hans', 'zh-Hant'].filter(l => !process.env.NUR || process.env.NUR.split(',').includes(l)), eine = async l => { const { p, los, passt } = l, zu = [];
      await los('&neu'); await setze(p, true); await p.evaluate(() => { const s = VD.server.liesStand(); s.orte.find(o => o.id === 'falle2').aus = true; s.roh.holz = 10; VD.server.ersetze(s); });
      while (L.length) { const sp = L.shift(), eng = []; await los('&ohne=modelle&sprache=' + sp); await p.evaluate(() => VD.zeigeShop('wehr')); await p.waitForTimeout(250);
        const r = await p.evaluate(() => { const b = [...document.querySelectorAll('.reiter button')].map(k => k.getBoundingClientRect()); return b.length === 5 && b.every((r, i) => r.left >= 0 && r.right <= innerWidth && (!i || r.left >= b[i - 1].right - 1)) && Math.max(...b.map(r => r.top)) - Math.min(...b.map(r => r.top)) < 4 && [...document.querySelectorAll('.reiter button')].every(k => k.scrollWidth <= k.clientWidth + 1); }); if (!r) eng.push('Reiter'); if (!await passt()) eng.push('Shop');
        if (['ru', 'fr', 'ar'].includes(sp)) await p.screenshot({ path: BILD + '87-wehr-shop-' + sp + '.png' });
        for (const id of ['katapult1', 'speerschleuder1', 'pechkessel1', 'falle1', 'falle2']) { await p.evaluate(id => VD.zeigeFenster(id), id); await p.waitForTimeout(60); if (!await passt()) { eng.push(id); await p.screenshot({ path: BILD + '88-wehr-eng-' + sp + '-' + id + '.png' }); } }
        ok(!eng.length, sp + ': alles passt ohne Rollen ' + eng.join()); } };
    await Promise.all([eine(await neu()), eine(await neu())]);
  }, async karte() {
    const { p, los, kampf } = await neu(); await los('&neu'); await setze(p, false); await kampf('&dorf=6&auto=klug&start&seed=3'); await p.waitForFunction(() => VK.app.läuft, null, { timeout: 60000 });
    ok(await p.evaluate(() => VK.app.r.bauten.some((b, i) => b.typ === 'speerschleuder' && VK.app.bauBild[i].modell)), 'Dorf 6 auf der Karte: Speerschleuder steht da'); await p.waitForTimeout(1500); await p.screenshot({ path: BILD + '86-wehr-karte.png' });
  } };
  const nur = process.argv.slice(2), L = Object.keys(teile).filter(t => !nur.length || nur.includes(t));
  await Promise.all(L.map(t => teile[t]().catch(e => ok(false, t + ': ' + e.message.split('\n')[0]))));
  ok(!seite.length, 'keine Seiten-Fehler ' + seite.slice(0, 2).join()); await br.close(); console.log(fehler ? `${fehler} Fehler` : 'Verteidigung in Ordnung'); process.exit(fehler ? 1 : 0);
})();
