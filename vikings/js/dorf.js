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
import { WAFFEN, STANDARD_FEINHEIT, haengeAn } from './waffen.js';
import { mulberry32 } from './sim.js';
import { maskeAus, bodenMaterial, streue, wind, texturMB } from './boden.js';
import { DORF_GEBAEUDE, ROHSTOFFE, ROH_BILD, ROH_NAME, MAX_STUFE, neuerSpielstand, aktualisiere, sammle, kannVerbessern, verbessere, sofort, goldFuerSofort,
  kosten, lagerGrenze, eigenesLager, wirkung } from './wirtschaft.js';
import { TRUPPE } from './sim.js';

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

// ---------- Boden: Bilder des Users (Gemini) für Gras, Erde und Sand, gemischt über eine Maske ----------
// Die Maske ist im Code gemalt (rot = Erde von Dorfplatz und Wegen, grün = Sand, blau = Weg etwas dunkler). Jedes
// Bild wird zweimal in verschiedener Größe und leicht gedreht gelegt und über große, sanfte Flecken gemischt, damit
// man das Wiederholen nicht sieht. Außerhalb der Palisade steigt das Land zu leichten Hügeln an.
const B = 140, KUESTE = 24;   // Bodengröße, Strand beginnt bei z = KUESTE
const GRAFIK = (() => { const q = Q.get('grafik'); if (q === 'hoch' || q === 'sparsam') return q;
  try { const w = localStorage.getItem('vk_grafik'); if (w === 'hoch' || w === 'sparsam') return w; return localStorage.getItem('vk_grafikAuto') === 'sparsam' ? 'sparsam' : 'hoch'; } catch (_) { return 'hoch'; } })();
const stand = { gebaeude: 0, dreiecke: 0, figuren: 0, fehlend: [], bereit: false, bilder: 0, bodenBilder: 0, buesche: 0, blumen: 0, steine: 0, grafik: GRAFIK };
const glatt = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Höhe des Landes: im Dorf (x −28…28, z −29…Küste) flach, draußen sanft ansteigend, zum Strand hin wieder flach
function hoehe(x, z) {
  const dx = Math.max(Math.abs(x) - 28, 0), dz = Math.max(-29 - z, 0), d = Math.hypot(dx, dz);
  const t = glatt(2, 16, d) * (1 - glatt(KUESTE - 12, KUESTE - 3, z));
  return t * Math.max(0, 2.4 + 1.5 * Math.sin(x * 0.09 + 1.3) * Math.cos(z * 0.11) + 0.8 * Math.sin(x * 0.23 + z * 0.17 + 2));
}
function maleMaske() {
  const W = 1024, c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'), P = v => (v + B / 2) / B * W, M = m => m / B * W;
  g.fillStyle = '#000'; g.fillRect(0, 0, W, W); g.globalCompositeOperation = 'lighter';
  // Strand: weicher Übergang ab der Küste
  const s = g.createLinearGradient(0, P(KUESTE - 1.5), 0, P(KUESTE + 2.5)); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgb(0,255,0)'); g.fillStyle = s; g.fillRect(0, P(KUESTE - 1.5), W, W);
  // Dorfplatz und Wege aus festgetretener Erde, weiche Ränder: außen breit und blass, innen schmal und kräftig
  const erde = a => `rgba(255,0,0,${a})`, wegFarbe = a => `rgba(255,0,110,${a})`;
  for (const [f, a] of [[1.45, .3], [1.2, .45], [1, .9]]) { g.fillStyle = erde(a); g.beginPath(); g.ellipse(P(0), P(2), M(6.5 * f), M(5.5 * f), 0, 0, 7); g.fill(); }
  g.lineCap = 'round'; g.lineJoin = 'round';
  const weg = (b, ...pkt) => { for (const [f, a] of [[1.7, .25], [1.3, .4], [1, .8]]) { g.strokeStyle = wegFarbe(a); g.lineWidth = M(b * f); g.beginPath(); pkt.forEach(([x, z], i) => i ? g.lineTo(P(x), P(z)) : g.moveTo(P(x), P(z))); g.stroke(); } };
  weg(1.8, [0, 2], [0, -8]); weg(1.4, [0, 2], [-13, -3]); weg(1.4, [0, 2], [13, -3]); weg(1.3, [0, 2], [-12, 10]); weg(1.3, [0, 2], [11, 10]);
  weg(1.6, [0, 2], [0, 14], [-12, 21]); weg(1.5, [0, 14], [11, 20]); weg(1.3, [-13, -3], [-18, -13]); weg(1.3, [13, -3], [18, -14]); weg(1.8, [0, -8], [0, -27]);
  // festgetretene Flecken vor den Häusern
  for (const [x, z, r] of [[-15, -3, 4.5], [16, -3, 6], [-13, 10, 3.5], [12, 10, 3], [-10.5, 0.5, 3.2], [0, -8.5, 4], [-19, -16, 4.5], [19, -18, 4.5]])
    for (const [f, a] of [[1.4, .2], [1, .45]]) { g.fillStyle = erde(a); g.beginPath(); g.ellipse(P(x), P(z), M(r * f), M(r * 0.8 * f), 0.4, 0, 7); g.fill(); }
  return c;
}
const maske = maskeAus(maleMaske(), B, B), grund = maske.grund;
const { material: bodenMat, uniforms: bodenU } = bodenMaterial({ maske, blau: 'weg', nass: [KUESTE + 3, KUESTE + 7.5], stand });
const bodenGeo = new THREE.PlaneGeometry(B, B, 140, 140).rotateX(-Math.PI / 2);
{ const p = bodenGeo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hoehe(p.getX(i), p.getZ(i))); bodenGeo.computeVertexNormals(); }
const boden = new THREE.Mesh(bodenGeo, bodenMat); boden.receiveShadow = true; scene.add(boden);
// ---------- Grasbüschel, Blumen und Steine (js/boden.js) ----------
const frei = (() => {   // keine Büschel in Häusern, Bäumen oder der Palisade
  const flaechen = PLAN_FLAECHEN();
  return (x, z) => !flaechen.some(([fx, fz, r]) => (x - fx) ** 2 + (z - fz) ** 2 < r * r) && !(Math.abs(z + 28) < 1.3 && Math.abs(x) < 29) && !(Math.abs(Math.abs(x) - 27.5) < 1.3 && z > -29 && z < 13);
});
function streueDorf() {
  const sparsam = GRAFIK === 'sparsam', istFrei = frei();
  Object.assign(stand, streue(scene, { buesche: sparsam ? 3000 : 9000, blumen: sparsam ? 150 : 400, steine: sparsam ? 150 : 450,
    bereich: [-(B - 6) / 2, (B - 6) / 2, -(B - 6) / 2 - 4, (B - 6) / 2 - 4], istGras: (x, z) => grund(x, z) === 'gras' && istFrei(x, z), hoehe }));
}
const wasserGeo = new THREE.PlaneGeometry(B, 60, 80, 30).rotateX(-Math.PI / 2);
const wasser = new THREE.Mesh(wasserGeo, new THREE.MeshStandardMaterial({ color: 0x2f5f74, roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.92 }));
wasser.position.set(0, 0.25, KUESTE + 8 + 30); wasser.receiveShadow = true; scene.add(wasser);
const wasserY = wasserGeo.attributes.position.array.slice();

// ---------- Gebäude und Kulisse aus den Modellen des Users ----------
// groesse: längste waagerechte Seite in Metern (oder hoehe: Höhe in Metern), r: Drehung um y in Grad
const PLAN = [
  // geb: Gebäude des eigenen Dorfs (js/wirtschaft.js), antippbar und verbesserbar
  // Langhaus: je Stufe ein eigenes Tripo-Modell (vom User am 1.12. so entschieden: schlichtes Langhaus → S.1 → S.2).
  // Die Methalle stand bis dahin hier; sie wird später ein eigenes Gebäude. r: Drehung, damit die Tür nach vorn zeigt.
  { m: 'langhaus', x: 0, z: -15, groesse: 14, geb: 'langhaus', stufen: [{ m: 'langhaus', groesse: 14, r: 0 }, { m: 'langhaus-s2', groesse: 16, r: 90 }, { m: 'langhaus-s3', groesse: 21, r: 90 }] },
  { m: 'schmiede', x: -15, z: -3, groesse: 8.5, r: 60, geb: 'schmiede' },
  { m: 'trainingsplatz', x: 16, z: -3, groesse: 13, r: -20, geb: 'trainingsplatz' },
  { m: 'holzfaellerlager', x: -19, z: -16, groesse: 10, r: 40, geb: 'holzfaeller' },
  { m: 'eisenmine', x: 19, z: -18, groesse: 10, r: -40, geb: 'eisenmine' },
  { m: 'runenstein', x: -5, z: 0, hoehe: 2.8, r: 30 },
  { m: 'feuerstelle', x: 0, z: 2, groesse: 3.2 },
  { m: 'huette', x: -13, z: 10, groesse: 7, r: 70 },
  { m: 'vorratshaus', x: 12, z: 10, groesse: 6, r: -70, geb: 'vorratshaus' },
  { m: 'baumaterial', x: -9.5, z: -1, groesse: 3.4, r: 20 },
  { m: 'truhe', x: 4.5, z: -6.5, groesse: 1.3, r: -20 },
  { m: 'werft', x: -14, z: 23, groesse: 16, geb: 'werft' },
  { m: 'fischerhuette', x: 13, z: 21, groesse: 9, r: 180 },
  { m: 'langschiff', x: 4, z: 31, groesse: 19, r: 90 },
  { m: 'tor', x: 0, z: -28, groesse: 10, r: 90 },
];
// Lehmgrube: noch kein Tripo-Modell (Prompts S.5–S.7 in FIGUREN.md), bis dahin eine Grube aus Grundformen
const LEHMGRUBE = { x: -21.5, z: 6, groesse: 6 };
// Palisade: hinten und an den Seiten, zur See hin offen
// Wachtürme an den hinteren Ecken (seit 1.12.), ein verbesserbares Gebäude aus zwei Stücken: Modelle des Users (Wachturm, S.16, S.17)
const TURM = [{ m: 'wachturm', hoehe: 9 }, { m: 'wachturm-s2', hoehe: 9.5 }, { m: 'wachturm-s3', hoehe: 11 }];
for (const x of [-23.5, 23.5]) PLAN.push({ m: 'wachturm', x, z: -24.5, hoehe: 9, r: x < 0 ? 30 : -30, geb: 'wachturm', stufen: TURM.map(t => ({ ...t, r: x < 0 ? 30 : -30 })) });
// seit 1.12. ein verbesserbares Gebäude: je Stufe ein eigenes Modell des Users (S.18, S.19), alle Stücke wechseln zusammen
const PAL = r => [{ m: 'palisade', groesse: 6.4, r }, { m: 'palisade-s2', groesse: 6.4, r }, { m: 'palisade-s3', groesse: 6.4, r }];
for (let x = -24; x <= 24; x += 6.2) if (Math.abs(x) > 5) PLAN.push({ m: 'palisade', x, z: -28, groesse: 6.4, geb: 'palisade', stufen: PAL(0) });
for (let z = -21.8; z <= 12; z += 6.2) { PLAN.push({ m: 'palisade', x: -27.5, z, groesse: 6.4, r: 90, geb: 'palisade', stufen: PAL(90) }); PLAN.push({ m: 'palisade', x: 27.5, z, groesse: 6.4, r: 90, geb: 'palisade', stufen: PAL(90) }); }
// Wald und Felsen außerhalb der Palisade, ein paar Bäume im Dorf
const BAUM = []; for (let i = 0; i < 26; i++) { const w = zufall() * Math.PI * 2, d = 33 + zufall() * 20, x = Math.cos(w) * d, z = Math.sin(w) * d * 0.9 - 8;
  if (z > KUESTE - 6) continue; BAUM.push({ m: 'kiefer', x, z, hoehe: 10 + zufall() * 5, r: zufall() * 360 }); }
BAUM.push({ m: 'kiefer', x: -22, z: 4, hoehe: 11, r: 10 }, { m: 'kiefer', x: 23, z: 3, hoehe: 12, r: 80 }, { m: 'kiefer', x: 8, z: -24, hoehe: 10, r: 200 });
PLAN.push(...BAUM, { m: 'felsen', x: 24, z: -25, groesse: 5, r: 30 }, { m: 'felsen', x: 31, z: -12, groesse: 4, r: 120 }, { m: 'felsen', x: -33, z: -22, groesse: 4.5, r: 210 },
  { m: 'felsen', x: -6, z: 19, groesse: 2.6, r: 80 });

// Grundflächen für das Gras (Mitte und Halbmesser): keine Büschel in Häusern und Bäumen
function PLAN_FLAECHEN() { return [[LEHMGRUBE.x, LEHMGRUBE.z, 4.5], ...PLAN.filter(p => p.m !== 'palisade').map(p => [p.x, p.z, p.m === 'kiefer' ? 1.2 : p.m === 'felsen' ? p.groesse * 0.5 : (p.groesse ?? 2) * 0.55])]; }

// Tripo stellt Gebäude auf eine flache Erdplatte; ein paar Zentimeter tiefer verschwindet sie im Boden
const SENK = { schmiede: 0.12, trainingsplatz: 0.08, holzfaellerlager: 0.12, eisenmine: 0.12, huette: 0.12, vorratshaus: 0.1, geruest: 0.05, werft: 0.12, fischerhuette: 0.12,
  feuerstelle: 0.05, baumaterial: 0.06, runenstein: 0.06, tor: 0.1, palisade: 0.08, wachturm: 0.05, 'wachturm-s2': 0.08, 'wachturm-s3': 0.08, 'palisade-s2': 0.1, 'palisade-s3': 0.1, methalle: 0.05, langhaus: 0.06, 'langhaus-s2': 0.06, 'langhaus-s3': 0.06 };
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const vorlagen = {};
async function lade(datei) { if (!vorlagen[datei]) vorlagen[datei] = loader.loadAsync(datei).catch(e => { stand.fehlend.push(datei); return null; }); return vorlagen[datei]; }
async function baueDorf() {
  await Promise.all([...new Set(PLAN.flatMap(p => [p.m, ...(p.stufen ?? []).map(st => st.m)]))].map(m => lade(`modelle/dorf/${m}.glb`)));
  for (const p0 of PLAN) for (const [si, st] of (p0.stufen ?? [null]).entries()) { const p = st ? { ...p0, ...st } : p0; const g = await lade(`modelle/dorf/${p.m}.glb`); if (!g) continue;
    const o = g.scene.clone(true), box = new THREE.Box3().setFromObject(o), gr = box.getSize(new THREE.Vector3());
    const s = p.hoehe ? p.hoehe / gr.y : p.groesse / Math.max(gr.x, gr.z); o.scale.setScalar(s);
    const tief = Math.min(...[[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].map(([a, b]) => hoehe(p.x + a, p.z + b)));   // am Hang: tiefste Stelle, damit nichts schwebt
    o.position.set(p.x, tief - (p.senk ?? SENK[p.m] ?? 0), p.z); o.rotation.y = (p.r ?? 0) * Math.PI / 180;   // Erdplatte unter dem Modell in den Boden
    o.traverse(k => { if (!k.isMesh) return; k.castShadow = true; k.receiveShadow = true; stand.dreiecke += k.geometry.index.count / 3; });
    scene.add(o); stand.gebaeude++;
    // je Stufe ein Modell; ein Gebäude kann aus mehreren Stücken bestehen (Palisade), alle wechseln zusammen
    if (p.geb && st) { o.userData.geb = p.geb; const w = bauwerk[p.geb] ??= { stufen: [], teile: [], p: p0 }; w.teile.push({ o, stufe: si + 1 });
      w.stufen[si + 1] ??= { o, hoehe: gr.y * s, y: o.position.y }; Object.assign(w, { o: w.o ?? o, s: 1, y: w.y ?? o.position.y }); }
    else if (p.geb) { o.userData.geb = p.geb; bauwerk[p.geb] = { o, s, p, y: o.position.y, hoehe: gr.y * s }; } }
  baueLehmgrube(); zeigeStufen();
}
const bauwerk = {};   // je Gebäude des Dorfs: Modell, Grund-Maßstab, Lage
function baueLehmgrube() {
  const g = new THREE.Group(), { x, z, groesse } = LEHMGRUBE, lehm = new THREE.MeshStandardMaterial({ color: 0x8a5a3a, roughness: 1 }), holz = new THREE.MeshStandardMaterial({ color: 0x6a4a2e, roughness: 0.95 });
  const grube = new THREE.Mesh(new THREE.CylinderGeometry(groesse * 0.42, groesse * 0.32, 0.5, 18), new THREE.MeshStandardMaterial({ color: 0x5c3b26, roughness: 1 })); grube.position.y = -0.18;
  const haufen = new THREE.Mesh(new THREE.SphereGeometry(1.1, 14, 10).scale(1.3, 0.55, 1), lehm); haufen.position.set(groesse * 0.45, 0.2, -groesse * 0.2);
  g.add(grube, haufen);
  for (const [a, b, w] of [[1, 0, 0], [-1, 0, 0], [0, 1, Math.PI / 2], [0, -1, Math.PI / 2]]) { const balken = new THREE.Mesh(new THREE.BoxGeometry(groesse * 0.8, 0.18, 0.22), holz); balken.position.set(a * groesse * 0.4, 0.1, b * groesse * 0.4); balken.rotation.y = w; g.add(balken); }
  for (let i = 0; i < 3; i++) { const eimer = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.35, 10), holz); eimer.position.set(-groesse * 0.5 - i * 0.5, 0.17, groesse * 0.3); g.add(eimer); }
  g.traverse(k => { if (k.isMesh) { k.castShadow = true; k.receiveShadow = true; } });
  g.position.set(x, hoehe(x, z), z); g.userData.geb = 'lehmgrube'; scene.add(g); bauwerk.lehmgrube = { o: g, s: 1, p: LEHMGRUBE, y: g.position.y, hoehe: 1.5 };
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
  // Im Dorf sind die Figuren klein: ihre Bilder auf höchstens 1024 Punkte verkleinern (spart über 100 MB Grafikspeicher)
  for (const g of [anf, axt]) g?.scene.traverse(o => { if (o.isMesh) for (const k in o.material) { const t = o.material[k]; if (t?.isTexture) verkleinere(t, 1024); } });
  const a = neu(anf, 1.9); if (a && axt) haengeAn(a.m, axt.scene, WAFFEN.axtAnfuehrer, 1.9);
  const leute = [a, neu(kr, 1.8), neu(sch, 1.7, 0xdde8cc)];
  leute.forEach((f, i) => { if (!f) return; Object.assign(f, { weg: WEGE[i], ziel: 1, pause: 0, tempo: i === 0 ? 1.5 : 1.3, spiele });
    f.grp.position.set(...[WEGE[i][0][0], 0, WEGE[i][0][1]]); figuren.push(f); });
  // Baustelle: einer hämmert am Baumaterial
  const b = neu(kr, 1.8, 0xc8d4ff); if (b) { b.grp.position.set(-8.2, 0, -2.6); b.grp.rotation.y = -2.2; b.baut = true; b.spiele = spiele; figuren.push(b); }
  stand.figuren = figuren.length;
}
function verkleinere(t, max) { const i = t.image; if (!i?.width || i.width <= max || t.userData.klein) return;
  const c = document.createElement('canvas'), f = max / Math.max(i.width, i.height); c.width = Math.round(i.width * f); c.height = Math.round(i.height * f);
  c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); i.close?.(); t.image = c; t.userData.klein = true; t.needsUpdate = true; }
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
canvas.addEventListener('pointerdown', e => { finger.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }); try { canvas.setPointerCapture(e.pointerId); } catch (_) {} });
canvas.addEventListener('pointermove', e => { const f = finger.get(e.pointerId); if (!f) return;
  if (finger.size === 1) { kam.dreh -= (e.clientX - f.x) * 0.006; kam.neigung = Math.min(1.35, Math.max(0.3, kam.neigung + (e.clientY - f.y) * 0.004)); }
  f.x = e.clientX; f.y = e.clientY;
  if (finger.size === 2) { const [a, b] = [...finger.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) kam.abstand = Math.min(120, Math.max(18, kam.abstand * pinch / d)); pinch = d; }
  setzeKamera(); });
for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, e => { const f = finger.get(e.pointerId);
  if (t === 'pointerup' && f && finger.size === 1 && Math.hypot(e.clientX - f.x0, e.clientY - f.y0) < 10) tippe(e.clientX, e.clientY);
  finger.delete(e.pointerId); pinch = 0; });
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
// ===================== Eigenes Dorf: Spielstand, Bauen, Sammeln =====================
let versatz = 0;                                   // Tests spulen die Zeit vor (VD.spule)
const jetzt = () => Date.now() + versatz;
const speicher = { lies() { if (Q.has('neu')) return null; try { const t = localStorage.getItem('vk_dorf'); return t ? JSON.parse(t) : null; } catch (e) { return null; } },
  schreib() { try { // war inzwischen ein Raubzug (anderer Tab), erst dessen Beute übernehmen, nicht überschreiben
      const t = localStorage.getItem('vk_dorf'), da = t ? JSON.parse(t) : null; if (da && da.raubzuege > dorf.raubzuege) Object.assign(dorf, da);
      localStorage.setItem('vk_dorf', JSON.stringify(dorf)); } catch (e) {} } };
const dorf = speicher.lies() ?? neuerSpielstand(jetzt());
for (const k of Object.keys(DORF_GEBAEUDE)) dorf.stufe[k] ??= 1;   // ältere Spielstände: neue Gebäude ergänzen
aktualisiere(dorf, jetzt()); speicher.schreib();
addEventListener('pageshow', () => { speicher.schreib(); zeigeRoh(); });   // zurück aus dem Raubzug: Beute anzeigen
const zahl = n => Math.floor(n).toLocaleString('de');
function zeigeRoh() {
  $('roh').innerHTML = ROHSTOFFE.map(r => { const g = lagerGrenze(dorf, r), v = dorf.roh[r] >= g;
    return `<span class="${v ? 'voll' : ''}" data-roh="${r}">${ROH_BILD[r]} ${zahl(dorf.roh[r])}<small> / ${zahl(g)}</small></span>`; }).join('');
  const b = dorf.bau; $('baut').style.display = b ? 'block' : 'none';
  if (b) { const rest = Math.max(0, Math.ceil((b.bis - jetzt()) / 1000)); $('baut').textContent = `🔨 ${DORF_GEBAEUDE[b.geb].name} → Stufe ${b.stufe}: ${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')}`; }
}
// Schild über einem Gebäude (Stufe, Sammeln); als Canvas-Bild, das immer zur Kamera schaut
function schild(text, farbe = '#ffd27a') {
  const c = document.createElement('canvas'); c.width = 256; c.height = 72; const g = c.getContext('2d');
  g.fillStyle = 'rgba(14,22,30,.85)'; g.beginPath(); g.roundRect(4, 4, 248, 64, 32); g.fill(); g.strokeStyle = farbe; g.lineWidth = 4; g.stroke();
  g.fillStyle = '#fff'; g.font = '800 34px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 38);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); sp.scale.set(8, 2.25, 1); sp.renderOrder = 10; return sp;
}
const schilder = {}, geruest = { o: null };
function zeigeStufen() {
  for (const [geb, w] of Object.entries(bauwerk)) {
    const st = dorf.stufe[geb]; let f = [1, 1, 1.12, 1.25][st];   // höhere Stufe: bis die Tripo-Modelle da sind, etwas größer
    if (w.stufen) { f = 1; const da = w.stufen[st] ? st : 1; for (const t of w.teile) t.o.visible = t.stufe === da; const m = w.stufen[da]; w.o = m.o; w.hoehe = m.hoehe; w.y = m.y; }   // eigenes Modell je Stufe
    else if (geb !== 'lehmgrube') w.o.scale.setScalar(w.s * f); else w.o.scale.setScalar(f);
    const hoch = w.hoehe * f + 1.6;
    // Stufe und Sammeln als Schild
    const prod = DORF_GEBAEUDE[geb].prod, bereit = prod ? Math.floor(dorf.voll[geb]) : 0;
    const text = prod && bereit >= 10 ? `${ROH_BILD[prod]} ${zahl(bereit)}` : st > 1 ? `Stufe ${st}` : '';
    const alt = schilder[geb]; if (alt && alt.userData.text === text) continue;
    if (alt) { scene.remove(alt); alt.material.map.dispose(); alt.material.dispose(); delete schilder[geb]; }
    if (!text) continue;
    const sp = schild(text, prod && bereit >= 10 ? '#9be37a' : '#ffd27a'); sp.userData = { text, geb }; sp.position.set(w.p.x, w.y + hoch, w.p.z); scene.add(sp); schilder[geb] = sp; }
  // Baustelle: das Gerüst steht neben dem Gebäude, das gerade verbessert wird
  const b = dorf.bau, gv = vorlagen['modelle/dorf/geruest.glb'];
  if (b && !geruest.o && gv) { gv.then(g => { if (!g || geruest.o || !dorf.bau) return; const w = bauwerk[dorf.bau.geb], o = g.scene.clone(true), box = new THREE.Box3().setFromObject(o), gr = box.getSize(new THREE.Vector3());
      o.scale.setScalar(5 / Math.max(gr.x, gr.z)); const r = (w.p.groesse ?? 6) * 0.55; o.position.set(w.p.x + r, w.y, w.p.z + r * 0.6); o.traverse(k => { if (k.isMesh) k.castShadow = true; }); scene.add(o); geruest.o = o; }); }
  if (!b && geruest.o) { scene.remove(geruest.o); geruest.o = null; }
}
lade('modelle/dorf/geruest.glb');
// Fenster eines Gebäudes
let offen = null;
function zeigeFenster(geb) {
  offen = geb; const g = DORF_GEBAEUDE[geb], st = dorf.stufe[geb], ziel = st + 1, k = kosten(geb, ziel), kann = kannVerbessern(dorf, geb), b = dorf.bau;
  const grundTruppe = Object.values(TRUPPE).reduce((a, c) => a + c, 0);
  let h = `<h2>${g.name}</h2><div class="stufe">Stufe ${st} von ${MAX_STUFE}</div><p>${g.was}</p><p><b>Jetzt:</b> ${wirkung(geb, st, grundTruppe)}</p>`;
  if (g.prod) h += `<p><b>Bereit zum Einsammeln:</b> ${zahl(dorf.voll[geb])} ${ROH_NAME[g.prod]} (Platz im Gebäude: ${zahl(eigenesLager(dorf, geb))})</p>`;
  if (b && b.geb === geb) { const rest = Math.max(0, Math.ceil((b.bis - jetzt()) / 60000)); h += `<p><b>Wird verbessert auf Stufe ${b.stufe}</b>, noch etwa ${rest} Minute${rest === 1 ? '' : 'n'}.</p>`; }
  else if (k) { h += `<p><b>Stufe ${ziel}:</b> ${wirkung(geb, ziel, grundTruppe)} · Bauzeit ${g.zeit[ziel]} Minuten</p><div class="kosten">` +
      ROHSTOFFE.filter(r => k[r]).map(r => `<span class="${dorf.roh[r] < k[r] ? 'fehlt' : ''}">${ROH_BILD[r]} ${zahl(k[r])}</span>`).join('') + '</div>';
    if (!kann.ok) h += `<div class="grund">${kann.grund}</div>`; }
  h += '<div class="knoepfe">';
  if (g.prod) h += `<button id="fSammeln" ${dorf.voll[geb] < 1 ? 'disabled' : ''}>Einsammeln</button>`;
  if (b && b.geb === geb) h += `<button id="fSofort" ${dorf.roh.gold < goldFuerSofort(dorf, jetzt()) ? 'disabled' : ''}>Sofort fertig (${goldFuerSofort(dorf, jetzt())} 🪙)</button>`;
  else if (k) h += `<button id="fBauen" ${kann.ok ? '' : 'disabled'}>Verbessern</button>`;
  h += '<button class="zwei" id="fZu">Schließen</button></div>';
  // nur neu aufbauen, wenn sich etwas geändert hat (sonst geht ein Tipp auf einen Knopf ins Leere)
  if ($('fensterInhalt').dataset.html === h && $('fenster').classList.contains('an')) return;
  $('fensterInhalt').dataset.html = h; $('fensterInhalt').innerHTML = h; $('fenster').classList.add('an');
  $('fZu').onclick = schliesse;
  if ($('fSammeln')) $('fSammeln').onclick = () => { aktualisiere(dorf, jetzt()); sammle(dorf, geb); speicher.schreib(); zeigeRoh(); zeigeStufen(); zeigeFenster(geb); };
  if ($('fBauen')) $('fBauen').onclick = () => { if (verbessere(dorf, geb, jetzt())) { speicher.schreib(); zeigeRoh(); zeigeStufen(); zeigeFenster(geb); } };
  if ($('fSofort')) $('fSofort').onclick = () => { if (sofort(dorf, jetzt())) { speicher.schreib(); zeigeRoh(); zeigeStufen(); zeigeFenster(geb); } };
}
function schliesse() { offen = null; $('fenster').classList.remove('an'); }
$('fenster').addEventListener('click', e => { if (e.target.id === 'fenster') schliesse(); });
// Tipp auf ein Gebäude (oder sein Schild) öffnet sein Fenster
const strahl = new THREE.Raycaster(), _m = new THREE.Vector2();
function tippe(cx, cy) {
  if (anzeige.art !== '3d') return;
  _m.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); strahl.setFromCamera(_m, camera);
  const ziele = [...Object.values(bauwerk).flatMap(w => w.teile ? w.teile.map(t => t.o) : [w.o]).filter(o => o.visible), ...Object.values(schilder)];
  for (const t of strahl.intersectObjects(ziele, true)) { let o = t.object; while (o && !o.userData.geb) o = o.parent; if (o) { zeigeFenster(o.userData.geb); return o.userData.geb; } }
  return null;
}
let gespeichert = 0;
function wirtschaftTakt() {   // jede Sekunde: sammeln, Bau fertig?, Anzeige
  aktualisiere(dorf, jetzt());
  zeigeStufen();
  zeigeRoh(); if (offen) zeigeFenster(offen);
  if (++gespeichert % 5 === 0) speicher.schreib();
}
setInterval(wirtschaftTakt, 1000); zeigeRoh();

const uhr = new THREE.Clock(); let zeit = +(Q.get('zeit') || 0), mt = 0, mn = 0;
function bild() {
  requestAnimationFrame(bild); const dt = STILL ? 1 / 60 : Math.min(0.05, uhr.getDelta());
  if (anzeige.art === 'bild') { zeigeGemaeldeFeuer(dt); return; }   // im Gemälde ruht die 3D-Szene
  if (!STILL || zeit < 2) { zeit += dt; zeigeFeuer(dt, zeit); zeigeFiguren(STILL ? 0 : dt); }
  wind.value = STILL ? 0.8 : zeit;
  if (!STILL) { const p = wasserGeo.attributes.position; for (let i = 0; i < p.count; i++) p.array[i * 3 + 1] = wasserY[i * 3 + 1] + Math.sin(wasserY[i * 3] * 0.35 + zeit * 1.3) * 0.08 + Math.cos(wasserY[i * 3 + 2] * 0.5 + zeit) * 0.06; p.needsUpdate = true; }
  renderer.render(scene, camera);
  mt += dt; mn++; if (mt >= 1) { stand.bilder = Math.round(mn / mt); mt = 0; mn = 0;
    $('mess').textContent = `${stand.bilder} Bilder pro Sekunde · ${Math.round(renderer.info.render.triangles / 1000).toLocaleString('de')} Tsd. Flächen im Bild`; }
}
const VD = window.VD = { bereit: false, stand, kam, zeigeArt, dorf, tippe, zeigeFenster, bauwerk, weltZuBild: (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(camera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; },
  spule(ms) { versatz += ms; wirtschaftTakt(); }, info: () => ({ ...stand, texturMB: texturMB(scene, Object.values(bodenU).map(u => u.value)), art: anzeige.art, feuerTeile: teile.length, imBild: renderer.info.render.triangles }) };
streueDorf(); setzeKamera(); zeigeArt(anzeige.art);
Promise.all([baueDorf(), baueFiguren()]).then(() => { $('lade').style.display = 'none'; VD.bereit = true; requestAnimationFrame(bild); });
