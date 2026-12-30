// Prüft die Einführung für Neue im simulierten Handy (seit 11.12.; js/einfuehrung.js, js/tipp.js, tipp.css).
// Vorher im Repo-Ordner starten:  python3 -m http.server 8766
// Aufruf:  node vikings/tests/einfuehrung.test.cjs   (etwa 5 Minuten)
// Der Server rechnet hier im Handy mit (vk_server = 'lokal'). Tipps sind in Prüfungen sonst aus (navigator.webdriver);
// vk_tippsPruefung = '1' schaltet sie hier ein.
const { chromium } = require('playwright');
const path = require('path');
const B = (process.env.VK_URL || 'http://localhost:8766/vikings/index.html').replace(/index\.html.*$/, '');
const SHOTS = path.join(__dirname, 'screenshots');
let fehler = 0; const ok = (bed, text) => { console.log((bed ? '  ✓ ' : '  ✗ ') + text); if (!bed) fehler++; };

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const kontext = async (mitTipps = true, stand = null) => { const c = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 });
    c.setDefaultTimeout(120000); c.setDefaultNavigationTimeout(240000);
    await c.addInitScript(([t, st]) => { try { localStorage.setItem('vk_server', 'lokal'); localStorage.setItem('vk_hinweisApp', '1'); if (t) localStorage.setItem('vk_tippsPruefung', '1');
      if (st && !sessionStorage.getItem('gesetzt')) { sessionStorage.setItem('gesetzt', '1'); localStorage.setItem('vk_dorf', JSON.stringify(st)); } } catch (_) {} }, [mitTipps, stand]);
    const p = await c.newPage(); p.fehler = []; p.on('pageerror', e => p.fehler.push(e.message)); p.on('console', m => { if (m.type() === 'error') p.fehler.push(m.text()); }); return p; };
  const dorfOeffnen = async p => { await p.goto(B + 'dorf.html?grafik=sparsam'); await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 240000 }); };
  const warte = (p, f, arg, ms = 30000) => p.waitForFunction(f, arg, { timeout: ms }).then(() => true).catch(() => false);
  const tipp = (p, w = 'VD') => p.evaluate(w => window[w].tipp()?.id ?? null, w);
  const bild = (p, name) => p.screenshot({ path: path.join(SHOTS, name + '.png'), timeout: 90000 });
  const sichtbar = (p, sel) => p.evaluate(sel => { const e = document.querySelector(sel); return !!e && getComputedStyle(e).display !== 'none'; }, sel);
  // Lage: Rahmen liegt rund um das Ziel, die Blase verdeckt weder Ziel noch Krieger-Karten und passt auf den Bildschirm
  const lage = async (p, name, w = 'VD') => { await p.waitForTimeout(700);
    const r = await p.evaluate(w => { const q = e => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, o: r.top, u: r.bottom }; }, t = window[w].tipp(), b = q(document.getElementById('tipp')), z = q(document.getElementById('zeiger'));
      const schnitt = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.u, b.u) - Math.max(a.o, b.o) > 1;
      const k = typeof t?.ziel === 'string' ? q(document.querySelector(t.ziel)) : null;
      return { rahmen: !k || (z.l < k.l && z.r > k.r && z.o < k.o && z.u > k.u && z.r - z.l < k.r - k.l + 16 && z.u - z.o < k.u - k.o + 16), ziel: !t?.ziel || !schnitt(b, z),
        karten: ![...document.querySelectorAll('#aufstellung [data-k], #karten > *, #baut')].some(e => schnitt(b, q(e))), passt: b.l >= 0 && b.o >= 0 && b.r <= innerWidth && b.u <= innerHeight, b }; }, w);
    ok(r.rahmen && r.ziel && r.karten && r.passt, `${name}: Rahmen passt, Blase verdeckt weder Ziel noch Krieger${r.rahmen && r.ziel && r.karten && r.passt ? '' : ' ' + JSON.stringify(r)}`); };
  const ohneFehler = (p, text) => ok(p.fehler.length === 0, text + (p.fehler.length ? ': ' + p.fehler[0] : ''));

  console.log('Neues Dorf: Schritt für Schritt');
  let p = await kontext(); await dorfOeffnen(p);
  ok(await warte(p, () => document.querySelector('#fenster.an h2')?.textContent === 'Willkommen, Jarl!'), 'neues Dorf: Fenster „Willkommen, Jarl!“ mit Bild des Anführers');
  ok(await p.evaluate(() => !!document.querySelector('#fenster.an img.tippBild') && !!document.getElementById('tAus')), 'mit „Los geht’s“ und „Ohne Tipps spielen“');
  await bild(p, '54-tipp-willkommen');
  await p.click('#fZu');
  // seit Regeln 12: zuerst der Raubzug nach Moosbucht (js/mehr.js ersterRaubzug); wer den Tipp wegtippt, baut wie bisher zuerst
  ok(await warte(p, () => VD.tipp()?.id === 'ersterZug') && await p.evaluate(() => !document.getElementById('raubzug').classList.contains('gesperrt')), 'danach: Zeiger auf „Raubzug“, der ohne Vorratshaus frei ist');
  await lage(p, 'Erster Raubzug', 'VD'); await bild(p, '119-tipp-erster-raubzug');
  await p.click('#tipp .tZu');
  ok(await warte(p, () => VD.tipp()?.id === 'bauen'), 'weggetippt: Tipp „Bauen“');
  ok(await sichtbar(p, '#tipp.an') && await sichtbar(p, '#zeiger.an'), 'Sprechblase und Zeiger sind zu sehen');
  { const z = await p.evaluate(() => { const a = document.getElementById('zeiger').getBoundingClientRect(), b = document.getElementById('shopKnopf').getBoundingClientRect();
      return Math.hypot(a.x + a.width / 2 - (b.x + b.width / 2), a.y + a.height / 2 - (b.y + b.height / 2)); });
    ok(z < 4, `der Zeiger sitzt auf dem Shop-Knopf (${z.toFixed(1)} px daneben)`); }
  { const r = await p.evaluate(() => { const r = document.getElementById('tipp').getBoundingClientRect(); return { l: r.left, r: r.right, o: r.top, u: r.bottom }; });
    ok(r.l >= 0 && r.r <= 844 && r.o >= 0 && r.u <= 390, 'die Sprechblase passt ganz auf den Bildschirm'); }
  await lage(p, 'Bauen', 'VD'); await bild(p, '55-tipp-bauen');
  // Tipps sperren nichts: unter der Blase lässt sich weiter tippen
  ok(await p.evaluate(() => getComputedStyle(document.getElementById('tipp')).pointerEvents === 'none' && getComputedStyle(document.getElementById('zeiger')).pointerEvents === 'none'), 'Blase und Zeiger fangen keine Tipps ab (nur das ×)');
  await p.click('#shopKnopf'); ok(await warte(p, () => VD.tipp()?.id === 'liste'), 'Shop: Zeiger auf das Holzfällerlager'); await lage(p, 'Bauliste');
  await p.click('[data-bau=holzfaeller]'); ok(await warte(p, () => VD.tipp()?.id === 'setzen'), 'beim Setzen: Tipp „Hier bauen“'); await lage(p, 'Setzen');
  await p.waitForTimeout(800); await p.click('#setzOk'); ok(await warte(p, () => VD.tipp()?.id === 'bauzeit'), 'Bau läuft: Tipp zur Bauzeit'); await lage(p, 'Bauzeit');
  await p.evaluate(() => VD.spule(20 * 60000)); ok(await warte(p, () => VD.tipp()?.id === 'lohn'), 'Holzfällerlager fertig: Zeiger auf „abholen“');
  await lage(p, 'abholen', 'VD'); await bild(p, '56-tipp-lohn');
  await p.click('[data-lohn=holzfaeller]'); ok(await warte(p, () => VD.tipp()?.id === 'bauen' && document.querySelector('#tipp').textContent.includes('Lehmgrube')), 'Lohn abgeholt: als Nächstes die Lehmgrube');
  // ×: dieser Tipp bleibt weg
  await p.click('#tipp .tZu'); ok(await warte(p, () => VD.tipp()?.id !== 'bauen') && await p.evaluate(() => JSON.parse(localStorage.getItem('vk_tippsGesehen')).includes('bauen')), '× schließt den Tipp, er bleibt weg');
  await p.click('#shopKnopf'); await p.click('[data-bau=lehmgrube]'); await p.waitForTimeout(800); await p.click('#setzOk');
  ok(await warte(p, () => VD.tipp()?.id === 'sammeln'), 'Holzfällerlager hat gesammelt: Zeiger auf das Gebäude');
  { const z = await p.evaluate(() => { const a = document.getElementById('zeiger').getBoundingClientRect(), o = VD.dorf.orte.find(q => q.art === 'holzfaeller'), b = VD.weltZuBild(o.x, 2.5, o.z);
      return Math.hypot(a.x + a.width / 2 - b.x, a.y + a.height / 2 - b.y); });
    ok(z < 6, `der Zeiger folgt dem Gebäude im Bild (${z.toFixed(1)} px daneben)`); }
  await lage(p, 'Sammeln', 'VD'); await bild(p, '57-tipp-sammeln');
  { const o = await p.evaluate(() => { const o = VD.dorf.orte.find(q => q.art === 'holzfaeller'); return VD.weltZuBild(o.x, 3, o.z); }); await p.mouse.click(o.x, o.y); }
  ok(await warte(p, () => VD.tipp()?.id === 'einsammeln'), 'im Fenster: Zeiger auf „Einsammeln“'); await lage(p, 'Einsammeln');
  await p.click('#fSammeln'); await p.click('#fZu');
  // restliche ersten Schritte direkt im Stand (die Wege dahin sind dieselben)
  await p.evaluate(() => { const s = VD.server.liesStand(); Object.assign(s.stufe, { lehmgrube: 1, eisenmine: 1, vorratshaus: 1 }); s.bau = null; s.schritte = { holzfaeller: true, lehmgrube: true, eisenmine: true, vorratshaus: true };
    for (const [art, x, z] of [['lehmgrube', -14, 8], ['eisenmine', 16, 10], ['vorratshaus', 14, -8]]) if (!s.orte.some(o => o.art === art)) s.orte.push({ id: art + '1', art, x, z, r: 0 });
    VD.server.ersetze(s); VD.nimm(s); });
  ok(await warte(p, () => VD.tipp()?.id === 'raubzug'), 'Vorratshaus steht: Zeiger auf „Raubzug“');
  await lage(p, 'Raubzug', 'VD'); await bild(p, '58-tipp-raubzug');
  await p.click('#raubzug'); ok(await warte(p, () => VD.tipp()?.id === 'karte'), 'auf der Karte: Zeiger auf Moosbucht'); await lage(p, 'Karte');
  ohneFehler(p, 'keine Fehler im Dorf');

  console.log('Erster Raubzug');
  await Promise.all([p.waitForURL(/index\.html\?dorf=1/), p.click('[data-dorf="1"]')]); await p.waitForFunction('window.VK && VK.bereit', null, { timeout: 240000 });
  ok(await warte(p, () => VK.tipp()?.id === 'start', null, 60000), 'Startfenster: Zeiger auf „Raubzug starten“');
  await lage(p, 'Raubzug starten', 'VK'); await bild(p, '59-tipp-start');
  await p.click('#los'); await warte(p, () => VK.app.läuft, null, 120000);
  ok(await warte(p, () => !VK.tipp(), null, 10000), 'vor dem ersten Krieger: keine Blase (die Zeile des Spiels erklärt das Absetzen)');
  { const w = await p.evaluate(() => VK.weltZuBild(-14, 4)); await p.mouse.click(w.x, w.y); }
  ok(await warte(p, () => VK.tipp()?.id === 'halten'), 'nach dem ersten Krieger: „Finger halten“');
  await p.evaluate(() => { VK.app.karte = 'anfuehrer'; }); { const w = await p.evaluate(() => VK.weltZuBild(-14, 6)); await p.mouse.click(w.x, w.y); }
  ok(await warte(p, () => VK.tipp()?.id === 'schrei'), 'Anführer auf dem Feld: Zeiger auf den Kriegsschrei');
  await lage(p, 'Kriegsschrei', 'VK'); await bild(p, '60-tipp-schrei');
  await p.click('#aufgeben'); ok(await warte(p, () => document.getElementById('ergebnis').classList.contains('an') && !!VK.app.gemeldet, null, 120000), 'Raubzug beendet und verbucht');
  ok(!(await sichtbar(p, '#tipp.an')), 'im Ergebnis keine Blase');
  ohneFehler(p, 'keine Fehler im Raubzug');
  await p.click('#insDorf'); await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 240000 });
  ok(await warte(p, () => document.querySelector('#fenster.an h2')?.textContent === 'Gut gemacht!'), 'zurück im Dorf: einmal „Gut gemacht!“');
  await bild(p, '61-tipp-geschafft');
  await p.click('#fZu'); await p.waitForTimeout(1500);
  // seit Regeln 12: Schonzeit bis Langhaus 3, alle Krieger kommen zurück, also kein Tipp zum Auffüllen (den prüft tests/einfuehrung.test.mjs)
  ok(await p.evaluate(() => { const s = VD.server.liesStand(); return Object.values(s.krieger?.fertig ?? {}).reduce((a, b) => a + b, 0) >= 5 && !s.krieger.reihe.length; }), 'Schonzeit: nach dem ersten Raubzug sind alle Krieger wieder da');
  ok(!(await p.evaluate(() => VD.tipp())) && !(await p.evaluate(() => document.querySelector('#fenster.an'))), 'danach: keine Tipps mehr');
  await dorfOeffnen(p); await p.waitForTimeout(2000);
  ok(!(await p.evaluate(() => VD.tipp())) && !(await p.evaluate(() => document.querySelector('#fenster.an h2')?.textContent)), 'nach neuem Laden: weiterhin Ruhe');
  ohneFehler(p, 'keine Fehler zurück im Dorf'); await p.context().close();

  console.log('Ohne Tipps, alte Dörfer, Prüfungen');
  p = await kontext(); await dorfOeffnen(p);
  ok(await warte(p, () => !!document.getElementById('tAus')), 'neues Dorf: Willkommen');
  await p.click('#tAus'); await p.waitForTimeout(1500);
  ok(!(await p.evaluate(() => VD.tipp())) && await p.evaluate(() => localStorage.getItem('vk_tipps') === 'aus'), '„Ohne Tipps spielen“: keine Blase, gemerkt');
  await p.click('#einst'); ok(await p.evaluate(() => !!document.querySelector('[data-tipps]')), 'Einstellungen: Schalter „Tipps“');
  await Promise.all([p.waitForEvent('load'), p.click('[data-tipps="neu"]')]); await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 240000 });
  ok(await warte(p, () => document.querySelector('#fenster.an h2')?.textContent === 'Willkommen, Jarl!'), '„Nochmal zeigen“: die Einführung beginnt von vorn');
  await p.context().close();
  // altes Dorf mit Raubzügen (z. B. neues Handy ohne gemerkte Tipps): nichts
  p = await kontext(true, { v: 3, zeit: Date.now(), roh: { holz: 700, lehm: 700, eisen: 300, gold: 200 }, stufe: { langhaus: 2, holzfaeller: 1, lehmgrube: 1, eisenmine: 1, vorratshaus: 1, schmiede: 0, trainingsplatz: 0, wachturm: 0, palisade: 0, werft: 0, methalle: 0, kaserne: 0 },
    voll: { holzfaeller: 0, lehmgrube: 0, eisenmine: 0 }, bau: null, raubzuege: 4, karte: { runen: { 1: 3 } } });
  await dorfOeffnen(p); await p.waitForTimeout(3000);
  ok(await p.evaluate(() => document.querySelector('#fenster.an h2')?.textContent) === 'Neu: Krieger ausbauen', 'altes Dorf mit Raubzügen: kein Willkommen, nur einmal „Neu: Krieger ausbauen“ (seit 1.3)'); await bild(p, '61c-neu-krieger');
  await p.click('#fZu'); await p.waitForTimeout(1200); await dorfOeffnen(p); await p.waitForTimeout(2500);
  ok(await warte(p, () => /Fallgruben/.test(document.getElementById('tipp')?.textContent) && !document.querySelector('#fenster.an')), 'danach nur noch der Tipp zu den Fallgruben (seit 1.4)'); await bild(p, '61d-neu-fallgruben');
  await p.click('#tipp .tZu'); await p.waitForTimeout(800); await dorfOeffnen(p); await p.waitForTimeout(2500); ok(!(await p.evaluate(() => VD.tipp())) && !(await p.evaluate(() => document.querySelector('#fenster.an h2')?.textContent)), 'danach auch nach neuem Laden Ruhe');
  await p.context().close();
  // ohne vk_tippsPruefung (alle anderen Prüfungen): aus
  p = await kontext(false); await dorfOeffnen(p); await p.waitForTimeout(3000);
  ok(!(await p.evaluate(() => VD.tipp())) && !(await p.evaluate(() => document.querySelector('#fenster.an h2')?.textContent)), 'in den übrigen Prüfungen bleiben Tipps aus');
  await p.context().close();

  await browser.close();
  console.log(fehler ? `\n${fehler} Fehler` : '\nAlles grün');
  process.exit(fehler ? 1 : 0);
})();
