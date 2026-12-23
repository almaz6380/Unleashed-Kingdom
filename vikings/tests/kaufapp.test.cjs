// Prüft das Kaufen in der App (seit 23.12., Anlass: „es passiert nichts wenn ich kaufe“): nachgebaute Capacitor-App mit
// nachgebautem Apple-Store und nachgespieltem Server. Nach jedem Tippen muss etwas zu sehen sein, auch wenn etwas schiefgeht.
// Echte Käufe prüft das NICHT. Voraussetzung: im Repo-Ordner läuft  python3 -m http.server 8766. Dauer etwa 1 Minute.
const { chromium } = require('playwright');
const B = 'http://localhost:8766/vikings/', BILD = __dirname + '/screenshots/';
let fehler = 0; const ok = (b, t) => { console.log((b ? '  ✓ ' : '  ✗ ') + t); if (!b) fehler++; };
const dienst = {}, dorf = require('./hilfe/server.cjs')(dienst);
let antwortKauf = 'ok', belege = [];
const KOPF = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*, authorization', 'access-control-allow-methods': '*' };
async function antworte(route) {
  const r = route.request(), u = new URL(r.url()), json = (status, d) => route.fulfill({ status, headers: { ...KOPF, 'content-type': 'application/json' }, body: JSON.stringify(d) });
  if (r.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: KOPF });
  if (u.pathname === '/rest/v1/spieler') return json(200, [{ name: 'Loki', ruhm: 0, schutz_bis: new Date(0).toISOString() }]);
  if (u.pathname === '/functions/v1/dorf') { const b = JSON.parse(r.postData());
    if (b.aktion === 'kauf') { belege.push(b.daten); if (antwortKauf !== 'ok') return json(200, { ok: false, fehler: antwortKauf, regeln: 5 });
      const s = dienst.staende.get('id-1'), da = (s.daten.kaeufe ?? []).includes(b.daten.beleg); if (!da) { s.daten.roh.gold += 100; s.daten.kaeufe = [b.daten.beleg]; s.version++; }
      return json(200, { ok: true, stand: s.daten, antwort: da ? { doppelt: true } : {}, regeln: 5 }); }
    const [st, d] = await dorf('id-1', b); return json(st, d); }
  return json(200, []);
}
(async () => {
  const br = await chromium.launch(), c = await br.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await c.route('https://konto.test/**', antworte);
  await c.addInitScript(() => { try { localStorage.setItem('vk_konto', JSON.stringify({ access_token: 'T', refresh_token: 'R', bis: Date.now() + 3600000, user: { id: 'id-1', email: 'a@b.test' }, id: 'id-1' })); } catch (_) {}
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios' };
    const P = window.STORE = { leer: false, abfragen: 0, offen: [], fertig: [], kauf: () => Promise.reject(new Error('User cancelled')) };
    const NP = { getProducts: async ({ productIdentifiers }) => { P.abfragen++; return { products: P.leer ? [] : productIdentifiers.map(identifier => ({ identifier, priceString: '0,99 €' })) }; },
      purchaseProduct: () => P.kauf(), finishTransaction: ({ transactionId }) => { P.fertig.push(transactionId); return new Promise(() => {}); },   // antwortet nie: darf nichts aufhalten
      getUnfinishedTransactions: async () => ({ transactions: P.offen }), addListener: (n, f) => { P[n] = f; } };
    window.capacitorExports = { registerPlugin: () => NP }; });
  const p = await c.newPage(), seite = []; p.on('pageerror', e => seite.push(String(e)));
  const text = () => p.textContent('#fensterInhalt'), warte = (f, a) => p.waitForFunction(f, a, { timeout: 15000 }).then(() => true).catch(() => false), an = s => p.evaluate(s => document.querySelector(s).click(), s);
  const sagt = t => warte(t => document.getElementById('fenster').classList.contains('an') && document.getElementById('fensterInhalt').textContent.includes(t), t);
  const auf = async () => { await an('#shopKnopf'); await an('[data-reiter=gold]'); }, frei = () => warte(() => !!document.querySelector('[data-kauf="vikings.gold1"]:not(:disabled)'));
  const gold = () => p.evaluate(() => VD.server.liesStand().roh.gold);
  await p.goto(B + 'dorf.html?konto=test&grafik=sparsam&still'); await p.waitForFunction('window.VD && VD.bereit && VD.server.netz.verbunden', null, { timeout: 100000 });
  console.log('Store antwortet nicht');
  await p.evaluate(() => { STORE.leer = true; }); await auf(); ok(await sagt('Der Store antwortet gerade nicht'), 'Hinweis im Shop statt toter Knöpfe'); await p.screenshot({ path: BILD + '71-store-stumm.png' });
  const n1 = await p.evaluate(() => STORE.abfragen); await p.waitForTimeout(800); ok(n1 <= 2 && await p.evaluate(() => STORE.abfragen) === n1, 'fragt nicht endlos nach');
  await p.evaluate(() => { STORE.leer = false; }); await an('#fZu'); await auf(); ok(await frei() && !(await text()).includes('antwortet gerade nicht'), 'beim nächsten Öffnen sind die Preise da');
  console.log('Kaufen');
  await an('[data-kauf="vikings.gold1"]'); ok(await sagt('Kauf abgebrochen'), 'Abbruch wird gezeigt');
  await an('#fZu'); await p.evaluate(() => { STORE.kauf = () => new Promise(() => {}); }); await auf(); await frei(); await an('[data-kauf="vikings.gold1"]'); ok(await sagt('Der Store öffnet sich gleich'), 'sofort eine Meldung, auch wenn der Store hängt');
  await an('#fZu'); await auf(); ok(await frei(), 'danach ist der Shop wieder frei');
  antwortKauf = 'Dieser Kauf gehört zu einem anderen Konto'; await p.evaluate(() => { STORE.kauf = async () => ({ transactionId: '1', productIdentifier: 'vikings.gold1', jwsRepresentation: 'b1' }); });
  await an('[data-kauf="vikings.gold1"]'); ok(await sagt('gehört zu einem anderen Konto') && !(await p.evaluate(() => STORE.fertig.length)), 'abgelehnt: Grund steht da, Kauf bleibt offen'); await p.screenshot({ path: BILD + '72-kauf-grund.png' });
  antwortKauf = 'ok'; let g = await gold(); await an('#fZu'); await auf(); await frei(); await an('[data-kauf="vikings.gold1"]'); ok(await sagt('gutgeschrieben') && await gold() === g + 100, `Gold ist da: ${g} → ${await gold()}`);
  ok(await p.evaluate(() => STORE.fertig.join()) === '1', 'erst nach der Gutschrift beim Store abgeschlossen');
  g = await gold(); await an('#fZu'); await p.evaluate(() => STORE.transactionUpdated({ transactionId: '2', productIdentifier: 'vikings.gold1', jwsRepresentation: 'b2' }));
  ok(await sagt('Ein bezahlter Kauf ist jetzt') && await gold() === g + 100, 'nachträglich gemeldeter Kauf gutgeschrieben');
  console.log('Eigener Kauf-Baustein (iPhone-App ab Nummer 10)');
  await c.addInitScript(() => { window.Capacitor.isPluginAvailable = () => true; const reg = window.capacitorExports.registerPlugin, NP = reg();
    STORE.wege = []; const zu = test => async () => ({ fehlschlag: true, abgebrochen: true, bericht: 'SK2 userCancelled | 1.0 s', test });
    const EK = { kaufe: d => { STORE.wege.push(['kaufe', d.konto]); return zu(STORE.test !== false)(); }, kaufeAlt: async () => { STORE.wege.push(['alt']); return { transactionId: '9', productIdentifier: 'vikings.gold1', jwsRepresentation: 'b9' }; } };
    window.capacitorExports.registerPlugin = n => n === 'VikingsKauf' ? EK : NP; });
  await p.reload(); await p.waitForFunction('window.VD && VD.bereit && VD.server.netz.verbunden', null, { timeout: 100000 });
  await auf(); await frei(); await an('[data-kauf="vikings.gold1"]'); ok(await sagt('SK2 userCancelled'), 'Testversion zeigt Apples Grund'); await p.screenshot({ path: BILD + '73-kauf-bericht.png' });
  g = await gold(); await an('#kAlt'); ok(await sagt('gutgeschrieben') && await gold() === g + 100, 'Weg 2 schreibt gut');
  ok(JSON.stringify(await p.evaluate(() => STORE.wege)) === '[["kaufe","id-1"],["alt"]]', 'beide Wege benutzt, Konto mitgegeben');
  await an('#fZu'); await p.evaluate(() => { STORE.test = false; }); await auf(); await frei(); await an('[data-kauf="vikings.gold1"]'); ok(await sagt('Du hast nichts bezahlt') && !(await text()).includes('SK2'), 'echte Spieler sehen nur „Kauf abgebrochen“');
  console.log('Offener Kauf beim Öffnen');
  await c.addInitScript(() => { STORE.offen = [{ transactionId: '3', productIdentifier: 'vikings.gold1', jwsRepresentation: 'b3' }]; });
  antwortKauf = 'Signatur falsch'; await p.reload(); await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 100000 }); ok(await sagt('Signatur falsch'), 'Grund beim Öffnen gezeigt');
  antwortKauf = 'ok'; await p.reload(); await p.waitForFunction('window.VD && VD.bereit', null, { timeout: 100000 }); ok(await sagt('Ein bezahlter Kauf ist jetzt'), 'nach der Reparatur beim Öffnen gutgeschrieben');
  ok(!seite.length, 'keine Fehler auf der Seite' + (seite.length ? ': ' + seite[0] : '')); await br.close();
  console.log(fehler ? `\n${fehler} Fehler` : '\nAlles grün'); process.exit(fehler ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
