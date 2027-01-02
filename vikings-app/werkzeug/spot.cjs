// Werbespot aus dem laufenden Spiel (seit 1.1.2027): nimmt Szenen Bild für Bild mit angehaltener Uhr auf (ruckelfrei auch ohne
// Grafikkarte) und schneidet sie mit ffmpeg zu werbung/vikings-spot-quer.mp4 und werbung/vikings-spot-hochkant.mp4.
// Kamera wie im Spiel (Neigung und Abstand, die ein Spieler im Querformat hat), keine Nahaufnahmen; die Anzeige ist ausgeblendet.
// Hochkant: derselbe Abstand, nur als hohes Bild gerechnet (das Spiel selbst läuft nur quer).
// Vorher im Repo-Ordner: python3 -m http.server 8766
// Aufruf: NODE_PATH=$(npm root -g) node vikings-app/werkzeug/spot.cjs aufnahme|schnitt|alles   (NUR=<szene> FORMAT=quer|hochkant PROBE=1)
// Zwischenergebnisse liegen in SPOT_ORDNER (Vorgabe: /tmp/vikings-spot), die Endkarte wird aus ENDKARTE_<format> (ein altes Spot-Video) genommen.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const BASIS = process.env.VK_BASIS || 'http://localhost:8766/vikings/', ORDNER = process.env.SPOT_ORDNER || '/tmp/vikings-spot', ZIEL = path.join(__dirname, '..', '..', 'werbung');
const BPS = 30, FORMATE = { quer: { width: 960, height: 540 }, hochkant: { width: 540, height: 960 } }, PROBE = !!process.env.PROBE, JEDES = PROBE ? +process.env.JEDES || 10 : 1;
// Truppe für die Aufnahmen: alle 34 Plätze eines voll ausgebauten Dorfs, jede Krieger-Art dabei
const HEER = { schild: 3, axt: 8, bogen: 6, berserker: 2, speer: 2, schildmaid: 2, seherin: 1, reiter: 1 };
// Spielstand dazu: das voll ausgebaute Prüf-Dorf (vikings/werkzeug/testdorf.mjs), alle Krieger auf höchster Stufe, Karte frei
let STAND = null;
// kleineres Dorf für die zweite Szene: alles auf Stufe 3, Gebäude an ihren alten festen Plätzen (wie in store-bilder.cjs)
const MITTEL = { v: 1, zeit: 0, roh: { holz: 2400, lehm: 1900, eisen: 1100, gold: 260 }, stufe: { langhaus: 3, holzfaeller: 3, lehmgrube: 3, eisenmine: 3, vorratshaus: 3, schmiede: 3, trainingsplatz: 3, wachturm: 3, palisade: 3, werft: 3, methalle: 3, kaserne: 3 },
  voll: { holzfaeller: 0, lehmgrube: 0, eisenmine: 0 }, bau: null, raubzuege: 12, karte: { runen: { 1: 3, 2: 3, 3: 3 }, schlachten: { 1: 3 } }, kapitel2Gesehen: true };
async function baueStand() { const w = u => import(require('url').pathToFileURL(path.join(__dirname, '..', '..', 'vikings', u)).href);
  const { neuerSpielstand } = await w('js/wirtschaft.js'), { testDorf } = await w('werkzeug/testdorf.mjs'), { AUSBAU } = await w('js/sim.js'), t = testDorf(), d = neuerSpielstand(0);
  Object.assign(d.stufe, t.stufe); Object.assign(d, { orte: t.orte, roh: t.roh, voll: t.voll, schritte: t.schritte, besitz: t.besitz, raubzuege: 40 });
  d.karte = { runen: Object.fromEntries(Object.keys(t.runen).map(k => [k, 3])), schlachten: Object.fromEntries(Object.keys(t.schlachten).map(k => [k, 3])) };
  d.aufstellung = { truppe: { ...HEER } }; d.krieger = { stufen: Object.fromEntries(Object.entries(AUSBAU).map(([k, v]) => [k, v.max])), bau: null, fertig: { ...HEER }, wache: {}, reihe: [] }; return d; }
// Szenen. Kampf: seite + seed; „ab“ = Ereignis der Regeln (art, das wievielte), „vor“ = so viele Sekunden davor beginnt die Aufnahme.
// kam.f: Abstand als Anteil des Abstands, bei dem quer die ganze Karte passt (Spielstart: 0,42; ein Spieler kommt von 0,3 bis 0,85).
const SZENEN = require('./spot-szenen.cjs');

// Uhr anhalten: performance.now, requestAnimationFrame und setTimeout laufen nach __uhr.starte() nur noch mit __uhr.bild(ms) weiter
const UHR = () => { const eNow = performance.now.bind(performance), eRaf = window.requestAnimationFrame.bind(window), eT = window.setTimeout.bind(window), eC = window.clearTimeout.bind(window);
  const U = window.__uhr = { an: false, jetzt: 0, raf: [], wecker: [], nr: 1e9 };
  performance.now = () => U.an ? U.jetzt : eNow();
  window.requestAnimationFrame = f => U.an ? (U.raf.push(f), U.raf.length) : eRaf(f);
  window.setTimeout = (f, ms = 0, ...a) => { if (!U.an) return eT(f, ms, ...a); const id = ++U.nr; U.wecker.push({ id, t: U.jetzt + ms, f, a }); return id; };
  window.clearTimeout = id => { if (id > 1e9) U.wecker = U.wecker.filter(w => w.id !== id); else eC(id); };
  U.starte = () => new Promise(r => { U.jetzt = eNow(); U.an = true; const k = () => U.raf.length ? r() : eT(k, 20); k(); });   // wartet, bis die Bildschleife des Spiels an der angehaltenen Uhr hängt
  U.bild = ms => { U.jetzt += ms; const f = U.wecker.filter(w => w.t <= U.jetzt); U.wecker = U.wecker.filter(w => w.t > U.jetzt); for (const w of f) w.f(...w.a); const l = U.raf.splice(0); for (const g of l) g(U.jetzt); };
  // fester Zufall für Funken und Staub: jede Aufnahme sieht gleich aus
  let z = 12345; Math.random = () => { z |= 0; z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  try { localStorage.setItem('vk_tipps', 'aus'); localStorage.setItem('vk_hinweisApp', '1'); localStorage.setItem('vk_server', 'lokal'); } catch (_) {} };
const OHNE_ANZEIGE = 'body > *:not(canvas):not(#bild) { display: none !important; } #schilder, #drehen { display: none !important; }';

async function seite(browser, vp, ds, stand = STAND) { const c = await browser.newContext({ viewport: vp, deviceScaleFactor: ds, serviceWorkers: 'block' }); c.setDefaultTimeout(600000);
  await c.addInitScript(UHR); await c.addInitScript(d => { try { if (!sessionStorage.getItem('gesetzt')) { sessionStorage.setItem('gesetzt', '1'); localStorage.setItem('vk_kapitel', '3'); if (d) localStorage.setItem('vk_dorf', JSON.stringify({ ...d, zeit: Date.now() })); } } catch (_) {} }, stand); const p = await c.newPage(); p.on('pageerror', e => console.log('  FEHLER auf der Seite:', String(e))); return p; }

// ---------- Kampf ----------
async function starteKampf(p, s) {
  await p.goto(`${BASIS}${s.seite}${/[?&]dorf/.test(s.seite) ? '' : '&dorf'}&auto&grafik=hoch`); await p.waitForFunction('window.VK && VK.bereit');   // &dorf: mit dem eigenen Dorf (Truppe, Stufen)
  await p.evaluate(() => document.getElementById('los').click());   // nicht p.click: hochkant liegt „Bitte dreh dein Handy“ über dem Knopf
  await p.waitForFunction('VK.app.läuft && VK.app.r');
  await p.addStyleTag({ content: OHNE_ANZEIGE });
  await p.evaluate(() => { const r = VK.app.r, alt = r.step.bind(r); window.__log = []; VK.regler.aus = true; VK.regler.setze(Math.min(2, devicePixelRatio));
    r.step = () => { alt(); for (const e of r.ereignisse) if (/^(wucht|feuer|einschlag|stein|einsturz|landung|abheben|schrei|tod|gesetzt)$/.test(e.art)) __log.push({ art: e.art, tick: r.tick, x: e.x ?? e.nx, z: e.z ?? e.nz, typ: e.typ, team: e.team });
      if (r.tick % 30 === 0) { const l = r.figuren.filter(f => f.zustand !== 'tot'), m = t => { const a = l.filter(f => f.team === t); return a.length ? [a.length, +(a.reduce((q, f) => q + f.x, 0) / a.length).toFixed(1), +(a.reduce((q, f) => q + f.z, 0) / a.length).toFixed(1)] : [0]; }; __log.push({ art: 'lage', tick: r.tick, wir: m(0), sie: m(1) }); } };
    // bis zu einem Rechenschritt vorspulen (90 Schritte je Bild), dann wieder Echtzeit
    window.__bis = T => { const a = VK.app; let n = 0; while (a.r.tick < T && !a.r.fertig && n++ < 4000) { a.tempo = Math.min(90, T - a.r.tick); __uhr.bild(1000 / 30); } a.tempo = 1; return a.r.tick; }; });
  await p.evaluate(() => __uhr.starte());
}
// erster Durchgang, klein und schnell: wann passiert was? (gleicher seed ⇒ gleicher Kampf)
async function erkunde(browser, s) {
  const datei = path.join(ORDNER, `log-${s.seite.replace(/\W+/g, '-')}.json`);   // je Kampf, nicht je Szene: zwei Szenen aus demselben Kampf teilen sich das Ergebnis if (fs.existsSync(datei) && !process.env.NEU) return JSON.parse(fs.readFileSync(datei));
  const p = await seite(browser, FORMATE.quer, 0.5); await starteKampf(p, s);   // gleiche Fenstergröße wie quer (gleicher Kamera-Abstand), nur grob gerechnet
  const e = await p.evaluate(() => { __bis(120 * 30); const r = VK.app.r; return { log: __log, seed: VK.app.seed, dMax: VK.kam.dMax, ende: r.tick, grund: r.grund, feld: VK.info().feld }; });
  await p.context().close(); fs.writeFileSync(datei, JSON.stringify(e)); return e;
}
async function nimmKampf(browser, s, format, aus) {
  const e = await erkunde(browser, s), ereignisse = e.log.filter(l => l.art === s.ab.art && (!s.ab.typ || l.typ === s.ab.typ)), ziel = ereignisse[(s.ab.nr ?? 1) - 1];
  if (!ziel) throw new Error(`${s.name}: Ereignis ${s.ab.art} Nr. ${s.ab.nr ?? 1} kommt nicht vor (${ereignisse.length} gefunden, Ende bei ${e.ende}: ${e.grund})`);
  const start = Math.max(1, ziel.tick - Math.round((s.vor ?? 1) * 30)), n = Math.round(s.dauer * BPS), vorlauf = 20;
  const t0 = Date.now(), p = await seite(browser, FORMATE[format], 2); await starteKampf(p, s); const t1 = Date.now();
  { const seed = await p.evaluate(() => VK.app.seed); if (seed !== e.seed) throw new Error(`${s.name}: anderer Kampf als beim Erkunden (Startzahl ${seed} statt ${e.seed})`); }
  await p.evaluate(({ T, k, ziel, d }) => { __bis(T); const r = VK.app.r, l = r.figuren.filter(f => f.zustand !== 'tot' && (k.wer === undefined || f.team === k.wer));
    const mx = l.reduce((a, f) => a + f.x, 0) / l.length, mz = l.reduce((a, f) => a + f.z, 0) / l.length, g = k.zumEreignis ?? 0;
    VK.kam.d = d; VK.kam.x = (k.x ?? mx * (1 - g) + ziel.x * g) + (k.dx ?? 0); VK.kam.s = (k.z ?? mz * (1 - g) + ziel.z * g) + (k.dz ?? 0); if (k.dreh !== undefined) VK.kam.dreh = k.dreh * Math.PI / 180; },
    { T: start - vorlauf - 60, k: { ...s.kam, ...(s.kam?.[format] ?? {}) }, ziel, d: e.dMax * (s.kam?.[format]?.f ?? s.kam?.f ?? 0.42) });
  if (PROBE) console.log('  geladen in', Math.round((t1 - t0) / 1000), 's, vorgespult in', Math.round((Date.now() - t1) / 1000), 's');
  // Die letzten zwei Sekunden vor der Aufnahme in Echtzeit (drei Rechenschritte je Bild): Funken und Staub aus dem Vorspulen sind dann verflogen
  for (let i = 0; i < 20; i++) await p.evaluate(() => __uhr.bild(100));
  if (PROBE) { for (let i = 0; i < n; i += 3) { await p.evaluate(() => __uhr.bild(100)); if (i % JEDES === 0) await p.screenshot({ path: path.join(aus, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 90 }); } }   // Probe: nur jedes dritte Bild rechnen
  else for (let i = -vorlauf; i < n; i++) { await p.evaluate(ms => __uhr.bild(ms), 1000 / BPS); if (i >= 0) await p.screenshot({ path: path.join(aus, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 95 }); }
  await p.context().close();
}
// ---------- Dorf ----------
async function nimmDorf(browser, s, format, aus) {
  const p = await seite(browser, FORMATE[format], PROBE ? 1 : 2, s.dorf === 'voll' ? STAND : MITTEL);
  await p.goto(`${BASIS}dorf.html?grafik=hoch&still&ohneui&abend=0${s.kam?.abstand ? '&abstand=' + (s.kam[format]?.abstand ?? s.kam.abstand) : ''}`); await p.waitForFunction('window.VD && VD.bereit');
  if (s.kam?.ziel) await p.evaluate(z => VD.kam.ziel.set(z[0], 0, z[1]), s.kam[format]?.ziel ?? s.kam.ziel);
  await p.waitForTimeout(3000); await p.addStyleTag({ content: OHNE_ANZEIGE }); await p.evaluate(() => { VD.regler.aus = true; VD.regler.setze(Math.min(2, devicePixelRatio)); return __uhr.starte(); });
  const n = Math.round(s.dauer * BPS);
  for (let i = PROBE ? -2 : -10; i < n; i += 1) { await p.evaluate(ms => __uhr.bild(ms), 1000 / BPS); if (i >= 0 && i % JEDES === 0) await p.screenshot({ path: path.join(aus, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 95 }); if (PROBE && i >= 0) break; }
  await p.context().close();
}

async function aufnahme() {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const format of Object.keys(FORMATE).filter(f => !process.env.FORMAT || f === process.env.FORMAT))
    for (const s of SZENEN.filter(s => !process.env.NUR || process.env.NUR.split(',').includes(s.name))) {
      const aus = path.join(ORDNER, PROBE ? 'probe' : 'bilder', format, s.name);
      if (!PROBE && !process.env.NEU && fs.existsSync(aus) && fs.readdirSync(aus).length >= Math.round(s.dauer * BPS)) { console.log(format, s.name, 'ist schon da'); continue; }   // fortsetzbar: fertige Szenen bleiben
      fs.rmSync(aus, { recursive: true, force: true }); fs.mkdirSync(aus, { recursive: true });
          const t = Date.now(); await (s.dorf ? nimmDorf : nimmKampf)(browser, s, format, aus); console.log(format, s.name, fs.readdirSync(aus).length, 'Bilder,', Math.round((Date.now() - t) / 1000), 's');
    }
  await browser.close();
}
module.exports = { SZENEN, ORDNER, ZIEL, BPS, FORMATE, seite };
if (require.main === module) (async () => { fs.mkdirSync(ORDNER, { recursive: true }); STAND = await baueStand(); const was = process.argv[2] || 'alles';
  if (was === 'erkunde') { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });   // Übersicht: was passiert wann?
    for (const s of SZENEN.filter(s => !s.dorf && (!process.env.NUR || process.env.NUR.split(',').includes(s.name)))) { const e = await erkunde(b, s), z = {};
      for (const l of e.log) if (l.art !== 'lage' && l.art !== 'gesetzt') (z[l.art + (l.art === 'tod' ? l.team : '')] ??= []).push(l.tick);
      console.log(s.name, s.seite, 'Ende', e.ende, e.grund, 'dMax', e.dMax, Object.entries(z).map(([k, v]) => `${k}:${v.length} [${v.slice(0, 8).join(' ')}]`).join('  ')); } await b.close(); }
  if (was === 'aufnahme' || was === 'alles') await aufnahme();
  if (was === 'schnitt' || was === 'alles') await require('./spot-schnitt.cjs')(); })().catch(e => { console.error(e); process.exit(1); });
