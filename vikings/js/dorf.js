// Vikings – das eigene Dorf zum Vergleich: in 3D aus den Tripo-Modellen des Users oder als Gemälde.
// Vom User am 29.11. gewünscht („Ich will beides als Vergleich“). Noch ohne Bauen, Rohstoffe und Spielstand:
// Es geht nur darum, wie das Dorf aussieht und lebt (Lagerfeuer, laufende Figuren, eine Baustelle).
// Schalter: ?ansicht=3d|bild, ?still (keine Bewegung, für Bilder), ?zeit=<s> (Feuer an einer Stelle), ?dreh=<Grad>,
// ?abstand=<m>, ?neigung=<Grad>. Zugriff für Tests: window.VD
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { clone as kloneSkelett } from 'three/addons/utils/SkeletonUtils.js';
import { umgebung } from './licht.js';
import { WAFFEN, STANDARD_FEINHEIT, haengeAn } from './waffen.js';
import { mulberry32 } from './sim.js';

const Q = new URLSearchParams(location.search), $ = id => document.getElementById(id), STILL = Q.has('still');
if (Q.has('ohneui')) addEventListener('DOMContentLoaded', () => { for (const id of ['oben', 'hinweis', 'umschalter']) document.getElementById(id).style.display = 'none'; });
const zufall = mulberry32(7);

// ---------- Szene ----------
const canvas = $('bild'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x8fa6b8); scene.fog = new THREE.Fog(0x8fa6b8, 90, 200);
const camera = new THREE.PerspectiveCamera(40, 1, 0.5, 400);
scene.environment = umgebung(renderer); scene.environmentIntensity = 0.55;
scene.add(new THREE.HemisphereLight(0xdfe6f0, 0x4a4436, 0.9));
const sonne = new THREE.DirectionalLight(0xffe0b8, 2.0); sonne.position.set(-35, 45, 25); sonne.castShadow = true;
sonne.shadow.mapSize.set(2048, 2048); Object.assign(sonne.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 5, far: 140 });
sonne.shadow.bias = -0.0005; sonne.shadow.normalBias = 0.05; scene.add(sonne);

// ---------- Boden: Wiese, Dorfplatz, Wege, Strand, Wasser (im Code gemalt) ----------
const B = 140, KUESTE = 24;   // Bodengröße, Strand beginnt bei z = KUESTE
function maleBoden() {
  const W = 2048, c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'), P = v => (v + B / 2) / B * W, M = m => m / B * W, r = mulberry32(3);
  g.fillStyle = '#556f3d'; g.fillRect(0, 0, W, W);
  for (let i = 0; i < 40000; i++) { const x = r() * W, y = r() * W, s = M(0.08 + r() * 0.35); g.fillStyle = r() < 0.5 ? 'rgba(40,60,28,.18)' : r() < 0.7 ? 'rgba(130,150,85,.16)' : 'rgba(120,105,70,.12)'; g.beginPath(); g.ellipse(x, y, s, s * 0.5, r() * 3, 0, 7); g.fill(); }
  // Strand und Wasser
  g.fillStyle = '#cdb685'; g.fillRect(0, P(KUESTE), W, W); for (let i = 0; i < 1500; i++) { g.fillStyle = r() < 0.5 ? 'rgba(110,90,50,.2)' : 'rgba(255,245,210,.2)'; g.beginPath(); g.arc(r() * W, P(KUESTE) + r() * M(B / 2 - KUESTE), M(0.08 + r() * 0.2), 0, 7); g.fill(); }
  // Dorfplatz und Wege aus festgetretener Erde
  // weiche Ränder: jede Fläche dreimal, außen breit und blass, innen schmal und kräftig
  const erde = a => `rgba(112,94,64,${a})`;
  for (const [f, a] of [[1.5, .25], [1.2, .45], [1, .75]]) { g.fillStyle = erde(a); g.beginPath(); g.ellipse(P(0), P(2), M(6.5 * f), M(5.5 * f), 0, 0, 7); g.fill(); }
  g.lineCap = 'round'; g.lineJoin = 'round';
  const weg = (b, ...pkt) => { for (const [f, a] of [[1.8, .2], [1.35, .4], [1, .7]]) { g.strokeStyle = erde(a); g.lineWidth = M(b * f); g.beginPath(); pkt.forEach(([x, z], i) => i ? g.lineTo(P(x), P(z)) : g.moveTo(P(x), P(z))); g.stroke(); } };
  weg(1.8, [0, 2], [0, -8]); weg(1.4, [0, 2], [-13, -3]); weg(1.4, [0, 2], [13, -3]); weg(1.3, [0, 2], [-12, 10]); weg(1.3, [0, 2], [11, 10]);
  weg(1.6, [0, 2], [0, 14], [-12, 21]); weg(1.5, [0, 14], [11, 20]); weg(1.3, [-13, -3], [-18, -13]); weg(1.3, [13, -3], [18, -14]); weg(1.8, [0, -8], [0, -27]);
  for (let i = 0; i < 900; i++) { const x = r() * W, y = r() * W; g.fillStyle = 'rgba(90,70,40,.12)'; g.beginPath(); g.arc(x, y, M(0.15 + r() * 0.3), 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const boden = new THREE.Mesh(new THREE.PlaneGeometry(B, B).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: maleBoden(), roughness: 1, metalness: 0 }));
boden.receiveShadow = true; scene.add(boden);
const wasserGeo = new THREE.PlaneGeometry(B, 60, 80, 30).rotateX(-Math.PI / 2);
const wasser = new THREE.Mesh(wasserGeo, new THREE.MeshStandardMaterial({ color: 0x2f5f74, roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.92 }));
wasser.position.set(0, 0.25, KUESTE + 8 + 30); wasser.receiveShadow = true; scene.add(wasser);
const wasserY = wasserGeo.attributes.position.array.slice();

// ---------- Gebäude und Kulisse aus den Modellen des Users ----------
// groesse: längste waagerechte Seite in Metern (oder hoehe: Höhe in Metern), r: Drehung um y in Grad
const PLAN = [
  { m: 'methalle', x: 0, z: -15, groesse: 18 },
  { m: 'schmiede', x: -15, z: -3, groesse: 8.5, r: 60 },
  { m: 'trainingsplatz', x: 16, z: -3, groesse: 13, r: -20 },
  { m: 'holzfaellerlager', x: -19, z: -16, groesse: 10, r: 40 },
  { m: 'eisenmine', x: 19, z: -18, groesse: 10, r: -40 },
  { m: 'runenstein', x: -5, z: 0, hoehe: 2.8, r: 30 },
  { m: 'feuerstelle', x: 0, z: 2, groesse: 3.2 },
  { m: 'huette', x: -13, z: 10, groesse: 7, r: 70 },
  { m: 'vorratshaus', x: 12, z: 10, groesse: 6, r: -70 },
  { m: 'baumaterial', x: -9.5, z: -1, groesse: 3.4, r: 20 },
  { m: 'geruest', x: -11.5, z: 1.5, groesse: 5, r: 60 },   // Baustelle: die Schmiede wird gerade ausgebaut
  { m: 'truhe', x: 4.5, z: -6.5, groesse: 1.3, r: -20 },
  { m: 'werft', x: -14, z: 23, groesse: 16 },
  { m: 'fischerhuette', x: 13, z: 21, groesse: 9, r: 180 },
  { m: 'langschiff', x: 4, z: 31, groesse: 19, r: 90 },
  { m: 'tor', x: 0, z: -28, groesse: 10, r: 90 },
];
// Palisade: hinten und an den Seiten, zur See hin offen
for (let x = -24; x <= 24; x += 6.2) if (Math.abs(x) > 5) PLAN.push({ m: 'palisade', x, z: -28, groesse: 6.4 });
for (let z = -21.8; z <= 12; z += 6.2) { PLAN.push({ m: 'palisade', x: -27.5, z, groesse: 6.4, r: 90 }); PLAN.push({ m: 'palisade', x: 27.5, z, groesse: 6.4, r: 90 }); }
// Wald und Felsen außerhalb der Palisade, ein paar Bäume im Dorf
const BAUM = []; for (let i = 0; i < 26; i++) { const w = zufall() * Math.PI * 2, d = 33 + zufall() * 20, x = Math.cos(w) * d, z = Math.sin(w) * d * 0.9 - 8;
  if (z > KUESTE - 6) continue; BAUM.push({ m: 'kiefer', x, z, hoehe: 10 + zufall() * 5, r: zufall() * 360 }); }
BAUM.push({ m: 'kiefer', x: -22, z: 4, hoehe: 11, r: 10 }, { m: 'kiefer', x: 23, z: 3, hoehe: 12, r: 80 }, { m: 'kiefer', x: 8, z: -24, hoehe: 10, r: 200 });
PLAN.push(...BAUM, { m: 'felsen', x: 24, z: -25, groesse: 5, r: 30 }, { m: 'felsen', x: 31, z: -12, groesse: 4, r: 120 }, { m: 'felsen', x: -33, z: -22, groesse: 4.5, r: 210 },
  { m: 'felsen', x: -6, z: 19, groesse: 2.6, r: 80 });

// Tripo stellt Gebäude auf eine flache Erdplatte; ein paar Zentimeter tiefer verschwindet sie im Boden
const SENK = { schmiede: 0.12, trainingsplatz: 0.08, holzfaellerlager: 0.12, eisenmine: 0.12, huette: 0.12, vorratshaus: 0.1, geruest: 0.05, werft: 0.12, fischerhuette: 0.12,
  feuerstelle: 0.05, baumaterial: 0.06, runenstein: 0.06, tor: 0.1, palisade: 0.08, methalle: 0.05 };
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const vorlagen = {}, stand = { gebaeude: 0, dreiecke: 0, figuren: 0, fehlend: [], bereit: false, bilder: 0 };
async function lade(datei) { if (!vorlagen[datei]) vorlagen[datei] = loader.loadAsync(datei).catch(e => { stand.fehlend.push(datei); return null; }); return vorlagen[datei]; }
async function baueDorf() {
  await Promise.all([...new Set(PLAN.map(p => p.m))].map(m => lade(`modelle/dorf/${m}.glb`)));
  for (const p of PLAN) { const g = await lade(`modelle/dorf/${p.m}.glb`); if (!g) continue;
    const o = g.scene.clone(true), box = new THREE.Box3().setFromObject(o), gr = box.getSize(new THREE.Vector3());
    const s = p.hoehe ? p.hoehe / gr.y : p.groesse / Math.max(gr.x, gr.z); o.scale.setScalar(s);
    o.position.set(p.x, -(p.senk ?? SENK[p.m] ?? 0), p.z); o.rotation.y = (p.r ?? 0) * Math.PI / 180;   // Erdplatte unter dem Modell in den Boden
    o.traverse(k => { if (!k.isMesh) return; k.castShadow = true; k.receiveShadow = true; stand.dreiecke += k.geometry.index.count / 3; });
    scene.add(o); stand.gebaeude++; }
}

// ---------- Lagerfeuer: Flammen, Funken, Rauch, zuckendes Licht ----------
const FEUER = new THREE.Vector3(0, 0.35, 2);
const fleck = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), v = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  v.addColorStop(0, 'rgba(255,255,255,1)'); v.addColorStop(0.4, 'rgba(255,255,255,.55)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c); })();
const feuerLicht = new THREE.PointLight(0xff9a40, 60, 22, 1.6); feuerLicht.position.copy(FEUER).add(new THREE.Vector3(0, 1.2, 0)); feuerLicht.castShadow = false; scene.add(feuerLicht);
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
  for (const art of ['flamme', 'funke', 'rauch']) while (feuerTakt[art] >= 1) { feuerTakt[art] -= 1; teilchen(art); }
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
const WEGE = [
  [[0, -6], [-12, -3], [-16, -12], [-12, -3], [0, -6], [0, 9], [11, 18], [0, 9]],
  [[3, 6], [12, -1], [17, -12], [12, -1], [3, 6], [-10, 11], [-12, 20], [-10, 11]],
  [[-2, 12], [9, 9], [14, -6], [3, -9], [-11, -5], [-11, 8]],
];
const figuren = [];
async function baueFiguren() {
  const anf = await lade('modelle/anfuehrer-250k.glb'), kr = await lade('../modelle/krieger.glb'), sch = await lade('../modelle/schurkin.glb');
  const axt = await lade(WAFFEN.axtAnfuehrer.datei(STANDARD_FEINHEIT));
  const neu = (g, hoehe, ton) => { if (!g) return null; const m = kloneSkelett(g.scene), box = new THREE.Box3().setFromObject(m), h = box.max.y - box.min.y, grp = new THREE.Group();
    m.position.y = -box.min.y; const halter = new THREE.Group(); halter.add(m); halter.scale.setScalar(hoehe / h); grp.add(halter);
    m.traverse(o => { if (!o.isMesh) return; o.castShadow = true; o.frustumCulled = false; if (ton) { o.material = o.material.clone(); o.material.color?.multiply(new THREE.Color(ton)); } });
    const mixer = new THREE.AnimationMixer(m), akt = {}; for (const c of g.animations) akt[c.name] = mixer.clipAction(c); scene.add(grp);
    return { grp, m, mixer, akt, jetzt: null }; };
  const spiele = (f, n) => { const a = f.akt[n]; if (!a || f.jetzt === a) return; a.reset().play(); if (f.jetzt) a.crossFadeFrom(f.jetzt, 0.25, false); f.jetzt = a; };
  const a = neu(anf, 1.9); if (a && axt) haengeAn(a.m, axt.scene, WAFFEN.axtAnfuehrer, 1.9);
  const leute = [a, neu(kr, 1.8), neu(sch, 1.7, 0xdde8cc)];
  leute.forEach((f, i) => { if (!f) return; Object.assign(f, { weg: WEGE[i], ziel: 1, pause: 0, tempo: i === 0 ? 1.5 : 1.3, spiele });
    f.grp.position.set(...[WEGE[i][0][0], 0, WEGE[i][0][1]]); figuren.push(f); });
  // Baustelle: einer hämmert am Baumaterial
  const b = neu(kr, 1.8, 0xc8d4ff); if (b) { b.grp.position.set(-8.2, 0, -2.6); b.grp.rotation.y = -2.2; b.baut = true; b.spiele = spiele; figuren.push(b); }
  stand.figuren = figuren.length;
}
function zeigeFiguren(dt) {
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

// ---------- Kamera: wischen dreht, zwei Finger zoomen ----------
const kam = { dreh: +(Q.get('dreh') ?? 18) * Math.PI / 180, neigung: +(Q.get('neigung') ?? 38) * Math.PI / 180, abstand: +(Q.get('abstand') ?? 80), ziel: new THREE.Vector3(0, 0, -2) };
function setzeKamera() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  const d = kam.abstand * Math.max(1, Math.min(1.6, 0.9 / camera.aspect * 0.7));   // im Hochformat weiter weg, damit das Dorf in die Breite passt
  camera.position.set(kam.ziel.x + Math.sin(kam.dreh) * Math.cos(kam.neigung) * d, Math.sin(kam.neigung) * d, kam.ziel.z + Math.cos(kam.dreh) * Math.cos(kam.neigung) * d);
  camera.lookAt(kam.ziel); }
addEventListener('resize', setzeKamera);
const finger = new Map(); let pinch = 0;
canvas.addEventListener('pointerdown', e => { finger.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { canvas.setPointerCapture(e.pointerId); } catch (_) {} });
canvas.addEventListener('pointermove', e => { const f = finger.get(e.pointerId); if (!f) return;
  if (finger.size === 1) { kam.dreh -= (e.clientX - f.x) * 0.006; kam.neigung = Math.min(1.35, Math.max(0.3, kam.neigung + (e.clientY - f.y) * 0.004)); }
  f.x = e.clientX; f.y = e.clientY;
  if (finger.size === 2) { const [a, b] = [...finger.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) kam.abstand = Math.min(120, Math.max(18, kam.abstand * pinch / d)); pinch = d; }
  setzeKamera(); });
for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, e => { finger.delete(e.pointerId); pinch = 0; });
canvas.addEventListener('wheel', e => { kam.abstand = Math.min(120, Math.max(18, kam.abstand * (1 + e.deltaY * 0.001))); setzeKamera(); }, { passive: true });

// ---------- Gemälde: Bild des Users, darauf das Feuer als flackernde Funken ----------
// Datei und Lage des Feuers im Bild (Anteile von Breite und Höhe), sobald das Gemälde da ist
const GEMAELDE = { datei: null, feuer: [0.5, 0.56] };   // datei: 'bilder/dorf-gemaelde.webp', sobald es da ist
const anzeige = { art: Q.get('ansicht') === 'bild' ? 'bild' : '3d' };
function zeigeArt(art) { anzeige.art = art; for (const b of document.querySelectorAll('[data-art]')) b.classList.toggle('an', b.dataset.art === art);
  $('gemaelde').style.display = art === 'bild' ? 'block' : 'none'; $('hinweis').style.display = art === '3d' ? 'block' : 'none'; }
for (const b of document.querySelectorAll('[data-art]')) b.addEventListener('click', () => zeigeArt(b.dataset.art));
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
const uhr = new THREE.Clock(); let zeit = +(Q.get('zeit') || 0), mt = 0, mn = 0;
function bild() {
  requestAnimationFrame(bild); const dt = STILL ? 1 / 60 : Math.min(0.05, uhr.getDelta());
  if (anzeige.art === 'bild') { zeigeGemaeldeFeuer(dt); return; }   // im Gemälde ruht die 3D-Szene
  if (!STILL || zeit < 2) { zeit += dt; zeigeFeuer(dt, zeit); zeigeFiguren(STILL ? 0 : dt); }
  if (!STILL) { const p = wasserGeo.attributes.position; for (let i = 0; i < p.count; i++) p.array[i * 3 + 1] = wasserY[i * 3 + 1] + Math.sin(wasserY[i * 3] * 0.35 + zeit * 1.3) * 0.08 + Math.cos(wasserY[i * 3 + 2] * 0.5 + zeit) * 0.06; p.needsUpdate = true; }
  renderer.render(scene, camera);
  mt += dt; mn++; if (mt >= 1) { stand.bilder = Math.round(mn / mt); mt = 0; mn = 0;
    $('mess').textContent = `${stand.bilder} Bilder pro Sekunde · ${Math.round(renderer.info.render.triangles / 1000).toLocaleString('de')} Tsd. Flächen im Bild`; }
}
const VD = window.VD = { bereit: false, stand, kam, zeigeArt, info: () => ({ ...stand, art: anzeige.art, feuerTeile: teile.length, imBild: renderer.info.render.triangles }) };
setzeKamera(); zeigeArt(anzeige.art);
Promise.all([baueDorf(), baueFiguren()]).then(() => { $('lade').style.display = 'none'; VD.bereit = true; requestAnimationFrame(bild); });
