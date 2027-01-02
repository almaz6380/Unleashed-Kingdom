// Vikings – das eigene Dorf des Users: in 3D aus seinen Tripo-Modellen (oder zum Vergleich als Gemälde).
// Seit 1.12. mit Bauen und Verbessern (Rohstoffe Holz, Lehm, Eisen, Gold; Rechnung in js/wirtschaft.js), Spielstand in
// localStorage `vk_dorf`, Sammeln aus Holzfällerlager, Lehmgrube und Mine, Knopf „Raubzug“ (Beute kommt zurück).
// Schalter zusätzlich: ?neu (leerer Spielstand).
// Schalter: ?ansicht=3d|bild, ?still (keine Bewegung, für Bilder), ?zeit=<s> (Feuer an einer Stelle), ?dreh=<Grad>,
// ?abstand=<m>, ?neigung=<Grad>. Zugriff für Tests: window.VD
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { clone as kloneSkelett } from 'three/addons/utils/SkeletonUtils.js';
import { umgebung } from './licht.js';
import { entsperren, spiele as klang, musik, setzeMusik, setzeGeraeusch, musikAn, geraeuschAn, tonInfo } from './ton.js';
// Ton (seit 9.12.): ruhige Wikinger-Musik in Schleife ab dem ersten Tippen, Holzklick auf Knöpfen
entsperren(); // Abend (seit Regeln 12): von 18 bis 6 Uhr nach der Uhr des Handys wärmeres, dunkleres Licht und die ruhige Abendmusik (?abend=1/0 zum Prüfen)
const ABEND = (a => a !== null ? a === '1' : !navigator.webdriver && (h => h >= 18 || h < 6)(new Date().getHours()))(new URLSearchParams(location.search).get('abend'));
const dorfMusik = () => ABEND ? 'dorf-abend' : 'dorf';
if (!new URLSearchParams(location.search).has('still')) musik(dorfMusik());
addEventListener('click', e => { if (e.target.closest?.('button')) klang('klick'); }, { capture: true });
import { STIL, STILE, waehleStil, wendeStilAn, stilFuer } from './stil.js';
import { WAFFEN, STANDARD_FEINHEIT, haengeAn } from './waffen.js';
import { mulberry32 } from './sim.js';
import { mitWiederholung, zeigeFehlt, keinMetall } from './nachladen.js';
import { tempoRegler } from './tempo.js';
import { vibrationAn, setzeVibration, vibrationMoeglich } from './vibration.js';
import * as konto from './konto.js';
import * as server from './server.js';
import { neuesDorf } from './dorfserver.js';
import { clanTeil } from './clan.js';
import { mehrTeil } from './mehrbild.js';
import { neuerServer, ersterRaubzug } from './mehr.js';
import { planeMeldungen, frageMeldungen } from './meldungen.js';
import { maskeAus, bodenMaterial, streue, wind, texturMB } from './boden.js';
import { dorfLevel, DORF_GEBAEUDE, ROHSTOFFE, ROH_BILD, rohBild, ROH_NAME, MAX_STUFE, neuerSpielstand, aktualisiere, sammle, kannVerbessern, mauerPreis, kannMauer, verbessere, sofort, goldFuerSofort, preisFuer, fuellPreis, kannFuellen,
  kosten, lagerGrenze, eigenesLager, wirkung, ergaenze, fehlt, bezahle, ersteSchritte, holeLohn, raubzugFrei, ERSTE_SCHRITTE, dorfFrei, schlachtFrei, schlachtRunen, tagesAufgaben, holeAufgabe, wochenAufgaben, holeWochenAufgabe, kapitelFrei,
  baustellen, imBau, arbeiter, ARBEITER2_GOLD, SHOP, WILD_LOHN, dorfwache, kriegerStufe, goldFuerKrieger, fehlende, ausgeloeste, scharfPreis } from './wirtschaft.js';
import * as kauf from './kauf.js';
import { schmuckTeile } from './schmuck.js';
import { stueckStufe, kleinsteMauer, hoechstens, BAUARTEN, ARTEN_GEBAEUDE, LAND, grundflaeche, laengsteSeite, modellStufe, ecken, passt, rasterOrt, freierPlatz, anzahl, neueId, landFuer, hindernisse, dorfplatz } from './dorfplan.js';
import { DOERFER, SCHLACHTEN, KAPITEL, kapitelVon, EINHEITEN, BAUTEN, WEHR_SCHADEN } from './sim.js';
import { MASS as KAMPF_MASS, LEBEN_STUFE } from './ziel.js';
import { botGegner, alsGegner } from './bots.js';
import { naechsterTipp } from './einfuehrung.js';
import { zeigeKarten, zeigeAusbau } from './truppe.js';
import { lookVon, faerbeFigur, faerbeWaffe } from './stufenlook.js';
import { tippAnzeige, tippsAn, setzeTipps } from './tipp.js';
import { T, TF, zahlText, uhrzeitText, SPRACHE, SPRACHEN, waehleSprache, rechtSeite, uebersetzeSeite } from './sprache.js';
// Sprachen (seit 14.12.): feste Texte von dorf.html übersetzen, bevor etwas angezeigt wird
uebersetzeSeite();

const Q = new URLSearchParams(location.search), $ = id => document.getElementById(id), STILL = Q.has('still');
if (Q.has('ohneui')) addEventListener('DOMContentLoaded', () => { for (const id of ['oben', 'hinweis', 'einst', 'roh', 'arbeiterFrei', 'shopKnopf', 'anpassKnopf', 'unten']) document.getElementById(id).style.display = 'none'; });
const zufall = mulberry32(7);

// ---------- Spielstand des eigenen Dorfs (js/wirtschaft.js), vor allem anderen: Boden und Häuser richten sich danach ----------
// Seit 10.12. liegt das Dorf auf dem Server (js/server.js, Edge Function „dorf“): `dorf` ist nur die Anzeige. Jede Änderung
// geht als Aktion an den Server (tu); seine Antwort ersetzt das Dorf (nimm). Ohne Anmeldung geht nichts (Konto Pflicht).
let versatz = 0;                                   // Tests spulen die Zeit vor (VD.spule, nur lokal)
const jetzt = () => Date.now() + versatz;
server.setzeUhr(jetzt);
// Überfälle (seit 6.12., supabase/ueberfall.sql): eigener Wikinger-Name, Ruhm, Schutz. Andere sehen nur Gebäude, Stufen und Lager.
const wik = { name: null, ruhm: 0, schutz: null, fehler: '', clan: null };   // clan: { name, zeichen } (seit 7.12.)
if (Q.has('neu') && server.LOKAL) try { localStorage.removeItem('vk_dorf'); } catch (_) {}
const kopie = x => JSON.parse(JSON.stringify(x));
const dorf = ergaenze(kopie(server.liesStand() ?? neuesDorf(jetzt())));   // ältere Spielstände: Orte und neue Gebäude ergänzen
aktualisiere(dorf, jetzt());
// Pflicht-Anmeldung (seit 10.12., Wunsch des Users: „Konto Pflicht ab dem Start“)
const mussAnmelden = () => !server.LOKAL && !konto.angemeldet();

// ---------- Szene ----------
const canvas = $('bild'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x8fa6b8); scene.fog = new THREE.Fog(0x8fa6b8, 140, 330);
const camera = new THREE.PerspectiveCamera(40, 1, 0.5, 620);
scene.environment = umgebung(renderer); scene.environmentIntensity = 0.55;
const himmel = new THREE.HemisphereLight(0xdfe6f0, 0x4a4436, 0.9); scene.add(himmel);
const sonne = new THREE.DirectionalLight(0xffe0b8, 2.0); sonne.position.set(-35, 45, 10); sonne.target.position.set(0, 0, -15); scene.add(sonne.target); sonne.castShadow = true;
sonne.shadow.mapSize.set(2048, 2048);
// Die Sonne folgt dem eigenen Land (seit 26.12.): der Schatten reicht über das ganze Land und ein Stück Wald
function setzeSonne() { const l = landFuer(dorf), h = l.n / 2 + 18, z = l.z1 - l.n / 2; sonne.target.position.set(0, 0, z); sonne.position.set(-49, 63, z + 35); sonne.target.updateMatrixWorld();
  Object.assign(sonne.shadow.camera, { left: -h, right: h, top: h * 0.92, bottom: -h * 0.92, near: 1, far: 100 + h * 1.6 }); sonne.shadow.camera.updateProjectionMatrix(); }
setzeSonne();
if (ABEND) { scene.background.setHex(0x54506e); scene.fog.color.setHex(0x54506e); himmel.color.setHex(0x8a86b0); himmel.groundColor.setHex(0x2c2620); himmel.intensity = 0.55; sonne.color.setHex(0xff9a58); sonne.intensity = 1.25; scene.environmentIntensity = 0.3; renderer.toneMappingExposure = 0.92; }
sonne.shadow.bias = -0.0005; sonne.shadow.normalBias = 0.05; scene.add(sonne);
wendeStilAn(renderer, scene, { sonne, himmel });   // Stil zum Vergleichen (js/stil.js, ?stil=)

// ---------- Boden: Bilder des Users (Gemini) für Gras, Erde und Sand, gemischt über eine Maske ----------
// Die Maske ist im Code gemalt (rot = Erde von Dorfplatz und Wegen, grün = Sand, blau = Weg etwas dunkler). Jedes
// Bild wird zweimal in verschiedener Größe und leicht gedreht gelegt und über große, sanfte Flecken gemischt, damit
// man das Wiederholen nicht sieht. Außerhalb der Palisade steigt das Land zu leichten Hügeln an.
const B = 400, KUESTE = 24;   // Bodengröße (seit 26.12. 400 m: Platz für 120 × 120 Felder), Strand vorn beginnt bei z = KUESTE
// Insel (seit 6.12., Wunsch des Users: „Insel größer, von allen Seiten Sand und dann Wiese“; seit 8.12. „eine richtige
// Insel, nicht quadratisch“): natürliche Form um die Mitte (0, INSEL.cz) mit Buchten und einer Landzunge (Halbmesser je
// Richtung aus wenigen Wellen, `inselHalb`). Vorn bleibt der Strand mit Langschiff und Werft (Küste bei z ≈ 32, zu den
// Seiten sanft zurückgebogen), beide Formen weich verbunden. inselRand: ungefähr Meter bis zum Ufer (positiv an Land).
const INSEL = { cz: -40, halb: 122, front: 32 }, WASSER_Y = -0.4;   // Wellen heben das Meer um bis zu 0,14 m: muss unter dem flachen Land (0) bleiben
// Halbmesser der Insel in Richtung w (0 = nach vorn zum Meer, +x rechts): etwa 105 … 150 m
function inselHalb(w) {
  const bucht = (mitte, breite) => Math.exp(-((((w - mitte + 3 * Math.PI) % (2 * Math.PI) - Math.PI) / breite) ** 2));
  return INSEL.halb + 6 * Math.sin(2 * w + 0.7) + 5 * Math.sin(3 * w + 2.1) + 3 * Math.sin(5 * w + 0.4) + 2 * Math.sin(7 * w + 1.9)
    + 15 * bucht(2.25, 0.22)     // Landzunge hinten rechts
    - 13 * bucht(-2.0, 0.3)      // Bucht hinten links
    - 8 * bucht(1.2, 0.18);      // kleine Bucht rechts
}
const weichMin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; };
function inselRand(x, z) {
  const dz = z - INSEL.cz, d = Math.hypot(x, dz), w = Math.atan2(x, dz);
  const form = (inselHalb(w) - d) * 0.92;                          // etwas kleiner gerechnet: die Form ist nicht ganz rund
  const vorn = INSEL.front + 1 - 0.0008 * x * x - z;                    // Strand vorn, zu den Seiten zurückgebogen
  return weichMin(form, vorn, 14);
}
const GRAFIK = (() => { const q = Q.get('grafik'); if (q === 'hoch' || q === 'sparsam') return q;
  try { const w = localStorage.getItem('vk_grafik'); if (w === 'hoch' || w === 'sparsam') return w; return localStorage.getItem('vk_grafikAuto') === 'sparsam' ? 'sparsam' : 'hoch'; } catch (_) { return 'hoch'; } })();
// Bildschärfe passt sich dem Handy an (js/tempo.js); fest bei ?grafik= und ?still (Tests, Bilder)
const lies = k => { try { return localStorage.getItem(k); } catch (_) { return null; } };
const regler = tempoRegler(renderer, { max: GRAFIK === 'sparsam' ? 1.25 : 2, start: +lies('vk_schaerfe') || undefined });
regler.aus = STILL || Q.has('grafik');
const stand = { gebaeude: 0, dreiecke: 0, figuren: 0, fehlend: [], bereit: false, bilder: 0, bodenBilder: 0, buesche: 0, blumen: 0, steine: 0, grafik: GRAFIK };
const glatt = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Höhe des Landes: auf dem Bauland (LAND) flach, draußen sanft ansteigend, zum Strand hin wieder flach,
// am Ufer ringsum unter Wasser abfallend
function hoehe(x, z) {
  const dx = Math.max(Math.abs(x) - LAND.x1, 0), dz = Math.max(LAND.z0 + 2 - z, 0), d = Math.hypot(dx, dz), ufer = inselRand(x, z);
  const t = glatt(2, 16, d) * glatt(9, 22, ufer);
  return t * Math.max(0, 2.4 + 1.5 * Math.sin(x * 0.09 + 1.3) * Math.cos(z * 0.11) + 0.8 * Math.sin(x * 0.23 + z * 0.17 + 2)) - 2.5 * (1 - glatt(-8, 2, ufer));
}
const maskeLeinwand = document.createElement('canvas'); maskeLeinwand.width = maskeLeinwand.height = GRAFIK === 'sparsam' ? 1536 : 2048;
// Sand ringsum am Ufer (ein Mal gerechnet, beim Neumalen nur kopiert)
let sandBild = null;
function maleMaske() {
  const c = maskeLeinwand, W = c.width; const g = c.getContext('2d'), P = v => (v + B / 2) / B * W, M = m => m / B * W;
  g.globalCompositeOperation = 'source-over';
  // Strand ringsum: Sand bis etwa 8 m landeinwärts vom Ufer, weicher, unregelmäßiger Rand zur Wiese
  // (halb so fein gerechnet und weich vergrößert: der Rand ist ohnehin weich)
  if (!sandBild) { const N = W / 2, bild = g.createImageData(N, N), d = bild.data;
    for (let v = 0; v < N; v++) for (let u = 0; u < N; u++) { const x = (u + 0.5) / N * B - B / 2, z = (v + 0.5) / N * B - B / 2, i = (v * N + u) * 4;
      const r = inselRand(x, z) + 0.8 * Math.sin(x * 0.5 + z * 0.3) + 0.5 * Math.sin(z * 0.8 - x * 0.2);
      d[i + 1] = Math.round(255 * (1 - glatt(5.5, 8.5, r))); d[i + 3] = 255; }
    sandBild = document.createElement('canvas'); sandBild.width = sandBild.height = N; sandBild.getContext('2d').putImageData(bild, 0, 0); }
  g.drawImage(sandBild, 0, 0, W, W); g.globalCompositeOperation = 'lighter';
  // Dorfplatz und Wege aus festgetretener Erde, weiche Ränder: außen breit und blass, innen schmal und kräftig
  const erde = a => `rgba(255,0,0,${a})`, wegFarbe = a => `rgba(255,0,110,${a})`;
  g.lineCap = 'round'; g.lineJoin = 'round';
  const weg = (b, ...pkt) => { for (const [f, a] of [[1.7, .25], [1.3, .4], [1, .8]]) { g.strokeStyle = wegFarbe(a); g.lineWidth = M(b * f); g.beginPath(); pkt.forEach(([x, z], i) => i ? g.lineTo(P(x), P(z)) : g.moveTo(P(x), P(z))); g.stroke(); } };
  // seit 1.12. aus den Orten: Dorfplatz am Lagerfeuer (sonst vor dem Langhaus), Wege zu jedem Gebäude, Erdflecken darunter
  const p = platz();
  for (const [f, a] of [[1.45, .3], [1.2, .45], [1, .9]]) { g.fillStyle = erde(a); g.beginPath(); g.ellipse(P(p.x), P(p.z), M(6.5 * f), M(5.5 * f), 0, 0, 7); g.fill(); }
  for (const o of dorf.orte) { const b = BAUARTEN[o.art]; if (!b || o.art === 'palisade' || o.art === 'kiefer' || o.art === 'felsen' || o.art === 'truhe') continue;
    const [gx, gz] = grundflaeche(o.art), r = Math.max(gx, gz) * 0.5;
    if (!b.schmuck || o.art === 'huette' || o.art === 'fischerhuette') weg(b.geb || o.art === 'tor' ? 1.5 : 1.2, [p.x, p.z], [o.x, o.z]);
    for (const [f, a] of [[1.25, .2], [0.95, .45]]) { g.fillStyle = erde(a); g.beginPath(); g.ellipse(P(o.x), P(o.z), M(r * f), M(r * 0.8 * f), -o.r * Math.PI / 180, 0, 7); g.fill(); } }
  return c;
}
const platz = () => dorfplatz(dorf.orte);
const maske = maskeAus(maleMaske(), B, B), grund = maske.grund;
const { material: bodenMat, uniforms: bodenU } = bodenMaterial({ maske, blau: 'weg', nassHoehe: [WASSER_Y - 0.6, WASSER_Y + 0.35], stand });
setTimeout(() => zeigeFehlt(stand.fehlend.length), 6000);   // Boden-Bilder melden ihren zweiten Fehlversuch erst später
const bodenGeo = new THREE.PlaneGeometry(B, B, 260, 260).rotateX(-Math.PI / 2);
{ const p = bodenGeo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hoehe(p.getX(i), p.getZ(i))); bodenGeo.computeVertexNormals(); }
const boden = new THREE.Mesh(bodenGeo, bodenMat); boden.receiveShadow = true; scene.add(boden);
// ---------- Grasbüschel, Blumen und Steine (js/boden.js) ----------
// in einem Ort (gedrehtes Rechteck plus Rand)? Dort wächst kein Gras.
function imOrt(x, z, rand = 0.4) {
  return dorf.orte.some(o => { const [b, t] = grundflaeche(o.art), w = o.r * Math.PI / 180, c = Math.cos(w), s = Math.sin(w), dx = x - o.x, dz = z - o.z;
    return Math.abs(dx * c - dz * s) < b / 2 + rand && Math.abs(dx * s + dz * c) < t / 2 + rand; });
}
let gras = null;
function streueDorf() {
  // auf dem eigenen Land und ein Stück drumherum; so viel Gras, wie die Fläche braucht
  const l = landFuer(dorf), R = 26, k = Math.min(1, (l.n + 2 * R) ** 2 / 27000) * (GRAFIK === 'sparsam' ? 0.33 : 1); gras?.weg();
  gras = streue(scene, { buesche: Math.round(14000 * k), blumen: Math.round(650 * k), steine: Math.round(700 * k),
    bereich: [l.x0 - R, l.x1 + R, l.z0 - R, 30], istGras: (x, z) => grund(x, z) === 'gras' && !imOrt(x, z) && !baumDa(x, z), hoehe });
  Object.assign(stand, gras);
}
const wasserGeo = new THREE.PlaneGeometry(1000, 1000, 200, 200).rotateX(-Math.PI / 2);   // Meer rings um die Insel
const wasser = new THREE.Mesh(wasserGeo, new THREE.MeshStandardMaterial({ color: 0x2f5f74, roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.92 }));
wasser.position.set(0, WASSER_Y, -40); wasser.receiveShadow = true; scene.add(wasser);
// Wellen im Grafik-Chip statt jedes Bild auf dem Prozessor (seit 6.12., gleiche Formel wie vorher)
const welle = { zeit: { value: 0 }, an: { value: STILL ? 0 : 1 } };
wasser.material.onBeforeCompile = sh => { sh.uniforms.wZeit = welle.zeit; sh.uniforms.wAn = welle.an;
  sh.vertexShader = 'uniform float wZeit; uniform float wAn;\n' + sh.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n transformed.y += wAn * (sin(position.x * 0.35 + wZeit * 1.3) * 0.08 + cos(position.z * 0.5 + wZeit) * 0.06);'); };

// ---------- Kulisse und Gebäude aus den Modellen des Users ----------
// Fest stehen nur noch Langschiff, Wald und Felsen draußen. Alles im Dorf steht dort, wo der Spielstand es sagt
// (dorf.orte, Bauarten und Grundflächen in js/dorfplan.js); seit 1.12. frei zu setzen und zu verschieben.
// groesse: längste waagerechte Seite in Metern (oder hoehe: Höhe in Metern), r: Drehung um y in Grad
const KULISSE = [{ m: 'langschiff', x: 4, z: 31, groesse: 19, r: 90 }];
KULISSE.push({ m: 'felsen', x: 67, z: -20, groesse: 4, r: 120 }, { m: 'felsen', x: -68, z: -36, groesse: 4.5, r: 210 });
// Wald (seit 26.12.): dicht auf dem Land, das noch nicht frei ist (landFuer), draußen lockerer. Alle Kiefern zusammen in einem Zug gezeichnet
// (leichte Fassung wie im Raubzug). Wächst das Land mit dem Langhaus, weicht der Wald zurück (pruefeLand).
const WALD = []; { const eng = GRAFIK === 'sparsam' ? 8.6 : 6.6;
  for (let x = -150; x < 150; x += eng) for (let z = -190; z < 26; z += eng) { const px = x + (zufall() - 0.5) * eng * 0.9, pz = z + (zufall() - 0.5) * eng * 0.9, h = 9 + zufall() * 6, r = zufall() * 360, w = zufall();
    const draussen = Math.abs(px) > LAND.x1 + 6 || pz < LAND.z0 - 6;
    if (w > (draussen ? 0.5 : 0.85) || pz > KUESTE - 6 || inselRand(px, pz) < 13 || KULISSE.some(k => k.m === 'felsen' && Math.hypot(k.x - px, k.z - pz) < 5)) continue; WALD.push({ x: px, z: pz, hoehe: h, r }); } }
let baeume = [], waldNetze = null;
const baumDa = (x, z) => baeume.some(b => Math.abs(x - b.x) < 1.2 && Math.abs(z - b.z) < 1.2);
function waehleWald() { const l = landFuer(dorf), R = 3; baeume = WALD.filter(b => b.x < l.x0 - R || b.x > l.x1 + R || b.z < l.z0 - R); }
waehleWald();
async function legeWald() {   // am Rand des eigenen Lands die feinere Kiefer (3.000 Flächen), weiter weg die leichte (1.350)
  waldNetze ??= Promise.all(['kiefer-wald', 'kiefer-leicht'].map(async name => { const g = await lade(`modelle/dorf/${name}.glb`); if (!g) return []; const o = g.scene.clone(true), L = []; stilFuer(o, { umriss: false }); o.updateMatrixWorld(true);
    const hoch = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()).y;
    o.traverse(k => { if (!k.isMesh) return; const n = new THREE.InstancedMesh(k.geometry, k.material, WALD.length); n.userData = { grund: k.matrixWorld.clone(), hoch }; n.castShadow = n.receiveShadow = true; n.frustumCulled = false; scene.add(n); L.push(n); }); return L; }));
  const netze = await waldNetze, l = landFuer(dorf), R = GRAFIK === 'sparsam' ? 6 : 20, nah = b => b.x > l.x0 - R && b.x < l.x1 + R && b.z > l.z0 - R;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), oben = new THREE.Vector3(0, 1, 0);
  netze.forEach((L, fern) => { const meine = baeume.filter(b => nah(b) === !fern);
    for (const n of L) { meine.forEach((b, i) => { m.compose(new THREE.Vector3(b.x, bodenY(b.x, b.z), b.z), q.setFromAxisAngle(oben, b.r * Math.PI / 180), new THREE.Vector3().setScalar(b.hoehe / n.userData.hoch)); n.setMatrixAt(i, m.multiply(n.userData.grund)); });
      n.count = meine.length; n.instanceMatrix.needsUpdate = true; } });
  stand.baeume = baeume.length;
}

// Tripo stellt Gebäude auf eine flache Erdplatte; ein paar Zentimeter tiefer verschwindet sie im Boden
const SENK = { schmiede: 0.12, trainingsplatz: 0.08, holzfaellerlager: 0.12, 'holzfaellerlager-s2': 0.12, eisenmine: 0.12, 'eisenmine-s2': 0.08, 'vorratshaus-s2': 0.1, 'vorratshaus-s3': 0.06, 'schmiede-s2': 0.12, 'trainingsplatz-s2': 0.06, huette: 0.12, vorratshaus: 0.1, geruest: 0.05, werft: 0.12, fischerhuette: 0.12,
  feuerstelle: 0.05, baumaterial: 0.06, runenstein: 0.06, tor: 0.1, palisade: 0.08, wachturm: 0.05, 'wachturm-s2': 0.08, 'wachturm-s3': 0.08, 'palisade-s2': 0.1, 'lehmgrube-s1': 0.05, 'lehmgrube-s2': 0.05, 'lehmgrube-s3': 0.05, 'palisade-s3': 0.1, methalle: 0.05, langhaus: 0.06, 'langhaus-s2': 0.06, 'langhaus-s3': 0.06, kaserne: 0.04 };
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const vorlagen = {};
// zweiter Versuch nach 1,5 s (seit 11.12.); fehlt danach noch etwas: Hinweis „Seite neu laden“
async function lade(datei) { if (!vorlagen[datei]) vorlagen[datei] = mitWiederholung(() => loader.loadAsync(datei)).then(g => { if (/\/dorf\//.test(datei)) keinMetall(g.scene); return g; }).catch(e => { stand.fehlend.push(datei); zeigeFehlt(stand.fehlend.length); return null; }); return vorlagen[datei]; }
const bodenY = (x, z) => Math.min(...[[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].map(([a, b]) => hoehe(x + a, z + b)));   // am Hang: tiefste Stelle, damit nichts schwebt
function schatten(o) { o.traverse(k => { if (!k.isMesh) return; k.castShadow = true; k.receiveShadow = true; stand.dreiecke += k.geometry.index.count / 3; }); }
async function baueKulisse() {
  await Promise.all([legeWald(), ...KULISSE.map(async p => { const g = await lade(`modelle/dorf/${p.m}.glb`); if (!g) return;
    const o = g.scene.clone(true), gr = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
    o.scale.setScalar(p.hoehe ? p.hoehe / gr.y : p.groesse / Math.max(gr.x, gr.z)); o.position.set(p.x, bodenY(p.x, p.z) - (SENK[p.m] ?? 0), p.z); o.rotation.y = (p.r ?? 0) * Math.PI / 180;
    schatten(o); stilFuer(o); scene.add(o); })]);
}

// Ein Ort im Dorf: eine Gruppe an seiner Stelle, darin je Stufe ein Modell (geladen erst, wenn es gebraucht wird; das
// spart Grafikspeicher). Jede Stufe wird auf dieselbe längste Seite gebracht: der Platz bleibt beim Verbessern gleich.
const objekte = new Map();   // id → { ort, g, modelle[], laden[], si, hoehe }
const stufeVon = o => { const g = BAUARTEN[o.art].geb; return o.art === 'palisade' ? o.s ?? 1 : g ? Math.max(1, dorf.stufe[g]) : 1; };   // jedes Mauerstück hat seine eigene Stufe
async function modellFuer(art, si) {
  const b = BAUARTEN[art], st = b.stufen[si], v = await lade(`modelle/dorf/${st.m}${art === 'palisade' ? '-mauer' : ''}.glb`); if (!v) return null;   // Mauer: leichte Fassung (4.000 Flächen, werkzeug/mauer.mjs), es sind bis zu 80 Stücke
  const o = v.scene.clone(true), gr = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()), s = b.hoehe ? b.hoehe / gr.y : laengsteSeite(art, si) / Math.max(gr.x, gr.z);
  const dehn = st.dehn ?? 1;   // Stufe 4 bis 10: bei Bedarf in der Höhe gestreckt
  const l = st.lang ?? 1, laengs = gr.x >= gr.z; o.scale.set(s * (laengs ? l : 1), s * dehn, s * (laengs ? 1 : l)); o.rotation.y = st.r * Math.PI / 180; o.position.y = -(SENK[st.m] ?? 0); o.userData.hoehe = gr.y * s * dehn; schatten(o); stilFuer(o, { umriss: art !== 'kiefer' }); return o;
}
// Schmuck der Stufen 5, 6, 8 und 9 (seit 22.12., js/schmuck.js): Fackeln, Felle, Tücher, Schilde, Banner. Alle Fackeln teilen
// sich ein Flammen-Material, das zusammen flackert. Ohne Schatten und Umriss: bis zu 80 Mauerstücke haben welchen.
const fackelMat = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), v = g.createRadialGradient(32, 40, 0, 32, 34, 30);
  for (const [t, f] of [[0, '#fff3b0'], [0.35, '#ffb040'], [0.7, 'rgba(255,90,20,.7)'], [1, 'rgba(255,60,0,0)']]) v.addColorStop(t, f); g.fillStyle = v; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }); })();
function flackere(zeit) { const w = 1 + Math.sin(zeit * 11) * 0.06 + Math.sin(zeit * 17.3) * 0.05; fackelMat.map.repeat.set(1, w); fackelMat.map.offset.set(0, (1 - w) * 0.35); fackelMat.opacity = 0.93 + Math.sin(zeit * 21) * 0.07; }
async function schmuecke(ob, stufe) {
  if (ob.schmuckStufe === stufe) return; ob.schmuckStufe = stufe;
  const g = new THREE.Group();
  await Promise.all(schmuckTeile(ob.ort.art, stufe).map(async t => { const v = await lade(`modelle/dorf/${t.m}.glb`); if (!v) return;
    const o = v.scene.clone(true), gr = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
    o.scale.setScalar(t.h / gr.y); o.rotation.y = t.r * Math.PI / 180; o.position.set(t.x, t.y, t.z); o.traverse(k => { if (k.isMesh) { k.receiveShadow = true; stand.dreiecke += k.geometry.index.count / 3; } }); stilFuer(o, { umriss: false }); g.add(o);
    if (t.feuer) { const f = new THREE.Sprite(fackelMat); f.scale.set(t.h * 0.3, t.h * 0.42, 1); f.position.set(t.x, t.y + t.h * 1.08, t.z); g.add(f); } }));
  if (ob.schmuckStufe !== stufe) return;   // inzwischen schon wieder eine andere Stufe
  if (ob.schmuck) ob.g.remove(ob.schmuck); ob.schmuck = g; if (ob.geist) geisterhaft(g, true); ob.g.add(g);
}
async function zeigeOrt(ort) {
  let ob = objekte.get(ort.id);
  if (!ob) { ob = { ort, g: new THREE.Group(), modelle: [], laden: [], si: -1, hoehe: 4 }; ob.g.userData.id = ort.id; scene.add(ob.g); objekte.set(ort.id, ob); }
  ob.ort = ort; ob.g.position.set(ort.x, bodenY(ort.x, ort.z), ort.z); ob.g.rotation.y = ort.r * Math.PI / 180;
  const si = modellStufe(ort.art, stufeVon(ort));
  ob.laden[si] ??= modellFuer(ort.art, si).then(o => { ob.modelle[si] = o; if (o) { if (ob.geist) geisterhaft(o, true); ob.g.add(o); } });
  await ob.laden[si];
  ort = ob.ort; const jetztSi = modellStufe(ort.art, stufeVon(ort)); if (jetztSi !== si && !ob.laden[jetztSi]) return zeigeOrt(ort);
  ob.si = jetztSi; for (const [i, o] of ob.modelle.entries()) if (o) o.visible = i === jetztSi;
  ob.stufe = stufeVon(ort); await schmuecke(ob, ob.stufe);
  ob.hoehe = ob.modelle[jetztSi]?.userData.hoehe ?? ob.hoehe; stand.gebaeude = objekte.size;
  return ob;
}
function entferneOrt(id) { const ob = objekte.get(id); if (!ob) return; scene.remove(ob.g); objekte.delete(id); stand.gebaeude = objekte.size; }
// halb durchsichtig, solange ein Ort gesetzt oder verschoben wird (eigene Kopie der Materialien: andere Häuser teilen sie)
function geisterhaft(wurzel, an) {
  wurzel.traverse(k => { if (!k.isMesh) return; if (k.userData.umriss) { k.visible = !an; return; }   // Umriss beim Setzen aus
    if (an && !k.userData.echt) { k.userData.echt = k.material; k.material = k.material.clone(); k.material.transparent = true; k.material.opacity = 0.62; k.material.depthWrite = false; }
    else if (!an && k.userData.echt) { k.material.dispose(); k.material = k.userData.echt; delete k.userData.echt; } });
}
// ---------- Wildwuchs (seit 26.12., Wunsch des Users): Bäume und Felsen auf dem eigenen Land, antippen und wegräumen (wirtschaft.js) ----------
const wildes = new Map(), faellt = [];   // id → { g, art, weg }
function zeigeWild() {
  const L = dorf.wild?.liste ?? [];
  for (const [id, w] of wildes) if (!L.some(o => o.id === id)) { wildes.delete(id); faellt.push({ ...w, t: 0 }); }
  for (const o of L) { if (wildes.has(o.id)) continue; const g = new THREE.Group(); g.userData.wild = o.id; g.position.set(o.x, bodenY(o.x, o.z), o.z); g.rotation.y = o.r * Math.PI / 180; scene.add(g);
    wildes.set(o.id, { g, art: o.art }); modellFuer(o.art, 0).then(m => { if (m) g.add(m); }); }
}
function bewegeWild(dt) {   // der Baum kippt um, der Felsen versinkt
  for (let i = faellt.length - 1; i >= 0; i--) { const w = faellt[i], q = (w.t += dt) / 1.1; if (q >= 1) { scene.remove(w.g); faellt.splice(i, 1); continue; }
    if (w.art === 'kiefer') { w.g.rotation.x = Math.min(1, (q / 0.7) ** 2) * 1.5; w.g.position.y -= q > 0.75 ? dt * 5 : 0; } else w.g.scale.setScalar(1 - q * q); }
}
function zeigeWildFenster(id) {
  const o = dorf.wild?.liste.find(q => q.id === id); if (!o) return; const baum = o.art === 'kiefer', platzDa = r => Math.max(0, Math.floor(lagerGrenze(dorf, r) - dorf.roh[r]));
  const lohn = Object.entries(WILD_LOHN[o.art]).map(([r, n]) => [r, Math.min(n, platzDa(r))]).filter(([, n]) => n > 0);
  zeigeHinweis(TF(BAUARTEN[o.art].name), (baum ? T('Fällst du den Baum, ist der Platz frei zum Bauen. Alle paar Stunden wächst irgendwo etwas nach.') : T('Räumst du den Felsen weg, ist der Platz frei zum Bauen. Alle paar Stunden wächst irgendwo etwas nach.'))
    + (lohn.length ? '<br>' + T`Du bekommst: ${lohn.map(([r, n]) => `${rohBild(r)} ${zahl(n)}`).join(' ')}` : '<br>' + T('Dein Lager ist voll, du bekommst gerade nichts dafür.')),
    `<button id="wWeg">${baum ? T('Fällen') : T('Wegräumen')}</button><button class="zwei" id="fZu">${T('Schließen')}</button>`);
  $('wWeg').onclick = () => { schliesse(); if (tu('raeumen', { id })) klang(lohn.length ? 'muenzen' : 'bauen'); };
}
// Neues Land (Langhaus eine Stufe höher): Wald, Gras, Schatten und Gitter nachziehen
let landVorher = landFuer(dorf).n;
function pruefeLand() { const n = landFuer(dorf).n; if (n === landVorher) return; landVorher = n; waehleWald(); legeWald(); setzeSonne(); maleGitter(); if (gras) streueDorf(); }
async function baueDorf() {
  zentriere(); lade('modelle/dorf/geruest.glb');
  await Promise.all([baueKulisse(), ...dorf.orte.map(zeigeOrt)]);
  zeigeStufen();
}
// erstes Ort eines Gebäudes (für Schild, Gerüst und Tests)
const ersterOrt = art => dorf.orte.find(o => o.art === art);

// ---------- Lagerfeuer: Flammen, Funken, Rauch, zuckendes Licht ----------
const FEUER = new THREE.Vector3(0, 0.35, 2), feuer = { da: false };   // folgt der Feuerstelle (setzeFeuer)
const fleck = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), v = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  v.addColorStop(0, 'rgba(255,255,255,1)'); v.addColorStop(0.4, 'rgba(255,255,255,.55)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c); })();
const feuerLicht = new THREE.PointLight(0xff9a40, 60, 22, 1.6); feuerLicht.castShadow = false; scene.add(feuerLicht);
function setzeFeuer() { const f = ersterOrt('feuerstelle'); feuer.da = !!f; if (f) FEUER.set(f.x, 0.35, f.z); feuerLicht.position.copy(FEUER).add(new THREE.Vector3(0, 1.2, 0)); feuerLicht.visible = feuer.da; }
const teile = [];
function teilchen(art) {
  const f = art === 'flamme', fu = art === 'funke';
  const m = new THREE.SpriteMaterial({ map: fleck, color: f ? 0xffb050 : fu ? 0xffd080 : 0x6a6a6a, transparent: true, depthWrite: false,
    blending: art === 'rauch' ? THREE.NormalBlending : THREE.AdditiveBlending, opacity: art === 'rauch' ? 0.0 : 1 });
  const s = new THREE.Sprite(m); s.position.copy(FEUER).add(new THREE.Vector3((zufall() - 0.5) * (f ? 0.7 : 0.4), f ? 0.05 : 0.9, (zufall() - 0.5) * (f ? 0.7 : 0.4)));
  const t = { s, art, alt: 0, dauer: f ? 0.55 + zufall() * 0.4 : fu ? 1.2 + zufall() : 3.5 + zufall() * 2,
    v: new THREE.Vector3((zufall() - 0.5) * (fu ? 1.6 : 0.3), f ? 1.1 + zufall() * 0.8 : fu ? 2.5 + zufall() * 2 : 0.9 + zufall() * 0.4, (zufall() - 0.5) * (fu ? 1.6 : 0.3)),
    gross: f ? 0.45 + zufall() * 0.4 : fu ? 0.1 : 1.0 + zufall() * 0.8 };
  s.scale.setScalar(t.gross); scene.add(s); teile.push(t);
}
const feuerTakt = { flamme: 0, funke: 0, rauch: 0 };
function zeigeFeuer(dt, zeit) {
  feuerTakt.flamme += dt * 26; feuerTakt.funke += dt * 5; feuerTakt.rauch += dt * 4;
  for (const art of ['flamme', 'funke', 'rauch']) while (feuerTakt[art] >= 1) { feuerTakt[art] -= 1; if (feuer.da) teilchen(art); }
  for (let i = teile.length - 1; i >= 0; i--) { const t = teile[i], q = (t.alt += dt) / t.dauer;
    if (q >= 1) { scene.remove(t.s); t.s.material.dispose(); teile.splice(i, 1); continue; }
    t.s.position.addScaledVector(t.v, dt);
    if (t.art === 'flamme') { t.s.scale.setScalar(t.gross * (1 - q * 0.8)); t.s.material.color.setHSL(0.09 - q * 0.08, 1, 0.5 - q * 0.22); t.s.material.opacity = 0.75 * (1 - q); }
    else if (t.art === 'funke') { t.s.material.opacity = 1 - q; t.v.x += Math.sin(zeit * 7 + i) * dt; }
    else { t.s.scale.setScalar(t.gross * (1 + q * 2.5)); t.s.material.opacity = 0.32 * Math.sin(q * Math.PI); t.v.x += 0.25 * dt; } }
  feuerLicht.intensity = 55 + Math.sin(zeit * 13) * 8 + Math.sin(zeit * 23.7) * 6 + (zufall() - 0.5) * 10;
}

// ---------- Figuren: laufen über Wege, eine hämmert an der Baustelle ----------
// Platzhalter aus dem alten Spiel, bis die Raubzug-Figuren aus Mixamo da sind; der Anführer ist schon die eigene Figur.
// Wege der Leute: vom Dorfplatz zu den Gebäuden und zurück (seit 1.12. aus den Orten, neu nach jedem Setzen)
function wegeAus() {
  const p = platz(), ziele = dorf.orte.filter(o => BAUARTEN[o.art].geb && o.art !== 'palisade').map(o => {
    const [b, t] = grundflaeche(o.art), dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz) || 1, r = Math.max(b, t) / 2 + 1;
    return [o.x + dx / d * r, o.z + dz / d * r]; });
  return [0, 1, 2].map(i => { const meine = ziele.filter((_, k) => k % 3 === i || ziele.length < 3), w = [];
    for (const z of meine) w.push([p.x + (i - 1) * 1.5, p.z + 1.5], z);
    return w.length ? w : [[p.x - 3, p.z + 2], [p.x + 3, p.z + 2], [p.x, p.z - 3]]; });
}
function neueWege() { wachStand = ''; const w = wegeAus(); figuren.filter(f => !f.baut).forEach((f, i) => { f.weg = i < 3 ? w[i] : [...w[i % 3]].reverse(); f.ziel %= f.weg.length; }); }
const figuren = [];
// look { typ, stufe }: Aussehen je Ausbau-Stufe (js/stufenlook.js), auch für die Waffen (bewaffne)
const bewaffne = (m, vorlage, name, hoehe, seite, look) => haengeAn(m, vorlage.scene, WAFFEN[name], hoehe, seite)?.traverse(o => { if (o.isMesh && look) o.material = faerbeWaffe(o.material.clone(), name, look, o.geometry); });
const neueFigur = (g, hoehe, ton, typ, look) => { if (!g) return null; const m = kloneSkelett(g.scene), box = new THREE.Box3().setFromObject(m), h = box.max.y - box.min.y, grp = new THREE.Group();
  m.position.y = -box.min.y; const halter = new THREE.Group(); halter.add(m); halter.scale.setScalar(hoehe / h * (look?.gross ?? 1)); grp.add(halter);
  m.traverse(o => { if (!o.isMesh) return; o.castShadow = true; o.frustumCulled = false; if (look) o.material = faerbeFigur(o.material.clone(), typ, look); if (ton) { o.material = o.material.clone(); o.material.color?.multiply(new THREE.Color(ton)); } });
  stilFuer(m); const mixer = new THREE.AnimationMixer(m), akt = {}; for (const c of g.animations) akt[c.name] = mixer.clipAction(c); scene.add(grp);
  return { grp, m, mixer, akt, jetzt: null }; };
const spiele = (f, n) => { const a = f.akt[n]; if (!a || f.jetzt === a) return; a.reset().play(); if (f.jetzt) a.crossFadeFrom(f.jetzt, 0.25, false); f.jetzt = a; };
// Die eigene Dorfwache steht im Dorf (seit 26.12.): je Krieger-Art eine leichte Fassung (modelle/klein, werkzeug/klein.mjs), höchstens 8 zu sehen.
// Zwei am Tor, die übrigen um das Langhaus, dort wo frei ist. Sie stehen nur da, gekämpft wird in js/sim.js.
const WACHT = { schild: [1.9, 'axtEinfach', 'rundschild'], axt: [1.8, 'axtEinfach'], bogen: [1.7, null, 'bogen'], berserker: [1.95, 'axtEinfach'], speer: [1.85, 'speer'], schildmaid: [1.8, 'schwert', 'rundschild'], seherin: [1.75, 'stab'], reiter: [2.4] };
const wachen = []; let wachStand = '', wachLauf = 0;
function wachOrte(n) {
  const l = ersterOrt('langhaus'), t = ersterOrt('tor'), L = [], frei = (x, z) => !imOrt(x, z, 0.9) && !(dorf.wild?.liste ?? []).some(w => Math.hypot(w.x - x, w.z - z) < 2.2) && !L.some(p => Math.hypot(p.x - x, p.z - z) < 2.4);
  if (!l) return L; const nimmPlatz = (x, z, r) => { if (L.length < n && frei(x, z)) L.push({ x, z, r }); };
  if (t) { const q = t.r % 180 === 0, dx = l.x - t.x, dz = l.z - t.z, s = Math.sign(q ? dx : dz) || 1; for (const k of [-2.6, 2.6]) nimmPlatz(t.x + (q ? s * 3.2 : k), t.z + (q ? k : s * 3.2), Math.atan2(-dx, -dz)); }
  for (const d of [10, 13, 16, 20]) for (let i = 0; i < 9; i++) { const w = i * 2.4 + d; nimmPlatz(l.x + Math.sin(w) * d, l.z + Math.cos(w) * d, w); }
  return L;
}
async function stelleWachen() {
  const w = dorfwache(dorf), s = JSON.stringify([w, Object.keys(w ?? {}).map(k => kriegerStufe(dorf, k))]); if (s === wachStand) return; wachStand = s; const lauf = ++wachLauf, liste = [], rest = { ...w }, max = GRAFIK === 'sparsam' ? 4 : 8;
  while (liste.length < max && Object.values(rest).some(n => n > 0)) for (const k of Object.keys(rest)) if (rest[k] > 0 && liste.length < max) { rest[k]--; liste.push(k); }
  const orte = wachOrte(liste.length), klein = (g, n) => g?.scene.traverse(o => { if (o.isMesh) { Object.assign(o.material, { normalMap: null, roughnessMap: null, metalnessMap: null, aoMap: null, metalness: 0.2, roughness: 0.6 }); if (o.material.map) verkleinere(o.material.map, n); } });   // nur das Farbbild: spart Grafikspeicher
  const neu = await Promise.all(orte.map(async (o, i) => { const k = liste[i], look = lookVon(k, kriegerStufe(dorf, k)), hoehe = WACHT[k][0], rechts = look.waffe ?? WACHT[k][1], links = look.links ?? WACHT[k][2], g = await lade(`modelle/klein/${k}.glb`), wr = rechts && await lade(WAFFEN[rechts].datei('10k')), wl = links && await lade(WAFFEN[links].datei('10k'));
    if (lauf !== wachLauf || !g) return null; klein(wr, 256); klein(wl, 256); const f = neueFigur(g, hoehe, null, k, look); if (wr) bewaffne(f.m, wr, rechts, hoehe, 'Right', look); if (wl) bewaffne(f.m, wl, links, hoehe, 'Left', look);
    f.grp.position.set(o.x, 0, o.z); f.grp.rotation.y = o.r; spiele(f, 'steh'); f.mixer.update(i * 0.7); return f; }));
  if (lauf !== wachLauf) { for (const f of neu) if (f) scene.remove(f.grp); return; }
  for (const f of wachen) { f.mixer.stopAllAction(); scene.remove(f.grp); } wachen.length = 0; wachen.push(...neu.filter(Boolean)); stand.wachen = wachen.length;
}
let baueLeute = null, leuteStand = ''; const leuteStufen = () => kriegerStufe(dorf, 'anfuehrer') + '/' + kriegerStufe(dorf, 'axt');
function pruefeLeute() {
  if (!baueLeute || leuteStufen() === leuteStand) return; leuteStand = leuteStufen();
  baueLeute().forEach((neu, i) => { const alt = figuren[i]; if (!neu || !alt?.akt || alt.baut) { if (neu) scene.remove(neu.grp); return; }
    neu.grp.position.copy(alt.grp.position); neu.grp.rotation.copy(alt.grp.rotation); scene.remove(alt.grp); alt.mixer.stopAllAction(); Object.assign(alt, { grp: neu.grp, m: neu.m, mixer: neu.mixer, akt: neu.akt, jetzt: null }); });
}
async function baueFiguren() {
  const anf = await lade('modelle/anfuehrer-250k.glb'), kr = await lade('../modelle/krieger.glb'), sch = await lade('../modelle/schurkin.glb'), axk = await lade('modelle/axtkaempfer-80k.glb');
  const axtE = await lade(WAFFEN.axtEinfach.datei(STANDARD_FEINHEIT));
  const axt = await lade(WAFFEN.axtAnfuehrer.datei(STANDARD_FEINHEIT));
  // Im Dorf sind die Figuren klein: ihre Bilder auf höchstens 1024 Punkte verkleinern (spart über 100 MB Grafikspeicher)
  for (const g of [anf, axt]) g?.scene.traverse(o => { if (o.isMesh) for (const k in o.material) { const t = o.material[k]; if (t?.isTexture) verkleinere(t, 1024); } });
  for (const g of [axk, axtE]) g?.scene.traverse(o => { if (o.isMesh) for (const k in o.material) { const t = o.material[k]; if (t?.isTexture) verkleinere(t, 1024); } });
  // Anführer und Axtkämpfer gehen so durchs Dorf, wie sie ausgebaut sind (nach einem Ausbau neu, pruefeLeute)
  baueLeute = () => { const la = lookVon('anfuehrer', kriegerStufe(dorf, 'anfuehrer')), lx = lookVon('axt', kriegerStufe(dorf, 'axt'));
    const a = neueFigur(anf, 1.9, null, 'anfuehrer', la); if (a && axt) bewaffne(a.m, axt, 'axtAnfuehrer', 1.9, 'Right', la);
    const ax = neueFigur(axk, 1.8, null, 'axt', lx), w = lx.waffe === 'axtAnfuehrer' ? axt : axtE; if (ax && w) { bewaffne(ax.m, w, lx.waffe ?? 'axtEinfach', 1.8, 'Right', lx); if (lx.links) bewaffne(ax.m, w, lx.links, 1.8, 'Left', lx); }
    return [a, ax]; };
  leuteStand = leuteStufen(); const [a, ax] = baueLeute();   // seit 4.12.: der Axtkämpfer statt eines Platzhalters
  const leute = [a, ax ?? neueFigur(kr, 1.8), neueFigur(sch, 1.7, 0xdde8cc)];
  const wege = wegeAus();
  leute.forEach((f, i) => { if (!f) return; Object.assign(f, { weg: wege[i], ziel: 1 % wege[i].length, pause: 0, tempo: i === 0 ? 1.9 : 1.6, spiele });
    f.grp.position.set(wege[i][0][0], 0, wege[i][0][1]); figuren.push(f); });
  // Baustelle: einer hämmert am Gebäude, das gerade gebaut wird, sonst am Baumaterial (stelleArbeiter)
  const b = neueFigur(kr, 1.8, 0xc8d4ff); if (b) { b.baut = true; b.spiele = spiele; figuren.push(b); }
  stelleArbeiter();
  // Mehr Leben im Dorf (seit Regeln 12): drei weitere Dorfleute aus den schon geladenen Figuren, anders gefärbt, auf denselben Wegen
  // in Gegenrichtung und mit eigenem Schritt. In der sparsamen Stufe nicht.
  if (GRAFIK !== 'sparsam') [[sch, 1.65, 0xe8c9a8, 1.3], [kr, 1.75, 0xb9c7a0, 1.45], [sch, 1.6, 0xc9b6e0, 1.2]].forEach(([g, hoch, ton, tempo], i) => {
    const f = neueFigur(g, hoch, ton); if (!f) return; const weg = [...wege[i]].reverse(), ab = Math.floor(weg.length / 2);
    Object.assign(f, { weg, ziel: (ab + 1) % weg.length, pause: i * 1.5, tempo, spiele }); f.grp.position.set(weg[ab][0] + 0.8, 0, weg[ab][1] - 0.8); figuren.push(f); });
  stand.figuren = figuren.length;
}
function stelleArbeiter() {
  const b = figuren.find(f => f.baut); if (!b) return;
  const o = dorf.bau ? ersterOrt(dorf.bau.geb) : ersterOrt('baumaterial'); b.grp.visible = !!o; if (!o) return;
  const [x, z] = ecken(o, dorf.bau ? 1.6 : 0.6)[2]; b.grp.position.set(x, 0, z); b.grp.rotation.y = Math.atan2(o.x - x, o.z - z);
}
function verkleinere(t, max) { const i = t.image; if (!i?.width || i.width <= max || t.userData.klein) return;
  const c = document.createElement('canvas'), f = max / Math.max(i.width, i.height); c.width = Math.round(i.width * f); c.height = Math.round(i.height * f);
  c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); i.close?.(); t.image = c; t.userData.klein = true; t.needsUpdate = true; }
function zeigeFiguren(dt) {
  for (const f of wachen) f.mixer.update(dt);
  for (const f of figuren) {
    if (f.baut) { const a = f.akt.schlag1; if (a && f.jetzt !== a) { a.setLoop(THREE.LoopRepeat, Infinity); a.timeScale = 0.8; a.play(); f.jetzt = a; } f.mixer.update(dt); continue; }
    if (f.pause > 0) { f.pause -= dt; f.spiele(f, 'steh'); f.mixer.update(dt); continue; }
    const [zx, zz] = f.weg[f.ziel], p = f.grp.position, dx = zx - p.x, dz = zz - p.z, d = Math.hypot(dx, dz);
    if (d < 0.2) { f.ziel = (f.ziel + 1) % f.weg.length; if (zufall() < 0.35) f.pause = 2 + zufall() * 3; f.mixer.update(dt); continue; }
    const schritt = Math.min(d, f.tempo * dt); p.x += dx / d * schritt; p.z += dz / d * schritt;
    let dr = Math.atan2(dx, dz) - f.grp.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); f.grp.rotation.y += dr * Math.min(1, dt * 8);
    f.spiele(f, 'lauf'); if (f.akt.lauf) f.akt.lauf.timeScale = f.tempo / 3.4; f.mixer.update(dt);
  }
}

// ---------- Kamera: wischen dreht, zwei Finger zoomen und (seit 23.12.) schieben ----------
// Bildpunkte in Meter am Boden umrechnen; die Mitte des Bilds bleibt über dem Bauland
function schraenkeEin(x, z) { const l = landFuer(dorf); kam.ziel.x = Math.max(l.x0, Math.min(l.x1, x)); kam.ziel.z = Math.max(l.z0, Math.min(l.z1, z)); }
function schiebeKamera(dx, dy) {
  const m = 2 * kam.abstand * Math.tan(camera.fov * Math.PI / 360) / innerHeight, s = Math.sin(kam.dreh), c = Math.cos(kam.dreh), v = dy * m / Math.max(0.5, Math.sin(kam.neigung)), z = kam.ziel;
  schraenkeEin(z.x - c * dx * m - s * v, z.z + s * dx * m - c * v);
}
const kam = { dreh: +(Q.get('dreh') ?? 18) * Math.PI / 180, neigung: +(Q.get('neigung') ?? 50) * Math.PI / 180, abstand: +(Q.get('abstand') ?? 56), ziel: new THREE.Vector3(0, 0, -2) };
function setzeKamera() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(regler.wert()); renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  const d = kam.abstand * Math.max(1, Math.min(1.6, 0.9 / camera.aspect * 0.7));   // im Hochformat weiter weg, damit das Dorf in die Breite passt
  camera.position.set(kam.ziel.x + Math.sin(kam.dreh) * Math.cos(kam.neigung) * d, Math.sin(kam.neigung) * d, kam.ziel.z + Math.cos(kam.dreh) * Math.cos(kam.neigung) * d);
  camera.lookAt(kam.ziel); }
addEventListener('resize', setzeKamera);
// Start der Ansicht (seit 24.12., Wunsch des Users: „größer und näher“): Mitte der eigenen Gebäude, so nah, dass sie das Bild füllen.
// Nur bis jemand die Ansicht selbst bewegt; mit ?abstand, ?neigung oder ?dreh bleibt alles, wie dort angegeben.
let kamFrei = !['abstand', 'neigung', 'dreh'].some(k => Q.has(k));
function zentriere() {
  if (!kamFrei) return; const L = dorf.orte.filter(o => BAUARTEN[o.art]?.geb && o.art !== 'palisade'); if (!L.length) return;
  const xs = L.map(o => o.x), zs = L.map(o => o.z), mitte = a => (Math.min(...a) + Math.max(...a)) / 2, weit = Math.max(Math.max(...xs) - Math.min(...xs), (Math.max(...zs) - Math.min(...zs)) * 1.5);
  kam.ziel.set(mitte(xs) + 2, 0, mitte(zs) + 1); kam.abstand = Math.max(50, Math.min(73, 38 + weit * 0.5)); setzeKamera();
}
const finger = new Map(); let pinch = 0, pinchMitte = [0, 0];
// Boden unter einem Bildpunkt (das Dorf ist flach)
const boden0 = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), _b = new THREE.Vector3();
function bodenPunkt(cx, cy) { _m.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); strahl.setFromCamera(_m, camera); return strahl.ray.intersectPlane(boden0, _b) ? { x: _b.x, z: _b.z } : null; }
canvas.addEventListener('pointerdown', e => { kamFrei = false; const f = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }; finger.set(e.pointerId, f); try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
  // Setzen: wer auf das Gebäude (oder dicht daneben) drückt, zieht es; sonst dreht der Finger wie immer die Kamera
  if (setz && finger.size === 1) { const p = bodenPunkt(e.clientX, e.clientY); if (p && unterFinger(setz.ort, p)) f.zieht = { dx: setz.ort.x - p.x, dz: setz.ort.z - p.z }; } });
canvas.addEventListener('pointermove', e => { const f = finger.get(e.pointerId); if (!f) return;
  if (f.zieht && finger.size === 1) { const p = bodenPunkt(e.clientX, e.clientY); if (p) bewegeSetz(p.x + f.zieht.dx, p.z + f.zieht.dz); f.x = e.clientX; f.y = e.clientY; return; }
  if (finger.size === 1) { kam.dreh -= (e.clientX - f.x) * 0.006; kam.neigung = Math.min(1.35, Math.max(0.3, kam.neigung + (e.clientY - f.y) * 0.004)); }
  f.x = e.clientX; f.y = e.clientY;
  if (finger.size === 2) { const [a, b] = [...finger.values()], d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    if (pinch) { kam.abstand = Math.min(185, Math.max(18, kam.abstand * pinch / d)); schiebeKamera(mx - pinchMitte[0], my - pinchMitte[1]); } pinch = d; pinchMitte = [mx, my]; }
  setzeKamera(); });
for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, e => { const f = finger.get(e.pointerId);
  if (t === 'pointerup' && f && finger.size === 1 && Math.hypot(e.clientX - f.x0, e.clientY - f.y0) < 10) {
    if (anpassen && !setz?.neu) waehleOderHole(e.clientX, e.clientY);
    else if (setz) { const p = bodenPunkt(e.clientX, e.clientY); if (p) bewegeSetz(p.x, p.z); }   // beim Setzen: ein Tipp holt das Gebäude dorthin (auch innerhalb seiner Fläche)
    else tippe(e.clientX, e.clientY); }
  if (anpassen && f?.zieht) speichereSetz();   // im Modus „Dorf anpassen“ bleibt es dort, wo man loslässt
  finger.delete(e.pointerId); pinch = 0; });
canvas.addEventListener('wheel', e => { kam.abstand = Math.min(185, Math.max(18, kam.abstand * (1 + e.deltaY * 0.001))); setzeKamera(); }, { passive: true });

// ---------- Gemälde: Bild des Users, darauf das Feuer als flackernde Funken ----------
// Datei und Lage des Feuers im Bild (Anteile von Breite und Höhe), sobald das Gemälde da ist
const GEMAELDE = { datei: null, feuer: [0.5, 0.56] };   // datei: 'bilder/dorf-gemaelde.webp', sobald es da ist
const anzeige = { art: Q.get('ansicht') === 'bild' ? 'bild' : '3d' };
function zeigeArt(art) { anzeige.art = art; for (const b of document.querySelectorAll('[data-art]')) b.classList.toggle('an', b.dataset.art === art);
  $('gemaelde').style.display = art === 'bild' ? 'block' : 'none'; $('hinweis').style.display = art === '3d' ? 'block' : 'none'; }
// Menü „Einstellungen“ (seit 2.12., Wunsch des Users: „auswählbar im Menü, ob jemand lieber echt, gemischt oder gezeichnet will“)
const STIL_TEXT = { echt: [T('Echt'), T('deine Modelle wie sie sind')], gemischt: [T('Gemischt'), T('kräftigere Farben, feine Umrisse')], gezeichnet: [T('Gezeichnet'), T('flach wie gemalt, dicke Umrisse')] };
const GRAFIK_TEXT = { auto: [T('Automatisch'), T('misst dein Handy')], hoch: [T('Schön'), T('beste Grafik')], sparsam: [T('Sparsam'), T('für ältere Handys')] };
function grafikWahl() { const q = Q.get('grafik'); if (q === 'hoch' || q === 'sparsam') return q; try { const w = localStorage.getItem('vk_grafik'); return w === 'hoch' || w === 'sparsam' ? w : 'auto'; } catch (_) { return 'auto'; } }
// Impressum und Datenschutz (seit 7.12., Angaben aus der Mahjong-App des Users)
const RECHTLICHES = `<p class="recht"><a href="${rechtSeite('impressum')}">${T('Impressum')}</a> · <a href="${rechtSeite('datenschutz')}">${T('Datenschutz')}</a> · <a href="${rechtSeite('nutzungsbedingungen')}">${T('Nutzungsbedingungen')}</a></p>`;
function zeigeEinstellungen() {
  const knopf = (attr, wert, [name, text], an) => `<button data-${attr}="${wert}" class="${an ? 'an' : ''}"><b>${name}</b><small>${text}</small></button>`;
  const s = konto.sitzung(), kh = !konto.eingerichtet() ? `<p>${T('Kommt bald: Das Konto ist noch nicht eingerichtet.')}</p>`
    : konto.angemeldet() && konto.istGast() ? `<p>${T`Du spielst als Gast <b>${schutz(wik.name ?? '')}</b>. Dein Dorf gibt es nur auf diesem Handy.`}</p><div class="knoepfe"><button id="kSichern">${T('Dorf sichern')}</button><button class="zwei loeschen" id="kLoesch">${T('Konto löschen')}</button></div>`
    : konto.angemeldet() ? `<p>${T`Angemeldet als <b>${schutz(wik.name ?? s.email)}</b>${wik.name ? ` (${schutz(s.email)})` : ''}. Dein Dorf liegt sicher auf dem Server.`}</p><div class="knoepfe"><button class="zwei" id="kAb">${T('Abmelden')}</button><button class="zwei loeschen" id="kLoesch">${T('Konto löschen')}</button></div>`
    : `<p>${T('Ohne Konto wird nichts gespeichert.')}</p><div class="knoepfe"><button id="kNeu">${T('Konto anlegen')}</button><button class="zwei" id="kAn">${T('Anmelden')}</button></div>`;
  const an = x => x ? T('an') : T('aus');
  // Sprache (seit 14.12.): Auswahl ganz oben, die Namen der Sprachen bleiben in ihrer eigenen Schrift
  const sprachWahl = `<h3>${T('Sprache')}</h3><div><select id="eSprache" style="width:100%;box-sizing:border-box;padding:9px 12px;border-radius:12px;border:1.5px solid #4a5b6a;background:#2e4152;color:#fff;font-size:16px">`
    + Object.entries(SPRACHEN).map(([c, n]) => `<option value="${c}"${c === SPRACHE ? ' selected' : ''}>${n}</option>`).join('') + '</select></div>';
  const h = `<h2>${T('Einstellungen')}</h2>` + sprachWahl + `<h3>${T('Konto')}</h3>` + kh + `<h3>${T('Stil')}</h3><div class="wahl">` + STILE.map(s => knopf('stil', s, STIL_TEXT[s], s === STIL)).join('') + '</div>' +
    `<h3>${T('Grafik')}</h3><div class="wahl">` + Object.keys(GRAFIK_TEXT).map(g => knopf('grafik', g, GRAFIK_TEXT[g], g === grafikWahl())).join('') + '</div>' +
    `<h3>${T('Ton')}</h3><div class="wahl">` + knopf('musik', musikAn() ? 'aus' : 'an', [T('Musik'), an(musikAn())], musikAn()) + knopf('geraeusch', geraeuschAn() ? 'aus' : 'an', [T('Geräusche'), an(geraeuschAn())], geraeuschAn()) + (vibrationMoeglich() ? knopf('vibration', vibrationAn() ? 'aus' : 'an', [T('Vibration'), an(vibrationAn())], vibrationAn()) : '') + '</div>' +
    `<h3>${T('Tipps für Neue')}</h3><div class="wahl">` + knopf('tipps', tippsAn() ? 'aus' : 'an', [T('Tipps'), an(tippsAn())], tippsAn()) + knopf('tipps', 'neu', [T('Nochmal zeigen'), T('von vorn')], false) + '</div>' +
    `<h3>${T('Ansicht')}</h3><div class="wahl">` + knopf('art', '3d', ['3D', T('dein Dorf zum Bauen')], anzeige.art === '3d') + knopf('art', 'bild', [T('Gemälde'), T('das gemalte Dorf')], anzeige.art === 'bild') + '</div>' +
    `<div class="knoepfe"><button class="zwei" id="fZu">${T('Schließen')}</button></div>` + RECHTLICHES;
  offen = null; $('fensterInhalt').dataset.html = h; $('fensterInhalt').innerHTML = h; $('fenster').classList.add('an'); $('fZu').onclick = schliesse;
  $('eSprache').onchange = e => { if (e.target.value !== SPRACHE) waehleSprache(e.target.value); };
  for (const b of $('fensterInhalt').querySelectorAll('[data-stil]')) b.onclick = () => { if (b.dataset.stil !== STIL) waehleStil(b.dataset.stil); };
  for (const b of $('fensterInhalt').querySelectorAll('[data-grafik]')) b.onclick = () => { if (b.dataset.grafik === grafikWahl()) return;
    try { if (b.dataset.grafik === 'auto') localStorage.removeItem('vk_grafik'); else localStorage.setItem('vk_grafik', b.dataset.grafik); } catch (_) {}
    const u = new URL(location.href); u.searchParams.delete('grafik'); location.href = u.href; };
  for (const b of $('fensterInhalt').querySelectorAll('[data-musik]')) b.onclick = () => { setzeMusik(b.dataset.musik === 'an'); zeigeEinstellungen(); };
  for (const b of $('fensterInhalt').querySelectorAll('[data-geraeusch]')) b.onclick = () => { setzeGeraeusch(b.dataset.geraeusch === 'an'); zeigeEinstellungen(); };
  for (const b of $('fensterInhalt').querySelectorAll('[data-vibration]')) b.onclick = () => { setzeVibration(b.dataset.vibration === 'an'); zeigeEinstellungen(); };
  for (const b of $('fensterInhalt').querySelectorAll('[data-tipps]')) b.onclick = () => { setzeTipps(b.dataset.tipps !== 'aus'); if (b.dataset.tipps === 'neu') location.reload(); else zeigeEinstellungen(); };
  for (const b of $('fensterInhalt').querySelectorAll('[data-art]')) b.onclick = () => { zeigeArt(b.dataset.art); schliesse(); };
  if ($('kNeu')) $('kNeu').onclick = () => zeigeKonto('neu');
  if ($('kSichern')) $('kSichern').onclick = () => zeigeKonto('sichern');
  if ($('kAn')) $('kAn').onclick = () => zeigeKonto('an');
  if ($('kLoesch')) $('kLoesch').onclick = zeigeLoeschen;
  if ($('kAb')) $('kAb').onclick = async () => { await konto.meldeAb(); Object.assign(wik, { name: null, ruhm: 0, schutz: null, clan: null }); zeigeOben(); schliesse(); };
}

// Konto löschen (seit 9.12., Pflicht für die Stores; supabase/loeschen.sql): zweimal fragen, dann alles im Netz löschen.
// Seit 10.12. liegt das Dorf auf dem Server: es ist dann auch weg.
function zeigeLoeschen() {
  zeigeHinweis(T('Konto löschen?'), T('Gelöscht werden dein Konto (E-Mail und Passwort), dein Wikinger-Name, Ruhm, <b>dein ganzes Dorf</b>, Überfall-Berichte und deine Clan-Nachrichten. <b>Das lässt sich nicht rückgängig machen.</b>'),
    `<button class="loeschen" id="kJa">${T('Ja, endgültig löschen')}</button><button class="zwei" id="fZu">${T('Abbrechen')}</button>`);
  $('kJa').onclick = async () => { $('kJa').disabled = true; $('kJa').textContent = T('Einen Moment …');
    const a = await konto.loescheKonto(); if (!$('kJa')) return;
    if (!a.ok) return zeigeHinweis(T('Geht gerade nicht'), T`Das Konto konnte nicht gelöscht werden: ${schutz(TF(a.fehler))}<br>Versuch es später nochmal oder schreib an die Adresse im Impressum.`);
    try { localStorage.removeItem('vk_dorf'); } catch (_) {} Object.assign(wik, { name: null, ruhm: 0, schutz: null, clan: null }); zeigeOben();
    zeigeHinweis(T('Konto gelöscht'), T('Dein Konto, dein Dorf und alle Daten im Netz sind gelöscht. Du kannst ein neues Konto anlegen.')); };
}

// ---------- Konto (seit 6.12.): anlegen, anmelden, Passwort vergessen, neues Passwort; seit 10.12. Pflicht ----------
const schutz = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
function zeigeFensterHtml(h) { offen = null; zeigeKreis(null); seitlich(null); $('fensterInhalt').classList.remove('clanFenster', 'shopFenster', 'truppeFenster', 'startKarte', 'gruss'); $('fensterInhalt').dataset.html = h; $('fensterInhalt').innerHTML = h; $('fenster').classList.add('an'); }
// modus: 'start' (zwei Knöpfe auf dem Startbild), 'neu' (Schritt 1: Name), 'neu2' (Schritt 2: E-Mail und Passwort), 'an' (anmelden),
// 'vergessen', 'passwort' (neues Passwort nach dem Link aus der Mail). Seit 22.12. auf dem Startbild und in kleinen Schritten
// (Wunsch des Users: „das Onboarding ist nicht schön“).
let neuName = '', neuMail = '';
function zeigeKonto(modus, meldung = '') {
  if (mussAnmelden()) starteStartbild();
  if (modus === 'start') {
    const alt = server.liesStand() && !server.liesStand().server;
    zeigeFensterHtml(`<button class="gross" id="kStartNeu">${T('Neues Dorf gründen')}</button><button class="gross" id="kStartAn">${T('Ich habe schon ein Dorf')}</button>`
      + (alt ? `<p>${T('Dein bisheriges Dorf auf diesem Handy kommt beim ersten Anmelden mit.')}</p>` : '') + RECHTLICHES);
    $('fensterInhalt').classList.add('startKarte'); $('kStartNeu').onclick = () => zeigeKonto('neu'); $('kStartAn').onclick = () => zeigeKonto('an'); return;
  }
  const titel = { neu: T('Wie heißt du, Wikinger?'), neu2: T('Sichere dein Dorf'), sichern: T('Sichere dein Dorf'), an: T('Anmelden'), vergessen: T('Passwort vergessen'), passwort: T('Neues Passwort') }[modus];
  const name = modus === 'neu' ? `<label>${T('Wikinger-Name')}<input id="kName" maxlength="16" autocomplete="username" autocapitalize="words" value="${schutz(neuName)}"></label>` : '';
  const mail = modus === 'an' ? `<label>${T('E-Mail oder Wikinger-Name')}<input id="kMail" type="text" autocomplete="username" autocapitalize="off" autocorrect="off" spellcheck="false"></label>`
    : modus === 'neu2' || modus === 'vergessen' || modus === 'sichern' ? `<label>${T('E-Mail')}<input id="kMail" type="email" autocomplete="email" inputmode="email" value="${schutz(neuMail)}"></label>` : '';
  const pw = modus === 'an' || modus === 'neu2' || modus === 'passwort' || modus === 'sichern' ? `<label>${modus === 'passwort' ? T('Neues Passwort') : T('Passwort')}<input id="kPw" type="password" autocomplete="${modus === 'an' ? 'current-password' : 'new-password'}" minlength="6"></label>` : '';
  const knopf = { sichern: T('Sichern'), neu: T('Weiter'), neu2: T('Konto anlegen'), an: T('Anmelden'), vergessen: T('Link schicken'), passwort: T('Speichern') }[modus];
  const unten = { an: `<button id="kWechsel" data-ziel="neu">${T('Neu hier? Konto anlegen')}</button><button id="kVerg">${T('Passwort vergessen?')}</button>`,
    neu: `<button id="kWechsel" data-ziel="an">${T('Schon ein Konto? Anmelden')}</button>`, neu2: `<button id="kWechsel" data-ziel="neu">${T('Zurück')}</button>`,
    vergessen: mussAnmelden() ? `<button id="kWechsel" data-ziel="an">${T('Zurück')}</button>` : '' }[modus] ?? '';
  const info = { sichern: T('Mit E-Mail und Passwort bleibt dir dein Dorf auch auf einem neuen Handy erhalten.'), neu: T('So sehen dich die anderen Spieler. Der Name bleibt für immer.'), neu2: T('Du bekommst eine E-Mail mit einem Link. Tippe ihn an, dann ist dein Dorf fertig.'),
    vergessen: T('Wir schicken dir einen Link, mit dem du ein neues Passwort festlegst.') }[modus];
  const recht = modus === 'neu2' || modus === 'neu' ? `<p class="recht">${T`Mit dem Anlegen akzeptierst du die <a href="${rechtSeite('nutzungsbedingungen')}">Nutzungsbedingungen</a> und die <a href="${rechtSeite('datenschutz')}">Datenschutzerklärung</a>.`}</p>` : '';
  zeigeFensterHtml((modus === 'neu2' ? `<span class="kSchritt">2 / 2</span>` : '') + `<h2>${titel}</h2>` + (info ? `<p>${info}</p>` : '')
    + `<form id="kForm" class="konto" novalidate>${name}${mail}${pw}<p id="kMeld" class="grund">${schutz(meldung)}</p>`
    + `<div class="knoepfe"><button type="submit" id="kLos">${knopf}</button>${mussAnmelden() ? '' : `<button type="button" class="zwei" id="fZu">${T('Schließen')}</button>`}</div></form>`
    + (unten ? `<div class="knoepfe unten">${unten}</div>` : '') + recht);
  if ($('fZu')) $('fZu').onclick = schliesse;
  if ($('kWechsel')) $('kWechsel').onclick = () => zeigeKonto($('kWechsel').dataset.ziel);
  if ($('kVerg')) $('kVerg').onclick = () => zeigeKonto('vergessen');
  $('kForm').onsubmit = async e => { e.preventDefault();
    const email = $('kMail')?.value.trim() ?? '', pw = $('kPw')?.value ?? '', meld = t => { $('kMeld').textContent = t; };
    const wname = ($('kName')?.value ?? '').trim().replace(/\s+/g, ' ');
    if (modus === 'neu' && !konto.NAME_REGEL.test(wname)) return meld(wname ? T('Name: 3 bis 16 Zeichen, nur Buchstaben, Ziffern, Leerzeichen, - und _.') : T('Bitte wähle deinen Wikinger-Namen.'));
    if (modus === 'an' && email.length < 3) return meld(T('Bitte gib deine E-Mail oder deinen Wikinger-Namen ein.'));
    if (modus === 'neu') {   // Schritt 1: ist der Name frei?
      $('kLos').disabled = true; meld(T('Einen Moment …')); const f = await konto.nameFrei(wname); if (!$('kName')) return; $('kLos').disabled = false;
      if (!f.ok) return meld(TF(f.fehler)); neuName = wname;
      // seit Regeln 12: gleich als Gast losspielen; E-Mail und Passwort kommen später („Dorf sichern“). Sind Gäste im Projekt nicht erlaubt, der alte Weg.
      $('kLos').disabled = true; meld(T('Einen Moment …')); const g = await konto.gast(wname); if (!$('kName')) return; $('kLos').disabled = false;
      if (g.ok) { schliesse(); vomServer(); return; }
      if (g.aus) return zeigeKonto('neu2'); return meld(TF(g.fehler)); }
    if (modus === 'sichern') {
      if (!email.includes('@')) return meld(T('Bitte gib deine E-Mail-Adresse ein.')); if (pw.length < 6) return meld(T('Das Passwort braucht mindestens 6 Zeichen.'));
      $('kLos').disabled = true; meld(T('Einen Moment …')); const a = await konto.sichere(email, pw); if (!$('kLos')) return; $('kLos').disabled = false;
      if (!a.ok) return meld(TF(a.fehler));
      return zeigeHinweis(T('Sichere dein Dorf'), a.bestaetigen ? T`Wir haben eine E-Mail an <b>${schutz(email)}</b> geschickt. Tippe auf den Link darin, dann ist dein Dorf gesichert.` : T('Dein Dorf ist jetzt gesichert.')); }
    if (modus !== 'passwort' && modus !== 'an' && !email.includes('@')) return meld(T('Bitte gib deine E-Mail-Adresse ein.'));
    if (modus !== 'vergessen' && pw.length < 6) return meld(T('Das Passwort braucht mindestens 6 Zeichen.'));
    $('kLos').disabled = true; meld(T('Einen Moment …'));
    let a;
    if (modus === 'neu2') { neuMail = email; a = await konto.registriere(email, pw, neuName); }
    else if (modus === 'an') a = await konto.meldeAn(email, pw);
    else if (modus === 'vergessen') a = await konto.vergessen(email);
    else a = await konto.neuesPasswort(pw);
    if (!$('kLos')) return; $('kLos').disabled = false;
    if (modus === 'an' && a.unbestaetigt) return zeigeBestaetigen({ email: a.email, name: email.includes('@') ? '' : email, pw });
    if (!a.ok) return meld(TF(a.fehler));
    if (modus === 'neu2' && a.bestaetigen) return zeigeBestaetigen({ email, name: neuName, pw, frisch: true });
    if (modus === 'vergessen') return zeigeHinweis(T('Link verschickt'), T`Falls es zu <b>${schutz(email)}</b> ein Konto gibt, kommt gleich eine E-Mail mit dem Link.`);
    if (modus === 'passwort') { zeigeHinweis(T('Gespeichert'), T('Dein neues Passwort gilt ab sofort.'), `<button id="kWeiter">${T('Weiter')}</button>`); $('kWeiter').onclick = () => { schliesse(); vomServer(); }; return; }
    schliesse(); vomServer();
  };
}
// „Fast fertig“ (seit 23.12., Wunsch des Users: die Bestätigung bleibt an, aber bei Tippfehlern soll man sich selbst helfen können): nach
// dem Registrieren (frisch) und beim Anmelden mit einem nie bestätigten Konto. Das Passwort bleibt nur hier im Speicher. Ohne name
// (angemeldet mit der E-Mail) fehlt „E-Mail war falsch“: Dann stimmt die Adresse ja.
function zeigeBestaetigen({ email, name, pw, frisch = false }) {
  zeigeFensterHtml(`<h2>${T('Fast fertig')}</h2><p>${T`Wir haben eine E-Mail an <b>${schutz(email)}</b> geschickt. Tippe auf den Link darin, dann bist du angemeldet.`}</p><p class="klein">${T('Keine Mail da? Schau im Spam-Ordner nach und tippe dort auf „Kein Spam“.')}</p>`
    + `<p id="kMeld" class="grund"></p><div class="knoepfe"><button id="kBestaetigt">${T('Ich habe bestätigt')}</button><button class="zwei" id="kNochmal">${T('Mail nochmal schicken')}</button>`
    + (name ? `<button class="zwei" id="kFalsch">${T('E-Mail war falsch')}</button>` : '') + `</div><div class="knoepfe unten"><button id="fZu">${T('Schließen')}</button></div>`);
  const da = $('kBestaetigt'), nochmal = $('kNochmal'), falsch = $('kFalsch'), meld = t => { $('kMeld').textContent = t; };
  let bis = 0;
  const sperre = () => { bis = Date.now() + 60000; tick(); };   // Supabase schickt höchstens eine Mail je Minute
  const tick = () => { if (!nochmal.isConnected) return; const s = Math.ceil((bis - Date.now()) / 1000); nochmal.disabled = s > 0; nochmal.textContent = T('Mail nochmal schicken') + (s > 0 ? ` (${s})` : ''); if (s > 0) setTimeout(tick, 1000); };
  const tuEs = async f => { da.disabled = nochmal.disabled = true; if (falsch) falsch.disabled = true; meld(T('Einen Moment …')); const a = await f(); if (!da.isConnected) return null; da.disabled = false; if (falsch) falsch.disabled = false; tick(); return a; };
  if (frisch) sperre();
  $('fZu').onclick = schliesse;
  da.onclick = async () => { const a = await tuEs(() => konto.meldeAn(email, pw)); if (!a) return; if (!a.ok) return meld(TF(a.fehler)); schliesse(); vomServer(); };
  nochmal.onclick = async () => { const a = await tuEs(() => konto.nochmalSenden(email)); if (!a) return; if (a.ok) sperre(); meld(a.ok ? T('Die Mail ist unterwegs.') : TF(a.fehler)); };
  if (falsch) falsch.onclick = async () => { const a = await tuEs(() => konto.verwirf(name, pw)); if (!a) return;
    if (a.bestaetigt) return zeigeKonto('an', T('Dieses Konto ist schon bestätigt. Melde dich einfach an.'));
    if (!a.ok) return meld(TF(a.fehler)); neuName = name; neuMail = email; zeigeKonto('neu2'); };
}
function zeigeHinweis(titel, html, knoepfe = `<button class="zwei" id="fZu">${T('Schließen')}</button>`) {
  zeigeFensterHtml(`<h2>${titel}</h2><p>${html}</p><div class="knoepfe">${knoepfe}</div>`); if ($('fZu')) $('fZu').onclick = schliesse; }
// Stand vom Server holen (beim Öffnen, nach dem Anmelden, jede Minute): dabei rechnet er auch Angriffe von
// Computer-Wikingern aus. Danach den eigenen Wikinger laden (Name, Ruhm, Schutz, Überfälle auf mich).
// Startbild (seit 22.12.): bleibt, bis Modelle, Bilder und der Stand vom Server da sind (samt der Häuser dieses Stands), dann
// blendet es ins fertige Dorf über. Der Balken zählt alle Dateien, die three.js lädt, und läuft nie zurück. Antwortet der Server
// nicht, geht es nach 12 s trotzdem weiter. In Prüfungen sofort weg, außer mit ?startbild.
const start = { basis: false, server: false, fertig: false, zahl: 0, alle: 0, bilder: 0, anteil: 0, seit: 0, sofort: navigator.webdriver && !Q.has('startbild') };
THREE.DefaultLoadingManager.onStart = THREE.DefaultLoadingManager.onProgress = (_, da, alle) => { start.zahl = da; start.alle = alle; };
function starteStartbild() {   // auch nach dem Abmelden: Konto liegt immer auf dem Startbild
  if (!STILL) musik('start'); start.fertig = false; start.server = false; document.body.classList.add('imStart'); $('lade').classList.add('konto'); $('lade').classList.remove('weg'); $('lade').style.display = ''; }
function pruefeStart() {
  if (start.fertig) return;
  const ruhig = start.basis && start.zahl >= start.alle;
  // beim ersten Mal kennt der Balken die Zahl der Dateien noch nicht: mindestens 60 ansetzen
  start.anteil = Math.max(start.anteil, ruhig && (start.server || mussAnmelden()) ? 1 : Math.min(0.97, start.zahl / Math.max(60, start.alle)));
  const pz = Math.round(start.anteil * 100); $('startProzent').textContent = pz + ' %'; $('startBalken').firstElementChild.style.width = pz + '%';
  $('lade').classList.toggle('voll', pz >= 100);
  if (mussAnmelden() || !start.basis) { start.seit = performance.now(); start.bilder = 0; return; }
  document.body.classList.remove('imStart'); $('lade').classList.remove('konto');
  if (!start.sofort && !(ruhig && start.server) && performance.now() - start.seit < 12000) { start.bilder = 0; return; }
  if (!start.sofort && ++start.bilder < 5) return;   // ein paar Bilder hinter dem Startbild, damit es danach nicht ruckelt
  start.fertig = true; $('lade').classList.add('weg'); if (!STILL && !$('fenster').classList.contains('an')) musik(dorfMusik());
  setTimeout(() => { if (start.fertig) $('lade').style.display = 'none'; }, start.sofort ? 0 : 650);
}
setInterval(pruefeStart, 100);
let geladen = false;   // erst nach dem ersten Stand vom Server Tipps zeigen (sonst sähe ein alter Spieler kurz „Willkommen“)
async function vomServer() {
  if (mussAnmelden()) return zeigeKonto('an');
  const nach = await server.meldeNach(); if (nach) zeigeKurz('⚔️ ' + T`Dein unterbrochener Kampf wurde gewertet. Runen: ${nach.runen}`);
  const a = await server.lade(); if (a.ok && a.stand) { nimm(a.stand); if (!geladen) zentriere(); geladen = true; }
  start.server = true;
  if (a.ok && a.antwort?.bericht) zeigeBotBericht(a.antwort.bericht);
  if (!server.LOKAL && a.status !== 0) await ladeWikinger();
  if (a.ok) { mehr.nachLaden(a.antwort); if ((dorf.raubzuege ?? 0) >= 1) frageMeldungen(); }
  if (a.ok) kauf.nachholen().then(({ n, fehler }) => { if (n) kaufDa(); else if (fehler) zeigeHinweis(T('Kauf nicht gutgeschrieben'), schutz(TF(fehler))); });
  return a;
}
// Eigenen Wikinger laden; wurde man überfallen, Bericht zeigen (die Beute hat der Server schon abgezogen; jeden Bericht nur einmal)
async function ladeWikinger() {
  if (server.LOKAL || !konto.angemeldet()) return;
  const w = await konto.ladeSpieler(); if (w?.fehler) { wik.fehler = w.fehler; return; }
  wik.fehler = '';
  if (!w) { if (!$('fenster').classList.contains('an')) zeigeName('', false); return; }   // Konto von vor dem 6.12. ohne Namen
  Object.assign(wik, { name: w.name, ruhm: w.ruhm ?? 0, schutz: w.schutz_bis ? Date.parse(w.schutz_bis) : null }); zeigeOben(); clan.start();
  const neu = (await konto.neueBerichte()).filter(b => !(dorf.berichte ?? []).includes(b.id));
  if (neu.length) {
    const weg = {}; for (const b of neu) for (const [k, n] of Object.entries(b.beute ?? {})) if (n > 0) weg[k] = (weg[k] ?? 0) + n;
    tu('gesehen', { berichte: neu.map(b => b.id) });
    const wer = [...new Set(neu.map(b => b.angreifer_name))].map(schutz).join(', '), runen = neu.reduce((a, b) => a + b.runen, 0);
    const verlust = Object.entries(weg).filter(([, n]) => n > 0).map(([k, n]) => `${rohBild(k)} ${n} ${TF(ROH_NAME[k])}`).join(', ');
    const satz = neu.length > 1 ? (runen === 1 ? T`<b>${wer}</b> haben dein Dorf überfallen und ${runen} Rune geholt.` : T`<b>${wer}</b> haben dein Dorf überfallen und ${runen} Runen geholt.`)
      : (runen === 1 ? T`<b>${wer}</b> hat dein Dorf überfallen und ${runen} Rune geholt.` : T`<b>${wer}</b> hat dein Dorf überfallen und ${runen} Runen geholt.`);
    if (!$('fenster').classList.contains('an')) zeigeHinweis(neu.length > 1 ? T`${neu.length} Überfälle!` : T('Überfall!'), satz
      + (verlust ? '<br>' + T`Geraubt: ${verlust}.` : '<br>' + T('Geraubt wurde nichts.')) + (wik.schutz > Date.now() ? '<br>' + T`Dein Dorf ist bis ${uhrzeit(wik.schutz)} geschützt.` : '')
      + fallenSatz() + '<br>' + T('Tipp: Mauern und Türme verbessern, dann wird es schwerer.'), `${fallenKnopf()}${neuerServer(dorf) ? `<button class="zwei" id="bAnsehen">▶ ${T('Ansehen')}</button>` : ''}<button class="zwei" id="fZu">${T('Schließen')}</button>`), verbindeFallen(), verbindeAnsehen(neu.at(-1));
    konto.gesehen(neu.map(b => b.id));
  }
}
// Überfall ansehen (seit Regeln 12): Der Server hat Ziel, Truppe und Eingaben des Angreifers gemerkt; der Kampf-Bildschirm spielt sie nach.
function verbindeAnsehen(b) { const k = $('bAnsehen'); if (!k) return; k.onclick = async () => { k.disabled = true; const u = await konto.ueberfallZumAnsehen(b.id);
  if (!u) { k.textContent = T('Dieser Überfall lässt sich nicht mehr ansehen.'); return; }
  try { localStorage.setItem('vk_wdh', JSON.stringify({ seed: u.seed, eingaben: u.eingaben ?? [], kampf: u.kampf, name: u.angreifer_name })); } catch (_) { return; } location.href = 'index.html?wdh'; }; }
const uhrzeit = t => uhrzeitText(t);
// Beim Öffnen: Rückkehr über den Link aus einer Mail (E-Mail bestätigt oder Passwort vergessen), sonst anmelden, dann vom Server laden
(async () => { if (server.LOKAL) { start.server = true; pruefeBotAngriff(); setTimeout(() => { if (!Q.has('ohneui')) mehr.nachLaden({}); }, 300); return; } const l = await konto.ausLink();
  // Direkter Link zum Anmelden (seit 6.12.): dorf.html?konto=neu öffnet gleich „Konto anlegen“
  if (!l && !konto.angemeldet()) { zeigeKonto(Q.get('konto') === 'neu' ? 'neu' : server.liesStand()?.server ? 'an' : 'start'); return; }
  if (l?.fehler) zeigeHinweis(T('Link abgelaufen'), schutz(TF(l.fehler)));
  else if (l?.art === 'recovery') { zeigeKonto('passwort'); return; }   // Abgleich nach dem Speichern
  else if (l?.art) zeigeHinweis(T('Willkommen'), T('Deine E-Mail ist bestätigt, du bist angemeldet.'));
  await vomServer(); })();
$('einst').onclick = () => { if (!setz) zeigeEinstellungen(); };
const bildEl = $('gemaeldeBild'); bildEl.onerror = () => { bildEl.style.display = 'none'; $('fehlt').style.display = 'block'; stand.gemaelde = false; };
bildEl.onload = () => { stand.gemaelde = true; }; if (GEMAELDE.datei) bildEl.src = GEMAELDE.datei; else bildEl.onerror();
const fc = $('gemaeldeFeuer'), fg = fc.getContext('2d'), funken = [];
function zeigeGemaeldeFeuer(dt) {
  if (!stand.gemaelde) return; const w = fc.width = fc.clientWidth * Math.min(devicePixelRatio || 1, 2), h = fc.height = fc.clientHeight * Math.min(devicePixelRatio || 1, 2);
  // object-fit: cover nachrechnen, damit das Feuer an der richtigen Stelle des Bildes sitzt
  const iw = bildEl.naturalWidth, ih = bildEl.naturalHeight, k = Math.max(w / iw, h / ih), x0 = (w - iw * k) / 2 + GEMAELDE.feuer[0] * iw * k, y0 = (h - ih * k) / 2 + GEMAELDE.feuer[1] * ih * k;
  if (funken.length < 60) funken.push({ x: x0 + (Math.random() - 0.5) * 12 * k, y: y0, v: 20 + Math.random() * 40, t: 0, d: 0.6 + Math.random() });
  { const r = fg.createRadialGradient(x0, y0, 0, x0, y0, 90 * k); r.addColorStop(0, `rgba(255,150,60,${0.28 + Math.random() * 0.1})`); r.addColorStop(1, 'rgba(255,150,60,0)'); fg.fillStyle = r; fg.fillRect(0, 0, w, h); }
  fg.globalCompositeOperation = 'lighter';
  for (let i = funken.length - 1; i >= 0; i--) { const f = funken[i]; f.t += dt; if (f.t > f.d) { funken.splice(i, 1); continue; } f.y -= f.v * dt * k; f.x += Math.sin(f.t * 9 + i) * 0.4;
    fg.fillStyle = `rgba(255,${180 - f.t * 80},80,${1 - f.t / f.d})`; fg.beginPath(); fg.arc(f.x, f.y, 2.2 * k, 0, 7); fg.fill(); }
  fg.globalCompositeOperation = 'source-over';
}

// ---------- Ablauf ----------
// ===================== Eigenes Dorf: Spielstand, Bauen, Sammeln =====================
addEventListener('pageshow', () => { const s = server.liesStand(); if (s) nimm(s); });   // zurück aus dem Raubzug: Beute anzeigen (der Raubzug hat den Stand vom Server geholt)
const zahl = n => zahlText(n);
// Oben links: Wikinger-Name (mit Konto) oder „Dein Dorf“, darunter Level und Ruhm
const RUHM_BILD = '<img src="bilder/zeichen/ruhm.webp" alt="">', ROLLE_BILD = '<img class="rolle" src="bilder/zeichen/rolle.webp" alt="">';   // vom User mit Muse gemalt (22.12.)
function zeigeOben() {
  const n = wik.name ?? T('Dein Dorf'), ohne = mussAnmelden();
  const i = `<span class="lev">${T`⭐ Level ${dorfLevel(dorf)}`.replace(/⭐\s*/, '')}</span>` + (wik.name ? `<span>${RUHM_BILD} ${T`${wik.ruhm} Ruhm`}</span>` : '')
    + (wik.clan ? `<span class="clan">${schutz(wik.clan.zeichen)} ${schutz(wik.clan.name)}</span>` : '') + (ohne ? `<button id="obenAn">${T('Anmelden')} ›</button>` : '');
  const lv = String(dorfLevel(dorf)); if ($('obenLevel').textContent !== lv) $('obenLevel').textContent = lv;
  if ($('obenName').textContent !== n) $('obenName').textContent = n;
  if ($('obenInfo').dataset.html !== i) { $('obenInfo').dataset.html = i; $('obenInfo').innerHTML = i; if ($('obenAn')) $('obenAn').onclick = () => { if (!setz) zeigeKonto('an'); }; }
}
// Bauzeiten (seit 22.12. bis 24, seit 26.12. bis 48 Stunden): Restzeit als 4:05 oder 11:59:30, Dauer in Worten als „20 Min.“, „8 Std.“, „3 Std. 12 Min.“
const uhrText = s => (s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}` : `${Math.floor(s / 60)}`) + ':' + String(s % 60).padStart(2, '0');
const dauerText = min => { const h = Math.floor(min / 60), m = min % 60; return [h && T`${h} Std.`, (m || !h) && T`${m} Min.`].filter(Boolean).join(' '); };
function zeigeRoh() { zeigeOben();
  if (server.netz.veraltet && !netzZeile.gesagt) { netzZeile.gesagt = true; netzZeile.textContent = '⬆️ ' + T('Es gibt eine neue Fassung. Bitte die App aktualisieren oder die Seite neu laden.'); netzZeile.style.display = 'block'; clearTimeout(netzZeile.zu); netzZeile.zu = setTimeout(() => { netzZeile.style.display = 'none'; }, 12000); }
  $('roh').innerHTML = ROHSTOFFE.map(r => { const g = lagerGrenze(dorf, r), v = dorf.roh[r] >= g;
    return `<span class="${v ? 'voll' : ''}" data-roh="${r}">${rohBild(r)} ${zahl(dorf.roh[r])}<small> / ${zahl(g)}</small></span>`; }).join('');
  // seit 15.12. mehrere Bauarbeiter: jeder Bau eine Zeile
  const bs = baustellen(dorf), n = arbeiter(dorf); $('baut').style.display = bs.length ? 'block' : 'none';
  const zeile = b => { const rest = Math.max(0, Math.ceil((b.bis - jetzt()) / 1000)); return `${TF(DORF_GEBAEUDE[b.geb].name)} → ${T`Stufe ${b.stufe}`}: ${uhrText(rest)}`; };
  const h = bs.length ? '🔨 ' + bs.map(zeile).join('<br>🔨 ') : '';
  // Wie viele Bauarbeiter frei sind, steht immer unter den Rohstoffen (seit 24.12., Wunsch des Users)
  const frei = Math.max(0, n - bs.length), a = T`${frei}/${n} frei`; if ($('arbeiterFrei').dataset.t !== a) { $('arbeiterFrei').dataset.t = a; $('arbeiterFrei').classList.toggle('keiner', !frei); $('arbeiterFrei').innerHTML = `<img src="bilder/shop/arbeiter2.webp" alt="${T('Bauarbeiter')}"> ${a}`; }
  if ($('baut').dataset.html !== h) { $('baut').dataset.html = h; $('baut').innerHTML = h; }
}
// Schild über einem Gebäude (Stufe, Sammeln). Seit 24.12. HTML statt Bild in der 3D-Szene (Wunsch des Users: „Die Zahl ist nicht scharf“):
// Die Szene rechnet höchstens mit 2-facher Schärfe, das iPhone zeigt 3-fache. Lage und Größe wie vorher: 8 m breit, mittig über dem Haus.
function schild(text, farbe, roh) {
  const el = document.createElement('div'); el.className = 'schild'; el.style.borderColor = farbe;
  if (roh) el.innerHTML = rohBild(roh); const t = document.createElement('span'); t.textContent = text; el.appendChild(t); $('schilder').appendChild(el); return el;
}
const _s = new THREE.Vector3(), _k = new THREE.Vector3();
function legeSchilder() {
  const L = Object.values(schilder); if (!L.length) return;
  camera.updateMatrixWorld(); const px = innerHeight / (2 * Math.tan(camera.fov * Math.PI / 360)), dpr = devicePixelRatio || 1, neu = [];
  for (const s of L) {
    _k.copy(s.ort).applyMatrix4(camera.matrixWorldInverse); const tiefe = -_k.z; _s.copy(s.ort).project(camera);
    s.da = tiefe > 1 && Math.abs(_s.x) < 1.2 && Math.abs(_s.y) < 1.2; const z = s.da ? '' : 'none'; if (s.el.style.display !== z) s.el.style.display = z; if (!s.da) continue;
    s.x = (_s.x + 1) / 2 * innerWidth; s.y = (1 - _s.y) / 2 * innerHeight; s.tiefe = tiefe;
    const f = Math.round(8 * px / tiefe * 34 / 256 * 4) / 4; if (f !== s.f) { s.f = f; s.el.style.fontSize = f + 'px'; neu.push(s); } }
  for (const s of neu) { s.w = s.el.offsetWidth; s.h = s.el.offsetHeight; }   // erst alle schreiben, dann alle messen
  const rund = v => Math.round(v * dpr) / dpr;   // auf ganze Gerätepunkte, ohne scale(): sonst wird die Schrift wieder weich
  for (const s of L) if (s.da) { const t = `translate(${rund(s.x - s.w / 2)}px,${rund(s.y - s.h / 2)}px)`; if (t !== s.t) { s.t = t; s.el.style.transform = t; }
    const z = String(1000 - Math.round(s.tiefe)); if (s.z !== z) { s.z = z; s.el.style.zIndex = z; } }
}
const schilder = {}, geruest = { o: null, geb: null };
// Gebäude mit Schild: alle mit eigener Stufe (Langhaus … Werft, Wachtürme, Palisade); das Schild steht über dem ersten Ort
function zeigeStufen() {
  for (const ob of objekte.values()) if (ob.si >= 0 && ob.stufe !== stufeVon(ob.ort)) { ob.stufe = stufeVon(ob.ort); zeigeOrt(ob.ort); }   // neue Stufe: anderes Modell oder mehr Schmuck, gleicher Platz
  for (const geb of Object.keys(DORF_GEBAEUDE)) {   // die Mauer zeigt ihre Stufe nur im Fenster (sonst stehen Schilder an jedem Stück)
    const st = dorf.stufe[geb], o = geb === 'palisade' ? null : ersterOrt(geb), ob = o && objekte.get(o.id);
    const prod = DORF_GEBAEUDE[geb].prod, bereit = prod && st > 0 ? Math.floor(dorf.voll[geb]) : 0;
    const text = !ob || geb === 'falle' && o.aus ? '' : st === 0 ? (imBau(dorf, geb) ? T('Im Bau') : '') : prod && bereit >= 10 ? zahl(bereit) : st > 1 ? T`Stufe ${st}` : '';
    const roh = prod && bereit >= 10 ? prod : null, schluessel = (roh ?? '') + text;
    const alt = schilder[geb];
    if (alt && (alt.text !== schluessel || !ob)) { alt.el.remove(); delete schilder[geb]; }
    if (!text) continue;
    schilder[geb] ??= { el: schild(text, roh ? '#9be37a' : '#ffd27a', roh), text: schluessel, geb, ort: new THREE.Vector3() };
    schilder[geb].ort.set(o.x, ob.g.position.y + ob.hoehe + 1.6, o.z); }
  // Ausgelöste Fallgruben (seit 26.12.): rotes Schild, bis sie wieder scharf sind
  for (const k of Object.keys(schilder)) if (k.startsWith('aus:') && !dorf.orte.some(o => o.aus && 'aus:' + o.id === k && objekte.has(o.id))) { schilder[k].el.remove(); delete schilder[k]; }
  for (const o of ausgeloeste(dorf)) { const ob = objekte.get(o.id), k = 'aus:' + o.id; if (!ob) continue; schilder[k] ??= { el: schild(T('Ausgelöst'), '#ff7a5a'), text: '', geb: 'falle', id: o.id, ort: new THREE.Vector3() }; schilder[k].ort.set(o.x, ob.g.position.y + ob.hoehe + 1.6, o.z); }
  // Baustelle: das Gerüst steht an der Ecke des Gebäudes, das gerade gebaut wird
  const b = dorf.bau, gv = vorlagen['modelle/dorf/geruest.glb'];
  if (geruest.o && (!b || geruest.geb !== b.geb)) { scene.remove(geruest.o); geruest.o = null; }
  if (b && !geruest.o && !geruest.laedt && gv) { geruest.laedt = true; gv.then(g => { geruest.laedt = false; if (!g || geruest.o || !dorf.bau) return;
      const o = g.scene.clone(true), gr = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
      o.scale.setScalar(5 / Math.max(gr.x, gr.z)); o.traverse(k => { if (k.isMesh) k.castShadow = true; }); scene.add(o); geruest.o = o; geruest.geb = dorf.bau.geb; zeigeStufen(); }); }
  if (geruest.o) { const o = ersterOrt(geruest.geb); if (o) { const [x, z] = ecken(o, 0.5)[2]; geruest.o.position.set(x, 0, z); } geruest.o.visible = !!o; }
  stelleArbeiter(); pruefeLand(); zeigeWild(); stelleWachen(); pruefeLeute();
}
// Nach jedem Setzen, Verschieben oder Wegräumen: Boden, Gras, Feuer und Wege folgen den Orten
function orteGeaendert() { maleMaske(); maske.erneuere(); streueDorf(); setzeFeuer(); neueWege(); zeigeStufen(); }
// Neuer Stand (vom Server oder gleich auf dem Handy gerechnet): Dorf ersetzen, Häuser nachziehen, Anzeige auffrischen
let orteVorher = JSON.stringify(dorf.orte);
const lagen = t => t.replace(/,"s":\d+/g, '');   // ohne die Stufen der Mauerstücke
function nimm(neu) {
  for (const k of Object.keys(dorf)) delete dorf[k];
  Object.assign(dorf, ergaenze(kopie(neu))); aktualisiere(dorf, jetzt());
  const o = JSON.stringify(dorf.orte);
  if (o !== orteVorher) { const nurStufe = lagen(o) === lagen(orteVorher); orteVorher = o;
    for (const id of [...objekte.keys()]) if (!dorf.orte.some(q => q.id === id) && setz?.ort.id !== id) entferneOrt(id);
    for (const q of dorf.orte) if (setz?.ort.id !== q.id) { const ob = objekte.get(q.id); if (!ob || ob.ort.x !== q.x || ob.ort.z !== q.z || ob.ort.r !== q.r || ob.ort !== q) zeigeOrt(q); }
    if (nurStufe) ; else if (anpassen) anpassen.geaendert = true; else orteGeaendert(); }   // im Modus „Dorf anpassen“ Wege und Gras erst am Ende neu
  zeigeRoh(); zeigeStufen(); zeigeSchritte(); if (offen) zeigeFenster(offen.id);
}
server.beiStand(nimm);
// Aktion an den Server (js/server.js): wirkt sofort, die Antwort des Servers gilt. Gibt das Ergebnis oder null (abgewiesen).
function tu(name, daten = {}) {
  if (mussAnmelden()) { zeigeKonto('an'); return null; }
  const e = server.aktion(name, daten);
  if (!e.ok) { zeigeHinweis(T('Geht gerade nicht'), schutz(TF(e.fehler))); return null; }
  nimm(e.stand); return e;
}
// Verbindung: Hinweis oben, wenn der Server nicht antwortet oder etwas abweist
const netzZeile = (() => { const d = document.createElement('div'); d.id = 'netz';
  Object.assign(d.style, { position: 'fixed', top: '6px', left: '50%', transform: 'translateX(-50%)', zIndex: 40, background: 'rgba(120,30,20,.92)', color: '#fff', padding: '5px 12px', borderRadius: '8px', font: '13px system-ui', display: 'none', pointerEvents: 'none' });
  document.body.appendChild(d); return d; })();
// Kurze gute Nachricht oben (z. B. Ausbau fertig)
function zeigeKurz(html) { netzZeile.innerHTML = html; netzZeile.style.background = 'rgba(24,80,38,.95)'; netzZeile.style.display = 'block'; clearTimeout(netzZeile.zu); netzZeile.zu = setTimeout(() => { netzZeile.style.display = 'none'; netzZeile.style.background = 'rgba(120,30,20,.92)'; }, 6000); }
server.beiFehler((text, status) => { netzZeile.style.background = 'rgba(120,30,20,.92)'; netzZeile.textContent = status === 0 ? '📡 ' + T('Keine Verbindung: Änderungen gehen erst mit Netz.') : '⚠️ ' + TF(text); netzZeile.style.display = 'block';
  clearTimeout(netzZeile.zu); netzZeile.zu = setTimeout(() => { netzZeile.style.display = 'none'; }, 6000); });

// ---------- Fenster eines Orts ----------
let offen = null;   // { id }
function zeigeFenster(id) {
  const o = dorf.orte.find(q => q.id === id); if (!o) return schliesse();
  const art = BAUARTEN[o.art], geb = art.geb; offen = { id }; zeigeKreis(o); seitlich(o);
  let h;
  if (!geb) {   // Tor und Schmuck: nur Verschieben (Schmuck auch Wegräumen)
    h = `<h2>${TF(art.name)}</h2><p>${art.gold ? T('Besonderer Schmuck. Er gehört dir für immer: Räumst du ihn weg, stellst du ihn kostenlos wieder auf.') : art.schmuck ? T('Schmuck für dein Dorf. Kostenlos, du kannst es jederzeit verschieben oder wegräumen.') : T('Das Tor in deiner Mauer.')}</p><div class="knoepfe">` +
      `<button id="fVerschieben">${T('Verschieben')}</button>${art.schmuck ? `<button class="zwei" id="fWeg">${T('Wegräumen')}</button>` : ''}<button class="zwei" id="fZu">${T('Schließen')}</button></div>`;
  } else {
    const mauer = o.art === 'palisade', g = DORF_GEBAEUDE[geb], st = mauer ? stueckStufe(dorf, o) : dorf.stufe[geb], ziel = st + 1, k = mauer ? mauerPreis(ziel) : st > 0 ? preisFuer(dorf, geb, ziel) : null, f = k && fuellPreis(dorf, k), kann = mauer ? kannMauer(dorf, o) : kannVerbessern(dorf, geb), b = imBau(dorf, geb);
    h = `<h2>${TF(mauer ? art.name : g.name)}</h2><div class="stufe">${st === 0 ? T('Wird gebaut') : T`Stufe ${st} von ${MAX_STUFE}`}</div>${geb === 'falle' && o.aus ? '' : `<p>${TF(g.was)}</p>`}`;
    if (art.wehr && st > 0) h += wehrTabelle(o, st);
    else if (st > 0) h += `<p>${T`<b>Jetzt:</b> ${TF(wirkung(geb, st, dorf.landMin))}`}</p>`;
    if (g.prod && st > 0) h += `<p>${T`<b>Bereit zum Einsammeln:</b> ${zahl(dorf.voll[geb])} ${TF(ROH_NAME[g.prod])} (Platz im Gebäude: ${zahl(eigenesLager(dorf, geb))})`}</p>`;
    if (b) { const rest = Math.max(0, Math.ceil((b.bis - jetzt()) / 60000)), was = b.stufe === 1 ? T('Wird gebaut') : T`Wird verbessert auf Stufe ${b.stufe}`;
      h += rest < 60 ? `<p>${rest === 1 ? T`<b>${was}</b>, noch etwa ${rest} Minute.` : T`<b>${was}</b>, noch etwa ${rest} Minuten.`}</p>` : `<p><b>${was}</b> · ⏱ ${dauerText(rest)}</p>`; }
    else if (k) { h += (art.wehr ? `<p><b>${T`Ausbau auf Stufe ${ziel}`}</b> · ⏱ ${dauerText(g.zeit[ziel])}</p><div class="kosten">` : `<p>${mauer ? `<b>${T`Stufe ${ziel}`}:</b> ${TF(wirkung(geb, ziel, dorf.landMin))}` : g.zeit[ziel] < 60 ? T`<b>Stufe ${ziel}:</b> ${TF(wirkung(geb, ziel, dorf.landMin))} · Bauzeit ${g.zeit[ziel]} Minuten` : `<b>${T`Stufe ${ziel}`}:</b> ${TF(wirkung(geb, ziel, dorf.landMin))} · ⏱ ${dauerText(g.zeit[ziel])}`}</p><div class="kosten">`) +
        ROHSTOFFE.filter(r => k[r]).map(r => `<span class="${dorf.roh[r] < k[r] ? 'fehlt' : ''}">${rohBild(r)} ${zahl(k[r])}</span>`).join('') + '</div>';
      if (!kann.ok) h += `<div class="grund">${TF(kann.grund)}</div>`; }
    h += '<div class="knoepfe">';
    if (g.prod && st > 0) h += `<button id="fSammeln" ${dorf.voll[geb] < 1 ? 'disabled' : ''}>${T('Einsammeln')}</button>`;
    if (b) h += `<button id="fSofort" ${dorf.roh.gold < goldFuerSofort(dorf, jetzt(), geb) ? 'disabled' : ''}>${T`Sofort fertig (${goldFuerSofort(dorf, jetzt(), geb)} ${rohBild('gold')})`}</button>`;
    else if (k) h += `<button id="fBauen" ${kann.ok ? '' : 'disabled'}>${T('Verbessern')}</button>`;
    if (geb === 'falle') { const n = ausgeloeste(dorf).length, p = scharfPreis(dorf).holz; if (n) h += `<button id="fScharf" ${dorf.roh.holz < p ? 'disabled' : ''}>${n > 1 ? T('Alle scharf machen') : T('Scharf machen')} (${zahl(p * n)} ${rohBild('holz')})</button>`; }
    if (geb === 'kaserne' && st > 0) h += `<button id="fAusbau">${T('Krieger ausbauen')}</button>`;
    if (!b && f && kann.roh) h += `<button id="fFuellen" ${kannFuellen(dorf, k) || kauf.kaufMoeglich() ? '' : 'disabled'}>${T('Mit Gold auffüllen')} (${zahl(f.gold)} ${rohBild('gold')})</button>`;
    if (!mauer && !b && k && !kann.ok && baustellen(dorf).length >= arbeiter(dorf) && arbeiter(dorf) < 3) h += `<button class="zwei" id="fArbeiter">${T('Mehr Bauarbeiter')}</button>`;
    h += `<button class="zwei" id="fVerschieben">${o.art === 'palisade' ? T('Dieses Stück verschieben') : T('Verschieben')}</button>`;
    if (o.art === 'palisade') h += `<button class="zwei" id="fWeg">${T('Wegräumen')}</button>`;
    h += `<button class="zwei" id="fZu">${T('Schließen')}</button></div>`;
  }
  // nur neu aufbauen, wenn sich etwas geändert hat (sonst geht ein Tipp auf einen Knopf ins Leere)
  if ($('fensterInhalt').dataset.html === h && $('fenster').classList.contains('an')) return;
  $('fensterInhalt').dataset.html = h; $('fensterInhalt').innerHTML = h; $('fenster').classList.add('an');
  $('fZu').onclick = schliesse; if ($('fAusbau')) $('fAusbau').onclick = () => zeigeTruppe('ausbau');
  $('fVerschieben').onclick = () => { schliesse(); starteSetzen(o.art, id); };
  if ($('fWeg')) $('fWeg').onclick = () => { schliesse(); tu('entfernen', { id }); };
  if ($('fScharf')) $('fScharf').onclick = macheScharf;
  if ($('fSammeln')) $('fSammeln').onclick = () => { if (tu('sammeln', { geb })) klang('muenzen'); };
  if ($('fBauen')) $('fBauen').onclick = () => { if (tu('verbessern', o.art === 'palisade' ? { id } : { geb })) klang('bauen'); };
  if ($('fFuellen')) $('fFuellen').onclick = () => { const m = o.art === 'palisade'; if (!kannFuellen(dorf, m ? mauerPreis(stueckStufe(dorf, dorf.orte.find(q => q.id === id)) + 1) : preisFuer(dorf, geb, dorf.stufe[geb] + 1))) return zeigeShop('gold'); if (tu('auffuellen', m ? { id } : { geb })) klang('muenzen'); };
  if ($('fSofort')) $('fSofort').onclick = () => { tu('sofort', { geb }); };
  if ($('fArbeiter')) $('fArbeiter').onclick = () => zeigeShop('gold');
}
// Verteidigungen (seit 26.12.): Werte jetzt und nach dem Ausbau nebeneinander, Reichweite als Kreis am Boden (auch bei Wachtürmen)
const WEHR_TYP = art => BAUARTEN[art]?.wehr ? art : art === 'wachturm' ? 'turm' : null;
function wehrTabelle(o, st) {
  const b = BAUTEN[o.art], voll = st >= MAX_STUFE, falle = o.art === 'falle', leben = s => zahl(Math.round(b.leben * LEBEN_STUFE[s - 1])), z = (n, f) => `<tr><td>${n}</td><td>${f(st)}</td>${voll ? '' : `<td class="${f(st) === f(st + 1) ? '' : 'besser'}">${f(st + 1)}</td>`}</tr>`;
  const komma = n => n.toLocaleString(document.documentElement.lang || 'de');
  return (falle && o.aus ? `<div class="grund">${T('Ausgelöst: wirkt erst wieder, wenn du sie scharf machst.')}</div>` : '')
    + `<table class="wTabelle"><tr><th></th><th>${T('Jetzt')}</th>${voll ? '' : `<th>${T('Nach dem Ausbau')}</th>`}</tr>${z(T('Schaden'), s => WEHR_SCHADEN[o.art][s])}${falle ? z(T('Hält fest'), () => `${komma(b.halt)} s`) : z(T('Leben'), leben) + z(T('Wirkt alle'), () => `${komma(b.takt)} s`) + z(T('Reichweite'), () => T`${b.reichweite / KAMPF_MASS} m`)}</table>`;
}
const macheScharf = () => { if (!tu('scharf')) return; klang('bauen'); schliesse(); zeigeKurz('🪤 ' + (ausgeloeste(dorf).length ? T('Für die übrigen Fallgruben fehlt Holz.') : T('Alle Fallgruben sind wieder scharf.'))); };
// Fenster einer Verteidigung steht schmal an der Seite, damit man das Stück und seinen Kreis sieht
function seitlich(o) {
  const f = $('fenster'), an = !!(o && WEHR_TYP(o.art)); f.classList.toggle('seite', an); camera.clearViewOffset(); if (!an) return;
  const x = (new THREE.Vector3(o.x, 1, o.z).project(camera).x + 1) / 2, links = x > 0.52, frei = 1 - Math.min(345 / innerWidth, 0.54); f.classList.toggle('links', links);
  const ziel = links ? Math.min(0.9, Math.max(x, 1 - frei / 2)) : Math.max(0.1, Math.min(x, frei / 2)); if (Math.abs(ziel - x) > 0.01) camera.setViewOffset(1000, 1000, (x - ziel) * 1000, 0, 1000, 1000);   // das Bild rückt nur, solange das Fenster offen ist
}
const kreis = new THREE.Group(); kreis.visible = false; scene.add(kreis);
function zeigeKreis(o) {   // o: Ort oder null
  const t = o && WEHR_TYP(o.art), b = t && BAUTEN[t]; kreis.visible = !!b?.reichweite; if (!kreis.visible) return;
  if (kreis.userData.t !== t) { kreis.userData.t = t; for (const k of [...kreis.children]) { kreis.remove(k); k.geometry.dispose(); k.material.dispose(); }
    const R = b.reichweite / KAMPF_MASS, ring = (i, a, farbe, opa) => { const m = new THREE.Mesh(new THREE.RingGeometry(i, a, 72).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: opa, depthWrite: false })); m.renderOrder = 4; kreis.add(m); };
    ring((b.mind ?? 0) / KAMPF_MASS, R, 0xffd27a, 0.13); ring(R - 0.35, R, 0xffe9b0, 0.85); if (b.mind) ring(b.mind / KAMPF_MASS - 0.25, b.mind / KAMPF_MASS, 0xff7a5a, 0.8); }
  kreis.position.set(o.x, 0.16, o.z);
}
function schliesse() { musik(mussAnmelden() ? 'start' : dorfMusik()); if (mussAnmelden() && !$('kForm')) { zeigeKonto(neuMail || server.liesStand()?.server ? 'an' : 'start'); return; } if ($('kForm') && mussAnmelden()) return; offen = null; seitlich(null); if (!setz) zeigeKreis(null); $('fensterInhalt').classList.remove('clanFenster', 'shopFenster', 'truppeFenster', 'startKarte', 'gruss'); $('fenster').classList.remove('an'); $('fensterInhalt').dataset.html = ''; }
$('fenster').addEventListener('click', e => { if (e.target.id === 'fenster') schliesse(); });
// Tipp auf ein Gebäude (oder sein Schild) öffnet sein Fenster
const strahl = new THREE.Raycaster(), _m = new THREE.Vector2();
function tippe(cx, cy) {
  if (anzeige.art !== '3d' || setz) return null;
  const id = unterTipp(cx, cy, true); if (id && wildes.has(id)) zeigeWildFenster(id); else if (id) zeigeFenster(id); return id;
}
function unterTipp(cx, cy, mitWild = false) {   // welches Gebäude liegt unter dem Finger?
  _m.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); strahl.setFromCamera(_m, camera);
  const s = Object.values(schilder).filter(s => s.da && Math.abs(cx - s.x) <= s.w / 2 && Math.abs(cy - s.y) <= s.h / 2).sort((a, b) => a.tiefe - b.tiefe)[0]; if (s) return s.id ?? ersterOrt(s.geb)?.id ?? null;   // die Schilder liegen vor den Häusern
  for (const t of strahl.intersectObjects([...objekte.values(), ...(mitWild ? wildes.values() : [])].map(ob => ob.g), true)) { if (!t.object.visible) continue; let o = t.object; while (o && !o.userData.id && !o.userData.wild) o = o.parent;
    if (o) return o.userData.id ?? o.userData.wild; }
  // neben den dünnen Stamm getippt? Dann zählt der Fuß des Baums
  const p = mitWild && bodenPunkt(cx, cy), w = p && (dorf.wild?.liste ?? []).find(o => Math.hypot(o.x - p.x, o.z - p.z) < 2.5); if (w) return w.id;
  return null;
}

// ---------- Bauen: Liste, dann setzen ----------
// Was man noch setzen kann: Gebäude (Stufe 0), Mauer, Türme, Tor, Schmuck. { art, ok, grund, preis, zeit, n }
function bauListe() {
  const L = [];
  for (const art of Object.keys(BAUARTEN)) { const b = BAUARTEN[art], n = anzahl(dorf.orte, art), max = hoechstens(art, dorf.stufe); if (art === 'langhaus') continue;
    const e = { art, name: b.name, n, max, gruppe: b.schmuck ? 'schmuck' : b.wehr ? 'wehr' : b.mauer ? 'mauer' : 'haus', erst: ERSTE_SCHRITTE.some(s => s.geb === art) && dorf.stufe[art] === 0 };
    if (n >= max) { e.grund = max === 1 ? T('Steht schon') : T`Alle ${max} gesetzt`; L.push(e); continue; }
    if (b.geb && dorf.stufe[b.geb] === 0) {   // erster Bau mit Bauzeit
      e.preis = preisFuer(dorf, b.geb, 1); e.zeit = DORF_GEBAEUDE[b.geb].zeit[1];
      const kann = kannVerbessern(dorf, b.geb); e.grund = n > 0 ? T('Wird schon gebaut') : TF(kann.grund); e.nurRoh = !n && kann.roh; }
    else if (b.stueck) { e.preis = b.stueck; e.grund = TF(fehlt(dorf, b.stueck)); e.nurRoh = !!e.grund; }
    else if (b.gold) { e.gehoert = n < (dorf.besitz?.[art] ?? 0); if (!e.gehoert) { e.preis = { gold: b.gold }; e.grund = TF(fehlt(dorf, e.preis)); } }
    // Fehlen nur Holz, Lehm oder Eisen und das Gold reicht: mit Gold auffüllen (seit 22.12.)
    if (e.nurRoh && kannFuellen(dorf, e.preis)) { e.fuellen = fuellPreis(dorf, e.preis); e.grund = ''; }
    e.ok = !e.grund; L.push(e); }
  return L;
}
// Karten im Shop (seit 22.12., Wunsch des Users: Gebäude, die man noch nicht hat, gibt es im Shop, ausgebaut wird am Gebäude selbst)
const BAU_REITER = { haus: T('Gebäude'), mauer: T('Mauer und Türme'), wehr: T('Verteidigung'), schmuck: T('Schmuck') };
function bauKarten(gruppe) {
  const preis = e => e.preis ? ROHSTOFFE.filter(r => e.preis[r]).map(r => `<span class="${dorf.roh[r] < e.preis[r] ? 'fehlt' : ''}">${rohBild(r)} ${zahl(e.preis[r])}</span>`).join('') : `<span>${e.gehoert ? T('gehört dir') : T('kostenlos')}</span>`;
  const L = bauListe().filter(e => e.gruppe === gruppe && (gruppe !== 'haus' || e.n < e.max && !(e.n > 0)));   // Gebäude, die schon stehen oder gebaut werden, fehlen hier
  if (!L.length) return `<p class="leer">${T('Du hast schon alle Gebäude. Tippe sie im Dorf an, um sie auszubauen.')}</p>`;
  return `<div class="waren${gruppe === 'mauer' ? ' gross' : gruppe === 'wehr' ? ' reihe' : L.length > 10 ? ' sechs' : ''}">` + L.map(e => `<button class="ware" data-bau="${e.art}" ${e.ok ? '' : 'disabled'}>${e.erst ? '<i class="stern">★</i>' : ''}${e.max > 1 ? `<small class="anzahl">${e.n}/${e.max}</small>` : e.zeit ? `<small class="anzahl">⏱ ${T`${e.zeit} Min.`}</small>` : ''}`
    + `<img src="bilder/shop/${e.art}.webp" alt=""><b>${TF(e.name)}</b><div class="kosten">${e.n >= e.max ? '' : preis(e)}</div>`
    + `${e.fuellen ? `<div class="grund">+ ${zahl(e.fuellen.gold)} ${rohBild('gold')}</div>` : e.grund && !e.nurRoh && !(e.preis && BAUARTEN[e.art].gold && e.n < e.max) ? `<div class="grund">${e.grund}</div>` : ''}</button>`).join('') + '</div>'
    + `<p class="klein">${gruppe === 'haus' ? T('Der erste Bau kostet auch etwas Gold. Zum Ausbauen tippst du das Gebäude im Dorf an, das geht ohne Gold.') 
      : gruppe === 'wehr' ? T('Ausgebaut werden alle Stücke einer Art zusammen: Tippe eines davon im Dorf an. Der Kreis am Boden zeigt die Reichweite.') : T('Wähle aus, dann setzt du es selbst auf die Felder: auf den Boden tippen oder mit dem Finger ziehen. Drehen geht in Vierteln.')}</p>`;
}

// Setzen und Verschieben: das Gebäude halb durchsichtig, darunter ein Rahmen (grün = passt, rot = nicht)
let setz = null;   // { art, neu, ort, alt, ok, grund }
const rahmen = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x6fe06f, transparent: true, opacity: 0.38, depthWrite: false }));
rahmen.renderOrder = 5; rahmen.visible = false; scene.add(rahmen);
// Felder (seit 2.12.): feines Gitter über dem Bauland, nur beim Setzen sichtbar; jede 5. Linie etwas kräftiger
const gitter = new THREE.Group(); gitter.position.y = 0.08; gitter.visible = false; scene.add(gitter);
function maleGitter() {   // nur über dem eigenen Land
  for (const l of [...gitter.children]) { gitter.remove(l); l.geometry.dispose(); l.material.dispose(); }
  const p = [], p5 = [], l = landFuer(dorf);
  for (let i = 0; i <= l.n; i++) { const a = l.x0 + i, b = l.z0 + i; (a % 5 === 0 ? p5 : p).push(a, 0, l.z0, a, 0, l.z1); (b % 5 === 0 ? p5 : p).push(l.x0, 0, b, l.x1, 0, b); }
  for (const [pkt, opa] of [[p, 0.22], [p5, 0.45]]) { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pkt, 3));
    const n = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xfff4d8, transparent: true, opacity: opa, depthWrite: false })); n.renderOrder = 4; gitter.add(n); }
}
maleGitter();
const unterFinger = (o, p) => { const [b, t] = grundflaeche(o.art), w = o.r * Math.PI / 180, c = Math.cos(w), s = Math.sin(w), dx = p.x - o.x, dz = p.z - o.z;
  return Math.abs(dx * c - dz * s) < b / 2 + 1.5 && Math.abs(dx * s + dz * c) < t / 2 + 1.5; };
async function starteSetzen(art, id, da) {
  if (setz) return;
  let ort;
  if (!da) mauerZug = null;
  if (id) ort = { ...dorf.orte.find(o => o.id === id) };
  else if (da) ort = { ...da };
  else { const m = bodenPunkt(innerWidth / 2, innerHeight / 2) ?? { x: 0, z: 0 }, l = landFuer(dorf), f = freierPlatz(hindernisse(dorf), art, Math.max(l.x0 + 6, Math.min(l.x1 - 6, m.x)), Math.max(l.z0 + 6, Math.min(l.z1 - 6, m.z)), 0, l);
    ort = { ...(f ?? { x: m.x, z: m.z, r: 0 }), id: neueId(dorf.orte, art), art }; }
  setz = { art, neu: !id, ort, alt: { ...ort } };
  document.body.classList.add('setzt'); gitter.visible = true; $('setzOk').textContent = id ? T('Hier hin') : T('Hier bauen'); zeigeLeiste();
  pruefeSetz(); const ob = await zeigeOrtGeist(ort); if (setz) pruefeSetz(); return ob;
}
async function zeigeOrtGeist(ort) { const vorher = objekte.get(ort.id); if (vorher) { vorher.geist = true; geisterhaft(vorher.g, true); }
  const ob = await zeigeOrt(ort); ob.geist = true; geisterhaft(ob.g, true); return ob; }
function bewegeSetz(x, z) { if (!setz) return; setz.ort = rasterOrt({ ...setz.ort, x, z }); pruefeSetz(); }
function dreheSetz() { if (!setz) return; setz.ort = rasterOrt({ ...setz.ort, r: (setz.ort.r + 90) % 360 }); pruefeSetz(); }
function pruefeSetz() {
  const o = setz.ort, p = passt(hindernisse(dorf).filter(q => q.id !== o.id), o, landFuer(dorf)), [b, t] = grundflaeche(o.art), ob = objekte.get(o.id);
  if (p.grund === 'Hier ist kein Bauland' && passt([], o).ok) p.grund = 'Dieses Land wird frei, wenn du dein Langhaus ausbaust';   // Wald auf gesperrtem Land
  setz.ok = p.ok; setz.grund = p.grund;
  if (ob) { ob.g.position.set(o.x, bodenY(o.x, o.z) + 0.05, o.z); ob.g.rotation.y = o.r * Math.PI / 180; }
  zeigeKreis(o); rahmen.visible = true; rahmen.position.set(o.x, 0.12, o.z); rahmen.rotation.y = o.r * Math.PI / 180; rahmen.scale.set(b, 1, t); rahmen.material.color.set(p.ok ? 0x6fe06f : 0xff5a4a);
  $('setzText').textContent = p.ok ? T`${TF(BAUARTEN[o.art].name)}: hier ist Platz` : p.grund.startsWith('Dieses Land') ? T('Dieses Land wird frei, wenn du dein Langhaus ausbaust') : TF(p.grund); $('setzText').classList.toggle('rot', !p.ok); $('setzOk').disabled = !p.ok;
}
function endeSetzen() { const ob = setz && objekte.get(setz.ort.id); if (ob) { ob.geist = false; geisterhaft(ob.g, false); } setz = null; zeigeKreis(null); rahmen.visible = false; gitter.visible = !!anpassen; document.body.classList.toggle('setzt', !!anpassen); zeigeLeiste(); }
function setzFertig() {
  if (!setz?.ok) return false;
  const { art, ort, neu } = setz;
  const e = tu(neu ? 'setzen' : 'verschieben', neu ? { art, x: ort.x, z: ort.z, r: ort.r } : { id: ort.id, x: ort.x, z: ort.z, r: ort.r });
  if (!e) { setzAbbrechen(); return false; }
  if (neu) klang('bauen');
  const id = neu ? e.antwort?.id ?? ort.id : ort.id;
  endeSetzen(); const q = dorf.orte.find(o => o.id === id); if (q) zeigeOrt(q); if (neu && id !== ort.id) entferneOrt(ort.id);
  zeigeRoh(); orteGeaendert(); return true;
}
// Nach einem Mauerstück liegt gleich das nächste bereit (seit 24.12.): in der Verlängerung, sonst um die Ecke, sonst wo Platz ist. Kommt es an den Bildrand, geht die Ansicht mit.
let mauerZug = null;   // Richtung der laufenden Mauer
async function weiterMauern(o) {
  const e = bauListe().find(b => b.art === 'palisade'); if (!e?.ok || e.fuellen) return;
  const quer = o.r % 180 === 90, u = quer ? [0, 1] : [1, 0], q = quer ? [1, 0] : [0, 1], v = mauerZug && Math.abs(mauerZug[0] * u[0] + mauerZug[1] * u[1]) > 0.5 ? Math.sign(mauerZug[0] * u[0] + mauerZug[1] * u[1]) : 1;
  const wege = [v, -v].map(s => ({ x: o.x + u[0] * 6 * s, z: o.z + u[1] * 6 * s, r: o.r, zug: [u[0] * s, u[1] * s] }));
  for (const s of [v, -v]) for (const k of [1, -1]) wege.splice(s === v ? 1 : wege.length, 0, { x: o.x + u[0] * 3 * s + q[0] * 3 * k, z: o.z + u[1] * 3 * s + q[1] * 3 * k, r: (o.r + 90) % 180, zug: [q[0] * k, q[1] * k] });
  const id = neueId(dorf.orte, 'palisade'), frei = wege.map(w => ({ w, n: rasterOrt({ id, art: 'palisade', x: w.x, z: w.z, r: w.r }) })).find(({ n }) => passt(hindernisse(dorf), n, landFuer(dorf)).ok && !dorf.orte.some(a => a.art === 'palisade' && Math.hypot(a.x - n.x, a.z - n.z) < 4));
  await starteSetzen('palisade', null, frei?.n); if (!setz || !frei) return;
  mauerZug = frei.w.zug; const b = new THREE.Vector3(frei.n.x, 0, frei.n.z).project(camera); if (Math.abs(b.x) < 0.6 && b.y < 0.55 && b.y > -0.4) return;   // noch gut im Bild
  schraenkeEin(kam.ziel.x + frei.n.x - o.x, kam.ziel.z + frei.n.z - o.z); setzeKamera();
}
function setzAbbrechen() { if (!setz) return; const { neu, ort, alt } = setz; endeSetzen(); if (neu) entferneOrt(ort.id); else zeigeOrt(Object.assign(dorf.orte.find(o => o.id === ort.id), alt)); }
$('setzDreh').onclick = () => { dreheSetz(); if (anpassen && !setz?.neu) speichereSetz(); }; $('setzOk').onclick = () => { const o = setz?.neu && setz.art === 'palisade' ? { ...setz.ort } : null; if (setzFertig() && o) weiterMauern(o); }; $('setzWeg').onclick = setzAbbrechen;

// ---------- Modus „Dorf anpassen“ (seit 22.12., Wunsch des Users) ----------
// Antippen wählt aus, ziehen oder daneben tippen verschiebt, jede gültige Lage geht sofort an den Server. Steht etwas am Ende auf Rot,
// springt es an den letzten guten Platz zurück. zurueck: Lagen vor jeder Änderung, für „Rückgängig“.
let anpassen = null;
function starteAnpassen() {
  if (setz || anpassen) return; if (mussAnmelden()) return zeigeKonto('start');
  schliesse(); anpassen = { zurueck: [], geaendert: false }; document.body.classList.add('setzt'); gitter.visible = true; zeigeLeiste();
}
function beendeAnpassen() {
  if (!anpassen) return; if (setz?.neu) setzAbbrechen(); else waehleAb();
  const neu = anpassen.geaendert; anpassen = null; gitter.visible = false; document.body.classList.remove('setzt'); zeigeLeiste(); if (neu) orteGeaendert();
}
function zeigeLeiste() {
  const da = (id, an) => { $(id).style.display = an ? '' : 'none'; }, neu = !!setz?.neu, wahl = !!anpassen && !!setz && !neu, b = setz && BAUARTEN[setz.art];
  document.body.classList.toggle('passtAn', !!anpassen && !neu);
  da('setzDreh', !!setz); da('setzOk', !anpassen || neu); da('setzWeg', !anpassen || neu);
  da('apWeg', wahl && (b.schmuck || setz.art === 'palisade')); da('apSchmuck', !!anpassen && !setz); da('apZurueck', !!anpassen && !neu && anpassen.zurueck.length > 0); da('apFertig', !!anpassen && !neu);
  if (anpassen && !setz) { $('setzText').textContent = T('Tippe an, was du verschieben willst'); $('setzText').classList.remove('rot'); }
}
function speichereSetz() {
  if (!setz?.ok || setz.neu) return; const { ort, alt } = setz;
  if (ort.x === alt.x && ort.z === alt.z && ort.r === alt.r) return;
  if (!tu('verschieben', { id: ort.id, x: ort.x, z: ort.z, r: ort.r })) { waehleAb(); return; }
  if (!setz) return; setz.alt = { ...ort }; anpassen.zurueck.push({ ...alt }); anpassen.geaendert = true; zeigeLeiste();
}
function waehleAb() { if (!setz) return; const id = setz.ort.id; if (setz.ok) { endeSetzen(); const q = dorf.orte.find(o => o.id === id); if (q) zeigeOrt(q); } else setzAbbrechen(); }
function waehleOderHole(cx, cy) {
  const id = unterTipp(cx, cy), p = bodenPunkt(cx, cy);
  if (id && id !== setz?.ort.id) { waehleAb(); starteSetzen(dorf.orte.find(o => o.id === id).art, id); klang('klick'); }
  else if (setz && p && !unterFinger(setz.ort, p)) { bewegeSetz(p.x, p.z); speichereSetz(); }
}
function nimmZurueck() {
  if (setz && !setz.ok) return waehleAb();   // steht gerade auf Rot: nur das zurücknehmen
  const v = anpassen?.zurueck.pop(); if (!v) return; if (setz) waehleAb();
  if (dorf.orte.some(o => o.id === v.id)) { tu('verschieben', { id: v.id, x: v.x, z: v.z, r: v.r }); anpassen.geaendert = true; }
  zeigeLeiste();
}
$('anpassKnopf').onclick = starteAnpassen; $('apFertig').onclick = beendeAnpassen; $('apZurueck').onclick = nimmZurueck;
$('apSchmuck').onclick = () => zeigeShop('schmuck');
$('apWeg').onclick = () => { if (!setz) return; const id = setz.ort.id; if (!setz.ok) setz.ok = true; endeSetzen(); if (tu('entfernen', { id })) { anpassen.zurueck = anpassen.zurueck.filter(v => v.id !== id); anpassen.geaendert = true; } zeigeLeiste(); };

let gespeichert = 0;
function wirtschaftTakt() {   // jede Sekunde: sammeln, Bau fertig?, Anzeige
  aktualisiere(dorf, jetzt());
  zeigeStufen();
  zeigeRoh(); zeigeSchritte(); if (offen) zeigeFenster(offen.id); maleTruppe(); zeigeTruppeZeit();
  if (++gespeichert % 60 === 30 && !setz && !anpassen && !$('fenster').classList.contains('an')) vomServer();   // jede Minute: neuer Stand, Angriffe
}
// Erste Schritte (seit 2.12.): Liste oben links, Belohnung abholen; „Raubzug“ gesperrt, bis das Vorratshaus steht
let schritteAuf = (() => { try { return localStorage.getItem('vk_schritteAuf') === '1'; } catch (_) { return false; } })();
function zeigeSchritte() {
  const L = ersteSchritte(dorf), alles = L.every(s => s.fertig && s.abgeholt);
  // danach (seit 5.12.): Tagesaufgaben, jeden Tag drei neue
  // seit 6.12. (Wunsch des Users: „zu penetrant“): zugeklappt nur eine kleine Zeile mit dem nächsten Schritt; Tippen klappt auf
  const A = alles ? tagesAufgaben(dorf, jetzt()) : null;
  // „… abholen“: der Lohn (Bilder und Zahl) ist ein Wert, damit die Wortstellung übersetzbar bleibt
  const abholen = lohn => T`${lohn} abholen`;
  const zeilen = alles ? A.map((a, i) => ({ fertig: a.fertig, offen: a.fertig && !a.abgeholt, html: `${a.fertig ? '✅' : '⬜'} ${TF(a.text)}` +
      (a.abgeholt ? ' <small>✓</small>' : a.fertig ? ` <button data-aufgabe="${i}">${abholen(`${rohBild('gold')} ${a.lohn}`)}</button>` : ` <small>${a.ziel > 1 ? `${a.stand}/${a.ziel} · ` : ''}${rohBild('gold')} ${a.lohn}</small>`) }))
    : L.map(s => ({ fertig: s.fertig, offen: s.fertig && !s.abgeholt, html: `${s.fertig ? '✅' : '⬜'} ${T`${TF(s.name)} bauen`}` +
      (s.fertig && !s.abgeholt ? ` <button data-lohn="${s.geb}">${abholen(`${rohBild('gold')} ${s.lohn.gold}`)}</button>` : s.fertig ? ' <small>✓</small>' : '') }));
  // Wochenaufgaben (seit 9.12.): drei größere je Woche, Lohn Gold und Rohstoffe
  const woche = alles ? wochenAufgaben(dorf, jetzt()).map((a, i) => ({ fertig: a.fertig, offen: a.fertig && !a.abgeholt, woche: true, html: `${a.fertig ? '✅' : '⬜'} ${TF(a.text)}` +
      (a.abgeholt ? ' <small>✓</small>' : a.fertig ? ` <button data-woche="${i}">${abholen(`${rohBild('gold')} ${a.lohn.gold} ${rohBild('holz')}${rohBild('lehm')}${rohBild('eisen')}`)}</button>`
        : ` <small>${a.stand}/${a.ziel} · ${rohBild('gold')} ${a.lohn.gold} ${rohBild('holz')}${rohBild('lehm')}${rohBild('eisen')}</small>`) })) : [];
  const alle = [...zeilen, ...woche];
  const titel = alles ? T('Aufgaben heute') : T('Erste Schritte'), fertig = alle.filter(z => z.fertig).length;
  const naechste = alle.find(z => z.offen) ?? zeilen.find(z => !z.fertig) ?? woche.find(z => !z.fertig);
  const zeile = z => `<div class="${z.fertig ? 'fertig' : ''}">${z.html}</div>`;
  const h = schritteAuf
    ? `<b data-klapp>${ROLLE_BILD} ${titel} ▾</b>` + zeilen.map(zeile).join('') + (woche.length ? `<b class="woche">🗓️ ${T('Diese Woche')}</b>` + woche.map(zeile).join('') : '')
    : `<span data-klapp>${ROLLE_BILD} ${fertig}/${alle.length}</span>` + (naechste ? ` <span class="naechst">${naechste.html.replace(/^(✅|⬜) /, '')}</span>` : ` <small>${T('alles erledigt')} ✓</small>`) + ' <span data-klapp class="pfeil">›</span>';
  const el = $('schritte'); if (el.dataset.html !== h) { el.dataset.html = h; el.innerHTML = h; el.style.display = h && !Q.has('ohneui') ? 'block' : 'none';
    el.classList.toggle('klein', !schritteAuf);
    for (const k of el.querySelectorAll('[data-klapp], .naechst')) k.onclick = e => { if (e.target.closest('button')) return; schritteAuf = !schritteAuf;
      try { localStorage.setItem('vk_schritteAuf', schritteAuf ? '1' : ''); } catch (_) {} zeigeSchritte(); };
    for (const k of el.querySelectorAll('[data-lohn]')) k.onclick = () => { if (tu('lohn', { geb: k.dataset.lohn })) klang('muenzen'); };
    for (const k of el.querySelectorAll('[data-aufgabe]')) k.onclick = () => { if (tu('aufgabe', { i: +k.dataset.aufgabe })) klang('muenzen'); };
    for (const k of el.querySelectorAll('[data-woche]')) k.onclick = () => { if (tu('woche', { i: +k.dataset.woche })) klang('muenzen'); }; }
  $('raubzug').classList.toggle('gesperrt', !raubzugFrei(dorf) && !ersterZug());
}
// Karte (seit 5.12., vom User gewählt): 12 Dörfer an der Küste, jedes wird frei, wenn im vorigen (bei 7–12: im Partner-Dorf)
// mindestens 1 Rune geholt wurde. Hintergrund: Kartenbild des Users (bilder/karte.webp, 6.12.).
// Lage der Dörfer in Prozent des Kartenbilds (bilder/karte.webp, seit 6.12.): grüne Bucht, Birkenufer, Felseninsel,
// dunkler Wald, verschneite Berge oben rechts, Felder rechts; seit 6.12. dazu die Nachbardörfer 7–12 (je ein zweiter Ort)
const KARTE_ORTE = [[10, 32], [31, 38], [49, 50], [65, 34], [88, 15], [83, 55], [8, 60], [40, 16], [58, 15], [69, 54], [79, 33], [93, 39]];
// Kapitel 2 „Eisküste“ (seit 9.12.): Dorf 13–18 auf bilder/karte2.webp. Das ist vorläufig Karte 1 gespiegelt und vereist
// (Platzhalter); kommt das Gemini-Bild des Users (Prompt K2 in FIGUREN.md), die Orte hier nachstellen und FASSUNG in sw.js hochzählen.
const KARTE_ORTE2 = [[90, 58], [73, 50], [55, 42], [41, 60], [31, 30], [11, 38]]; // Prozent auf seinem Bild (10.12.)
// Kapitel 3 „Drachenküste“ (seit 10.12.): Dorf 19–24 auf bilder/karte3.webp, vorläufig Karte 1 abendlich eingefärbt
// (Platzhalter, Gemini-Prompt K3 in FIGUREN.md); kommt das Bild des Users, Orte nachstellen
const KARTE_ORTE3 = [[12, 40], [28, 52], [42, 44], [57, 53], [75, 62], [87, 34]]; // Prozent auf seinem Bild (10.12.)
const ortAufKarte = i => i < 12 ? KARTE_ORTE[i] : i < 18 ? KARTE_ORTE2[i - 12] : KARTE_ORTE3[i - 18];
let kapitelWahl = (() => { try { return +localStorage.getItem('vk_kapitel') || 0; } catch (_) { return 0; } })();
// Gegner suchen (seit 6.12.): erst anmelden, dann einmal einen Namen wählen; „Nächster“ überspringt einen Gegner
const uebersprungen = [];
// Seit 9.12.: findet der Server keinen echten Spieler (oder ohne Konto), kommt ein Computer-Dorf (js/bots.js).
async function gegnerSuchen() {
  let g = null;
  if (!server.LOKAL && konto.angemeldet()) {
    if (!wik.name) { await ladeWikinger(); if (!wik.fehler && !wik.name) return zeigeName(); }
    zeigeHinweis(T('Gegner suchen'), T('Einen Moment …'), `<button class="zwei" id="fZu">${T('Abbrechen')}</button>`);
    const e = wik.name ? await konto.sucheGegner(uebersprungen.filter(id => !String(id).startsWith('bot-'))) : null;
    if (!$('fZu')) return;   // inzwischen geschlossen
    if (e && !e.fehler) g = e;
  }
  if (!g) g = botGegner(dorfLevel(dorf), jetzt(), Math.random(), uebersprungen, dorf.botSchutz ?? {});
  if (!g) return zeigeHinweis(T('Kein Gegner frei'), T('Gerade ist kein anderer Wikinger zu finden. Versuch es später nochmal oder überfall die Dörfer auf der Karte.'));
  uebersprungen.push(g.id); zeigeGegner(g);
}
function zeigeGegner(g, rache = false) {
  const hat = art => (g.dorf?.orte ?? []).filter(o => o.art === art).length, lh = g.dorf?.stufe?.langhaus ?? 1, beute = ['holz', 'lehm', 'eisen', 'gold'].map(k => [k, Math.floor((g.lager?.[k] ?? 0) * 0.2)]).filter(([, n]) => n > 0);
  const nT = hat('wachturm'), stT = Math.max(1, g.dorf?.stufe?.wachturm ?? 1);
  zeigeHinweis(`⚔️ ${schutz(g.name)}`, (rache ? T('Er hat dein Dorf überfallen. Zeit für Rache!') + '<br>' : '') + T`🏆 ${g.ruhm ?? 0} Ruhm` + ' · ' + T`Langhaus Stufe ${lh}` + ' · '
    + (hat('palisade') ? T`Mauer Stufe ${[...new Set([kleinsteMauer(g.dorf), Math.max(...g.dorf.orte.filter(o => o.art === 'palisade').map(o => stueckStufe(g.dorf, o)))])].join('–')}` : T('keine Mauer')) + ' · ' + (nT ? (nT > 1 ? T`${nT} Türme Stufe ${stT}` : T`${nT} Turm Stufe ${stT}`) : T('keine Türme'))
    + '<br>' + T`Mögliche Beute: ${beute.length ? beute.map(([k, n]) => `${rohBild(k)} ${n}`).join(' ') : T('kaum etwas')}`,
    `<button id="gLos">${T('Angreifen')}</button>` + (rache ? '' : `<button class="zwei" id="gWeiter">${T('Nächster')}</button>`) + `<button class="zwei" id="fZu">${T('Zurück')}</button>`);
  $('gLos').onclick = () => { try { localStorage.setItem('vk_gegner', JSON.stringify(g)); } catch (_) {} location.href = 'index.html?ziel=gegner' + (Q.get('konto') === 'test' ? '&konto=test' : ''); };
  if ($('gWeiter')) $('gWeiter').onclick = () => gegnerSuchen();
}
// Bots greifen an (seit 9.12., Wunsch des Users): höchstens alle 10–20 Stunden, nicht im Schutz, erst nach dem ersten
// eigenen Raubzug. Ausgang ausgerechnet (js/bots.js), Bericht mit „Rache“. ?botangriff erzwingt einen Angriff (Tests).
// Seit 10.12. rechnet der Server die Angriffe aus (Aktion „laden“, mit seinem Zufall); hier nur der Bericht.
let botBerichteGezeigt = 0;
// Ausgelöste Fallgruben im Bericht nach einem Überfall: Satz und Knopf „Alle scharf machen“
const fallenSatz = () => { const n = ausgeloeste(dorf).length; return n ? '<br>' + (n > 1 ? T`🪤 ${n} Fallgruben wurden ausgelöst.` : T('🪤 Eine Fallgrube wurde ausgelöst.')) : ''; };
const fallenKnopf = () => { const n = ausgeloeste(dorf).length, p = scharfPreis(dorf).holz; return n ? `<button id="bScharf" ${dorf.roh.holz < p ? 'disabled' : ''}>${n > 1 ? T('Alle scharf machen') : T('Scharf machen')} (${zahl(p * n)} ${rohBild('holz')})</button>` : ''; };
const verbindeFallen = () => { if ($('bScharf')) $('bScharf').onclick = macheScharf; };
async function pruefeBotAngriff() {
  if (Q.has('botangriff') && server.LOKAL && !pruefeBotAngriff.erzwungen && raubzugFrei(server.liesStand() ?? dorf)) { pruefeBotAngriff.erzwungen = true;   // nur in den Prüfungen
    const st = server.liesStand(); st.raubzuege = Math.max(1, st.raubzuege ?? 0); st.botAngriff = { naechster: 1 }; server.ersetze(st); }
  return vomServer();
}
function zeigeBotBericht(b) {
  const t = jetzt(), verlust = Object.entries(b.beute).map(([k, n]) => `${rohBild(k)} ${n} ${TF(ROH_NAME[k])}`).join(', ');
  zeigeHinweis(b.runen ? T('Überfall!') : T('Angriff abgewehrt!'), b.runen
    ? (b.runen === 1 ? T`<b>${schutz(b.name)}</b> hat dein Dorf überfallen, ${b.prozent} % zerstört und ${b.runen} Rune geholt.` : T`<b>${schutz(b.name)}</b> hat dein Dorf überfallen, ${b.prozent} % zerstört und ${b.runen} Runen geholt.`)
      + (verlust ? '<br>' + T`Geraubt: ${verlust}.` : '<br>' + T('Geraubt wurde nichts.'))
      + (dorf.botAngriff?.schutz > t ? '<br>' + T`Dein Dorf ist bis ${uhrzeit(dorf.botAngriff.schutz)} geschützt.` : '') + fallenSatz() + '<br>' + T('Tipp: Mauern und Türme verbessern, dann wird es schwerer.')
    : T`<b>${schutz(b.name)}</b> hat dein Dorf angegriffen, aber deine Wachen, Mauern und Türme haben gehalten (${b.prozent} % beschädigt).` + (verlust ? '<br>' + T`Geraubt: ${verlust}.` : '') + fallenSatz(),
    `<button id="gRache">⚔️ ${T('Rache')}</button>${fallenKnopf()}<button class="zwei" id="fZu">${T('Schließen')}</button>`);
  botBerichteGezeigt++; verbindeFallen();
  $('gRache').onclick = () => zeigeGegner(alsGegner(b.bot, jetzt()), true);
}
// Clans mit Chat (seit 7.12., js/clan.js, supabase/clans.sql): Knopf 🛡️ oben rechts unter ⚙️, mit Zahl neuer Nachrichten
async function onlineBereit() {
  if (server.LOKAL || !konto.angemeldet()) { zeigeHinweis(T('Erst anmelden'), T('Für einen Clan brauchst du ein Konto.')); return false; }
  if (!wik.name) { await ladeWikinger(); if (wik.fehler) { zeigeHinweis(T('Geht gerade nicht'), schutz(TF(wik.fehler))); return false; } if (!wik.name) { zeigeName('', false); return false; } }
  return true;
}
const clan = clanTeil({ fenster: zeigeFensterHtml, hinweis: (t, h, k) => zeigeHinweis(t, h, k), schliesse: () => schliesse(), schutz: t => schutz(t), bereit: onlineBereit,
  dorf, speichere: () => tu('gesehen', { blockiert: dorf.blockiert ?? [] }), wik, oben: () => zeigeOben(), jetzt: () => jetzt(), klang: n => klang(n), rohBild,
  // Aktionen, die nur der Server entscheidet (Krieger schicken, Clan-Truhe): nicht vorab auf dem Handy rechnen
  tuServer: async (n, d) => { const a = await server.aktion(n, d, { sofort: false, leise: true }).fertig; if (a.ok && a.stand) nimm(a.stand); return a; } });
if (Q.get('clan')) try { localStorage.setItem('vk_einladung', JSON.stringify(Q.get('clan').slice(0, 20))); } catch (_) {}
if (!server.LOKAL) $('clanKnopf').style.display = 'block';
const _mv = new THREE.Vector3();
const mehr = mehrTeil({ fenster: zeigeFensterHtml, hinweis: (t, h, k) => zeigeHinweis(t, h, k), schliesse: () => schliesse(), schutz: t => schutz(t), tu: (n, d) => tu(n, d), dorf, wik, jetzt: () => jetzt(), klang: n => klang(n), rohBild,
  bereit: onlineBereit, scene, hoehe, kurz: h => zeigeKurz(h), frei: () => !setz && !anpassen && !$('fenster').classList.contains('an') && anzeige.art === '3d', sichern: () => zeigeKonto('sichern'), ruhig: () => !tipp.jetzt(),
  weltZuBild: (x, y, z) => { _mv.set(x, y, z).project(camera); return { x: (_mv.x + 1) / 2 * innerWidth, y: (1 - _mv.y) / 2 * innerHeight }; } });
// Meldungen aufs Handy (seit Regeln 12, nur in der App): beim Verlassen planen, was fertig wird
document.addEventListener('visibilitychange', () => planeMeldungen(document.hidden ? dorf : null, jetzt()));
$('clanKnopf').onclick = () => { if (!setz) clan.oeffne(); };

// ---------- Shop (seit 15.12., Wunsch des Users: Gold, Rohstoffe und Bauarbeiter für echtes Geld) ----------
// Mit echtem Geld nur in der App (js/kauf.js); der 2. Bauarbeiter für Gold geht überall. Gutgeschrieben wird nur
// auf dem Server, nachdem er den Beleg bei Apple bzw. Google geprüft hat.
let preise = {}, kauftGerade = false, storeStumm = false;
function kaufDa() { klang('muenzen'); zeigeHinweis(T('Kauf gutgeschrieben'), T('Ein bezahlter Kauf ist jetzt in deinem Dorf.')); }
kauf.beiGutschrift(kaufDa);
function paketHtml(id) {
  const p = SHOP[id], preis = preise[id], einzeln = p.art === 'gold';
  const inhalt = p.art === 'arbeiter' ? `<b>${T('3. Bauarbeiter')}</b>` : `<div class="inhalt${einzeln ? ' viel' : ''}">${ROHSTOFFE.filter(r => p.inhalt[r]).map(r => `<span>${rohBild(r)} ${zahl(p.inhalt[r])}</span>`).join('')}</div>`;
  return `<button class="ware${id === 'vikings.gold4' ? ' best' : ''}" data-kauf="${id}" ${preis && !kauftGerade ? '' : 'disabled'}><img src="bilder/shop/${id.split('.')[1]}.webp" alt="">${inhalt}<span class="preis">${preis ?? '…'}</span></button>`;
}
// Karte im Shop angetippt: fehlen Rohstoffe, erst fragen, ob sie mit Gold aufgefüllt werden sollen, dann setzen
function baueNeu(art) {
  const e = bauListe().find(x => x.art === art); if (!e?.ok) return;
  if (!e.fuellen) { schliesse(); return starteSetzen(art); }
  zeigeHinweis(T('Mit Gold auffüllen'), T`Dir fehlt noch: ${Object.entries(e.fuellen.fehlt).map(([r, n]) => `${rohBild(r)} ${zahl(n)}`).join(' ')}. Du kannst es mit Gold auffüllen und sofort bauen.`,
    `<button id="gFuellen">${T('Mit Gold auffüllen')} (${zahl(e.fuellen.gold)} ${rohBild('gold')})</button><button class="zwei" id="fZu">${T('Schließen')}</button>`);
  $('gFuellen').onclick = () => { if (!tu('auffuellen', BAUARTEN[art].geb && dorf.stufe[BAUARTEN[art].geb] === 0 ? { geb: BAUARTEN[art].geb } : { art })) return; klang('muenzen'); schliesse(); starteSetzen(art); };
}
// reiter: 'haus', 'mauer', 'schmuck' (für Rohstoffe, überall) oder 'gold' (Bauarbeiter, dazu in der App Gold und Kisten)
async function zeigeShop(reiter = 'haus', nachPreisen = false) {   // nachPreisen: gerade nachgefragt, nicht gleich wieder fragen
  if (setz) return;
  const geld = kauf.kaufMoeglich(), n = arbeiter(dorf);
  const ids = a => Object.keys(SHOP).filter(id => SHOP[id].art === a);
  const da = (bild, name) => `<div class="ware da"><img src="bilder/shop/${bild}.webp" alt=""><b>${name}</b><span class="preis">✓</span></div>`;
  let h = `<h2>${T('Shop')}</h2><button class="zu" id="fZu" aria-label="${T('Schließen')}"></button><div class="reiter">`
    + Object.entries({ ...BAU_REITER, gold: rohBild('gold') + ' ' + T('Ressourcen') }).map(([k, v]) => `<button data-reiter="${k}" class="${k === reiter ? 'an' : ''}">${v}</button>`).join('') + `</div><div class="shopInhalt">`;
  if (reiter !== 'gold') h += bauKarten(reiter);
  else {
    h += `<div class="waren ${geld ? 'vier' : 'gross'}">` + (dorf.arbeiter2 ? da('arbeiter2', T('2. Bauarbeiter'))
      : `<button class="ware" id="sArbeiter2" ${dorf.roh.gold >= ARBEITER2_GOLD ? '' : 'disabled'}><img src="bilder/shop/arbeiter2.webp" alt=""><b>${T('2. Bauarbeiter')}</b><span class="preis">${zahl(ARBEITER2_GOLD)} ${rohBild('gold')}</span></button>`);
    if (dorf.arbeiter3) h += da('arbeiter3', T('3. Bauarbeiter')); else if (geld) h += paketHtml('vikings.arbeiter3');
    if (geld) h += [...ids('kiste'), ...ids('gold')].map(paketHtml).join('');
    h += `</div><p class="klein">${geld && storeStumm ? `<b>${T('Der Store antwortet gerade nicht. Schließ den Shop und versuch es gleich noch einmal.')}</b> (${schutz(kauf.storeFehler)})<br>` : ''}${T`Bauarbeiter: ${n} von 3`}. ${T('Jeder Bauarbeiter baut ein Gebäude zur selben Zeit.')}` + (geld
      ? ` ${T('Bezahlt wird über Apple bzw. Google. Gekauftes kommt ganz an, auch über die Grenze deines Lagers, und hat außerhalb des Spiels keinen Geldwert.')} <a href="${rechtSeite('nutzungsbedingungen')}" target="_blank" class="link">${T('Nutzungsbedingungen')}</a> · <button class="link" id="sWieder">${T('Käufe wiederherstellen')}</button>`
      : dorf.arbeiter3 ? '' : ' ' + T('Den 3. Bauarbeiter, Gold und Rohstoffe gibt es im Shop der App.')) + '</p>';
  }
  h += '</div>';
  zeigeFensterHtml(h); $('fensterInhalt').classList.add('clanFenster', 'shopFenster'); $('fZu').onclick = schliesse;
  for (const k of document.querySelectorAll('[data-reiter]')) k.onclick = () => zeigeShop(k.dataset.reiter);
  for (const k of document.querySelectorAll('[data-bau]')) k.onclick = () => baueNeu(k.dataset.bau);
  if ($('sArbeiter2')) $('sArbeiter2').onclick = () => { if (tu('arbeiter')) { klang('bauen'); zeigeHinweis(T('Neuer Bauarbeiter'), T('Jetzt können zwei Gebäude zur selben Zeit gebaut werden.')); } };
  if ($('sWieder')) $('sWieder').onclick = async () => { $('sWieder').disabled = true; const r = await kauf.wiederherstellen();
    zeigeHinweis(T('Käufe wiederherstellen'), r.ok ? (r.n ? T('Dein 3. Bauarbeiter ist wieder da.') : T('Es gibt nichts wiederherzustellen.')) : schutz(r.fehler)); };
  for (const k of document.querySelectorAll('[data-kauf]')) k.onclick = () => kaufeJetzt(k.dataset.kauf);
  async function kaufeJetzt(paket, alt = false) {
    if (kauftGerade) return; const lauf = kauftGerade = {};
    // sofort etwas zeigen, bis das Fenster von Apple bzw. Google kommt; Schließen gibt den Shop wieder frei, falls dort nichts kommt
    zeigeHinweis(T('Einen Moment …'), T('Der Store öffnet sich gleich. Lass das Spiel dabei offen.')); $('fZu').onclick = () => { if (kauftGerade === lauf) kauftGerade = false; schliesse(); };
    const r = await kauf.kaufe(paket, alt).catch(f => ({ ok: false, fehler: String(f?.message ?? f) })); if (kauftGerade === lauf) kauftGerade = false;
    if (r.ok) { klang('muenzen'); vomServer(); zeigeHinweis(T('Danke!'), T('Dein Kauf ist gutgeschrieben.')); }
    else if (r.bericht) {   // nur in der Testversion: Apples Grund und der zweite Weg (deshalb ohne Übersetzung)
      zeigeHinweis(r.abgebrochen ? T('Kauf abgebrochen') : T('Kauf nicht gutgeschrieben'), `<small id="kBericht">Testversion, ${alt ? 'Weg 2' : 'Weg 1'}: ${schutz(r.bericht)}</small>`,
        `${alt ? '' : '<button id="kAlt">Weg 2 testen</button>'}<button class="zwei" id="fZu">${T('Schließen')}</button>`);
      if ($('kAlt')) $('kAlt').onclick = () => kaufeJetzt(paket, true);
    }
    else if (r.abgebrochen) zeigeHinweis(T('Kauf abgebrochen'), T('Du hast nichts bezahlt.'));
    else zeigeHinweis(T('Kauf nicht gutgeschrieben'), schutz(TF(r.fehler ?? '')) + '<br>' + T('Wurde schon bezahlt, kommt er beim nächsten Öffnen des Spiels an.'));
  }
  if (geld && !nachPreisen && !Object.keys(preise).length) { preise = await kauf.preise(); storeStumm = !Object.keys(preise).length; if ($('fenster').classList.contains('an') && document.querySelector('[data-kauf]')) zeigeShop('gold', true); }
}
$('shopKnopf').onclick = () => zeigeShop();
$('arbeiterFrei').onclick = $('baut').onclick = () => { if (!setz) zeigeShop('gold'); };
$('roh').addEventListener('click', e => { if (!setz && kauf.kaufMoeglich() && e.target.closest('[data-roh]')) zeigeShop('gold'); });
function zeigeName(meldung = '', danachSuchen = true) {
  zeigeFensterHtml(`<h2>${T('Dein Wikinger-Name')}</h2><p>${T('Unter diesem Namen sehen dich die anderen Spieler. Er lässt sich später nicht mehr ändern.')}</p>`
    + `<form id="nForm" class="konto" novalidate><label>${T('Name')}<input id="nName" maxlength="16" autocomplete="nickname"></label><p id="nMeld" class="grund">${schutz(meldung)}</p>`
    + `<div class="knoepfe"><button type="submit" id="nLos">${T('Weiter')}</button><button type="button" class="zwei" id="fZu">${T('Schließen')}</button></div></form>`);
  $('fZu').onclick = schliesse;
  $('nForm').onsubmit = async e => { e.preventDefault(); const name = $('nName').value.trim().replace(/\s+/g, ' ');
    if (!konto.NAME_REGEL.test(name)) { $('nMeld').textContent = T('3 bis 16 Zeichen: Buchstaben, Ziffern, Leerzeichen, - und _.'); return; }
    $('nLos').disabled = true; $('nMeld').textContent = T('Einen Moment …');
    const a = await konto.waehleName(name); if (!$('nLos')) return; $('nLos').disabled = false;
    if (!a.ok) { $('nMeld').textContent = TF(a.fehler); return; }
    await server.lade(); await ladeWikinger(); if (danachSuchen) gegnerSuchen(); else schliesse(); };   // laden: Dorf und Lager für andere sichtbar
}
// Fenster „Truppe“ (seit 26.12.): Raubzug, Dorfwache und Ausbauen. Jede Sekunde nachgeführt (maleTruppe), solange es offen ist
let truppe = { seite: 'raubzug', typ: null };
function zeigeTruppe(seite = 'raubzug', typ = null) {
  truppe = { seite, typ };
  zeigeFensterHtml(`<div class="oben2"><h2>${T('Truppe')}</h2><div class="reiter">` + [['raubzug', '⚔️ ' + T('Raubzug')], ['wache', '🛡️ ' + T('Dorfwache')], ['ausbau', '▲ ' + T('Ausbauen')]].map(([k, n]) => `<button data-seite="${k}" class="${k === seite ? 'an' : ''}">${n}</button>`).join('')
    + `<button class="zwei" id="fZu" aria-label="${T('Schließen')}">✕</button></div></div><div id="aufstellung"></div>`);
  $('fensterInhalt').classList.add('truppeFenster'); $('fZu').onclick = schliesse;
  for (const b of document.querySelectorAll('[data-seite]')) b.onclick = () => zeigeTruppe(b.dataset.seite);
  maleTruppe();
}
function maleTruppe() {
  const el = $('aufstellung'); if (!el || !$('fensterInhalt').classList.contains('truppeFenster') || !$('fenster').classList.contains('an')) return;
  const wie = { stand: () => dorf, jetzt, tu: (aktion, daten) => { if (tu(aktion, daten)) { klang(aktion === 'kriegerAusbau' ? 'bauen' : 'klick'); maleTruppe(); zeigeTruppeZeit(); } } };
  if (truppe.seite === 'ausbau') zeigeAusbau(el, { ...wie, typ: truppe.typ, waehle: typ => zeigeTruppe('ausbau', typ), gebaeude: geb => { const o = ersterOrt(geb); schliesse(); if (o) zeigeFenster(o.id); else zeigeShop(); } });
  else zeigeKarten(el, truppe.seite, wie);
}
// Am Knopf „Truppe“: Restzeit der Ausbildung bzw. des Ausbaus, sonst „!“, wenn Krieger für den Raubzug fehlen. Ausbau fertig: kurze Meldung
let ausbauAlt = (() => { try { return JSON.parse(localStorage.getItem('vk_ausbau') ?? 'null'); } catch (_) { return null; } })();
function zeigeTruppeZeit() {
  const k = dorf.krieger; if (!k) return; const bis = k.reihe.at(-1)?.bis ?? k.bau?.bis, t = bis ? uhrText(Math.max(0, Math.ceil((bis - jetzt()) / 1000))) : raubzugFrei(dorf) && Object.keys(fehlende(dorf)).length ? '!' : '', el = $('truppeZeit');
  if (el.textContent !== t) { el.textContent = t; el.style.display = t ? '' : 'none'; }
  const neu = k.bau && { typ: k.bau.typ, stufe: k.bau.stufe }; if (JSON.stringify(neu) === JSON.stringify(ausbauAlt)) return;
  if (ausbauAlt && !neu && kriegerStufe(dorf, ausbauAlt.typ) >= ausbauAlt.stufe) { klang('sieg'); zeigeKurz('▲ ' + T`${ausbauAlt.typ === 'anfuehrer' ? T('Anführer') : TF(EINHEITEN[ausbauAlt.typ].name)} ist jetzt Stufe ${ausbauAlt.stufe}!`); }
  ausbauAlt = neu; try { if (neu) localStorage.setItem('vk_ausbau', JSON.stringify(neu)); else localStorage.removeItem('vk_ausbau'); } catch (_) {}
}
$('truppeKnopf').onclick = () => { if (mussAnmelden()) return zeigeKonto('start'); if (!setz) zeigeTruppe(); };
function zeigeKarte(kap) {
  musik('karte');   // seit Regeln 12: eigene Musik über der Karte; beim Schließen wieder die Dorfmusik
  const runen = dorf.karte?.runen ?? {}, frei2 = kapitelFrei(dorf, 2), frei3 = kapitelFrei(dorf, 3);
  // Kapitel (seit 9.12.): Reiter oben; wird ein Kapitel frei, öffnet die Karte einmal von selbst dort
  let neu2 = false, neu3 = false;
  if (frei3 && !dorf.kapitel3Gesehen) { tu('gesehen', { kapitel: 3 }); neu3 = true; kap = 3; }
  else if (frei2 && !dorf.kapitel2Gesehen) { tu('gesehen', { kapitel: 2 }); neu2 = true; kap = 2; }
  kap = kap ?? (kapitelWahl && kapitelFrei(dorf, kapitelWahl) ? kapitelWahl : frei3 ? 3 : frei2 ? 2 : 1);
  if (!kapitelFrei(dorf, kap)) kap = 1;
  kapitelWahl = kap; try { localStorage.setItem('vk_kapitel', String(kap)); } catch (_) {}
  let h = `<h2>${T('Raubzug')}</h2><div id="kapitelReiter">` + KAPITEL.map(k => { const f = kapitelFrei(dorf, k.nr);
    return `<button data-kap="${k.nr}" class="${k.nr === kap ? 'an' : ''}${f ? '' : ' zu'}">${f ? '' : '🔒 '}${T`Kapitel ${k.nr}`}${k.nr > 1 ? ' · ' + TF(k.name) : ''}</button>`; }).join('') + '</div>'
    + (neu2 ? `<p class="neuKapitel">❄️ ${T('<b>Kapitel 2 ist frei!</b> Die Eisküste: verschneite Dörfer mit Draugr unter den Wachen, in der Jarlsfeste wartet der Frostriese. Hier helfen nur ein voll ausgebautes Dorf und Krieger aus der Kaserne.')}</p>`
      : neu3 ? `<p class="neuKapitel">🐉 ${T('<b>Kapitel 3 ist frei!</b> Die Drachenküste: Vor manchen Stränden lauert eine Seeschlange im Wasser, setz dort nicht ab. In der letzten Schlacht wartet der Drache.')}</p>`
      : kap === 3 ? `<p>${T('Die Drachenküste: Ab dem zweiten Dorf liegt eine Seeschlange vor dem Strand, greif lieber von der Seite an. Eine Rune macht das nächste Dorf frei.')}</p>`
      : kap === 2 ? `<p>${T('Die Eisküste: Draugr unter den Wachen, starke Mauern und Türme, viel Beute. Eine Rune macht das nächste Dorf frei.')}</p>`
      : `<p>${T('Wähle ein Dorf. Jedes holt mehr Beute als das vorige, ist aber besser bewacht. Eine Rune in einem Dorf macht neue Dörfer frei.')}</p>`)
    + `<p id="kapitelZu" class="grund" style="display:none"></p>`
    + `<div id="landkarte" class="${kap > 1 ? 'k' + kap : ''}">`;
  DOERFER.forEach((d, i) => { const n = i + 1; if (kapitelVon(n) !== kap) return; const frei = dorfFrei(dorf, n), r = runen[n] ?? 0, [x, y] = ortAufKarte(i), stufe = kap === 3 ? n - 18 : kap === 2 ? n - 12 : d.nach ?? n;
    h += `<button class="ort${frei ? '' : ' zu'}" data-dorf="${n}" style="left:${x}%;top:${y}%" ${frei ? '' : 'disabled'}><span class="punkt">${frei ? n : '🔒'}</span>` +
      `<b>${TF(d.name)}</b><small>${'⚔'.repeat(Math.ceil(stufe / 2))} · ${frei ? '◆'.repeat(r) + '◇'.repeat(3 - r) : T('gesperrt')}</small></button>`; });
  // Feldschlachten (seit 8.12.): eigene Reihe unter der Karte, jede braucht eine Rune in der vorigen
  h += `</div><h3 class="slKopf">${T('Feldschlachten')}</h3><div id="schlachten">`;
  SCHLACHTEN.forEach((s, i) => { const n = i + 1; if ((s.kapitel ?? 1) !== kap) return; const frei = schlachtFrei(dorf, n), r = schlachtRunen(dorf, n);
    h += `<button class="sl${frei ? '' : ' zu'}${s.gelaende === 'schnee' ? ' schnee' : ''}" data-schlacht="${n}" ${frei ? '' : 'disabled'}><span class="punkt">${frei ? n : '🔒'}</span>`
      + `<b>${TF(s.name)}</b><small>${s.gelaende === 'schnee' ? '❄️' : '🌲'}${s.wellen.some(w => w[1].frostriese) ? '🧊' : ''}${s.wellen.some(w => w[1].drache) ? '🐉' : ''} ${frei ? '◆'.repeat(r) + '◇'.repeat(3 - r) : T('gesperrt')}</small></button>`; });
  h += `</div><p class="slText">${T('Offene Schlacht ohne Dorf: der Gegner schickt sein Heer, besiege alle Krieger. Eine Rune macht die nächste Schlacht frei.')}</p>`;
  // Probe-Überfall (seit 6.12.): so sehen andere Spieler das eigene Dorf, wenn Überfälle online kommen
  h +=  (!server.LOKAL ? `<p id="wikZeile">${wik.name ? T`Du: <b>${schutz(wik.name)}</b>` + ' · ' + T`🏆 ${wik.ruhm} Ruhm` + (wik.schutz > Date.now() ? ' · ' + T`geschützt bis ${uhrzeit(wik.schutz)}` : '') : T('Überfalle auch die Dörfer anderer Spieler.')}</p>` : '')
    + `<div class="knoepfe"><button id="fGegner">⚔️ ${T('Gegner suchen')}</button>`
    + `<button class="zwei" id="fProbe">🛡️ ${T('Eigenes Dorf testen')}</button><button class="zwei" id="fZu">${T('Schließen')}</button></div>`;
  offen = null; $('fensterInhalt').dataset.html = h; $('fensterInhalt').innerHTML = h; $('fenster').classList.add('an');
  if ($('fGegner')) $('fGegner').onclick = () => gegnerSuchen();
  $('fZu').onclick = schliesse; $('fProbe').onclick = () => { location.href = 'index.html?ziel=probe'; };
  for (const k of document.querySelectorAll('[data-dorf]')) k.onclick = () => { location.href = `index.html?dorf=${k.dataset.dorf}`; };
  for (const k of document.querySelectorAll('[data-schlacht]')) k.onclick = () => { location.href = `index.html?schlacht=${k.dataset.schlacht}`; };
  for (const k of document.querySelectorAll('[data-kap]')) k.onclick = () => { const n = +k.dataset.kap;
    if (!kapitelFrei(dorf, n)) { const z = $('kapitelZu'); z.textContent = T`Kapitel ${n} wird frei, sobald du eine Rune in ${TF(DOERFER[KAPITEL[n - 1].ab - 1].name)} holst.`; z.style.display = 'block'; return; } zeigeKarte(n); };
}
function ersterZug() { return neuerServer(dorf) && ersterRaubzug(dorf); }
$('raubzug').addEventListener('click', e => { if (mussAnmelden()) { e.preventDefault(); zeigeKonto(neuMail || server.liesStand()?.server ? 'an' : 'start'); return; } if (raubzugFrei(dorf)) { e.preventDefault(); if (!setz) zeigeKarte(); return; } e.preventDefault();
  if (ersterZug()) { if (!setz) location.href = 'index.html?dorf=1' + (Q.get('konto') === 'test' ? '&konto=test' : ''); return; }   // der allererste Raubzug geht ohne Vorratshaus, gleich nach Moosbucht
  const t = $('raubzugHinweis'); t.style.display = 'block'; clearTimeout(t.zu); t.zu = setTimeout(() => { t.style.display = 'none'; }, 3500); });
setInterval(wirtschaftTakt, 1000); zeigeRoh(); zeigeSchritte();

// Möwen und Rauch (seit Regeln 12, Wunsch des Users: mehr Leben im Dorf): drei Möwen kreisen über dem Strand, aus dem Langhaus steigt Rauch
const moewen = [0, 1, 2].map(i => { const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: ABEND ? 0xcfc8d8 : 0xffffff, side: THREE.DoubleSide });
  const fl = [-1, 1].map(v => { const m = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.22, 0, 0, 0.22, v * 1.25, 0, 0.1], 3)), mat); g.add(m); return m; });
  g.userData = { fl, r: 13 + i * 6, v: 0.16 + i * 0.045, h: 15 + i * 3.5, p: i * 2.1, mx: -6 + i * 9, mz: 22 - i * 3 }; g.visible = !STILL; scene.add(g); return g; });
function zeigeMoewen(zeit) { for (const g of moewen) { const u = g.userData, a = zeit * u.v + u.p; g.position.set(u.mx + Math.cos(a) * u.r, u.h + Math.sin(zeit * 0.7 + u.p) * 1.2, u.mz + Math.sin(a) * u.r * 0.6);
  g.rotation.y = -a - Math.PI / 2; const s = Math.sin(zeit * 5.5 + u.p) * 0.55; u.fl[0].rotation.z = -s; u.fl[1].rotation.z = s; } }
const rauchTeile = []; let rauchTakt = 0, rauchBild = null;
function zeigeRauch(dt) {
  const o = dorf.stufe.langhaus >= 1 && dorf.orte.find(q => q.art === 'langhaus'); rauchTakt += dt * 2.2;
  while (o && rauchTakt >= 1) { rauchTakt -= 1; rauchBild ??= (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: rauchBild, color: ABEND ? 0x8a8494 : 0xd8d4cc, transparent: true, opacity: 0.4, depthWrite: false })); sp.position.set(o.x + (Math.random() - 0.5) * 0.6, hoehe(o.x, o.z) + 6.2, o.z + (Math.random() - 0.5) * 0.6); scene.add(sp); rauchTeile.push({ sp, t: 0, d: 5 + Math.random() * 2 }); }
  if (!o) rauchTakt = 0;
  for (let i = rauchTeile.length - 1; i >= 0; i--) { const r = rauchTeile[i], q = (r.t += dt) / r.d; if (q >= 1) { scene.remove(r.sp); r.sp.material.dispose(); rauchTeile.splice(i, 1); continue; }
    r.sp.position.y += dt * 1.1; r.sp.position.x += dt * 0.55; r.sp.scale.setScalar(1 + q * 3.2); r.sp.material.opacity = 0.4 * (1 - q); }
}
const uhr = new THREE.Clock(); let zeit = +(Q.get('zeit') || 0), mt = 0, mn = 0, letzteSchaerfe = regler.wert();
const MESS = Q.has('fps');   // Anzeige „Bilder pro Sekunde“ nur noch zum Messen (seit 6.12., Wunsch des Users)
function bild() {
  requestAnimationFrame(bild); const echt = uhr.getDelta(); if (!start.sofort && mussAnmelden()) return;   // hinter dem Startbild ruht die 3D-Szene
  const dt = STILL ? 1 / 60 : Math.min(0.05, echt);
  if (anzeige.art === 'bild') { zeigeGemaeldeFeuer(dt); return; }
  if (start.fertig) regler.bild(echt); if (regler.wert() !== letzteSchaerfe) { letzteSchaerfe = regler.wert(); try { localStorage.setItem('vk_schaerfe', String(letzteSchaerfe)); } catch (_) {} }   // im Gemälde ruht die 3D-Szene
  if (!STILL || zeit < 2) { zeit += dt; zeigeFeuer(dt, zeit); flackere(zeit); bewegeWild(dt); zeigeFiguren(STILL ? 0 : dt); }
  wind.value = STILL ? 0.8 : zeit;
  welle.zeit.value = zeit; if (!STILL) { zeigeMoewen(zeit); zeigeRauch(dt); } mehr.bild(zeit);
  renderer.render(scene, camera); legeSchilder();
  mt += dt; mn++; if (mt >= 1) { stand.bilder = Math.round(mn / mt); mt = 0; mn = 0;
    if (MESS) $('mess').textContent = T`${stand.bilder} Bilder pro Sekunde · ${zahlText(Math.round(renderer.info.render.triangles / 1000))} Tsd. Flächen im Bild`; }
}
// Für Tests: Grundfläche eines Orts im Bild (Breite und Tiefe des sichtbaren Modells in Metern, ohne Drehung des Orts)
function masse(id) { const ob = objekte.get(id), m = ob?.modelle[ob.si]; if (!m) return null; const r = ob.g.rotation.y; ob.g.rotation.y = 0; ob.g.updateMatrixWorld(true);
  const gr = new THREE.Box3().setFromObject(m).getSize(new THREE.Vector3()); ob.g.rotation.y = r; ob.g.updateMatrixWorld(true); return { x: gr.x, z: gr.z, y: gr.y }; }
// Einführung für Neue (seit 11.12., js/einfuehrung.js + js/tipp.js): alle 0,3 s nachsehen, welcher Tipp dran ist.
// Der Ort ergibt sich aus dem, was gerade offen ist; Gebäude-Ziele folgen der Kamera.
const tipp = tippAnzeige({ zielPunkt: z => { const o = z.geb && ersterOrt(z.geb); if (!o || anzeige.art !== '3d') return null;
  const v = new THREE.Vector3(o.x, 2.5, o.z).project(camera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, r: 44 }; } });
function tippOrt() {
  if (setz) return setz.neu ? 'setzen' : 'anderes'; if (anpassen) return 'anderes';
  if (!$('fenster').classList.contains('an')) return 'dorf';
  const f = $('fensterInhalt');
  if (f.querySelector('[data-bau]')) return 'liste';
  if (f.querySelector('[data-dorf]')) return 'karte';
  const o = offen && dorf.orte.find(q => q.id === offen.id), geb = o && BAUARTEN[o.art]?.geb;
  return geb ? 'fenster:' + geb : 'anderes';
}
// Anfang und Ende der Einführung: gemalter Anführer groß links, daneben Text und Knöpfe
function zeigeGruss(titel, text, knoepfe) {
  zeigeHinweis(titel, text, knoepfe);
  $('fensterInhalt').innerHTML = `<div class="grussKarte"><img class="tippBild" src="bilder/figuren/anfuehrer.webp" alt=""><div class="grussText"><h2>${titel}</h2><p>${text}</p><div class="knoepfe">${knoepfe}</div></div></div>`;
  $('fensterInhalt').classList.add('gruss'); $('fZu').onclick = schliesse;
}
function pruefeTipp() {
  if (!geladen || !start.fertig || mussAnmelden() || anzeige.art !== '3d') return tipp.zeige(null);
  const t = naechsterTipp(dorf, tippOrt(), tipp.gesehen());
  if (!t?.fenster) return tipp.zeige(t);
  tipp.zeige(null); if (!tipp.erlaubt()) return;
  tipp.merke(t.id);
  zeigeGruss(TF(t.titel), TF(t.text), t.id === 'willkommen' ? `<button id="fZu">${T('Los geht’s')}</button><button class="zwei" id="tAus">${T('Ohne Tipps spielen')}</button>` : `<button id="fZu">${T('Weiter')}</button>`);
  if ($('tAus')) $('tAus').onclick = () => { setzeTipps(false); schliesse(); };
}
setInterval(pruefeTipp, 300);
const VD = window.VD = { mehr, regler, tipp: () => tipp.jetzt(),  bildpunkt: id => { const o = dorf.orte.find(q => q.id === id), v = new THREE.Vector3(o.x, 1, o.z).project(camera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; }, kreis: () => kreis.visible, server, nimm, tu, vomServer, clan, gegnerSuchen, pruefeBotAngriff, botBerichte: () => botBerichteGezeigt, gitter: () => gitter.visible, bereit: false, stand, kam, zeigeArt, dorf, tippe, zeigeFenster, objekte, masse, zeigeAlle: () => Promise.all(dorf.orte.map(zeigeOrt)).then(orteGeaendert), bauListe, zeigeShop, zeigeKarte, starteSetzen, bewegeSetz, dreheSetz, setzFertig, setzAbbrechen,
  tippeWild: () => { const o = dorf.wild.liste[0]; if (o) zeigeWildFenster(o.id); return o; }, wild: () => ({ da: wildes.size, faellt: faellt.length }), anpassen: () => anpassen && { zurueck: anpassen.zurueck.length }, setz: () => setz && { ...setz.ort, ok: setz.ok, grund: setz.grund }, BAUARTEN, weltZuBild: (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(camera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; },
  spule(ms) { versatz += ms; nimm(server.liesStand() ?? dorf); wirtschaftTakt(); }, info: () => ({ ...stand, ton: tonInfo(), stil: STIL, orte: dorf.orte.length, texturMB: texturMB(scene, Object.values(bodenU).map(u => u.value)), art: anzeige.art, schaerfe: regler.wert(), feuerTeile: teile.length, imBild: renderer.info.render.triangles }) };
streueDorf(); setzeFeuer(); setzeKamera(); zeigeArt(anzeige.art);
Promise.all([baueDorf(), baueFiguren(), stelleWachen()]).then(() => { start.basis = true; pruefeStart(); VD.bereit = true; requestAnimationFrame(bild); setTimeout(() => $('hinweis').classList.add('weg'), 12000);
  setTimeout(() => { for (const b of ['tafel', 'karte', 'karte-zu', 'karte-gold', 'plakette', 'plakette-holz', 'zu', 'holzfaeller', 'lehmgrube', 'eisenmine', 'vorratshaus', 'schmiede', 'trainingsplatz', 'werft', 'methalle', 'kaserne']) new Image().src = `bilder/shop/${b}.webp`; }, 1500);   // damit der Shop sofort fertig aufgeht
  });   // die Bedien-Zeile blendet sich nach 12 s aus
// Bilder der Fenster schon jetzt holen, damit beim ersten Öffnen nichts nachlädt
for (const b of ['figuren/anfuehrer', 'karte', 'roh/holz-64', 'roh/lehm-64', 'roh/eisen-64', 'roh/gold-64']) new Image().src = `bilder/${b}.webp`;
