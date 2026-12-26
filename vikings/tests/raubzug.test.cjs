// Prüft den Probekampf im simulierten Handy (Playwright, ohne Grafikkarte).
// Vorher im Repo-Ordner starten:  python3 -m http.server 8766
// Aufruf:  node vikings/tests/raubzug.test.cjs
// Ohne Grafikkarte läuft das Spiel langsam. Die Prüfungen warten deshalb auf Ergebnisse statt auf feste Zeiten,
// und ganze Kämpfe laufen beschleunigt (?tempo=) mit einem Computer-Spieler (?auto).
const { chromium } = require('playwright');
const path = require('path');
const URL = process.env.VK_URL || 'http://localhost:8766/vikings/index.html';
const SHOTS = path.join(__dirname, 'screenshots');
let fehler = 0; const ok = (bed, text) => { console.log((bed ? '  ✓ ' : '  ✗ ') + text); if (!bed) fehler++; };

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  // langsamere Testrechner (9.12.: Klick auf „Bauen“ 35 s, auch ohne Änderung): Wartezeiten 2 Minuten statt 30 s
  { const neu = browser.newContext.bind(browser); browser.newContext = async o => { const c = await neu(o); c.setDefaultTimeout(120000); c.setDefaultNavigationTimeout(240000);
    await c.addInitScript(() => { try { localStorage.setItem('vk_server', 'lokal'); } catch (_) {} });   // seit 10.12.: der Server rechnet hier im Handy mit (js/server.js, lokal)
    return c; }; }
  const neu = async (query, groesse = { width: 844, height: 390 }, dsf = 1) => { const ctx = await browser.newContext({ viewport: groesse, deviceScaleFactor: dsf });
    const page = await ctx.newPage(); page.fehler = []; page.on('pageerror', e => page.fehler.push(e.message)); page.on('console', m => { if (m.type() === 'error') page.fehler.push(m.text()); });
    await page.goto(URL + '?' + query + (/grafik=/.test(query) ? '' : '&grafik=hoch')); await page.waitForFunction('window.VK && VK.bereit', null, { timeout: 90000 }); return page; };
  const info = page => page.evaluate(() => VK.info());
  const warte = (page, f, arg, ms = 60000) => page.waitForFunction(f, arg, { timeout: ms }).then(() => true).catch(() => false);
  const bild = (page, name) => page.screenshot({ path: path.join(SHOTS, name + '.png'), timeout: 90000 });
  const punkt = (page, x, z) => page.evaluate(([x, z]) => VK.weltZuBild(x, z), [x, z]);
  const tippe = async (page, x, z) => { const p = await punkt(page, x, z); await page.mouse.click(p.x, p.y); };
  const ohneFehler = (page, text) => ok(page.fehler.length === 0, text + (page.fehler.length ? ': ' + page.fehler[0] : ''));

  console.log('Start');
  let page = await neu('seed=5', undefined, 2);
  const SZ = 11, SZ_Q = 11;      // vor der Palisade auf der Wiese (seit 1.12. darf man überall außerhalb der Palisade absetzen)
  ohneFehler(page, 'keine Fehler beim Laden');
  ok((await page.evaluate(() => VK.fehlend.length)) === 0, 'alle Figuren geladen');
  { await page.waitForFunction('VK.info().boden.bodenBilder === 3', null, { timeout: 60000 }).catch(() => {}); const bo = await page.evaluate(() => VK.info().boden);
    ok(bo.bodenBilder === 3 && bo.fehlend.length === 0 && bo.buesche > 300, `Boden aus den Bildern wie im Dorf, ${bo.buesche} Grasbüschel`); }
  { const i = await page.evaluate(() => VK.info()); ok(i.gebaeudeModelle === i.bauten.length && i.bauten.length > 40 && i.kulisse === 1 && i.baeume >= 40, `Häuser, Palisade, Langschiff und Kiefern aus den Tripo-Modellen (${i.bauten.filter(b => b.typ !== 'palisade').length} Häuser, ${i.bauten.filter(b => b.typ === 'palisade').length} Palisaden-Stücke, ${i.baeume} Bäume)`);
    ok(i.texturMB < 300, `Bilder auf den Oberflächen im Raubzug: ${i.texturMB} MB Grafikspeicher (unter 300)`); }
  ok(await page.isVisible('#start') && await page.isEnabled('#los') && !(await page.isVisible('#karten')), 'Startfenster mit Knopf, Karten noch verborgen');
  await bild(page, '1-start');
  await page.click('#los');
  let i = await info(page);
  ok(i.läuft && await page.isVisible('#karten') && (await page.$$('.kk')).length === 4 && !(await page.isVisible('#start')), 'nach dem Start: vier Karten unten');
  ok(i.vorrat.schild === 2 && i.vorrat.axt === 6 && i.vorrat.anfuehrer === 1 && i.vorrat.bogen === 4, 'Truppe: 2 Schildträger, 6 Axtkämpfer, 1 Anführer, 4 Bogenschützen');
  ok(!(await page.isVisible('#schrei')), 'ohne Anführer kein Kriegsschrei-Knopf');
  ok(await page.evaluate(() => [...document.querySelectorAll('.kk img')].filter(b => b.complete && b.naturalWidth > 0).length) === 4 && await page.textContent('[data-karte=axt] i') === '×6',
    'Karten mit Bild der Figur und Anzahl (×6)');
  { const m = i.moeglich ?? (await info(page)).moeglich, t = await page.textContent('#beuteZeilen');
    ok(m.holz > 0 && m.gold > 0 && t.includes(String(m.holz)) && t.includes(String(m.gold)) && (await page.textContent('#zielName')).length > 0, `oben links: Dorfname und mögliche Beute (${m.holz} Holz, ${m.gold} Gold)`); }

  console.log('Krieger absetzen');
  await page.click('[data-karte=axt]');
  ok((await info(page)).karte === 'axt' && await page.evaluate(() => document.querySelector('[data-karte=axt]').classList.contains('an')), 'Karte wählen: Axtkämpfer ist markiert');
  await tippe(page, 0, -3);
  i = await info(page);
  ok(i.eigene === 0 && i.vorrat.axt === 6 &&  await page.evaluate(() => document.getElementById('hinweis').classList.contains('falsch')), 'Tipp ins Dorf setzt niemanden ab und zeigt einen Hinweis');
  await tippe(page, -2, SZ);
  i = await info(page);
  ok(i.eigene === 1 && i.vorrat.axt === 5 && await page.textContent('[data-karte=axt] i') === '×5', 'Tipp auf die Wiese vor der Palisade setzt einen Axtkämpfer ab, die Karte zählt herunter');
  ok(await page.evaluate(() => { const m = VK.app.r.mauer; return VK.absetzenWelt('axt', m.x0 - 4, -5) && VK.absetzenWelt('axt', 0, m.z0 - 4); }), 'auch links und hinten am Dorf lässt sich absetzen (Angriff von allen Seiten)');
  const p = await punkt(page, 2, SZ); await page.mouse.move(p.x, p.y); await page.mouse.down();
  ok(await warte(page, () => VK.info().eigene >= 4, null, 30000), 'Finger halten setzt mehrere nacheinander ab');
  await page.mouse.up(); const n1 = (await info(page)).eigene; await page.waitForTimeout(700);
  ok((await info(page)).eigene === n1, 'nach dem Loslassen kommt niemand mehr dazu');
  await page.click('[data-karte=bogen]'); await tippe(page, 0, SZ + 1);
  ok((await info(page)).vorrat.bogen === 3, 'andere Karte, anderer Krieger: ein Bogenschütze');
  // Bogenschützin (seit 5.12.): eigene Figur, Bogen links, Bogenschuss aus Mixamo (Standing Draw Arrow)
  ok(await warte(page, () => { const f = VK.app.r.figuren.find(f => f.typ === 'bogen' && f.team === 0), s = f && VK.app.figBild.get(f.id);
    return !!s && s.eigenMat && ['steh', 'lauf', 'schlag1', 'tod'].every(n => s.akt[n]) && /LeftHand$/.test(s.links?.parent.name); }, null, 20000),
    'die Bogenschützin ist die eigene Figur: vier Bewegungen, Bogen in der linken Hand');
  await bild(page, '2-abgesetzt');
  // Axtkämpfer (seit 4.12.): eigene Figur des Users mit fünf Mixamo-Bewegungen und seiner einfachen Axt
  await page.click('[data-karte=axt]'); await tippe(page, 2.5, SZ);
  ok(await warte(page, () => { const f = VK.app.r.figuren.find(f => f.typ === 'axt' && f.team === 0), s = f && VK.app.figBild.get(f.id);
    return !!s && ['steh', 'lauf', 'schlag1', 'schlag2', 'tod'].every(n => s.akt[n]) && s.eigenMat; }, null, 20000), 'der Axtkämpfer ist die eigene Figur des Users mit fünf Bewegungen');
  ok(await page.evaluate(() => { const f = VK.app.r.figuren.find(f => f.typ === 'axt' && f.team === 0), s = VK.app.figBild.get(f.id), w = s.waffe; let n = 0; w?.traverse(o => { if (o.isMesh) n += o.geometry.index.count / 3; });
    return !!w && /RightHand$/.test(w.parent.name) && n > 20000 && n < 40000; }), 'der Axtkämpfer hält seine einfache Axt in der rechten Hand');
  // Schildträger (seit 4.12.): eigene Figur, Axt rechts, Rundschild links (seine Mixamo-Hand hat nur einen Finger-Knochen)
  await page.click('[data-karte=schild]'); await tippe(page, -2.5, SZ);
  ok(await warte(page, () => { const f = VK.app.r.figuren.find(f => f.typ === 'schild' && f.team === 0), s = f && VK.app.figBild.get(f.id);
    return !!s && s.eigenMat && ['steh', 'lauf', 'schlag1', 'schlag2', 'tod'].every(n => s.akt[n]) && /LeftHand$/.test(s.links?.parent.name) && /RightHand$/.test(s.waffe?.parent.name); }, null, 20000),
    'der Schildträger ist die eigene Figur: fünf Bewegungen, Axt rechts, Rundschild links');
  ok(await warte(page, () => { const f = VK.app.r.figuren.find(f => f.typ === 'wache'), s = f && VK.app.figBild.get(f.id);
    return !!s && s.eigenMat && ['steh', 'lauf', 'schlag1', 'schlag2', 'tod'].every(n => s.akt[n]) && /RightHand$/.test(s.waffe?.parent.name); }, null, 20000),
    'die Dorfwachen sind die eigene Figur des Users mit Schwert-Bewegungen und Schwert');

  console.log('Anführer und Kriegsschrei');
  await page.click('[data-karte=anfuehrer]'); await tippe(page, 0, SZ);
  ok(await warte(page, () => getComputedStyle(document.getElementById('schrei')).display !== 'none', null, 10000) && (await info(page)).schreiMoeglich, 'mit dem Anführer erscheint der Kriegsschrei-Knopf');
  ok(await page.evaluate(() => document.querySelector('[data-karte=anfuehrer]').disabled), 'die Anführer-Karte ist verbraucht');
  ok(await warte(page, () => { const f = VK.app.r.anfuehrer(), s = f && VK.app.figBild.get(f.id); return !!s && ['steh', 'lauf', 'schlag1', 'schlag2', 'schrei', 'tod'].every(n => s.akt[n]); }, null, 20000),
    'der Anführer ist die eigene Figur des Users mit allen sechs Bewegungen');
  ok(await page.evaluate(() => { const s = VK.app.figBild.get(VK.app.r.anfuehrer().id), w = s.waffe; let n = 0; w?.traverse(o => { if (o.isMesh) n += o.geometry.index.count / 3; });
    return !!w && w.visible && /RightHand$/.test(w.parent.name) && n > 20000 && n < 40000; }), 'der Anführer hält seine Axt in der rechten Hand (30.000 Flächen)');
  // den Rest der Truppe absetzen und schneller laufen lassen
  await page.evaluate(sz => { const r = VK.app.r; let k = 0; for (const typ of ['schild', 'axt', 'bogen']) while (r.vorrat[typ] > 0) VK.absetzenWelt(typ, -5 + (k++ % 9) * 1.2, sz + (typ === 'bogen' ? 1.2 : -0.6)); VK.app.tempo = 4; }, SZ);
  // gezählt wird, wer abgesetzt wurde; ob einer inzwischen gefallen ist, hängt vom Tempo des Testrechners ab
  ok(await page.evaluate(() => VK.app.r.rest() === 0 && VK.app.r.figuren.filter(f => f.team === 0).length === 13) && (await page.$$('.kk:disabled')).length === 4, 'alle 13 Krieger sind abgesetzt, alle Karten sind leer');
  ok(await warte(page, () => VK.info().zeit > 7, null, 90000), 'die Krieger laufen los');
  await bild(page, '3-anmarsch');
  await page.click('#schrei', { force: true });
  i = await info(page);
  ok(i.schreiAktiv && !i.schreiMoeglich && await page.textContent('#banner') === 'Kriegsschrei!', 'Kriegsschrei ausgelöst');
  ok(await page.evaluate(() => { const s = VK.app.figBild.get(VK.app.r.anfuehrer().id); return s.schreiEnde > 0 && s.akt.schrei.isRunning(); }), 'der Anführer spielt dazu die Schrei-Bewegung');
  ok(await warte(page, () => getComputedStyle(document.getElementById('schrei')).display === 'none', null, 10000), 'der Knopf verschwindet, den Schrei gibt es nur einmal');
  await bild(page, '4-kriegsschrei');
  ok(await warte(page, () => VK.info().bauten.some(b => b.leben < b.max), null, 120000), 'die Krieger beschädigen ein Gebäude');
  ok(await warte(page, () => VK.info().bauten.some(b => b.zerstoert), null, 180000) && (await info(page)).prozent > 0, 'ein Gebäude stürzt ein, die Zerstörung zählt hoch');
  await bild(page, '5-kampf');

  console.log('Beenden und nochmal');
  await page.click('#aufgeben');
  ok(await warte(page, () => document.getElementById('ergebnis').classList.contains('an'), null, 20000), 'Beenden zeigt das Ergebnis');
  i = await info(page);
  ok(i.fertig && i.grund === 'aufgegeben' && !i.läuft && !(await page.isVisible('#karten')), 'der Raubzug ist beendet, die Karten sind weg');
  ok(/zerstört/.test(await page.textContent('#ergText')) && (await page.textContent('#ergRunen')).length === 3, 'Ergebnis nennt Zerstörung und Runen');
  await page.click('#nochmal');
  i = await info(page);
  ok(i.läuft && !i.fertig && i.eigene === 0 && i.vorrat.axt === 6 && i.prozent === 0 && !(await page.isVisible('#ergebnis')), '„Nochmal“ beginnt einen frischen Raubzug');
  ohneFehler(page, 'keine Fehler bis hierher');
  await page.context().close();

  console.log('Ganzer Raubzug (Computer spielt, 8-fach beschleunigt)');
  page = await neu('seed=5&auto&tempo=8&start', undefined, 2);
  ok(await warte(page, () => document.getElementById('ergebnis').classList.contains('an'), null, 300000), 'der Raubzug endet mit einem Ergebnis');
  i = await info(page);
  console.log(`    ${i.runen} Runen, ${i.prozent} % zerstört, ${Math.round(i.zeit)} s, ${i.eigene} von 13 überleben, Grund: ${i.grund}`);
  ok(i.fertig && i.runen >= 2 && i.prozent >= 50, 'der kluge Computer-Plan holt mindestens zwei Runen');
  ok(Object.values(i.beute).some(v => v > 0) && (await page.$$('#ergBeute span')).length > 0, 'Beute aus den Vorratshäusern wird angezeigt');
  ok(await page.evaluate(() => { const r = VK.app.r, m = VK.info().moeglich; if (VK.app.dorf) return true;
    return ['holz', 'lehm', 'eisen', 'gold'].every(k => m[k] + r.beute[k] === r.bauten.reduce((n, b) => n + (b.beute?.[k] ?? 0), 0)); }),
    'mögliche Beute oben links fällt genau um das, was erbeutet wurde');
  // Grundlage für später (Server rechnet nach, Kampfbericht): der Kampf im Handy ist allein aus den Eingaben nachrechenbar
  const gleich = await page.evaluate(async () => { const m = await import(new URL('js/sim.js', location.href).href), r = VK.app.r;
    return m.Raubzug.wiederhole(VK.app.seed, m.beispielDorf(), m.TRUPPE, r.eingaben).abdruck() === r.abdruck(); });
  ok(gleich, 'der im Handy gespielte Kampf lässt sich aus der Aufzeichnung exakt nachrechnen');
  await page.waitForTimeout(400); await bild(page, '6-ergebnis');
  ohneFehler(page, 'keine Fehler im ganzen Raubzug');
  await page.context().close();

  console.log('Planloses Absetzen');
  page = await neu('seed=5&auto=plump&tempo=8&start');
  ok(await warte(page, () => VK.info().fertig, null, 300000), 'auch dieser Raubzug endet');
  i = await info(page); console.log(`    ${i.runen} Runen, ${i.prozent} % zerstört, ${Math.round(i.zeit)} s, Grund: ${i.grund}`);
  ohneFehler(page, 'keine Fehler');
  await page.context().close();

  console.log('Andere Handy-Größen');
  for (const g of [{ width: 667, height: 375 }, { width: 932, height: 430 }, { width: 844, height: 390 }]) {
    page = await neu('seed=5&start', g);
    const e = await page.evaluate(() => { const karten = document.getElementById('karten').getBoundingClientRect(), oben = document.getElementById('oben').getBoundingClientRect();
      const lh = VK.app.r.bauten.find(b => b.typ === 'langhaus');
      return { lh: VK.weltZuBild(lh.x, lh.z), vorn: VK.weltZuBild(0, 11), kartenOben: karten.top, anzeigeUnten: oben.bottom, w: innerWidth, h: innerHeight }; });
    const drin = p => p.x > 0 && p.x < e.w && p.y > e.anzeigeUnten && p.y < e.kartenOben;
    ok(drin(e.lh) && drin(e.vorn), `${g.width}×${g.height}: zu Beginn sind das Dorf und die Wiese davor im Bild`);
    { const k0 = await page.evaluate(() => ({ x: VK.kam.x, s: VK.kam.s }));
      await page.mouse.move(e.w / 2, e.h * 0.35); await page.mouse.down(); for (let i = 1; i <= 10; i++) await page.mouse.move(e.w / 2 + i * 6, e.h * 0.35 + i * e.h * 0.03); await page.mouse.up();
      const k1 = await page.evaluate(() => ({ x: VK.kam.x, s: VK.kam.s, eigene: VK.info().eigene }));
      ok(Math.hypot(k1.x - k0.x, k1.s - k0.s) > 1 && k1.eigene === 0, `${g.width}×${g.height}: Wischen schiebt die Karte (${Math.hypot(k1.x - k0.x, k1.s - k0.s).toFixed(1)} m), setzt niemanden ab`);
      const vorher = await page.evaluate(() => { const lh = VK.app.r.bauten.find(b => b.typ === 'langhaus'); VK.schiebe(-VK.kam.x, -VK.kam.s); return VK.weltZuBild(lh.x + 8, lh.z); });
      const nach = await page.evaluate(() => { const lh = VK.app.r.bauten.find(b => b.typ === 'langhaus'); VK.drehe(Math.PI / 2); return VK.weltZuBild(lh.x + 8, lh.z); });
      ok(Math.hypot(nach.x - vorher.x, nach.y - vorher.y) > 40, `${g.width}×${g.height}: Drehen ändert den Blick (die Ansicht dreht sich um das Dorf)`);
      await page.evaluate(() => { VK.drehe(-Math.PI / 2); VK.zoome(10); });
      const ganz = await page.evaluate(() => { const m = VK.app.r.mauer; return [[m.x0, m.z0], [m.x1, m.z0], [m.x0, m.z1], [m.x1, m.z1]].map(([x, z]) => VK.weltZuBild(x, z)); });
      ok(ganz.every(drin), `${g.width}×${g.height}: herausgezoomt ist das ganze Dorf mit der Palisade im Bild`);
      await page.evaluate(() => VK.zoome(0.01)); }
    if (g.width !== 844) await bild(page, `7-groesse-${g.width}x${g.height}`);
    await page.context().close();
  }

  console.log('Querformat: Karten unten; hochkant „Bitte drehen“');
  for (const ort of ['unten']) {
    page = await neu('seed=5&start');
    const e = await page.evaluate(() => { const k = document.getElementById('karten').getBoundingClientRect(), o = document.getElementById('oben').getBoundingClientRect();
      const lh = VK.app.r.bauten.find(b => b.typ === 'langhaus'), p = VK.weltZuBild(lh.x, lh.z); return { k, o, p, w: innerWidth, h: innerHeight }; });
    const imFrei = e.p.y > e.o.bottom && e.p.x > 0 && e.p.x < e.w && !(e.p.x > e.k.left && e.p.x < e.k.right && e.p.y > e.k.top && e.p.y < e.k.bottom);
    const lage = ort === 'unten' ? e.k.bottom > e.h - 20 && e.k.height < 90 : ort === 'rechts' ? e.k.right > e.w - 20 && e.k.width < 110 : e.k.left < 20 && e.k.width < 110;
    ok(lage && e.k.top >= e.o.bottom - 2 && imFrei, `Karten ${ort}: am richtigen Rand, nicht über der Anzeige, das Langhaus liegt frei im Bild`);
    await page.click('[data-karte=axt]'); await tippe(page, 0, SZ_Q);
    ok((await info(page)).eigene === 1, `Karten ${ort}: Tipp vor die Palisade setzt einen Krieger ab`);
    await bild(page, `11-quer-${ort}`); ohneFehler(page, `keine Fehler mit Karten ${ort}`); await page.context().close(); }
  page = await neu('seed=5&start', { width: 390, height: 780 });
  ok(await page.isVisible('#drehen'), 'hochkant erscheint „Bitte dreh dein Handy quer“'); await page.context().close();

  console.log('Grafik-Stufen und fehlende Figuren');
  page = await neu('seed=5&grafik=sparsam&auto&tempo=6&start');
  ok(await page.evaluate(() => VK.grafik.stufe === 'sparsam') && await warte(page, () => VK.info().zeit > 12, null, 120000), 'sparsame Stufe läuft');
  ohneFehler(page, 'keine Fehler in der sparsamen Stufe');
  await page.context().close();
  page = await neu('seed=5&grafik=auto&auto&tempo=2&start');
  ok(await warte(page, () => { try { return localStorage.getItem('vk_grafikAuto') !== null; } catch (e) { return false; } }, null, 120000), 'Auto-Stufe misst im ersten Kampf und merkt sich das Ergebnis');
  console.log('    gemessen: ' + await page.evaluate(() => localStorage.getItem('vk_grafikAuto')) + ' (ohne Grafikkarte ist „sparsam“ zu erwarten)');
  await page.context().close();
  page = await neu('seed=5&ohne=modelle&auto&tempo=6&start');
  ok((await page.evaluate(() => VK.fehlend.length)) > 0 && await warte(page, () => VK.info().bauten.some(b => b.leben < b.max), null, 180000), 'ohne Figuren-Dateien geht es mit Ersatzfiguren weiter');
  ok((await page.evaluate(() => VK.info().gebaeudeModelle)) === 0, 'ohne Modelle stehen die alten Häuser aus Klötzen da');
  await bild(page, '8-ersatzfiguren'); ohneFehler(page, 'keine Fehler mit Ersatzfiguren');
  await page.context().close();

  console.log('Ansichts-Seite: der Anführer in drei Feinheiten (figur.html)');
  { const ctx = await browser.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2 }); page = await ctx.newPage();
    page.fehler = []; page.on('pageerror', e => page.fehler.push(e.message)); page.on('console', m => { if (m.type() === 'error') page.fehler.push(m.text()); });
    await page.goto(URL.replace(/index\.html.*$/, 'figur.html') + '?still'); await page.waitForFunction('window.VF && VF.bereit', null, { timeout: 180000 });
    const vf = () => page.evaluate(() => VF.info());
    let v = await vf();
    ok(v.fassung === '250k' && v.dreiecke === 250000 && v.figuren === 1, 'lädt zuerst die mittlere Fassung (250.000 Flächen), eine Figur');
    ok(['steh', 'lauf', 'schlag1', 'schlag2', 'schrei', 'tod'].every(n => v.bewegungen.includes(n)) && v.mixer === 1, 'die Figur hat ihr Skelett und alle sechs Bewegungen');
    ok(v.waffe && v.imBild > v.dreiecke, 'der Anführer hält auch hier seine Axt');
    await page.click('[data-b=schlag1]'); ok((await vf()).bewegung === 'schlag1', 'die Leiste schaltet die Bewegung um');
    await page.waitForTimeout(900); await bild(page, '9-anfuehrer-hieb'); await page.click('[data-b=steh]');
    await page.waitForTimeout(1200); await bild(page, '9-anfuehrer-ganz');
    await page.click('[data-a=nah]'); await page.waitForTimeout(1200); await bild(page, '9-anfuehrer-nah-250k');
    await page.click('[data-f="80k"]');
    ok(await warte(page, () => VF.info().fassung === '80k' && VF.info().dreiecke > 70000 && VF.info().dreiecke < 90000, null, 120000), 'Wechsel auf 80.000 Flächen');
    await page.waitForTimeout(1200); await bild(page, '9-anfuehrer-nah-80k');
    await page.click('[data-f="600k"]');
    ok(await warte(page, () => VF.info().fassung === '600k' && VF.info().dreiecke > 590000, null, 180000), 'Wechsel auf 600.000 Flächen');
    await page.waitForTimeout(1200); await bild(page, '9-anfuehrer-nah-600k');
    await page.click('[data-f="80k"]'); await warte(page, () => VF.info().fassung === '80k', null, 60000); await page.click('[data-a=raubzug]');
    v = await vf(); ok(v.ansicht === 'raubzug' && v.figuren === 18 && v.mixer === 18, '„Wie im Raubzug“ zeigt 18 Figuren von oben, jede bewegt sich');
    await page.waitForTimeout(1500); await bild(page, '9-anfuehrer-raubzug');
    await page.click('[data-a=ganz]'); ok((await vf()).figuren === 1, 'zurück zur einzelnen Figur');
    // Ansichts-Seite für den Axtkämpfer
    await page.goto(URL.replace(/index\.html.*$/, 'figur.html') + '?still&wer=axtkaempfer'); await page.waitForFunction('window.VF && VF.bereit', null, { timeout: 180000 });
    v = await vf();
    ok(v.dreiecke > 249000 && v.dreiecke <= 250000 && ['steh', 'lauf', 'schlag1', 'schlag2', 'tod'].every(n => v.bewegungen.includes(n)) && v.waffe && !(await page.isVisible('[data-f="600k"]')) && /Axtkämpfer/.test(await page.textContent('#oben')),
      '?wer=axtkaempfer: Axtkämpfer mit fünf Bewegungen und Axt, Fassungen 80k und 250k');
    await page.click('[data-b=schlag1]'); await page.waitForTimeout(900); await bild(page, '9-axtkaempfer-hieb');
    await page.goto(URL.replace(/index\.html.*$/, 'figur.html') + '?still&wer=dorfwache'); await page.waitForFunction('window.VF && VF.bereit', null, { timeout: 180000 });
    v = await vf(); ok(v.dreiecke > 249000 && ['steh', 'lauf', 'schlag1', 'schlag2', 'tod'].every(n => v.bewegungen.includes(n)) && v.waffe, '?wer=dorfwache: Dorfwache mit Schwert und fünf Bewegungen');
    await page.goto(URL.replace(/index\.html.*$/, 'figur.html') + '?still&wer=bogenschuetzin'); await page.waitForFunction('window.VF && VF.bereit', null, { timeout: 180000 });
    v = await vf(); ok(v.dreiecke > 249000 && ['steh', 'lauf', 'schlag1', 'tod'].every(n => v.bewegungen.includes(n)) && v.schild, '?wer=bogenschuetzin: Bogenschützin mit Bogen und vier Bewegungen');
    // weitere Figuren vom 5.12., noch nicht im Spiel, nur auf der Ansichts-Seite
    for (const [wer, name, waffe, links, n] of [['berserker', 'Berserker', true, false, 5], ['speertraeger', 'Speerträger', true, false, 4], ['schildmaid', 'Schildmaid', true, true, 5], ['bogenschuetze-feind', 'Bogenschütze', false, true, 4], ['seherin', 'Seherin', true, false, 4], ['fuerst', 'Fürst', true, false, 5], ['hauptmann', 'Hauptmann', true, false, 5]]) {
      await page.goto(URL.replace(/index\.html.*$/, 'figur.html') + '?still&wer=' + wer); await page.waitForFunction('window.VF && VF.bereit', null, { timeout: 180000 });
      v = await vf(); ok(v.dreiecke > 249000 && v.bewegungen.length >= n && ['steh', 'lauf', 'schlag1', 'tod'].every(b => v.bewegungen.includes(b)) && !!v.waffe === waffe && !!v.schild === links && (await page.textContent('#oben')).includes(name),
        `?wer=${wer}: ${name} mit ${n} Bewegungen` + (waffe ? ', Waffe rechts' : '') + (links ? ', links Schild oder Bogen' : '')); }
    ohneFehler(page, 'keine Fehler auf der Ansichts-Seite'); await ctx.close(); }

  console.log('Web-App für den Startbildschirm (seit 2.12.)');
  { const ctx = await browser.newContext({ viewport: { width: 844, height: 390 } }); const p = await ctx.newPage(); p.fehler = []; p.on('pageerror', e => p.fehler.push(e.message));
    const BASIS = URL.replace(/index\.html.*$/, '');
    const m = await (await p.request.get(BASIS + 'manifest.webmanifest')).json();
    ok(m.start_url === './dorf.html' && m.name === 'Vikings' && m.orientation === 'landscape' && m.icons.some(i => i.purpose === 'maskable'), 'Manifest: „Vikings“, startet im Dorf, quer, Symbol auch für Android (maskable)');
    const masse = async f => { const b = await (await p.request.get(BASIS + f)).body(); return b.length > 24 && b.toString('ascii', 1, 4) === 'PNG' ? [b.readUInt32BE(16), b.readUInt32BE(20)] : null; };
    const g = { 'icons/icon-180.png': 180, 'icons/icon-192.png': 192, 'icons/icon-512.png': 512, 'icons/icon-maskable-512.png': 512 }, gm = {};
    for (const f of Object.keys(g)) gm[f] = await masse(f);
    ok(Object.entries(g).every(([f, n]) => gm[f]?.[0] === n && gm[f]?.[1] === n), 'App-Symbole (Kopf des Anführers) in 180, 192 und 512 Punkten');
    for (const f of ['index.html', 'dorf.html', 'figur.html']) { const t = await (await p.request.get(BASIS + f)).text();
      ok(/rel="apple-touch-icon" href="icons\/icon-180\.png"/.test(t) && /rel="manifest"/.test(t) && /serviceWorker\.register\('sw\.js'\)/.test(t), `${f}: Symbol fürs iPhone, Manifest, Offline-Speicher`); }
    await p.goto(BASIS + 'dorf.html?neu'); await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 240000 });
    ok(await p.evaluate(() => navigator.serviceWorker.ready.then(r => !!r.active)), 'Offline-Speicher läuft');
    await p.reload(); await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 240000 });   // jetzt gesteuert: Modelle landen im Speicher
    const imSpeicher = await p.evaluate(async () => { const ks = await caches.keys(), c = await caches.open(ks[0]), r = await c.keys(); return r.map(q => q.url); });
    ok(imSpeicher.some(u => u.endsWith('dorf.html') || u.includes('dorf.html?')) && imSpeicher.some(u => u.endsWith('.glb')), `im Speicher: Dorf-Seite, Code und Modelle (${imSpeicher.length} Dateien)`);
    await ctx.setOffline(true); await p.reload();
    ok(await warte(p, () => window.VD && VD.bereit, null, 240000) && (await p.evaluate(() => VD.info().fehlend.length)) === 0, 'ohne Netz: das Dorf lädt trotzdem, nichts fehlt');
    ok(!(await p.isVisible('#alsApp')), 'am Rechner (ohne Finger) kein Hinweis „Als App speichern“');
    await ctx.setOffline(false); ohneFehler(p, 'keine Fehler in der Web-App'); await ctx.close(); }
  { const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }); const p = await ctx.newPage();
    await p.goto(URL.replace(/index\.html.*$/, 'dorf.html?neu')); await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 240000 });
    ok(await p.isVisible('#alsApp'), 'am Handy im Browser: Hinweis „Als App speichern: Teilen → Zum Home-Bildschirm“');
    await bild(p, '12-als-app'); await p.tap('#alsAppZu'); await p.reload(); await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 240000 });
    ok(!(await p.isVisible('#alsApp')), 'nach „OK“ kommt der Hinweis nicht wieder'); await ctx.close(); }

  console.log('Stil zum Vergleichen (seit 2.12.): echt / gemischt / gezeichnet');
  for (const stil of ['gemischt', 'gezeichnet']) { const ctx = await browser.newContext({ viewport: { width: 844, height: 390 } }); const p = await ctx.newPage(); p.fehler = [];
    p.on('pageerror', e => p.fehler.push(e.message)); p.on('console', m => { if (m.type() === 'error') p.fehler.push(m.text()); });
    await p.goto(URL.replace(/index\.html.*$/, `dorf.html?neu&grafik=hoch&stil=${stil}`)); await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 240000 }); await p.waitForTimeout(1500);
    await p.click('#einst'); const d = await p.evaluate(() => ({ ...VD.info(), an: document.querySelector('#fensterInhalt [data-stil].an')?.dataset.stil, umriss: (() => { let n = 0; for (const ob of VD.objekte.values()) ob.g.traverse(k => { if (k.userData.umriss) n++; }); return n; })() }));
    ok(d.stil === stil && d.an === stil && d.umriss > 0 && d.texturMB < 300, `Dorf „${stil}“: Umrisse um die Gebäude, das Menü zeigt den Stil, ${d.texturMB} MB Grafikspeicher`);
    await p.goto(URL + `?stil=${stil}&grafik=hoch&seed=5`); await p.waitForFunction('window.VK && VK.bereit', null, { timeout: 240000 });
    ok((await p.evaluate(() => VK.info().stil)) === stil, `Raubzug „${stil}“ lädt`);
    ohneFehler(p, `keine Fehler im Stil „${stil}“`); await ctx.close(); }

  console.log('Menü „Einstellungen“: Stil selbst wählen (seit 2.12.)');
  { const ctx = await browser.newContext({ viewport: { width: 844, height: 390 } }); const p = await ctx.newPage(); p.fehler = [];
    p.on('pageerror', e => p.fehler.push(e.message)); p.on('console', m => { if (m.type() === 'error') p.fehler.push(m.text()); });
    await p.goto(URL.replace(/index\.html.*$/, 'dorf.html?neu&grafik=hoch')); await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 240000 });
    ok((await p.evaluate(() => VD.info().stil)) === 'echt' && await p.isVisible('#einst'), 'neuer Spieler: Stil „Echt“, oben rechts der Knopf ⚙️');
    await p.click('#einst');
    ok((await p.$$('#fensterInhalt [data-stil]')).length === 3 && (await p.$$('#fensterInhalt [data-grafik]')).length === 3 && /Gezeichnet/.test(await p.textContent('#fenster')), '⚙️ öffnet „Einstellungen“: Stil (3), Grafik (3), Ansicht');
    await bild(p, '13-einstellungen');
    await Promise.all([p.waitForNavigation({ timeout: 240000 }), p.click('[data-stil=gemischt]')]); await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 240000 });
    ok((await p.evaluate(() => VD.info().stil)) === 'gemischt', 'Tipp auf „Gemischt“: das Dorf lädt neu im Stil „Gemischt“');
    const rz = await ctx.newPage(); await rz.goto(URL + '?grafik=sparsam&seed=5'); await rz.waitForFunction('window.VK && VK.bereit', null, { timeout: 240000 });
    ok((await rz.evaluate(() => VK.info().stil)) === 'gemischt' && /Gemischt/.test(await rz.textContent('#sStil')), 'der Raubzug übernimmt den Stil, im Startfenster steht „Stil: Gemischt“');
    await Promise.all([rz.waitForNavigation({ timeout: 240000 }), rz.click('#sStil')]); await rz.waitForFunction('window.VK && VK.bereit', null, { timeout: 240000 });
    ok((await rz.evaluate(() => VK.info().stil)) === 'gezeichnet', 'im Raubzug schaltet „Stil“ weiter auf „Gezeichnet“'); await rz.close();
    await p.reload(); await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 240000 }); await p.click('#einst');
    ok((await p.evaluate(() => VD.info().stil)) === 'gezeichnet' && (await p.evaluate(() => document.querySelector('#fensterInhalt [data-stil].an')?.dataset.stil)) === 'gezeichnet', 'zurück im Dorf gilt der Stil aus dem Raubzug');
    await Promise.all([p.waitForNavigation({ timeout: 240000 }), p.click('[data-grafik=sparsam]')]); await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 240000 });
    ok((await p.evaluate(() => VD.info().grafik)) === 'sparsam', 'Grafik „Sparsam“ im Menü gewählt und gespeichert');
    ohneFehler(p, 'keine Fehler im Menü'); await ctx.close(); }

  console.log('Dein Dorf (dorf.html): leer beginnen, selbst setzen, verschieben, Sammeln, Raubzug mit Beute');
  const DORF = URL.replace(/index\.html.*$/, 'dorf.html');
  const dorfSeite = async (ctx, query) => { const p = await ctx.newPage(); p.fehler = []; p.on('pageerror', e => p.fehler.push(e.message)); p.on('console', m => { if (m.type() === 'error') p.fehler.push(m.text()); });
    await p.goto(DORF + query); await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 240000 }); return p; };
  // alter Spielstand (vor dem 1.12., ohne Orte, alles ausgebaut): steht auf den gewohnten Plätzen, Grafikspeicher bleibt unter der Grenze
  { const ctx = await browser.newContext({ viewport: { width: 844, height: 390 } });
    await ctx.addInitScript(() => { if (!sessionStorage.getItem('gesetzt')) { sessionStorage.setItem('gesetzt', '1'); localStorage.setItem('vk_dorf', JSON.stringify({ v: 1, zeit: Date.now(), roh: { holz: 900, lehm: 700, eisen: 300, gold: 80 },
      stufe: { langhaus: 3, holzfaeller: 3, lehmgrube: 3, eisenmine: 3, vorratshaus: 3, schmiede: 3, trainingsplatz: 3, wachturm: 3, palisade: 3, werft: 3 }, voll: { holzfaeller: 0, lehmgrube: 0, eisenmine: 0 }, bau: null, raubzuege: 4 })); } });
    page = await dorfSeite(ctx, '?grafik=hoch'); await page.waitForTimeout(1500);
    const d = await page.evaluate(() => ({ ...VD.info(), hf: VD.dorf.orte.find(o => o.art === 'holzfaeller'), stufe: VD.dorf.stufe.langhaus }));
    ok(d.orte === 42 && d.gebaeude === 42 && d.fehlend.length === 0 && d.hf.x === -19 && d.hf.z === -16 && d.stufe === 3, `alter Spielstand: alle ${d.orte} Gebäude, Mauerstücke und Schmuck auf den bisherigen Plätzen, Stufen bleiben`);
    ok(d.texturMB < 300, `alles auf Stufe 3: Bilder auf den Oberflächen brauchen ${d.texturMB} MB Grafikspeicher (unter 300, sonst stürzt Safari auf dem iPhone ab)`);
    await bild(page, '10-dorf-alt'); ohneFehler(page, 'keine Fehler mit altem Spielstand'); await ctx.close(); }
  { const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 });
    page = await dorfSeite(ctx, '?neu');
    let d = await page.evaluate(() => VD.info());
    ok(d.orte === 1 && d.gebaeude === 1 && d.fehlend.length === 0, 'neues Dorf: nur das Langhaus steht');
    ok(d.figuren >= 4, 'Figuren laufen im Dorf');
    // seit 26.12. stehen in neuen Dörfern zufällig verteilte Bäume und Felsen: hier weg damit, sonst steht mal einer auf der Mauerlinie (geprüft in wild.test.cjs)
    await page.evaluate(() => { const s = VD.server.liesStand(); s.wild.liste = []; s.wild.naechster = 9e15; VD.server.ersetze(s); VD.nimm(s); });
    ok(d.texturMB < 300, `Bilder auf den Oberflächen: ${d.texturMB} MB Grafikspeicher (unter 300)`);
    ok(d.bodenBilder === 3 && d.buesche > 3000, `Boden aus Bildern, ${d.buesche} Grasbüschel`);
    ok(await page.evaluate(() => document.querySelectorAll('#roh span').length === 4 && /500/.test(document.getElementById('roh').textContent)), 'oben stehen die vier Rohstoffe (Start: 500 Holz)');
    const klick = async (x, z) => { const q = await page.evaluate(([x, z]) => VD.weltZuBild(x, 0, z), [x, z]); await page.mouse.click(q.x, q.y); await page.waitForTimeout(250); };
    const setz = () => page.evaluate(() => VD.setz());
    const waehle = async art => { await page.click('#shopKnopf'); const g = await page.evaluate(async a => { const b = (await import('./js/dorfplan.js')).BAUARTEN[a]; return b.schmuck ? 'schmuck' : b.mauer ? 'mauer' : 'haus'; }, art); await page.click(`[data-reiter=${g}]`); await page.click(`[data-bau=${art}]`); await page.waitForFunction('VD.setz()'); };
    // Holzfällerlager aus der Liste wählen und selbst setzen
    ok(!(await page.$('#bauen')), 'kein Knopf „Bauen“ mehr');
    await page.click('#shopKnopf'); const shop = () => page.evaluate(() => ({ da: [...document.querySelectorAll('[data-bau]')].map(e => e.dataset.bau), bilder: [...document.querySelectorAll('.ware > img')].every(i => i.complete && i.naturalWidth > 0) }));
    await page.waitForFunction(() => [...document.querySelectorAll('.ware > img')].every(i => i.complete)); const s1 = await shop();
    ok(s1.da.length === 9 && s1.da.includes('holzfaeller') && !s1.da.includes('langhaus') && s1.bilder, 'Shop: alle Gebäude, die noch fehlen, mit Bild (Langhaus steht schon)');
    ok(await page.evaluate(() => { const k = document.getElementById('fensterInhalt').getBoundingClientRect(), z = document.querySelector('.waren').getBoundingClientRect(); return z.bottom <= k.bottom + 1 && z.right <= k.right; }), 'alle Gebäude passen ohne Wischen ins Fenster');
    await bild(page, '10-dorf-bauliste');
    await page.click('[data-reiter=mauer]'); ok((await shop()).da.join() === 'wachturm,palisade,tor', 'Reiter „Mauer und Türme“');
    await page.click('[data-reiter=schmuck]'); ok((await shop()).da.includes('feuerstelle') && (await shop()).da.includes('golddrache') && (await shop()).da.length === 11, 'Reiter „Schmuck“ mit dem Schmuck für Gold'); await page.click('#fZu');
    await waehle('holzfaeller');
    ok(await page.isVisible('#setz') && !(await page.isVisible('#raubzug')) && (await setz()).ok, 'Setzen: das Holzfällerlager erscheint auf einem freien Platz, unten „Drehen / Hier bauen / Abbrechen“');
    ok(await page.evaluate(() => VD.gitter()), 'beim Setzen sind die Felder sichtbar');
    { const r0 = (await setz()).r; await page.click('#setzDreh'); const r1 = (await setz()).r; await page.click('#setzDreh'); await page.click('#setzDreh'); await page.click('#setzDreh');
      ok((r1 - r0 + 360) % 360 === 90 && (await setz()).r === r0, '„Drehen“ dreht in Vierteln (90°), viermal ist wieder wie vorher'); }
    await klick(0, -12); let st = await setz();
    ok(!st.ok && /Langhaus/.test(st.grund) && await page.isDisabled('#setzOk'), `Tipp auf das Langhaus: rot, „Hier bauen“ gesperrt (${st.grund})`);
    await bild(page, '10-dorf-setzen-rot');
    await klick(-19, -16); st = await setz(); ok(st.ok && Math.abs(st.x + 19) < 0.3 && Math.abs(st.z + 16) < 0.3, 'Tipp auf freien Boden: das Lager springt dorthin, grün');
    // mit dem Finger ziehen: vom Gebäude aus 4 m nach rechts
    { const a = await page.evaluate(() => VD.weltZuBild(-19, 0, -16)), b = await page.evaluate(() => VD.weltZuBild(-15, 0, -16));
      await page.mouse.move(a.x, a.y); await page.mouse.down(); for (let k = 1; k <= 6; k++) await page.mouse.move(a.x + (b.x - a.x) * k / 6, a.y + (b.y - a.y) * k / 6); await page.mouse.up(); await page.waitForTimeout(250); }
    st = await setz(); ok(Math.abs(st.x + 15) < 0.5 && Math.abs(st.z + 16) < 0.5, `mit dem Finger gezogen: jetzt bei (${st.x}, ${st.z})`);
    await klick(-19, -16); await bild(page, '10-dorf-setzen');
    await page.click('#setzOk');
    ok(!(await page.evaluate(() => VD.gitter())), 'nach dem Setzen sind die Felder wieder unsichtbar');
    d = await page.evaluate(() => ({ holz: VD.dorf.roh.holz, bau: VD.dorf.bau, orte: VD.dorf.orte.length, baut: getComputedStyle(document.getElementById('baut')).display, setz: !!VD.setz() }));
    ok(d.holz === 400 && d.bau?.geb === 'holzfaeller' && d.bau.stufe === 1 && d.orte === 2 && d.baut !== 'none' && !d.setz, '„Hier bauen“: 100 Holz weg, Bauzeit läuft unten links, das Lager steht am gewählten Platz');
    await page.evaluate(() => VD.spule(61000)); ok((await page.evaluate(() => VD.dorf.stufe.holzfaeller)) === 1, 'nach einer Minute ist das Holzfällerlager fertig (Stufe 1)');
    // Erste Schritte: Liste, Belohnung, gesperrter Raubzug
    ok(await page.isVisible('#schritte') && (await page.$$('#schritte > div')).length === 0 && /1\/4.*Holzfällerlager/.test(await page.textContent('#schritte')), 'oben links klein: „📜 1/4 · Holzfällerlager …“ (seit 6.12. zugeklappt)');
    { const g0 = await page.evaluate(() => VD.dorf.roh.gold); await page.click('[data-lohn=holzfaeller]');
      ok((await page.evaluate(() => VD.dorf.roh.gold)) === g0 + 20 && !(await page.$('[data-lohn=holzfaeller]')), 'Holzfällerlager fertig: „🪙 20 abholen“ gibt 20 Gold, danach ist der Knopf weg'); }
    await bild(page, '10-dorf-erste-schritte');
    await page.click('#schritte [data-klapp]'); await page.waitForTimeout(200);
    ok((await page.$$('#schritte > div')).length === 4 && /Vorratshaus/.test(await page.textContent('#schritte')), 'Tippen klappt die „Ersten Schritte“ mit vier Gebäuden auf');
    await bild(page, '10-dorf-erste-schritte-offen');
    await page.click('#schritte [data-klapp]'); await page.waitForTimeout(200);
    { const vorher = page.url();   // Tippen und Nachsehen in einem Zug: der Hinweis verschwindet nach 3,5 s, das nachgespielte Handy ist manchmal langsamer
      const hinweis = await page.evaluate(() => { const r = document.getElementById('raubzug'); r.click(); return getComputedStyle(document.getElementById('raubzugHinweis')).display !== 'none' && r.classList.contains('gesperrt'); });
      await page.waitForTimeout(400);
      ok(page.url() === vorher && hinweis, '„Raubzug“ gesperrt, bis das Vorratshaus steht (Tipp zeigt den Grund)'); }
    { const rz = await ctx.newPage(); await rz.goto(URL + '?start&grafik=sparsam', { timeout: 120000 }); await rz.waitForFunction('window.VK && VK.bereit && VK.app.r', null, { timeout: 240000 });
      ok(await rz.evaluate(() => VK.app.ohneVorrat === true && !VK.app.dorf), 'Raubzug direkt geöffnet ohne Vorratshaus: nur Probekampf, nichts wird verbucht'); await rz.close(); }
    // Lagerfeuer (Schmuck, kostenlos)
    await waehle('feuerstelle'); await klick(0, 2); await page.click('#setzOk');
    ok(await warte(page, () => VD.info().feuerTeile > 5, null, 20000) && (await page.evaluate(() => VD.dorf.roh.holz)) === 400, 'Lagerfeuer gesetzt: es brennt, kostet nichts');
    // Abbrechen lässt nichts zurück
    await waehle('schmiede'); await page.click('#setzWeg');
    ok((await page.evaluate(() => VD.dorf.orte.length)) === 3 && (await page.evaluate(() => VD.info().gebaeude)) === 3, '„Abbrechen“: nichts gebaut, nichts bezahlt');
    // Sammeln und Verbessern wie bisher
    await page.evaluate(() => VD.spule(2 * 3600000));
    const w = await page.evaluate(() => { const o = VD.dorf.orte.find(o => o.art === 'holzfaeller'); return VD.weltZuBild(o.x, 2, o.z); }); await page.mouse.click(w.x, w.y);
    ok(await page.isVisible('#fenster') && /Holzfällerlager/.test(await page.textContent('#fenster')) && await page.isVisible('#fVerschieben'), 'Tipp auf das Holzfällerlager öffnet sein Fenster, mit „Verschieben“');
    await bild(page, '10-dorf-fenster');
    const h0 = await page.evaluate(() => VD.dorf.roh.holz); await page.evaluate(() => document.getElementById('fSammeln').click());
    ok((await page.evaluate(() => VD.dorf.roh.holz)) > h0 + 100, 'Einsammeln bringt das Holz der letzten 2 Stunden ins Lager');
    const h1 = await page.evaluate(() => VD.dorf.roh.holz); await page.evaluate(() => document.getElementById('fBauen').click());
    ok((await page.evaluate(() => VD.dorf.roh.holz)) === h1 - 200, 'Verbessern auf Stufe 2 kostet 200 Holz');
    await page.evaluate(() => VD.spule(3 * 60000 + 1000));
    ok((await page.evaluate(() => VD.dorf.stufe.holzfaeller)) === 2 && /Stufe 2 von 10/.test(await page.textContent('#fenster')), 'nach der Bauzeit hat das Holzfällerlager Stufe 2');
    await page.evaluate(() => document.getElementById('fZu').click());
    // Mauer: fünf Stücke grob nebeneinander getippt, sie rasten bündig an
    await page.evaluate(() => { const s = VD.server.liesStand(); Object.assign(s.roh, { holz: 790 }); VD.server.ersetze(s); VD.nimm(s); });
    for (let k = 0, x = -20; k < 5; k++) { await waehle('palisade'); await klick(x, -27 + (k % 2 ? 0.3 : -0.3)); await page.click('#setzOk'); await page.evaluate(() => document.getElementById('setzWeg').click());   // je Stück grob getippt; das nächste bereitliegende Stück weglegen
      x = (await page.evaluate(() => VD.dorf.orte.filter(o => o.art === 'palisade').pop().x)) + 6.3; }
    const mauer = await page.evaluate(() => VD.dorf.orte.filter(o => o.art === 'palisade').map(o => [o.x, o.z]));
    ok(mauer.length === 5 && mauer.every((m, k) => k === 0 || (m[0] - mauer[k - 1][0] === 6 && m[1] === mauer[k - 1][1])), `fünf Mauerstücke grob gesetzt, sie liegen auf den Feldern bündig ohne Lücke (${mauer.map(m => m[0]).join(', ')})`);
    { const h = await page.evaluate(() => VD.dorf.roh.holz); ok(h === 790 - 5 * 25, `jedes Mauerstück kostet 25 Holz (Holz jetzt ${h}, erwartet ${790 - 5 * 25})`); }
    // Langhaus verschieben
    { const o = await page.evaluate(() => { const o = VD.dorf.orte.find(o => o.art === 'langhaus'); return VD.weltZuBild(o.x, 3, o.z); }); await page.mouse.click(o.x, o.y); }
    await page.click('#fVerschieben'); ok(/Hier hin/.test(await page.textContent('#setzOk')), 'Langhaus: „Verschieben“ führt in den Setz-Modus');
    await klick(7, -14); await page.click('#setzOk');
    d = await page.evaluate(() => VD.dorf.orte.find(o => o.art === 'langhaus')); ok(d.x === 7 && d.z === -14, 'das Langhaus steht am neuen Platz');
    // gleicher Platz in jeder Stufe: Langhaus 1 → 2 → 3, längste Seite bleibt 16 m
    await page.evaluate(() => { const s = VD.server.liesStand(); Object.assign(s.roh, { holz: 5000, lehm: 5000, eisen: 2000, gold: 2000 }); VD.server.ersetze(s); VD.nimm(s); });
    const laenge = [];
    for (const ziel of [1, 2, 3]) {
      if (ziel > 1) { const o = await page.evaluate(() => { const o = VD.dorf.orte.find(o => o.art === 'langhaus'); return VD.weltZuBild(o.x, 3, o.z); }); await page.mouse.click(o.x, o.y);
        await page.evaluate(() => document.getElementById('fBauen').click()); await page.evaluate(() => document.getElementById('fSofort').click()); await page.evaluate(() => document.getElementById('fZu').click()); }
      await page.waitForFunction(z => VD.objekte.get('langhaus1').si === z - 1, ziel, { timeout: 120000 });
      const m = await page.evaluate(() => VD.masse('langhaus1')); laenge.push(Math.max(m.x, m.z)); }
    ok(laenge.every(l => Math.abs(l - 16) < 16 * 0.03), `Langhaus Stufe 1, 2, 3: ${laenge.map(l => l.toFixed(1)).join(' / ')} m lang, der Platz bleibt gleich`);
    // Vorratshaus setzen (letzter Erste Schritt): danach ist der Raubzug frei
    await page.evaluate(() => { const s = VD.server.liesStand(); Object.assign(s.roh, { holz: 450, lehm: 300, eisen: 100, gold: 20 }); VD.server.ersetze(s); VD.nimm(s); VD.spule(0); });
    await waehle('vorratshaus'); await klick(20, 8); ok((await setz()).ok, 'Vorratshaus: freier Platz gefunden'); await page.click('#setzOk');
    await page.evaluate(() => VD.spule(2 * 60000 + 1000));
    ok(await page.evaluate(() => VD.dorf.stufe.vorratshaus === 1 && !document.getElementById('raubzug').classList.contains('gesperrt')), 'Vorratshaus fertig: „Raubzug“ ist frei');
    await page.evaluate(() => { const s = VD.server.liesStand(); Object.assign(s.roh, { holz: 300, lehm: 200, eisen: 100, gold: 20 }); if (s.bau) { s.stufe[s.bau.geb] = s.bau.stufe; s.bau = null; } VD.server.ersetze(s); VD.nimm(s); VD.spule(0); });   // Uhr nur hier vorgespult: Bau auch für den Raubzug fertig; wieder wenig im Lager, damit die Beute unten Platz hat
    await page.waitForTimeout(1500); await bild(page, '10-dorf-3d');
    // neu laden: alles bleibt, wo es gesetzt wurde
    await page.goto(DORF); await page.waitForFunction('window.VD && VD.bereit', null, { timeout: 240000 });
    d = await page.evaluate(() => ({ lh: VD.dorf.orte.find(o => o.art === 'langhaus'), n: VD.dorf.orte.length, hf: VD.dorf.stufe.holzfaeller, g: VD.info().gebaeude }));
    ok(d.lh.x === 7 && d.lh.z === -14 && d.n === 9 && d.g === 9 && d.hf === 2, 'nach neuem Laden steht alles, wo es gesetzt wurde');
    await page.click('#einst'); await page.click('[data-art=bild]'); ok((await page.evaluate(() => VD.info())).art === 'bild', 'Menü: „Gemälde“ schaltet um'); await page.click('#einst'); await page.click('[data-art="3d"]');
    // Raubzug aus dem Dorf: der kluge Computer-Spieler spielt, die Beute landet im Dorf
    const vor = await page.evaluate(() => JSON.parse(localStorage.getItem('vk_dorf')));
    ohneFehler(page, 'keine Fehler im Dorf'); await page.close();   // wie am Handy: das Dorf ist zu, solange der Raubzug läuft
    const rz = await ctx.newPage(); rz.fehler = []; rz.on('pageerror', e => rz.fehler.push(e.message));
    await rz.goto(URL.replace(/index\.html.*$/, 'index.html?auto&dorf&tempo=8&start&grafik=sparsam&seed=101')); await rz.waitForFunction('window.VK && VK.bereit', null, { timeout: 240000 });
    ok(await warte(rz, () => document.getElementById('ergebnis').classList.contains('an') && getComputedStyle(document.getElementById('insDorf')).display !== 'none', null, 900000), 'nach dem Raubzug: Knopf „Zurück ins Dorf“');
    ok(await warte(rz, () => !!VK.app.gemeldet, null, 60000), 'der Server hat den Raubzug verbucht: ' + await rz.textContent('#ergText'));
    const nach = await rz.evaluate(() => JSON.parse(localStorage.getItem('vk_dorf'))), beute = await rz.evaluate(() => VK.info().beute);
    ok(nach.raubzuege === vor.raubzuege + 1 && nach.roh.gold > vor.roh.gold && nach.roh.lehm > vor.roh.lehm, `die Beute ist im Dorf angekommen (+${beute.holz} Holz, +${beute.lehm} Lehm, +${beute.eisen} Eisen, +${beute.gold} Gold)`);
    ok(nach.karte?.runen?.[1] === await rz.evaluate(() => VK.info().runen) && nach.aufgaben?.liste?.length === 3, `der Raubzug zählt auf der Karte (${nach.karte?.runen?.[1]} Runen in Dorf 1) und für die Tagesaufgaben`);
    ohneFehler(rz, 'keine Fehler im Raubzug aus dem Dorf'); await ctx.close(); }

  console.log('Karte mit 12 Dörfern, Tagesaufgaben, Methalle (seit 5.12.)');
  { const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 });
    await ctx.addInitScript(() => { if (!sessionStorage.getItem('gesetzt')) { sessionStorage.setItem('gesetzt', '1'); localStorage.setItem('vk_dorf', JSON.stringify({ v: 1, zeit: Date.now(), roh: { holz: 900, lehm: 700, eisen: 300, gold: 80 },
      stufe: { langhaus: 2, holzfaeller: 1, lehmgrube: 1, eisenmine: 1, vorratshaus: 1, schmiede: 1, trainingsplatz: 1, wachturm: 1, palisade: 1, werft: 1 }, voll: { holzfaeller: 0, lehmgrube: 0, eisenmine: 0 }, bau: null, raubzuege: 2, karte: { runen: { 1: 2 } } })); } });
    page = await dorfSeite(ctx, '?grafik=sparsam'); await page.waitForTimeout(1200);
    await page.click('#schritte [data-klapp]'); await page.waitForTimeout(200);
    const auf = await page.$$eval('#schritte div', d => d.map(x => x.textContent));
    ok(auf.length === 6 && (await page.textContent('#schritte')).includes('Aufgaben heute') && (await page.textContent('#schritte')).includes('Diese Woche'), `nach den Ersten Schritten: 3 Tagesaufgaben und 3 Wochenaufgaben oben links (${auf.join(' | ')})`);
    const met = await page.evaluate(() => VD.bauListe().find(e => e.art === 'methalle'));
    ok(met && met.ok && met.n === 0, 'die Methalle lässt sich bauen (alter Spielstand bekommt sie nicht geschenkt)');
    await page.click('#raubzug'); await page.waitForTimeout(300);
    const orte = await page.$$eval('#landkarte .ort', b => b.map(x => ({ frei: !x.disabled, text: x.textContent })));
    ok(orte.length === 12 && orte[0].frei && orte[1].frei && !orte[2].frei && orte[6].frei && !orte[7].frei && orte[0].text.includes('◆◆◇'),
      'Karte: 12 Dörfer, Dorf 1 mit 2 Runen, Dorf 2 und das Nachbardorf 7 frei, Dorf 3 und 8 gesperrt');
    await bild(page, '15-karte');
    await Promise.all([page.waitForURL(/index\.html\?dorf=2/), page.click('[data-dorf="2"]')]);
    await page.waitForFunction('window.VK && VK.bereit', null, { timeout: 240000 });
    const i2 = await page.evaluate(() => VK.info());
    ok(i2.dorfNr === 2 && i2.dorfName === 'Birkenstrand' && i2.typen.includes('feindbogen') && (await page.textContent('#start h1')) === 'Birkenstrand', 'Tipp auf Dorf 2 öffnet den Raubzug dorthin, mit feindlichen Bogenschützen');
    ohneFehler(page, 'keine Fehler auf Karte und in Dorf 2');
    // gesperrtes Dorf über die Adresse (seit 8.12.)
    await page.goto(URL + '?grafik=sparsam&dorf=3&start'); await page.waitForFunction('window.VK && VK.bereit', null, { timeout: 240000 }); await page.waitForTimeout(500);
    const g3 = await page.evaluate(() => ({ text: document.getElementById('startText').textContent, los: getComputedStyle(document.getElementById('los')).display, zurueck: document.getElementById('gesperrtZurueck')?.getAttribute('href'), läuft: VK.app.läuft }));
    ok(g3.text.includes('Noch gesperrt') && g3.text.includes('Birkenstrand') && g3.los === 'none' && g3.zurueck === 'dorf.html' && !g3.läuft, `gesperrtes Dorf 3 über die Adresse: „${g3.text}“, kein Start, Knopf zurück ins Dorf`);
    await bild(page, '40-dorf-gesperrt'); ohneFehler(page, 'keine Fehler beim gesperrten Dorf'); await ctx.close(); }
  { page = await neu('dorf=6&auto&start&tempo=2&seed=3', undefined, 2); let sehnen = 0, i;
    for (let k = 0; k < 25; k++) { await page.waitForTimeout(1000); i = await page.evaluate(() => VK.info()); sehnen = Math.max(sehnen, i.sehnen); }
    const b6 = i.bauten.filter(b => b.typ === 'turm').length, m6 = i.bauten.find(b => b.typ === 'palisade').max;
    ok(i.dorfName === 'Fürstenhof' && ['fuerst', 'hauptmann', 'feindbogen'].every(t => i.typen.includes(t)) && b6 === 3 && m6 === 650, 'Dorf 6: Fürst, Hauptmann, feindliche Schützen, 3 Türme, Steinmauer');
    ok(sehnen > 0, `Bogenschützen spannen mit Pfeil auf der Sehne (bis zu ${sehnen} gleichzeitig gesehen)`);
    ok(i.texturMB < 300, `Dorf 6 mit allen Figuren im Kampf: ${i.texturMB} MB Grafikspeicher (unter 300)`);
    await page.evaluate(() => { VK.zoome(0.1); VK.schiebe(-VK.kam.x - 9, -VK.kam.s - 5); }); await page.waitForTimeout(400);
    await bild(page, '16-dorf6'); ohneFehler(page, 'keine Fehler in Dorf 6'); await page.context().close(); }

  console.log('Kaserne und Truppe selbst aufstellen (seit 8.12.)');
  { const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 });
    await ctx.addInitScript(() => { if (!sessionStorage.getItem('gesetzt')) { sessionStorage.setItem('gesetzt', '1'); localStorage.setItem('vk_dorf', JSON.stringify({ v: 3, zeit: Date.now(), roh: { holz: 2000, lehm: 2000, eisen: 2000, gold: 80 },
      stufe: { langhaus: 3, holzfaeller: 1, lehmgrube: 1, eisenmine: 1, vorratshaus: 1, schmiede: 1, trainingsplatz: 1, wachturm: 1, palisade: 1, werft: 1, methalle: 0, kaserne: 0 }, voll: { holzfaeller: 0, lehmgrube: 0, eisenmine: 0 }, bau: null, raubzuege: 2, karte: { runen: { 1: 2 } } })); } });
    page = await dorfSeite(ctx, '?grafik=sparsam&ansicht=bild');
    const ka = await page.evaluate(() => VD.bauListe().find(e => e.art === 'kaserne'));
    ok(ka && ka.ok && ka.n === 0 && ka.zeit === 4, 'die Kaserne steht in der Bauliste und lässt sich bauen');
    ohneFehler(page, 'keine Fehler im Dorf'); await page.close();
    await ctx.addInitScript(() => { try { const d = JSON.parse(localStorage.getItem('vk_dorf')); if (d.stufe.kaserne === 0) { d.stufe.kaserne = 3; localStorage.setItem('vk_dorf', JSON.stringify(d)); } } catch (e) {} });
    const rz = await ctx.newPage(); rz.fehler = []; rz.on('pageerror', e => rz.fehler.push(e.message)); rz.on('console', m => { if (m.type() === 'error') rz.fehler.push(m.text()); });
    await rz.goto(URL + '?grafik=sparsam&auto&dorf&tempo=8&seed=4'); await rz.waitForFunction('window.VK && VK.bereit', null, { timeout: 240000 });
    const zeilen = await rz.$$eval('.aKrieger', d => d.map(x => ({ k: x.dataset.k, zu: x.classList.contains('zu') })));
    ok(zeilen.length === 7 && zeilen.every(z => !z.zu) && (await rz.textContent('.aKopf span')) === 'Plätze 14 / 14', 'Startfenster: 7 Krieger zur Wahl (Kaserne Stufe 3), Plätze 14 / 14');
    const klick = async (k, m, n = 1) => { for (let i = 0; i < n; i++) await rz.click(`[data-k="${k}"] [data-m="${m}"]`); };
    await klick('axt', '-1', 5); await klick('bogen', '-1', 2); await klick('seherin', '1'); await klick('berserker', '1'); await klick('speer', '1'); await klick('schildmaid', '1');
    const gespeichert = await rz.evaluate(() => JSON.parse(localStorage.getItem('vk_dorf')).aufstellung?.truppe);
    ok(JSON.stringify(gespeichert) === JSON.stringify({ schild: 2, axt: 1, bogen: 2, seherin: 1, berserker: 1, speer: 1, schildmaid: 1 }) && await rz.isDisabled('[data-k="axt"] [data-m="1"]'),
      'Aufstellung mit + und − geändert und im Dorf gespeichert; volle Plätze sperren „+“');
    await bild(rz, '34-truppe'); ok(/Krieger fehlen/.test(await rz.textContent('#aufstellung')), 'neu gewählte Krieger müssen erst ausgebildet werden (seit 1.3)');
    await rz.click('#aFuellen'); await rz.waitForTimeout(200); await rz.click('[data-sofort="reihe"]'); await rz.waitForTimeout(200); ok(!(await rz.$('.aBereit.wenig')), 'aufgefüllt und mit Gold sofort bereit');
    await rz.click('#los'); await rz.waitForFunction(() => VK.app.läuft, null, { timeout: 240000 });
    ok((await rz.$$('.kk')).length === 8, 'unten 8 Karten: alle mitgenommenen Krieger samt Anführer');
    await rz.waitForTimeout(9000); await bild(rz, '35-neue-krieger');
    ok(await warte(rz, () => VK.info().fertig, null, 400000), 'der Raubzug mit den neuen Kriegern läuft zu Ende');
    const i = await rz.evaluate(() => ({ ...VK.info(), heil: VK.app.heilungen }));
    ok(['berserker', 'speer', 'schildmaid', 'seherin'].every(t => i.typen.includes(t)), `alle vier neuen Krieger waren auf dem Feld (${i.typen.join(', ')})`);
    ok(i.heil > 0, `die Seherin hat geheilt (${i.heil}×)`);
    ok(i.texturMB < 300, `Grafikspeicher mit den neuen Figuren: ${i.texturMB} MB (unter 300)`);
    ohneFehler(rz, 'keine Fehler im Raubzug mit eigener Aufstellung'); await ctx.close(); }

  console.log('Feldschlachten (seit 8.12.)');
  { const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 });
    await ctx.addInitScript(() => { if (!sessionStorage.getItem('gesetzt')) { sessionStorage.setItem('gesetzt', '1'); localStorage.setItem('vk_dorf', JSON.stringify({ v: 3, zeit: Date.now(), roh: { holz: 100, lehm: 100, eisen: 100, gold: 20 },
      stufe: { langhaus: 2, holzfaeller: 1, lehmgrube: 1, eisenmine: 1, vorratshaus: 1, schmiede: 1, trainingsplatz: 1, wachturm: 1, palisade: 1, werft: 1, methalle: 0, kaserne: 0 }, voll: { holzfaeller: 0, lehmgrube: 0, eisenmine: 0 }, bau: null, raubzuege: 2, karte: { runen: { 1: 2 }, schlachten: { 1: 2 } } })); } });
    page = await dorfSeite(ctx, '?grafik=sparsam'); await page.waitForTimeout(800);
    await page.click('#raubzug'); await page.waitForTimeout(300);
    const sl = await page.$$eval('#schlachten .sl', b => b.map(x => ({ frei: !x.disabled, text: x.textContent, schnee: x.classList.contains('schnee') })));
    ok(sl.length === 10 && sl[0].frei && sl[1].frei && !sl[2].frei && sl[0].text.includes('◆◆◇') && sl.some(x => x.schnee), 'Karte: Reihe mit 10 Feldschlachten, Schlacht 1 mit 2 Runen, 2 frei, 3 gesperrt, Schnee markiert');
    await page.evaluate(() => document.getElementById('schlachten').scrollIntoView()); await bild(page, '36-schlachten-karte');
    await Promise.all([page.waitForURL(/index\.html\?schlacht=2/), page.click('[data-schlacht="2"]')]);
    await page.waitForFunction('window.VK && VK.bereit', null, { timeout: 240000 });
    const s2 = await page.evaluate(() => VK.info());
    ok(s2.schlacht === 2 && s2.gelaende === 'wiese' && (await page.textContent('#start h1')) === 'Birkenfeld' && s2.bauten.length === 0 && s2.typen.length > 0 && s2.typen.every(t => ['wache', 'feindbogen'].includes(t)), `Tipp auf Schlacht 2 öffnet das Schlachtfeld: keine Gebäude, die erste Welle des Gegners steht bereit (${s2.typen.join(', ')})`);
    await page.click('#los'); await warte(page, () => VK.app.läuft, null, 60000);
    ok((await page.textContent('#beuteKasten')).includes('Lohn für den Sieg') && (await page.textContent('#prozent')).startsWith('Feinde übrig'), 'oben: Lohn für den Sieg und Feinde übrig');
    await tippe(page, 0, -12); const vorher = (await info(page)).eigene;
    await tippe(page, 0, 8); await page.waitForTimeout(300); const nachher = (await info(page)).eigene;
    ok(vorher === 0 && nachher === 1, 'Tippen in der gegnerischen Hälfte setzt nichts ab, in der eigenen einen Krieger');
    ohneFehler(page, 'keine Fehler auf der Karte und im Schlachtfeld'); await page.close();
    // ganze Schlacht mit dem Computer-Spieler, Lohn landet im Dorf
    const rz = await ctx.newPage(); rz.fehler = []; rz.on('pageerror', e => rz.fehler.push(e.message)); rz.on('console', m => { if (m.type() === 'error') rz.fehler.push(m.text()); });
    await rz.goto(URL + '?grafik=sparsam&schlacht=2&auto&dorf&tempo=6&seed=4'); await rz.waitForFunction('window.VK && VK.bereit', null, { timeout: 240000 });
    const roh0 = await rz.evaluate(() => JSON.parse(localStorage.getItem('vk_dorf')).roh.holz);
    await rz.click('#los'); await rz.waitForTimeout(7000); await rz.evaluate(() => { VK.zoome(0.45); }); await rz.waitForTimeout(1500); await bild(rz, '37-schlacht-wiese');
    ok(await warte(rz, () => VK.info().fertig && document.getElementById('ergebnis').classList.contains('an'), null, 400000), 'die Feldschlacht läuft zu Ende, das Ergebnis erscheint');
    const e = await rz.evaluate(() => ({ ...VK.info(), dorf: JSON.parse(localStorage.getItem('vk_dorf')), titel: document.getElementById('ergTitel').textContent, text: document.getElementById('ergText').textContent }));
    ok(e.sieg && e.runen >= 1 && e.titel.includes('Sieg') && e.feindeUebrig === 0, `gewonnen: ${e.runen} Runen, „${e.titel}“`);
    ok(e.dorf.karte.schlachten[2] === e.runen && e.dorf.roh.holz > roh0 && e.text.includes('Neue Schlacht frei'), `Runen und Lohn im Dorf verbucht (Holz ${roh0} → ${e.dorf.roh.holz}), Schlacht 3 frei`);
    ok(e.texturMB < 300, `Grafikspeicher in der Feldschlacht: ${e.texturMB} MB (unter 300)`);
    await bild(rz, '38-schlacht-ergebnis'); ohneFehler(rz, 'keine Fehler in der Feldschlacht');
    // gesperrte Schlacht über die Adresse (seit 8.12.): Schlacht 3 ist jetzt frei, Schlacht 5 nicht
    await rz.goto(URL + '?grafik=sparsam&schlacht=5&start'); await rz.waitForFunction('window.VK && VK.bereit', null, { timeout: 240000 }); await rz.waitForTimeout(500);
    const g5 = await rz.evaluate(() => ({ text: document.getElementById('startText').textContent, los: getComputedStyle(document.getElementById('los')).display, läuft: VK.app.läuft }));
    ok(g5.text.includes('Noch gesperrt') && g5.text.includes('Steinacker') === false && g5.text.includes('Rabenfurt') && g5.los === 'none' && !g5.läuft, `gesperrte Schlacht 5 über die Adresse: „${g5.text}“, kein Start`);
    await rz.goto(URL + '?grafik=sparsam&schlacht=3'); await rz.waitForFunction('window.VK && VK.bereit', null, { timeout: 240000 });
    ok(!(await rz.textContent('#startText')).includes('Noch gesperrt') && await rz.isVisible('#los'), 'Schlacht 3 (eben freigespielt) lässt sich starten');
    await bild(rz, '41-schlacht-gesperrt-nicht');
    // Schnee
    await rz.goto(URL + '?grafik=sparsam&schlacht=6&auto&tempo=2&seed=2'); await rz.waitForFunction('window.VK && VK.bereit', null, { timeout: 240000 });
    await rz.click('#los'); await rz.waitForTimeout(9000); await rz.evaluate(() => { VK.zoome(0.45); }); await rz.waitForTimeout(1500);
    const sn = await rz.evaluate(() => VK.info());
    ok(sn.gelaende === 'schnee' && sn.typen.includes('hauptmann') && sn.typen.includes('draugr') && !sn.typen.includes('wache') && sn.feindeUebrig > 0, 'Schlacht 6 im Schnee: Draugr statt Wachen, mit Hauptmann');
    await bild(rz, '39-schlacht-schnee'); ohneFehler(rz, 'keine Fehler im Schnee');
    // Frostriese (seit 8.12. abends): Schlacht 8 mit voll ausgebautem Dorf, er kommt mit der letzten Welle nach 45 s
    await rz.evaluate(() => { const d = JSON.parse(localStorage.getItem('vk_dorf')); delete d.krieger; delete d.laufend; localStorage.removeItem('vk_kampf'); for (const k of Object.keys(d.stufe)) d.stufe[k] = 3; delete d.aufstellung;
      d.karte ??= { runen: {} }; d.karte.schlachten = { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1 }; d.zeit = Date.now(); localStorage.setItem('vk_dorf', JSON.stringify(d)); });
    await rz.goto(URL + '?grafik=sparsam&schlacht=8&auto&dorf&tempo=8&seed=3'); await rz.waitForFunction('window.VK && VK.bereit', null, { timeout: 240000 });
    const st8 = await rz.evaluate(() => ({ hinweis: document.getElementById('aGegner')?.textContent ?? document.getElementById('startText').textContent, los: document.getElementById('los').textContent }));
    ok(st8.hinweis.includes('Draugr') && st8.hinweis.includes('Frostriese') && st8.los === 'Schlacht starten', `Startfenster warnt vor Draugr und Frostriese: „${st8.hinweis}“`);
    await rz.click('#los');
    const da = await warte(rz, 'VK.info().typen.includes("frostriese")', null, 500000);
    const ban = await rz.textContent('#banner');
    ok(da && ban.includes('Frostriese') && (await rz.evaluate(() => VK.fehlend.length)) === 0, `der Frostriese kommt mit der letzten Welle („${ban}“), Figur geladen`);
    const wu = await warte(rz, 'VK.app.wuchten > 0 || VK.app.r.fertig', null, 300000);
    await rz.evaluate(() => { const f = VK.app.r.figuren.find(f => f.typ === 'frostriese'); VK.app.tempo = 1; VK.kam.x = f.x; VK.kam.s = f.z + 2; VK.zoome(0.3); }); await rz.waitForTimeout(1200);
    const fr = await rz.evaluate(() => ({ w: VK.app.wuchten, tex: VK.info().texturMB }));
    ok(wu && fr.w > 0, `seine Keule trifft mehrere Krieger auf einmal (${fr.w} Rundschläge)`);
    ok(fr.tex < 300, `Grafikspeicher mit Draugr und Frostriese: ${fr.tex} MB (unter 300)`);
    await bild(rz, '42-frostriese'); ohneFehler(rz, 'keine Fehler mit dem Frostriesen'); await ctx.close(); }

  console.log('Computer-Dörfer (seit 9.12.)');
  { const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 });
    await ctx.addInitScript(() => { if (!sessionStorage.getItem('gesetzt')) { sessionStorage.setItem('gesetzt', '1'); localStorage.setItem('vk_dorf', JSON.stringify({ v: 2, zeit: Date.now(), roh: { holz: 700, lehm: 700, eisen: 300, gold: 200 },
      stufe: { langhaus: 2, holzfaeller: 1, lehmgrube: 1, eisenmine: 1, vorratshaus: 2, schmiede: 1, trainingsplatz: 1, wachturm: 1, palisade: 1, werft: 1, methalle: 0, kaserne: 0 }, voll: { holzfaeller: 0, lehmgrube: 0, eisenmine: 0 }, bau: null, raubzuege: 2, karte: { runen: { 1: 2 } } })); } });
    let dp = await dorfSeite(ctx, '?grafik=sparsam'); await dp.waitForTimeout(800);
    await dp.evaluate(() => VD.gegnerSuchen()); await dp.waitForSelector('#gLos', { timeout: 20000 }).catch(() => {});
    const gs = await dp.evaluate(() => ({ titel: document.querySelector('#fensterInhalt h2')?.textContent ?? '', text: document.getElementById('fensterInhalt').textContent, weiter: !!document.getElementById('gWeiter') }));
    ok(gs.titel.startsWith('⚔️') && gs.text.includes('Mögliche Beute') && gs.weiter && !/bot|computer/i.test(gs.titel), `ohne Konto findet „Gegner suchen“ ein Dorf: „${gs.titel}“`);
    await bild(dp, '43-bot-gegner');
    { const g = await dp.evaluate((sel) => [...document.querySelectorAll(sel + ' img.roh')].map(i => i.complete && i.naturalWidth > 0), '#roh'), f = await dp.evaluate((sel) => [...document.querySelectorAll(sel + ' img.roh')].map(i => i.complete && i.naturalWidth > 0), '#fensterInhalt');
      ok(g.length === 4 && g.every(Boolean) && f.length > 0 && f.every(Boolean), `gemalte Rohstoff-Bilder geladen (Leiste ${g.length}, Fenster ${f.length})`); }
    await dp.click('#gWeiter'); await dp.waitForSelector('#gLos'); const t2 = await dp.textContent('#fensterInhalt h2');
    ok(t2 !== gs.titel, `„Nächster“ zeigt einen anderen (${t2})`);
    await Promise.all([dp.waitForURL(/ziel=gegner/, { timeout: 60000 }), dp.click('#gLos')]);
    const gegner = await dp.evaluate(() => JSON.parse(localStorage.getItem('vk_gegner')));
    ok(gegner?.bot !== undefined && gegner.dorf.orte.length > 0, 'Angreifen öffnet den Überfall auf das Computer-Dorf');
    await dp.goto(URL + '?ziel=gegner&auto&tempo=8&grafik=sparsam&seed=4'); await dp.waitForFunction('window.VK && VK.bereit', null, { timeout: 240000 });
    const roh0 = await dp.evaluate(() => JSON.parse(localStorage.getItem('vk_dorf')).roh);
    await dp.click('#los'); await warte(dp, 'VK.app.r.fertig && document.getElementById("ergebnis").classList.contains("an")', null, 600000); await dp.waitForTimeout(800);
    const e = await dp.evaluate(() => ({ runen: VK.app.r.runen(), beute: VK.app.beute, d: JSON.parse(localStorage.getItem('vk_dorf')), gegner: localStorage.getItem('vk_gegner'), name: document.querySelector('#start h1')?.textContent }));
    ok(e.gegner === null && e.d.raubzuege === 3, `Überfall auf ${gegner.name} verbucht (${e.runen} Runen)`);
    ok(e.runen === 0 || (e.d.botSchutz?.[gegner.id] > Date.now() && ['holz', 'lehm', 'eisen', 'gold'].some(k => e.d.roh[k] > roh0[k])), 'Beute im Lager, der Bot hat danach 8 Stunden Ruhe');
    { const e = await dp.evaluate((sel) => [...document.querySelectorAll(sel + ' img.roh')].map(i => i.complete && i.naturalWidth > 0), '#ergBeute'); ok(e.length > 0 && e.every(Boolean), 'Ergebnis zeigt die Beute mit gemalten Bildern'); }
    await bild(dp, '44-bot-ergebnis'); ohneFehler(dp, 'keine Fehler beim Überfall auf ein Computer-Dorf');
    // Bot greift an (?botangriff erzwingt einen Angriff)
    const r0 = await dp.evaluate(() => JSON.parse(localStorage.getItem('vk_dorf')).roh);   // vor dem Öffnen: der Angriff kommt gleich beim Laden
    await dp.goto(URL.replace('index.html', 'dorf.html') + '?grafik=sparsam&botangriff'); await dp.waitForFunction('window.VD && VD.bereit', null, { timeout: 120000 });
    ok(await warte(dp, 'VD.botBerichte() > 0', null, 40000), 'ein Computer-Wikinger greift das Dorf an, Bericht erscheint');
    const ba = await dp.evaluate(() => ({ text: document.getElementById('fensterInhalt').textContent, rache: !!document.getElementById('gRache'), roh: { ...VD.dorf.roh }, b: VD.dorf.botBerichte?.at(-1), plan: VD.dorf.botAngriff }));
    ok(ba.rache && ba.b && ['holz', 'lehm', 'eisen', 'gold'].every(k => r0[k] - ba.roh[k] === (ba.b.beute[k] ?? 0)) && ba.plan.naechster > Date.now() + 9 * 3600e3, `Bericht: „${ba.text.slice(0, 120)}…“, Verlust vom Lager abgezogen, nächster Angriff geplant`);
    await bild(dp, '45-bot-angriff');
    await dp.click('#gRache'); await dp.waitForSelector('#gLos'); const ra = await dp.textContent('#fensterInhalt');
    ok(ra.includes('Rache') && ra.includes(ba.b.name), 'Rache zeigt genau diesen Angreifer');
    await bild(dp, '46-bot-rache'); ohneFehler(dp, 'keine Fehler bei Bot-Angriff und Rache'); await ctx.close(); }

  console.log('Kapitel 2 „Eisküste“ und Wochenaufgaben (seit 9.12.)');
  { const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 });
    await ctx.addInitScript(() => { if (!sessionStorage.getItem('gesetzt')) { sessionStorage.setItem('gesetzt', '1'); localStorage.setItem('vk_dorf', JSON.stringify({ v: 3, zeit: Date.now(), roh: { holz: 3000, lehm: 3000, eisen: 2000, gold: 300 },
      stufe: { langhaus: 3, holzfaeller: 3, lehmgrube: 3, eisenmine: 3, vorratshaus: 3, schmiede: 3, trainingsplatz: 3, wachturm: 3, palisade: 3, werft: 3, methalle: 3, kaserne: 3 }, voll: { holzfaeller: 0, lehmgrube: 0, eisenmine: 0 }, bau: null, raubzuege: 9,
      karte: { runen: { 1: 3, 2: 3, 3: 2, 4: 2, 5: 2, 6: 1 }, schlachten: { 1: 3 } } })); } });
    let kp = await dorfSeite(ctx, '?grafik=sparsam'); await kp.waitForTimeout(1000);
    await kp.click('#schritte [data-klapp]'); await kp.waitForTimeout(200);
    const sch = await kp.evaluate(() => ({ text: document.getElementById('schritte').textContent, zeilen: document.querySelectorAll('#schritte div').length }));
    ok(sch.text.includes('Aufgaben heute') && sch.text.includes('Diese Woche') && sch.zeilen === 6, `oben links 3 Tages- und 3 Wochenaufgaben (${sch.zeilen} Zeilen)`);
    await bild(kp, '47-wochenaufgaben');
    await kp.click('#raubzug'); await kp.waitForTimeout(400);
    const k2 = await kp.evaluate(() => ({ neu: !!document.querySelector('.neuKapitel'), reiter: [...document.querySelectorAll('#kapitelReiter button')].map(b => b.className),
      orte: [...document.querySelectorAll('#landkarte .ort')].map(b => ({ n: +b.dataset.dorf, frei: !b.disabled })), sl: [...document.querySelectorAll('[data-schlacht]')].map(b => ({ n: +b.dataset.schlacht, frei: !b.disabled })),
      k2: document.getElementById('landkarte').classList.contains('k2') }));
    ok(k2.neu && k2.k2 && k2.reiter[1].includes('an') && k2.orte.length === 6 && k2.orte[0].n === 13 && k2.orte[0].frei && !k2.orte[1].frei,
      'Rune in Fürstenhof: die Karte öffnet einmal von selbst „Kapitel 2 ist frei“, 6 Dörfer, Dorf 13 frei, Dorf 14 gesperrt');
    ok(k2.sl.length === 5 && k2.sl[0].n === 11 && k2.sl[0].frei && !k2.sl[1].frei, 'Kapitel 2 hat 5 eigene Schlachten, Schlacht 11 ist frei (ohne Schlacht 10)');
    await bild(kp, '48-kapitel2-karte');
    await kp.click('[data-kap="1"]'); await kp.waitForTimeout(200);
    ok((await kp.$$('#landkarte .ort')).length === 12 && (await kp.$$('[data-schlacht]')).length === 10 && !(await kp.$('.neuKapitel')), 'Reiter „Kapitel 1“ zeigt wieder die 12 Dörfer und 10 Schlachten');
    await kp.click('[data-kap="2"]'); await kp.waitForTimeout(200);
    await Promise.all([kp.waitForURL(/index\.html\?dorf=13/), kp.click('[data-dorf="13"]')]);
    await kp.waitForFunction('window.VK && VK.bereit', null, { timeout: 240000 });
    const i13 = await kp.evaluate(() => ({ ...VK.info(), h1: document.querySelector('#start h1').textContent, text: document.querySelector('#start p').textContent }));
    ok(i13.dorfNr === 13 && i13.h1 === 'Reifhafen' && i13.schnee && i13.typen.includes('draugr') && i13.text.includes('Kapitel 2'), `Dorf 13 „Reifhafen“ im Schnee mit Draugr („${i13.text.slice(0, 60)}…“)`);
    ohneFehler(kp, 'keine Fehler auf der Karte von Kapitel 2 und in Dorf 13');
    await kp.goto(URL + '?grafik=sparsam&dorf=13&auto&tempo=2&seed=3'); await kp.waitForFunction('window.VK && VK.bereit', null, { timeout: 240000 });
    await kp.click('#los'); await kp.waitForTimeout(9000); await kp.evaluate(() => { VK.zoome(0.1); VK.schiebe(-VK.kam.x - 9, -VK.kam.s - 5); }); await kp.waitForTimeout(500);
    const t13 = await kp.evaluate(() => VK.info().texturMB); ok(t13 < 300, `Dorf 13 im Kampf: ${t13} MB Grafikspeicher (unter 300)`);
    await bild(kp, '49-dorf13-schnee'); ohneFehler(kp, 'keine Fehler im Raubzug auf Dorf 13');
    // Schlacht 11 ist frei, Dorf 14 noch gesperrt; Jarlsfeste (Dorf 18) mit dem Frostriesen
    await kp.evaluate(() => localStorage.removeItem('vk_kampf'));   // seit 1.3 zählt ein abgebrochener Kampf nachträglich und machte Dorf 14 frei
    await kp.goto(URL + '?grafik=sparsam&schlacht=11'); await kp.waitForFunction('window.VK && VK.bereit', null, { timeout: 240000 });
    ok((await kp.textContent('#start h1')) === 'Eiswacht' && await kp.isVisible('#los'), 'Schlacht 11 „Eiswacht“ lässt sich starten');
    await kp.goto(URL + '?grafik=sparsam&dorf=14'); await kp.waitForFunction('window.VK && VK.bereit', null, { timeout: 240000 }); await kp.waitForTimeout(300);
    const g14 = await kp.textContent('#startText'); ok(g14.includes('Noch gesperrt') && g14.includes('Reifhafen'), `Dorf 14 über die Adresse gesperrt: „${g14}“`);
    await kp.evaluate(() => { const d = JSON.parse(localStorage.getItem('vk_dorf')); delete d.krieger; delete d.laufend; localStorage.removeItem('vk_kampf'); for (let n = 13; n <= 17; n++) d.karte.runen[n] = 1; localStorage.setItem('vk_dorf', JSON.stringify(d)); });
    await kp.goto(URL + '?grafik=sparsam&dorf=18&auto&tempo=2&seed=5'); await kp.waitForFunction('window.VK && VK.bereit', null, { timeout: 240000 });
    const i18 = await kp.evaluate(() => VK.info());
    ok(i18.dorfName === 'Jarlsfeste' && i18.typen.includes('frostriese') && i18.schnee && (await kp.textContent('#start')).includes('Frostriese'), 'Dorf 18 „Jarlsfeste“: der Frostriese steht unter den Wachen, Hinweis im Startfenster');
    await kp.click('#los'); await kp.waitForTimeout(6000);
    const t18 = await kp.evaluate(() => VK.info().texturMB); ok(t18 < 300, `Jarlsfeste im Kampf: ${t18} MB Grafikspeicher (unter 300)`);
    await kp.evaluate(() => { VK.zoome(0.1); VK.schiebe(-VK.kam.x - 4, -VK.kam.s - 8); }); await kp.waitForTimeout(500);
    await bild(kp, '50-jarlsfeste'); ohneFehler(kp, 'keine Fehler in der Jarlsfeste'); await ctx.close(); }

  console.log('Kapitel 3 „Drachenküste“ mit Seeschlange und Drache (seit 10.12.)');
  { const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 });
    await ctx.addInitScript(() => { if (!sessionStorage.getItem('gesetzt')) { sessionStorage.setItem('gesetzt', '1'); localStorage.setItem('vk_dorf', JSON.stringify({ v: 3, zeit: Date.now(), roh: { holz: 3000, lehm: 3000, eisen: 2000, gold: 300 },
      stufe: { langhaus: 3, holzfaeller: 3, lehmgrube: 3, eisenmine: 3, vorratshaus: 3, schmiede: 3, trainingsplatz: 3, wachturm: 3, palisade: 3, werft: 3, methalle: 3, kaserne: 3 }, voll: { holzfaeller: 0, lehmgrube: 0, eisenmine: 0 }, bau: null, raubzuege: 30, kapitel2Gesehen: true,
      karte: { runen: Object.fromEntries(Array.from({ length: 18 }, (_, i) => [i + 1, 1])), schlachten: Object.fromEntries(Array.from({ length: 15 }, (_, i) => [i + 1, 1])) },
      aufstellung: { truppe: { anfuehrer: 1, schild: 2, berserker: 2, speer: 3, seherin: 1, axt: 3, schildmaid: 2, bogen: 2 }, max: 22 } })); } });
    let kp = await dorfSeite(ctx, '?grafik=sparsam'); await kp.waitForTimeout(1000);
    await kp.click('#raubzug'); await kp.waitForTimeout(400);
    const k3 = await kp.evaluate(() => ({ neu: document.querySelector('.neuKapitel')?.textContent ?? '', reiter: [...document.querySelectorAll('#kapitelReiter button')].map(b => b.className),
      orte: [...document.querySelectorAll('#landkarte .ort')].map(b => ({ n: +b.dataset.dorf, frei: !b.disabled })), sl: [...document.querySelectorAll('[data-schlacht]')].map(b => ({ n: +b.dataset.schlacht, frei: !b.disabled, text: b.textContent })),
      k3: document.getElementById('landkarte').classList.contains('k3') }));
    ok(k3.neu.includes('Kapitel 3') && k3.k3 && k3.reiter.length === 3 && k3.reiter[2].includes('an') && k3.orte.length === 6 && k3.orte[0].n === 19 && k3.orte[0].frei && !k3.orte[1].frei,
      'Rune in der Jarlsfeste: die Karte öffnet einmal von selbst „Kapitel 3 ist frei“, 6 Dörfer, Dorf 19 frei, Dorf 20 gesperrt');
    ok(k3.sl.length === 5 && k3.sl[0].n === 16 && k3.sl[0].frei && !k3.sl[1].frei && k3.sl[4].text.includes('🐉'), 'Kapitel 3 hat 5 Schlachten, Schlacht 16 frei, Schlacht 20 mit dem Drachen');
    await bild(kp, '51-kapitel3-karte');
    await kp.click('[data-kap="2"]'); await kp.waitForTimeout(200);
    ok((await kp.$$('#landkarte .ort')).length === 6 && (await kp.$eval('#landkarte', e => e.className)) === 'k2', 'Reiter „Kapitel 2“ zeigt wieder die Eisküste');
    ohneFehler(kp, 'keine Fehler auf der Karte von Kapitel 3');
    // Seeschlange in Dorf 21 „Glutstrand“
    await kp.goto(DORF.replace('dorf.html', 'impressum.html')); // Dorf zuerst schließen, sonst schreibt es beim Verlassen den alten Stand zurück
    await kp.evaluate(() => { const d = JSON.parse(localStorage.getItem('vk_dorf')); delete d.krieger; delete d.laufend; localStorage.removeItem('vk_kampf'); d.karte.runen[19] = 1; d.karte.runen[20] = 1; localStorage.setItem('vk_dorf', JSON.stringify(d)); });
    await kp.goto(URL + '?grafik=sparsam&dorf=21&tempo=2&seed=3'); await kp.waitForFunction('window.VK && VK.bereit', null, { timeout: 240000 });
    const i21 = await kp.evaluate(() => ({ ...VK.info(), text: document.querySelector('#start').textContent }));
    ok(i21.dorfName === 'Glutstrand' && i21.typen.includes('seeschlange') && i21.text.includes('Kapitel 3') && i21.text.includes('Seeschlange'), 'Dorf 21 „Glutstrand“: Seeschlange vor dem Strand, Hinweis im Startfenster');
    await kp.click('#los'); await kp.waitForTimeout(500);
    await kp.evaluate(() => { const s = VK.app.r.figuren.find(f => f.typ === 'seeschlange'); for (let k = 0; k < 5; k++) VK.absetzenWelt('axt', s.x - 2 + k * 0.8, 20.6); });
    const ta = await warte(kp, 'VK.app.taucher > 0 && VK.app.r.figuren.some(f => f.typ === "seeschlange" && !f.unten)', null, 120000);
    await kp.evaluate(() => { VK.app.tempo = 1; const s = VK.app.r.figuren.find(f => f.typ === 'seeschlange'); VK.kam.x = s.x; VK.kam.s = s.z - 1; VK.zoome(0.1); }); await kp.waitForTimeout(1500);
    const s21 = await kp.evaluate(() => ({ tex: VK.info().texturMB, fehlend: VK.fehlend.length, wucht: VK.app.wuchten, tot: VK.app.r.figuren.filter(f => f.team === 0 && f.zustand === 'tot').length }));
    ok(ta && s21.fehlend === 0 && s21.tex < 300, `sie taucht unter und wieder auf, Modell geladen, ${s21.tex} MB Grafikspeicher (unter 300)`);
    await bild(kp, '52-seeschlange'); ohneFehler(kp, 'keine Fehler mit der Seeschlange');
    // Drache in Schlacht 20 „Drachenhort“ (voll ausgebaut, gemischte Truppe; er kommt mit der letzten Welle nach 45 s)
    await kp.evaluate(() => { const d = JSON.parse(localStorage.getItem('vk_dorf')); delete d.krieger; delete d.laufend; localStorage.removeItem('vk_kampf'); for (let n = 16; n <= 19; n++) d.karte.schlachten[n] = 1; localStorage.setItem('vk_dorf', JSON.stringify(d)); });
    await kp.goto(URL + '?grafik=sparsam&schlacht=20&auto&dorf&tempo=8&seed=3'); await kp.waitForFunction('window.VK && VK.bereit', null, { timeout: 240000 });
    const st20 = await kp.evaluate(() => document.getElementById('aGegner')?.textContent ?? document.getElementById('startText').textContent);
    ok(st20.includes('Drache') && st20.includes('Pfeile und Speere'), `Startfenster warnt vor dem Drachen: „${st20}“`);
    await kp.click('#los');
    const dda = await warte(kp, 'VK.info().typen.includes("drache")', null, 500000), ban = await kp.textContent('#banner');
    ok(dda && ban.includes('Drache') && (await kp.evaluate(() => VK.fehlend.length)) === 0, `der Drache kommt mit der letzten Welle („${ban}“), Modell geladen`);
    await kp.evaluate(() => { VK.app.tempo = 2; });
    const fe = await warte(kp, 'VK.app.feuerstoesse > 0 || VK.app.r.fertig', null, 300000);
    await kp.evaluate(() => { VK.app.tempo = 1; const f = VK.app.r.figuren.find(f => f.typ === 'drache'); VK.kam.x = f.x; VK.kam.s = f.z - 2; VK.zoome(0.3); }); await kp.waitForTimeout(1200);
    const d20 = await kp.evaluate(() => ({ feuer: VK.app.feuerstoesse, tex: VK.info().texturMB, fertig: VK.app.r.fertig }));
    ok(fe && d20.feuer > 0, `er speit Feuer (${d20.feuer}×)`);
    ok(d20.tex < 300, `Grafikspeicher mit dem Drachen: ${d20.tex} MB (unter 300)`);
    await bild(kp, '53-drache'); ohneFehler(kp, 'keine Fehler mit dem Drachen'); await ctx.close(); }

  await browser.close();
  console.log(fehler ? `\n${fehler} Prüfung(en) fehlgeschlagen` : '\nAlles grün');
  process.exit(fehler ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
