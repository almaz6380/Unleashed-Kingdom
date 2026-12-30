// Seit Regeln 12: erster Raubzug ohne Vorratshaus, Tageslohn, Händler, Treibgut, Fähigkeiten und Zauber im Kampf, Überfall ansehen.
// Aufruf: im Repo-Ordner python3 -m http.server 8766, dann NODE_PATH=$(npm root -g) node vikings/tests/etappen.test.cjs
const { chromium } = require('playwright');
const B = 'http://localhost:8766/vikings/', BILD = __dirname + '/screenshots/';
let fehler = 0; const ok = (b, t) => { console.log((b ? '  ✓ ' : '  ✗ ') + t); if (!b) fehler++; };
(async () => {
  const br = await chromium.launch(), c = await br.newContext({ viewport: { width: 640, height: 360 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await c.addInitScript(() => { try { localStorage.setItem('vk_server', 'lokal'); localStorage.setItem('vk_hinweisApp', '1'); if (!localStorage.getItem('vk_tipps')) localStorage.setItem('vk_tipps', 'aus'); } catch (_) {} });
  const p = await c.newPage(), seite = []; p.on('pageerror', e => seite.push(String(e)));
  const dorf = async q => { await p.goto(B + 'dorf.html?grafik=sparsam&still' + q); await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 120000 }); await p.waitForTimeout(900); };
  const kampf = async q => { await p.goto(B + 'index.html?grafik=sparsam' + q); await p.waitForFunction('window.VK && VK.bereit', null, { timeout: 120000 }); };
  const klick = s => p.evaluate(s => document.querySelector(s).click(), s), text = () => p.evaluate(() => document.getElementById('fensterInhalt').textContent);
  const stand = () => p.evaluate(() => VD.server.liesStand());

  // ---------- erster Raubzug ----------
  await dorf('&neu');
  ok(await p.evaluate(() => !document.getElementById('raubzug').classList.contains('gesperrt')), 'neues Dorf: „Raubzug“ ist ohne Vorratshaus frei');
  ok(await p.evaluate(() => getComputedStyle(document.getElementById('mehrKnoepfe')).display === 'none'), 'vor dem ersten Raubzug: noch keine Knöpfe für Tageslohn und Händler');
  await Promise.all([p.waitForURL(/index\.html\?dorf=1/), klick('#raubzug')]); await p.waitForFunction('window.VK && VK.bereit', null, { timeout: 120000 });
  await klick('#los'); await p.waitForFunction(() => VK.app.läuft, null, { timeout: 60000 });
  ok(await p.evaluate(() => VK.app.erster && VK.app.schon && !VK.app.ohneVorrat), 'der Kampf zählt (kein Probekampf), mit Odins Hilfe und Schonzeit');
  await p.evaluate(() => { VK.app.tempo = 6; const r = VK.app.r; let i = 0; for (const [k, n] of Object.entries(VK.app.truppe)) for (let j = 0; j < n; j++) VK.absetzenWelt(k, -6 + (i++ % 7) * 2, r.strandZ ?? 17); });
  await p.waitForTimeout(600); ok(await p.evaluate(() => VK.app.r.figuren.filter(f => f.team === 0).length >= 5), 'Krieger sind abgesetzt');
  ok(await p.evaluate(() => document.querySelectorAll('#kraefte [data-kraft]').length >= 1), 'Knöpfe für Fähigkeiten sind da'); await p.screenshot({ path: BILD + '110-erster-raubzug.png' });
  await p.evaluate(() => { for (const b of [...document.querySelectorAll('#kraefte [data-kraft]')]) b.click(); VK.app.tempo = 12; });
  await p.waitForFunction(() => VK.app.r.fertig, null, { timeout: 180000 }); await p.waitForFunction(() => document.getElementById('ergebnis').classList.contains('an'), null, { timeout: 20000 }); await p.waitForTimeout(900);
  const erg = await p.evaluate(() => ({ runen: VK.app.r.runen(), kraefte: VK.app.r.eingaben.filter(e => e.art === 'kraft').length, sieg: document.getElementById('ergebnis').classList.contains('sieg') }));
  ok(erg.runen >= 1 && erg.sieg, `der erste Raubzug ist gewonnen (${erg.runen} Runen)`); ok(erg.kraefte >= 1, 'Fähigkeiten wurden eingesetzt und stehen in den Eingaben'); await p.screenshot({ path: BILD + '111-siegbild.png' });
  await dorf('');
  const s1 = await stand(); ok(s1.raubzuege === 1 && s1.karte?.runen?.[1] >= 1, 'verbucht: ein Raubzug, Runen in Moosbucht'); ok(Object.values(s1.krieger?.fertig ?? {}).reduce((a, b) => a + b, 0) >= 5, 'Schonzeit: die Krieger sind alle wieder da');
  ok(await p.evaluate(() => document.getElementById('raubzug').classList.contains('gesperrt')), 'danach: „Raubzug“ wartet auf das Vorratshaus');

  // ---------- Tageslohn, Händler, Treibgut ----------
  ok(await p.evaluate(() => getComputedStyle(document.getElementById('mehrKnoepfe')).display === 'flex' && document.getElementById('mTag').classList.contains('neu')), 'Knöpfe unten links sind da, der Tageslohn winkt'); await klick('#mTag'); await p.waitForTimeout(200);
  ok(/Tageslohn/.test(await text()), 'Fenster Tageslohn'); await p.screenshot({ path: BILD + '112-tageslohn.png' });
  const gold0 = s1.roh.gold; await klick('#tagHol'); await p.waitForTimeout(200); const s2 = await stand(); ok(s2.tag?.reihe === 1 && (s2.roh.holz > s1.roh.holz || s2.roh.gold > gold0), 'Tag 1 abgeholt'); ok(!(await p.evaluate(() => !!document.getElementById('tagHol'))), 'zweimal geht nicht');
  await klick('#fZu'); await klick('#mHandel'); await p.waitForTimeout(200); ok(/Händler/.test(await text()) && (await p.evaluate(() => document.querySelectorAll('#handelListe > div').length)) === 3, 'Händler mit drei Angeboten'); await p.screenshot({ path: BILD + '113-haendler.png' });
  const kann = await p.evaluate(() => { const b = document.querySelector('[data-handel]:not([disabled])'); if (b) b.click(); return !!b; }); await p.waitForTimeout(200);
  if (kann) ok((await stand()).handel?.weg?.length === 1, 'ein Tausch ist gebucht'); else console.log('  – kein Tausch bezahlbar (übersprungen)');
  await klick('#fZu');
  await p.evaluate(() => { const s = VD.server.liesStand(); s.treibgut = { nr: 1, naechstes: 0, da: { nr: 1, lohn: { holz: 120 } } }; VD.server.ersetze(s); });
  await dorf('&neigung=50&abstand=70'); ok(await p.evaluate(() => VD.mehr.info().kiste), 'Treibgut liegt am Strand'); await p.screenshot({ path: BILD + '114-treibgut.png' });
  const h0 = (await stand()).roh.holz; await p.evaluate(() => document.getElementById('treibMarke').click()); await p.waitForTimeout(200); const s3 = await stand(); ok(s3.roh.holz >= h0 && !s3.treibgut.da && s3.treibgut.naechstes > Date.now(), 'Treibgut geborgen, das nächste kommt später');

  // ---------- Zauber im Kampf ----------
  await p.evaluate(() => { const s = VD.server.liesStand(); Object.assign(s.stufe, { langhaus: 5, vorratshaus: 3, kaserne: 3, trainingsplatz: 2 }); s.orte.push({ id: 'vorratshaus1', art: 'vorratshaus', x: 14, z: -10, r: 0 }, { id: 'kaserne1', art: 'kaserne', x: -16, z: -10, r: 0 }, { id: 'trainingsplatz1', art: 'trainingsplatz', x: -16, z: 8, r: 0 });
    s.karte = { runen: { 1: 3, 2: 3 } }; s.raubzuege = 4; VD.server.ersetze(s); });
  await kampf('&dorf=3&seed=7'); await klick('#los'); await p.waitForFunction(() => VK.app.läuft, null, { timeout: 60000 });
  await p.evaluate(() => { let i = 0; for (const [k, n] of Object.entries(VK.app.truppe)) for (let j = 0; j < Math.min(n, 3); j++) VK.absetzenWelt(k, -6 + (i++ % 7) * 2, 17); }); await p.waitForTimeout(500);
  ok(await p.evaluate(() => document.querySelectorAll('#kraefte [data-zauber]').length === 2), 'Langhaus 5: Blitz und Heilung stehen bereit'); ok(await p.evaluate(() => !VK.app.schon), 'ab Langhaus 3 keine Schonzeit mehr');
  await klick('[data-zauber="blitz"]'); await p.waitForTimeout(100); ok(await p.evaluate(() => VK.app.zauber === 'blitz' && document.getElementById('hinweis').classList.contains('an')), 'Blitz gewählt: Hinweis „Tippe auf die Stelle“'); await p.screenshot({ path: BILD + '115-zauber.png' });
  const ziel = await p.evaluate(() => { const b = VK.app.r.bauten.find(b => !b.zerstoert); const q = VK.weltZuBild(b.x, b.z); return { x: q.x, y: q.y, leben: b.leben, i: VK.app.r.bauten.indexOf(b) }; });
  await p.touchscreen.tap(ziel.x, ziel.y); await p.waitForTimeout(300);
  ok(await p.evaluate(i => VK.app.r.eingaben.some(e => e.art === 'zauber' && e.was === 'blitz') && VK.app.zauber === null, ziel.i), 'Tipp ins Feld löst den Blitz aus'); ok(await p.evaluate(() => document.querySelectorAll('#kraefte [data-zauber]').length === 1), 'der Blitz ist verbraucht');
  await p.screenshot({ path: BILD + '116-blitz.png' });
  await p.evaluate(() => { VK.app.tempo = 12; }); await p.waitForFunction(() => VK.app.r.fertig, null, { timeout: 240000 }); await p.waitForFunction(() => VK.app.verbucht || document.getElementById('ergebnis').classList.contains('an'), null, { timeout: 20000 }); await p.waitForTimeout(800);
  ok(await p.evaluate(() => !/nicht|Fehler/.test(document.getElementById('meldung').textContent)), 'der Server-Nachbau nimmt den Kampf mit Zauber an');

  // ---------- Überfall ansehen ----------
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('vk_dorf')); localStorage.setItem('vk_wdh', JSON.stringify({ seed: 11, name: 'Ragnar', eingaben: [0, 1, 2, 3, 4, 5].map(i => ({ tick: 10 + i * 8, art: 'setze', typ: i % 2 ? 'axt' : 'schild', x: -5 + i * 2, z: 17 })).concat([{ tick: 200, art: 'kraft', typ: 'axt' }]),
    kampf: { ziel: { dorf: { orte: s.orte, stufe: s.stufe, mauer: s.mauer, krieger: s.krieger, wache: s.wache }, lager: { holz: 500 } }, truppe: { schild: 3, axt: 3 }, bonus: { kraft: true } } })); });
  await kampf('&wdh&start'); await p.waitForFunction(() => VK.app.läuft, null, { timeout: 60000 }); await p.waitForTimeout(1500);
  ok(await p.evaluate(() => getComputedStyle(document.getElementById('karten')).display === 'none' && getComputedStyle(document.getElementById('kraefte')).display === 'none'), 'Wiederholung: keine Karten, keine Knöpfe');
  await p.evaluate(() => { VK.app.tempo = 12; }); await p.waitForFunction(() => VK.app.r.tick > 260 || VK.app.r.fertig, null, { timeout: 120000 });
  ok(await p.evaluate(() => VK.app.r.figuren.filter(f => f.team === 0).length === 6 && VK.app.r.eingaben.some(e => e.art === 'kraft')), 'die Eingaben des Angreifers laufen ab (6 Krieger, eine Fähigkeit)'); await p.screenshot({ path: BILD + '117-wiederholung.png' });
  await klick('#aufgeben'); await p.waitForFunction(() => document.getElementById('ergebnis').classList.contains('an'), null, { timeout: 60000 }).catch(() => {});
  ok(/Wiederholung/.test(await p.evaluate(() => document.getElementById('ergTitel').textContent)), 'am Ende: „Wiederholung“, nichts wird verbucht');
  // ---------- Kriegsbuch (Daten nachgestellt, im echten Spiel aus der Tabelle ueberfall) ----------
  await dorf('');
  await p.evaluate(() => VD.mehr.zeigeKriegsbuch({ abwehr: [{ id: 5, angreifer_name: 'Ragnar', zeit: Date.now() - 3600e3, runen: 2, beute: { holz: 300, gold: 12 }, ruhm: 14, ansehbar: true }, { id: 4, angreifer_name: 'Astrid', zeit: Date.now() - 2 * 864e5, runen: 0, beute: {}, ruhm: -8, ansehbar: false }],
    angriff: [{ id: 9, opfer_name: 'Bjorn', zeit: Date.now() - 7200e3, runen: 3, beute: { lehm: 500 }, ruhm: 22, ansehbar: false }] })); await p.waitForTimeout(300);
  ok(/1 abgewehrt · 1 verloren · 1 Siege/.test(await text()), 'Kriegsbuch: Bilanz aus Verteidigung und Angriff');
  ok(await p.evaluate(() => document.querySelectorAll('.kriegsbuch > div').length === 2 && document.querySelectorAll('[data-ansehen]').length === 1 && /Abgewehrt/.test(document.querySelector('.kriegsbuch .sieg').textContent)), 'Verteidigung: zwei Überfälle, einer abgewehrt, „Ansehen“ nur wo der Kampf noch da ist');
  ok(await p.evaluate(() => { const k = document.getElementById('fensterInhalt'); return k.getBoundingClientRect().bottom <= innerHeight; }), 'passt bei 640 × 360'); await p.screenshot({ path: BILD + '120-kriegsbuch.png' });
  await klick('#kbAngriff'); await p.waitForTimeout(200); ok(/Bjorn/.test(await text()) && /\+22 Ruhm/.test(await text()), 'Angriff: Name des Opfers, Beute und Ruhm');
  ok(!seite.length, 'keine Seiten-Fehler ' + seite.slice(0, 3).join(' | ')); await br.close(); console.log(fehler ? `${fehler} Fehler` : 'Etappen in Ordnung'); process.exit(fehler ? 1 : 0);
})();
