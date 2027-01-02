// Vikings – Bild, Ton und Bedienung des Probekampfs. Die Regeln stehen in sim.js.
// Fast alles Sichtbare ist Platzhalter: Häuser aus Klötzen (der Boden kommt seit 30.11. aus Bildern des Users), Krieger aus freien Figuren (../modelle).
// Der Anführer ist die erste eigene Figur des Users (modelle/anfuehrer-*.glb).
// Zugriff für Tests: window.VK
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as kloneSkelett } from 'three/addons/utils/SkeletonUtils.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { umgebung } from './licht.js';
import { entsperren, spiele as klang, musik, setzeMusik, setzeGeraeusch, musikAn, geraeuschAn, tonInfo } from './ton.js';
import { tempoRegler } from './tempo.js';
import { vibriere } from './vibration.js';
import { STIL, STILE, waehleStil, wendeStilAn, stilFuer } from './stil.js';
import { WAFFEN, WAFFEN_FEINHEIT, STANDARD_FEINHEIT, haengeAn } from './waffen.js';
import { macheTier } from './tierbewegung.js';
import { maskeAus, bodenMaterial, streue, wind, texturMB } from './boden.js';
import { alsZiel, angriffsOrt, MASS } from './ziel.js';
import * as konto from './konto.js';
import * as server from './server.js';
import { naechsterTipp } from './einfuehrung.js';
import { tippAnzeige } from './tipp.js';
import { mitWiederholung, zeigeFehlt, keinMetall } from './nachladen.js';
import { BAUARTEN, laengsteSeite, modellStufe } from './dorfplan.js';
import { neuerServer, ersterRaubzug } from './mehr.js';
import { KRAFT as KRAFT_REGEL, ZAUBER } from './sim.js';
const KRAFT_NAME = Object.fromEntries(Object.entries(KRAFT_REGEL).map(([k, v]) => [k, v.name]));
import { kampfkraft, ROH_BILD, rohBild, ROH_NAME, bonus as dorfBonus, truppeMit, aufstellung, bereiteTruppe, fehlende, stelleAuf, freieKrieger, plaetze, kriegerAb, aktualisiere, verbucheBeute, mehrBeute, meldeRaubzug, ergaenze, raubzugFrei, schlachtLohn, meldeSchlacht, schlachtRunen, schlachtFrei, dorfFrei } from './wirtschaft.js';
import { staerkerDorf, staerkereSchlacht, DT, K, EINHEITEN, BAUTEN, BEUTE, KARTEN, TRUPPE, plaetzeVon, Raubzug, botEingaben, beispielDorf, mulberry32, DOERFER, dorfNr, dorfVorher, KAPITEL, kapitelVon, Feldschlacht, SCHLACHTEN, schlachtNr, heerVon, botSchlacht } from './sim.js';
import { zeigeKarten, zeigeNachschub, kriegerBild } from './truppe.js';
import { lookVon, faerbeFigur, faerbeWaffe } from './stufenlook.js';
import { T, TF, uebersetzeSeite } from './sprache.js';
uebersetzeSeite();   // feste Texte aus index.html

const Q = new URLSearchParams(location.search), $ = id => document.getElementById(id);
// Bild seit 30.11. (vom User übernommen): schräge Kamera, größere Häuser, Kleinkram aus seinen Modellen, wärmeres Licht.
const PROBE = true;
// Welches Dorf der Karte (seit 5.12.): ?dorf=<1…12>, ohne Zahl Dorf 1 (bis dahin hieß ?dorf nur „mit dem eigenen Dorf“)
const DORF_NR = Math.max(1, Math.min(DOERFER.length, Math.round(+Q.get('dorf')) || 1));
// Überfall auf ein Spieler-Dorf (seit 6.12., js/ziel.js): ?ziel=probe nimmt das eigene Dorf als Ziel (Probe-Überfall,
// nichts wird verbucht), ?ziel=gegner den Gegner, den das Dorf über „Gegner suchen“ gefunden hat (localStorage vk_gegner;
// das Ergebnis geht an supabase/ueberfall.sql). Ohne Daten bleibt es bei den festen Dörfern.
const liesJson = k => { try { const t = localStorage.getItem(k); return t ? JSON.parse(t) : null; } catch (e) { return null; } };
const GEGNER = Q.get('ziel') === 'gegner' ? liesJson('vk_gegner') : null;
// Wiederholung (seit Regeln 12): ?wdh spielt einen Überfall auf das eigene Dorf nach, so wie der Angreifer ihn geführt hat (localStorage vk_wdh,
// vom Dorf hingelegt: { seed, eingaben, kampf: { ziel, truppe, bonus }, name }). Nichts wird verbucht.
const WDH = (w => w?.kampf?.ziel?.dorf?.orte && Array.isArray(w.eingaben) ? w : null)(Q.has('wdh') ? liesJson('vk_wdh') : null);
const ZIEL_STAND = WDH ? { ...WDH.kampf.ziel.dorf, roh: WDH.kampf.ziel.lager ?? {} } : GEGNER?.dorf?.orte ? { ...GEGNER.dorf, roh: GEGNER.lager ?? {} } : Q.get('ziel') === 'probe' ? (s => s && ergaenze(s))(liesJson('vk_dorf')) : null;
const SPIELER = !!ZIEL_STAND, PROBE_UEBERFALL = SPIELER && !GEGNER;
// Feldschlacht (seit 8.12.): ?schlacht=<1…10>, offenes Feld ohne Dorf, der Gegner schickt sein Heer (js/sim.js Feldschlacht)
const SCHLACHT = !SPIELER && Q.has('schlacht') ? schlachtNr(Math.round(+Q.get('schlacht')) || 1) : null;
// Schnee: Schlachten im Schnee und seit 9.12. die Dörfer von Kapitel 2 („Eisküste“, js/sim.js DOERFER gelaende)
const SCHNEE = (SCHLACHT ? SCHLACHT.gelaende : !SPIELER && DOERFER[DORF_NR - 1]?.gelaende) === 'schnee';
const LICHT = SCHLACHT ? SCHLACHT.licht : !SPIELER ? DOERFER[DORF_NR - 1]?.licht : undefined;   // Kapitel 3 (seit 10.12.): auch Dörfer mit eigenem Licht
const dorfSpeicher = { lies() { if ((Q.has('auto') && !Q.has('dorf') && !GEGNER) || Q.has('neu')) return null; const d = server.liesStand(); return d ? ergaenze(d) : null; } };
// Kampfkraft des eigenen Dorfs (seit 22.12.): ab Stufe 4 wachsen Dörfer und Schlachten der Karte mit; im Kampf gilt der Wert vom Server
// Der allererste Raubzug (seit Regeln 12) geht auch ohne Vorratshaus: nur Dorf 1, nur wenn der Server die neuen Regeln schon hat
const kampfFrei = d => raubzugFrei(d) || (!SPIELER && !SCHLACHT && DORF_NR === 1 && neuerServer(d) && ersterRaubzug(d));
let KRAFT = (() => { const s = dorfSpeicher.lies(); return s && kampfFrei(s) ? kampfkraft(s) : 3; })();
let WEHR_AN = true;   // seit 26.12.: Verteidigungen auf der Karte; im Kampf gilt, was der Server gemeldet hat (alter Server: ohne)
let ZIEL_SERVER = null;   // seit 10.12.: Dorf und Lager des Gegners, wie der Server sie bei kampfStart festgelegt hat
const neuesFeind = () => SCHLACHT ? { name: SCHLACHT.name, bauten: [], wachen: [], deko: [], mauer: null, mauerStufe: 1, turmStufe: 1, faktor: 1, plan: 'normal' }
  : ZIEL_SERVER ? alsZiel({ ...ZIEL_SERVER.dorf, roh: ZIEL_SERVER.lager ?? {} }, GEGNER?.name ?? T('Fremdes Dorf')) : SPIELER ? alsZiel(ZIEL_STAND, GEGNER ? GEGNER.name : T('Dein Dorf')) : staerkerDorf(dorfNr(DORF_NR, WEHR_AN), KRAFT);
const neuerKampf = (seed, truppe = TRUPPE, b = null) => SCHLACHT ? new Feldschlacht(seed, staerkereSchlacht(SCHLACHT, KRAFT), truppe, b) : new Raubzug(seed, neuesFeind(), truppe, b);
const FEIND = neuesFeind(), MAUER = SPIELER ? FEIND.mauer : beispielDorf().mauer;   // Feldschlacht: MAUER bleibt nur für Bildteile, die es dort nicht gibt
// Name des Ziels zum Anzeigen: feste Dörfer und Schlachten aus sim.js übersetzt, Spieler-Namen roh (Ersatznamen sind schon mit T übersetzt)
const feindName = () => SPIELER ? FEIND.name : TF(FEIND.name);
// Querformat (seit 1.12.), die Karten mit den Kriegern unten (vom User so gewählt)
document.body.dataset.karten = 'unten';
const hochkant = () => innerHeight > innerWidth;   // dann deckt „Bitte drehen“ das Spiel ab   // Palisade um das Dorf (seit 1.12. echte Mauer, Angriff von allen Seiten)
const lerp = (a, b, t) => a + (b - a) * t, klemme = (v, a, b) => Math.min(b, Math.max(a, v));
const HX = (FEIND.feld?.b ?? K.BREITE) / 2, HZ = (FEIND.feld?.t ?? K.TIEFE) / 2, STRAND_Z = HZ - K.STRAND;
const speicher = {
  lies: (k, d) => { try { const v = localStorage.getItem('vk_' + k); return v === null ? d : v; } catch (e) { return d; } },
  schreib: (k, v) => { try { localStorage.setItem('vk_' + k, v); } catch (e) {} },
};
const stand = { get ton() { return musikAn() || geraeuschAn(); } };
// Ton (seit 9.12.): Musik und Geräusche aus js/ton.js; vor dem Kampf die ruhige Musik, im Kampf die Kampfmusik
entsperren(); musik('dorf');
const app = { r: null, läuft: false, rest: 0, tempo: +(Q.get('tempo') || 1), karte: KARTEN[0], gesetzt: 0, bot: null, seed: 0 };

// =====================================================================
// Szene
// =====================================================================
const canvas = $('bild');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xa9bcc4);   // Himmel/Dunst: das Land verschwimmt am Rand
const camera = new THREE.PerspectiveCamera(38, 1, 1, 400);
const himmel = new THREE.HemisphereLight(0xfff0d8, 0x4a5a44, PROBE ? 0.85 : 1.25); scene.add(himmel);
if (PROBE) { renderer.toneMappingExposure = 1.12; scene.fog = new THREE.Fog(0xa9bcc4, 60, 140); }
scene.environment = umgebung(renderer); scene.environmentIntensity = 0.45;   // nur für die eigenen Figuren, siehe licht.js
const sonne = new THREE.DirectionalLight(PROBE ? 0xffcf94 : 0xffdca8, PROBE ? 2.9 : 2.3); sonne.position.set(-12, PROBE ? 15 : 24, PROBE ? 6 : 12); sonne.castShadow = true;
sonne.shadow.mapSize.set(2048, 2048); Object.assign(sonne.shadow.camera, { left: -Math.max(20, HX), right: Math.max(20, HX), top: Math.max(24, HZ), bottom: -Math.max(24, HZ), near: 1, far: 80 });
sonne.shadow.bias = -0.0006; sonne.shadow.normalBias = 0.05; scene.add(sonne);
wendeStilAn(renderer, scene, { sonne, himmel });   // Stil zum Vergleichen (js/stil.js, ?stil=)
const lambert = (farbe, mehr = {}) => new THREE.MeshLambertMaterial({ color: farbe, ...mehr });

// Grafik-Stufe wie im alten Spiel: 'hoch' oder 'sparsam'; 'auto' misst im ersten Kampf und merkt sich das Ergebnis
const grafik = { wahl: ['hoch', 'sparsam'].includes(Q.get('grafik')) ? Q.get('grafik') : 'auto', stufe: 'hoch', mess: { t: 0, n: 0, fertig: false } };
grafik.stufe = grafik.wahl === 'auto' ? speicher.lies('grafikAuto', 'hoch') : grafik.wahl; grafik.mess.fertig = grafik.wahl !== 'auto' || speicher.lies('grafikAuto', '') !== '';
// Bildschärfe passt sich dem Handy an (js/tempo.js, seit 6.12.); fest bei ?grafik= (Tests)
const regler = tempoRegler(renderer, { max: grafik.stufe === 'sparsam' ? 1.25 : 2, start: +speicher.lies('schaerfe', '') || undefined });
regler.aus = Q.has('grafik') || Q.has('still');
function setzeGrafik(stufe) { grafik.stufe = stufe; regler.setzeMax(stufe === 'sparsam' ? 1.25 : 2); const sm = stufe === 'sparsam' ? 1024 : 2048;
  if (sonne.shadow.mapSize.x !== sm) { sonne.shadow.mapSize.set(sm, sm); sonne.shadow.map?.dispose(); sonne.shadow.map = null; } passeAn(); }

// ---------- Boden: Wiese, Wege, Strand, Wasser ----------
// Seit 30.11. aus den Bildern des Users (Gras, Erde, Sand; js/boden.js wie im Dorf). Hier wird nur die Maske gemalt:
// rot = Wege aus Erde (aus der Lage der Gebäude), grün = Strand, grün und blau = Meer mit Schaum am Ufer.
const bodenStand = { bodenBilder: 0, fehlend: [], buesche: 0, blumen: 0, steine: 0 }; let bodenUniforms = {};
function maleBoden(bauten) {
  const RINGS = SPIELER ? 150 : 90, BW = 2 * HX + RINGS, BT = 2 * HZ + RINGS, W = 2048, H = Math.round(W * BT / BW), c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), X = x => (x + BW / 2) / BW * W, Z = z => (z + BT / 2) / BT * H, M = m => m / BW * W;
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
  if (SCHLACHT) return maleSchlachtfeld(c, g, X, Z, M, BW, BT);
  // Strand mit welligem, weichem Rand zur Wiese
  g.filter = `blur(${M(0.35)}px)`; g.fillStyle = 'rgb(0,255,0)'; g.beginPath(); g.moveTo(-20, H + 20);
  for (let x = -20; x <= W + 20; x += 16) g.lineTo(x, Z(STRAND_Z) + Math.sin(x * 0.02) * M(0.25) - M(0.2));
  g.lineTo(W + 20, H + 20); g.closePath(); g.fill();
  // Meer ab dem Ufer (weicher Rand, dort entsteht der Schaum)
  const ufer = x => Z(HZ + 0.4) + Math.sin(x * 0.015 + 1) * M(0.35);
  g.filter = `blur(${M(0.18)}px)`; g.fillStyle = 'rgb(0,0,255)'; g.beginPath(); g.moveTo(-20, H + 20);
  for (let x = -20; x <= W + 20; x += 16) g.lineTo(x, ufer(x)); g.lineTo(W + 20, H + 20); g.closePath(); g.fill(); g.filter = 'none';
  // Wege aus festgetretener Erde, weiche Ränder: außen breit und blass, innen schmal und kräftig
  g.lineCap = 'round'; g.lineJoin = 'round';
  const weg = (breit, pts) => { for (const [f, a] of [[1.7, .25], [1.3, .4], [1, .8]]) { g.strokeStyle = `rgba(255,0,0,${a})`; g.lineWidth = M(breit * f); g.beginPath();
    pts.forEach(([x, z], i) => i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))); g.stroke(); } };
  // Hauptweg vom Strand zum Langhaus, Abzweige zu den übrigen Häusern, festgetretene Flecken vor den Türen
  const haupt = bauten.find(b => BAUTEN[b.typ].haupt) ?? bauten[0], z0 = STRAND_Z + 0.6, z1 = haupt.z + haupt.radius + 0.4;
  const mitte = z => { const k = klemme((z0 - z) / (z0 - z1), 0, 1); return haupt.x * k + Math.sin(k * Math.PI * 2) * 0.9; };
  const spur = []; for (let i = 0; i <= 24; i++) { const z = lerp(z0, z1, i / 24); spur.push([mitte(z), z]); } weg(1.5, spur);
  // ein Trampelpfad rund um die Palisade, innen festgetretener Boden
  { const a = 1.6, m = MAUER; weg(1.2, [[m.x0 - a, m.z0 - a], [m.x1 + a, m.z0 - a], [m.x1 + a, m.z1 + a], [m.x0 - a, m.z1 + a], [m.x0 - a, m.z0 - a]]); }
  for (const b of bauten) { if (BAUTEN[b.typ].schaden || BAUTEN[b.typ].mauer) continue;
    for (const [f, a] of [[1.5, .2], [1.1, .4]]) { g.fillStyle = `rgba(255,0,0,${a})`; g.beginPath(); g.ellipse(X(b.x), Z(b.z + b.radius * 0.6), M(b.radius * f), M(b.radius * 0.7 * f), 0, 0, 7); g.fill(); }
    if (b === haupt || Math.abs(b.x - mitte(b.z)) < 2) continue;
    const z = b.z + 0.5; weg(1.0, [[mitte(z), z], [b.x - Math.sign(b.x - mitte(z)) * b.radius * 0.7, z]]); }
  const maske = maskeAus(c, BW, BT);
  const { material, uniforms } = bodenMaterial({ maske, blau: 'wasser', nass: [HZ - 1.6, HZ + 0.2], wasser: [HZ, HZ + 16], stand: bodenStand, gras: 3.2, erde: 2.6, sand: 3.4, schnee: SCHNEE });
  const boden = new THREE.Mesh(new THREE.PlaneGeometry(BW, BT).rotateX(-Math.PI / 2), material); boden.receiveShadow = true; scene.add(boden); bodenUniforms = uniforms;
  const weit = new THREE.Mesh(new THREE.PlaneGeometry(700, 700).rotateX(-Math.PI / 2), lambert(SCHNEE ? 0xc9d2dc : 0x4c6638)); weit.position.y = -0.05; scene.add(weit);
  // Grasbüschel, Blumen und Steine auf der Wiese, nicht in Häusern und nicht auf Wegen
  const sparsam = grafik.stufe === 'sparsam', frei = (x, z) => maske.grund(x, z) === 'gras' && !bauten.some(b => (x - b.x) ** 2 + (z - b.z) ** 2 < Math.max(b.radius + 0.4, GEBAEUDE[b.typ] ? GEBAEUDE[b.typ].breite * (PROBE ? GEBAEUDE[b.typ].gross * 0.45 : 0.5) : b.radius * 1.2) ** 2);
  Object.assign(bodenStand, streue(scene, { buesche: SCHNEE ? 0 : sparsam ? 500 : 1500, blumen: SCHNEE ? 0 : sparsam ? 40 : 110, steine: sparsam ? 40 : 120,
    bereich: [-HX - 6, HX + 6, -HZ - 6, STRAND_Z], istGras: frei }));
}

// Feldschlacht (seit 8.12.): offenes Feld, Wiese oder Schnee, zertretene Flecken und eine Furche dort, wo die Heere
// aufeinandertreffen; keine Wege, kein Strand, kein Meer
function maleSchlachtfeld(c, g, X, Z, M, BW, BT) {
  const rnd = mulberry32(50 + SCHLACHT.nr);
  g.filter = `blur(${M(0.6)}px)`;
  for (let i = 0; i < 26; i++) { const x = (rnd() - 0.5) * 2 * HX, z = (rnd() - 0.5) * 2 * HZ, r = 1 + rnd() * 2.6;
    g.fillStyle = `rgba(255,0,0,${0.25 + rnd() * 0.35})`; g.beginPath(); g.ellipse(X(x), Z(z), M(r), M(r * (0.5 + rnd() * 0.5)), rnd() * 3, 0, 7); g.fill(); }
  // breite zertretene Spur quer über das Feld, wo die Heere sich treffen
  for (const [f, a] of [[1.6, .18], [1, .35]]) { g.strokeStyle = `rgba(255,0,0,${a})`; g.lineWidth = M(3.2 * f); g.lineCap = 'round'; g.beginPath();
    for (let i = 0; i <= 30; i++) { const x = -HX + 2 * HX * i / 30, z = -3 + Math.sin(i * 0.7) * 1.2; i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)); } g.stroke(); }
  g.filter = 'none';
  const maske = maskeAus(c, BW, BT);
  const { material, uniforms } = bodenMaterial({ maske, blau: 'weg', stand: bodenStand, gras: 3.2, erde: 2.6, sand: 3.4, schnee: SCHNEE });
  const boden = new THREE.Mesh(new THREE.PlaneGeometry(BW, BT).rotateX(-Math.PI / 2), material); boden.receiveShadow = true; scene.add(boden); bodenUniforms = uniforms;
  const weit = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), lambert(SCHNEE ? 0xc9d2dc : 0x4c6638)); weit.position.y = -0.05; scene.add(weit);
  const sparsam = grafik.stufe === 'sparsam', frei = (x, z) => maske.grund(x, z) === 'gras';
  Object.assign(bodenStand, streue(scene, { buesche: SCHNEE ? 0 : sparsam ? 500 : 1500, blumen: SCHNEE ? 0 : sparsam ? 30 : 80, steine: sparsam ? 50 : 140,
    bereich: [-HX - 6, HX + 6, -HZ - 6, HZ + 6], istGras: frei, seed: 30 + SCHLACHT.nr }));
}
// Licht je Schlacht (seit 8.12.): Morgen, Tag, Abend, Nebel; Schnee kühler und heller
function lichtDerSchlacht() {
  const L = { morgen: { sonne: 0xffc7a0, st: 2.4, him: 0xffe6d0, hs: 0.95, nebel: 0xc9c4c8, n0: 55, n1: 130, hoch: 9 },
    tag: { sonne: 0xfff0d8, st: 2.9, him: 0xf2f4ff, hs: 0.9, nebel: 0xb4c6d2, n0: 65, n1: 150, hoch: 18 },
    abend: { sonne: 0xff9c5a, st: 2.5, him: 0xffd2b0, hs: 0.8, nebel: 0xc29a86, n0: 55, n1: 130, hoch: 7 },
    nebel: { sonne: 0xe8ecf0, st: 1.7, him: 0xe0e6ec, hs: 1.05, nebel: 0x9aa6ae, n0: 22, n1: 75, hoch: 14 } }[LICHT] ?? {};
  sonne.color.setHex(L.sonne); sonne.intensity = L.st; sonne.position.y = L.hoch; himmel.color.setHex(L.him); himmel.intensity = L.hs;
  if (SCHNEE) { himmel.groundColor.setHex(0xb8c4d0); himmel.intensity *= 1.1; sonne.intensity *= 0.9; }
  scene.fog = new THREE.Fog(SCHNEE ? 0xc4ccd6 : L.nebel, L.n0, L.n1); scene.background = new THREE.Color(SCHNEE ? 0xc4ccd6 : L.nebel);
}

// Dörfer der Eisküste (seit 9.12.): kühles Licht, heller Dunst wie in den Schnee-Schlachten
function lichtImSchnee() {
  sonne.color.setHex(0xfff0e0); sonne.intensity *= 0.9; himmel.color.setHex(0xf2f4ff); himmel.groundColor.setHex(0xb8c4d0); himmel.intensity *= 1.1;
  scene.fog = new THREE.Fog(0xc4ccd6, 60, 140); scene.background = new THREE.Color(0xc4ccd6);
}
// Absetz-Grenze: zeigt, wo man nicht absetzen darf
// Absetz-Grenze: ein leuchtendes Band um die Palisade (innerhalb darf man nicht absetzen), rot bei einem Tipp daneben
const zone = (() => { if (SCHLACHT) { // Feldschlacht: leuchtendes Band an der Front, davor (zur Kamera hin) darf man absetzen
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * HX, 0.45).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0, depthWrite: false }));
    m.position.set(0, 0.04, K.FRONT - 0.2); m.userData = { rot: 0 }; scene.add(m); return m; }
  const a = K.ABSTAND, x0 = MAUER.x0 - a, x1 = MAUER.x1 + a, z0 = MAUER.z0 - a, z1 = MAUER.z1 + a, b = 0.35;
  const aussen = new THREE.Shape([new THREE.Vector2(x0 - b, -(z0 - b)), new THREE.Vector2(x1 + b, -(z0 - b)), new THREE.Vector2(x1 + b, -(z1 + b)), new THREE.Vector2(x0 - b, -(z1 + b))]);
  aussen.holes.push(new THREE.Path([new THREE.Vector2(x0, -z0), new THREE.Vector2(x0, -z1), new THREE.Vector2(x1, -z1), new THREE.Vector2(x1, -z0)]));
  const m = new THREE.Mesh(new THREE.ShapeGeometry(aussen).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0, depthWrite: false }));
  m.position.y = 0.04; m.userData = { rot: 0 }; scene.add(m); return m; })();
const zoneRand = new THREE.LineSegments(new THREE.EdgesGeometry(zone.geometry), new THREE.LineBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: 0 }));
zoneRand.position.copy(zone.position); zoneRand.position.y = 0.06; scene.add(zoneRand);

// ---------- Gebäude, Langschiff und Bäume aus den Tripo-Modellen des Users (seit 30.11.) ----------
// breite: längste waagerechte Seite in Metern (oder hoehe), r: Drehung um y in Grad (Tür zum Strand), senk: Erdplatte in den Boden.
// Fehlt eine Datei oder mit ?ohne=modelle, bleiben die alten Platzhalter aus Klötzen.
// Mauer und Turm in anderen Dörfern ab Stufe 4: Modelle, Drehung und Größe aus js/dorfplan.js, passend zur Stufe 3 im Kampf
const hoehere = (art, stufe, breite3) => { const si = modellStufe(art, stufe), st = BAUARTEN[art].stufen[si]; return { datei: `modelle/dorf/${st.m}.glb`, r: st.r, dehn: st.dehn, breite: breite3 * laengsteSeite(art, si) / laengsteSeite(art, 2) }; };
// Mauer je Modell-Stelle (0–5); in Dörfern von Spielern hat jedes Stück seine eigene Stufe (seit 24.12.)
const mauerModell = si => { const st = BAUARTEN.palisade.stufen[si]; return { datei: `modelle/dorf/${st.m}-mauer.glb`, breite: 1.6 * 1.18, hoch: si > 2 ? 3 : 2.6, r: si > 2 ? st.r : 0, dehn: si > 2 ? st.dehn : undefined, senk: 0.08, gross: 1, mauer: true }; };
const GEBAEUDE = {
  palisade: mauerModell(modellStufe('palisade', FEIND.mauerStufe)),   // hoch: auf diese Höhe gestreckt
  // gross: so viel größer als die Grundfläche im Kampf wird das Modell gezeigt (nur Bild)
  langhaus: { datei: 'modelle/dorf/langhaus.glb', breite: 5.4, r: 0, senk: 0.06, gross: 1.25 },
  vorrat:   { datei: 'modelle/dorf/vorratshaus-leicht.glb', breite: 3.3, r: 0, senk: 0.08, gross: 1.3 },
  huette:   { datei: 'modelle/dorf/huette-leicht.glb', breite: 2.9, r: 0, senk: 0.1, gross: 1.45 },
  // Wachturm je Stufe des Dorfs; Stufe 2 hat breite Beine, deshalb breiter, damit er gleich hoch wirkt (wie js/dorfplan.js)
  turm:     { datei: ['modelle/dorf/wachturm.glb', 'modelle/dorf/wachturm-s2.glb', 'modelle/dorf/wachturm-s3.glb'][FEIND.turmStufe - 1], breite: [2.6, 3.6, 3.0][FEIND.turmStufe - 1], r: 0, senk: 0.02, gross: 1.45, ...(FEIND.turmStufe > 3 ? hoehere('wachturm', FEIND.turmStufe, 3.0) : null) },
};
const KULISSE = { schiff: { datei: 'modelle/dorf/langschiff-leicht.glb', breite: 7.2, r: 90, senk: -0.3 }, kiefer: { datei: 'modelle/dorf/kiefer-leicht.glb' } };
// Kleinkram für ?probe: Palisade hinten und an den Seiten, Lagerfeuer, Baumaterial, Truhe, Felsen, Runenstein (nur Bild,
// die Krieger laufen hindurch). [modell, x, z, breite oder {hoehe}, Drehung]
const DEKO = { palisade: 'modelle/dorf/palisade-leicht.glb', feuerstelle: 'modelle/dorf/feuerstelle-leicht.glb', baumaterial: 'modelle/dorf/baumaterial-leicht.glb',
  truhe: 'modelle/dorf/truhe-leicht.glb', kiefer: 'modelle/dorf/kiefer-leicht.glb', felsen: 'modelle/dorf/felsen-leicht.glb', runenstein: 'modelle/dorf/runenstein-leicht.glb', holzfaellerlager: 'modelle/dorf/holzfaellerlager-leicht.glb' };
const DEKO_PLAN = [
  // im Dorf (innerhalb der Palisade x −11…11, z −16…6)
  ['feuerstelle', 2.4, -4.4, 1.5, 0], ['baumaterial', 8.0, 3.2, 1.8, 30], ['truhe', -4.6, -12.4, 0.8, 20], ['runenstein', -2.4, 4.2, { hoehe: 1.6 }, 20],
  // draußen: Holzfällerlager, Felsen und Kiefern auf der Wiese
  ['holzfaellerlager', -16.5, -20, 3.6, 60], ['felsen', 16, -20.5, 1.8, 100], ['felsen', -16.8, 9.5, 1.9, 40], ['felsen', 15.5, 12.4, 1.5, 200],
  ['felsen', -5, 14, 1.1, 300], ['felsen', 6.5, 15.2, 1.3, 150], ['felsen', 17.6, -6, 1.2, 20],
  ['kiefer', -18.2, 2.5, { hoehe: 4.6 }, 10], ['kiefer', -17.4, 14, { hoehe: 3.9 }, 80], ['kiefer', 18.4, 7, { hoehe: 4.4 }, 200], ['kiefer', 18, -12, { hoehe: 5.0 }, 150],
  ['kiefer', -6, -22.5, { hoehe: 4.8 }, 60], ['kiefer', 7, -23, { hoehe: 4.2 }, 120],
];
const bauVorlagen = {};
async function ladeBauten() {
  if (Q.get('ohne') === 'modelle') return;
  const deko = SPIELER ? [] : SCHLACHT ? [{ datei: DEKO.felsen }, { datei: DEKO.kiefer }] : PROBE ? Object.values(DEKO).map(datei => ({ datei })) : [];
  // Spieler-Dorf: Gebäude und Schmuck mit den Modellen aus dem eigenen Dorf (nur die, die vorkommen)
  if (!SPIELER) for (const b of FEIND.bauten) if (BAUTEN[b.typ].wehr) deko.push(dorfModell(b.typ, wehrStelle(b)));
  if (SPIELER) for (const b of [...FEIND.bauten, ...FEIND.deko]) if (b.art && !['palisade', 'tor', 'wachturm'].includes(b.art)) deko.push(dorfModell(b.art, b.si ?? 0)); else if (b.art === 'palisade') deko.push(mauerModell(b.si ?? 0));
  await Promise.all([...(SCHLACHT ? [KULISSE.kiefer] : [...Object.values(GEBAEUDE), ...Object.values(KULISSE)]), ...deko].map(async g => { if (bauVorlagen[g.datei]) return;
    try { const v = await mitWiederholung(() => loader.loadAsync(g.datei)); keinMetall(v.scene).traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); bauVorlagen[g.datei] = v.scene; }
    catch (e) { bauVorlagen[g.datei] = null; } }));
}
// Modell eines Gebäudes aus dem eigenen Dorf (js/dorfplan.js), im Kampf auf MASS verkleinert
const dorfModell = (art, si) => { const st = BAUARTEN[art].stufen[si]; return { datei: `modelle/dorf/${st.m}.glb`, r: st.r, dehn: st.dehn, senk: 0.08 * MASS }; };
const wehrStelle = b => b.si ?? modellStufe(b.typ, b.st ?? 1);   // Modell einer Verteidigung (seit 26.12.), auf der Karte wie im Dorf eines Spielers
const dorfMass = (art, si) => BAUARTEN[art].hoehe ? { hoehe: BAUARTEN[art].hoehe * MASS } : { breite: laengsteSeite(art, si) * MASS };
// Klon eines Modells auf Maß gebracht; gibt die Gruppe und ihre Höhe zurück (oder null)
function modell(g, mass = {}) {
  const v = bauVorlagen[g.datei]; if (!v) return null;
  const o = v.clone(true), box = new THREE.Box3().setFromObject(o), gr = box.getSize(new THREE.Vector3());
  const k = mass.hoehe ? mass.hoehe / gr.y : (mass.breite ?? g.breite) / Math.max(gr.x, gr.z); o.scale.setScalar(k);
  if (g.dehn) o.scale.y *= g.dehn;
  if (g.hoch) o.scale.y = g.hoch / gr.y;   // z. B. Palisaden-Stück: schmal, aber mannshoch
  o.rotation.y = (g.r ?? 0) * Math.PI / 180; o.position.y = -(g.senk ?? 0);
  if (SCHNEE && /kiefer/.test(g.datei)) o.traverse(m => { if (m.isMesh && m.material?.emissive) { m.material = m.material.clone(); m.material.emissive.setHex(0x6f7c8c); m.material.emissiveIntensity = 0.55; } });   // Raureif
  stilFuer(o, { umriss: !/kiefer/.test(g.datei) }); const grp = new THREE.Group(); grp.add(o); return { grp, hoehe: (g.hoch ?? gr.y * k * (g.dehn ?? 1)) - (g.senk ?? 0) };
}

const feuer = { licht: null };
// gedrehte Dörfer (7–12, js/sim.js): Kleinkram innerhalb der Palisade mitdrehen
const innen = (x, z) => Math.abs(x) < 11 && z > -16 && z < 6;
const DEKO_HIER = DEKO_PLAN.map(([m, x, z, mass, r]) => FEIND.plan === 'gedreht' && innen(x, z) ? [m, -x, -10 - z, mass, r + 180] : [m, x, z, mass, r]);
function baueDeko() {
  if (SPIELER) { for (const d of FEIND.deko) { const g = modell(dorfModell(d.art, 0), dorfMass(d.art, 0)); if (!g) continue;
      g.grp.position.set(d.x, 0, d.z); g.grp.rotation.y = (d.r ?? 0) * Math.PI / 180; scene.add(g.grp); stand.deko = (stand.deko || 0) + 1; }
    const f = FEIND.deko.find(d => d.art === 'feuerstelle'); if (f) zuendeFeuer(f.x, f.z); return; }
  for (const [m, x, z, mass, r] of DEKO_HIER) { const g = modell({ datei: DEKO[m], r, senk: 0.05 }, typeof mass === 'number' ? { breite: mass } : mass);
    if (!g) continue; g.grp.position.set(x, 0, z); scene.add(g.grp); stand.deko = (stand.deko || 0) + 1; }
  const [, fx0, fz0] = DEKO_HIER.find(d => d[0] === 'feuerstelle'); zuendeFeuer(fx0, fz0);
}
function zuendeFeuer(fx0, fz0) {
  feuer.licht = new THREE.PointLight(0xff9a40, 18, 9, 1.6); feuer.licht.position.set(fx0, 1.0, fz0); scene.add(feuer.licht);
  const c = document.createElement('canvas'); c.width = c.height = 64; const g2 = c.getContext('2d'), v = g2.createRadialGradient(32, 32, 0, 32, 32, 32);
  v.addColorStop(0, 'rgba(255,255,255,1)'); v.addColorStop(0.35, 'rgba(255,255,255,.5)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g2.fillStyle = v; g2.fillRect(0, 0, 64, 64);
  const glut = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), color: 0xffa24a, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
  glut.scale.set(0.9, 1.1, 1); glut.position.set(fx0, 0.45, fz0); scene.add(glut); feuer.glut = glut;
}
// Eckpfosten der Palisade: dicke Stämme mit Spitze, damit die Ecken geschlossen sind
function baueEckpfosten() { const holz = new THREE.MeshStandardMaterial({ color: 0x5b4330, roughness: 0.95 });
  for (const [x, z] of [[MAUER.x0, MAUER.z0], [MAUER.x1, MAUER.z0], [MAUER.x1, MAUER.z1], [MAUER.x0, MAUER.z1]]) {
    const g = new THREE.Group(), stamm = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 3.0, 10), holz), spitze = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.6, 10), holz);
    stamm.position.y = 1.5; spitze.position.y = 3.3; for (const m of [stamm, spitze]) { m.castShadow = true; m.receiveShadow = true; g.add(m); }
    g.position.set(x, 0, z); scene.add(g); } }
// Feldschlacht: dichter Waldrand rundum (auch vorn), Felsen an den Seiten des Feldes
function baueSchlachtKulisse() {
  const rnd = mulberry32(70 + SCHLACHT.nr);
  const baum = (x, z) => { const kf = modell(KULISSE.kiefer, { hoehe: 3.8 + rnd() * 2.4 }); if (!kf) return;
    kf.grp.position.set(x, 0, z); kf.grp.rotation.y = rnd() * 6.3; scene.add(kf.grp); stand.baeume = (stand.baeume || 0) + 1; };
  for (let i = 0; i < 22; i++) baum(-HX - 1 - rnd() * 5, -HZ - 2 + rnd() * (2 * HZ + 4));
  for (let i = 0; i < 22; i++) baum(HX + 1 + rnd() * 5, -HZ - 2 + rnd() * (2 * HZ + 4));
  for (let i = 0; i < 24; i++) baum(-HX - 4 + rnd() * (2 * HX + 8), -HZ - 1.5 - rnd() * 5);
  for (let i = 0; i < 16; i++) baum(-HX - 4 + rnd() * (2 * HX + 8), HZ + 1.5 + rnd() * 4);
  for (let i = 0; i < 9; i++) { const seite = i % 2 ? 1 : -1, x = seite * (HX - 1.2 - rnd() * 3), z = -HZ + 3 + rnd() * (2 * HZ - 6);
    const g = modell({ datei: DEKO.felsen, r: rnd() * 360, senk: 0.05 }, { breite: 1.2 + rnd() * 1.6 }); if (!g) continue; g.grp.position.set(x, 0, z); scene.add(g.grp); stand.deko = (stand.deko || 0) + 1; }
}
function baueKulisse() {
  if (SCHLACHT) return baueSchlachtKulisse();
  if (PROBE) baueDeko(); if (!SPIELER) baueEckpfosten();
  const rnd = mulberry32(4);
  // Langschiff am Ufer: Modell des Users, sonst aus Grundformen
  const echt = modell(KULISSE.schiff); if (echt) { echt.grp.position.set(0, 0, HZ + 1.75); scene.add(echt.grp); stand.kulisse = (stand.kulisse || 0) + 1; }
  else {
  const schiff = new THREE.Group(), holz = lambert(0x6a4326);
  const rumpf = new THREE.Mesh(new THREE.CapsuleGeometry(0.75, 5.2, 6, 12).rotateZ(Math.PI / 2), holz); rumpf.scale.set(1, 0.6, 1); rumpf.position.y = 0.2; rumpf.castShadow = true;
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 3.6, 8), holz); mast.position.y = 2.1; mast.castShadow = true;
  const sc = document.createElement('canvas'); sc.width = 64; sc.height = 8; const sg = sc.getContext('2d'); for (let i = 0; i < 8; i++) { sg.fillStyle = i % 2 ? '#f2e8d0' : '#b23a2e'; sg.fillRect(i * 8, 0, 8, 8); }
  const st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace;
  const segel = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.0), new THREE.MeshLambertMaterial({ map: st, side: THREE.DoubleSide })); segel.position.set(0, 2.8, 0.06); segel.castShadow = true;
  schiff.add(rumpf, mast, segel);
  for (const s of [-1, 1]) { const steven = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.17, 1.5, 8), holz); steven.position.set(s * 3.15, 0.95, 0); steven.rotation.z = -s * 0.55; schiff.add(steven); }
  for (let i = 0; i < 6; i++) { const schild = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 14).rotateX(Math.PI / 2), lambert([0xb23a2e, 0xe0b040, 0x3a6ea8][i % 3])); schild.position.set(-2 + i * 0.8, 0.5, -0.47); schiff.add(schild); }
  schiff.position.set(0, 0, HZ + 1.75); scene.add(schiff); }
  // Bäume rund um das Feld: Kiefern des Users, sonst Kegel
  const laub = lambert(0x2f5a2c), stamm = lambert(0x5a3c22);
  const baum = (x, z) => { const kf = modell(KULISSE.kiefer, { hoehe: 3.6 + rnd() * 1.8 });
    if (kf) { kf.grp.position.set(x, 0, z); kf.grp.rotation.y = rnd() * 6.3; scene.add(kf.grp); stand.baeume = (stand.baeume || 0) + 1; return; }
    const g = new THREE.Group(), h = 1.9 + rnd() * 1.3; const k = new THREE.Mesh(new THREE.ConeGeometry(0.75 + rnd() * 0.3, h, 7), laub); k.position.y = 0.5 + h / 2; k.castShadow = true;
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.6, 6), stamm); s.position.y = 0.3; g.add(k, s); g.position.set(x, 0, z); scene.add(g); };
  for (let i = 0; i < 16; i++) baum(-HX - 1.2 - rnd() * 3.5, -HZ + rnd() * (2 * HZ - K.STRAND - 1));
  for (let i = 0; i < 16; i++) baum(HX + 1.2 + rnd() * 3.5, -HZ + rnd() * (2 * HZ - K.STRAND - 1));
  for (let i = 0; i < 20; i++) baum(-HX - 3 + rnd() * (2 * HX + 6), -HZ - 1 - rnd() * 4);
}

// ---------- Lebensbalken (für Gebäude und Krieger) ----------
function balken(breite, farbe) {
  const g = new THREE.Group();
  const hinten = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0x140d08, depthTest: false })); hinten.scale.set(breite, 0.17, 1);
  const vorn = new THREE.Sprite(new THREE.SpriteMaterial({ color: farbe, depthTest: false })); vorn.center.set(0, 0.5); vorn.position.x = -breite / 2 + 0.03; vorn.scale.set(breite - 0.06, 0.1, 1);
  hinten.renderOrder = 5; vorn.renderOrder = 6; g.add(hinten, vorn); g.userData = { vorn, breite }; g.visible = false; return g;
}
const setzeBalken = (g, anteil) => { g.visible = anteil > 0 && anteil < 1; g.userData.vorn.scale.x = Math.max(0.001, (g.userData.breite - 0.06) * anteil); };

// ---------- Gebäude (Platzhalter aus Klötzen) ----------
function dach(breite, hoehe, tiefe, farbe) { // Satteldach, First entlang x
  const s = new THREE.Shape(); s.moveTo(-tiefe / 2, 0); s.lineTo(tiefe / 2, 0); s.lineTo(0, hoehe); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: breite, bevelEnabled: false }); g.translate(0, 0, -breite / 2); g.rotateY(Math.PI / 2);
  return new THREE.Mesh(g, lambert(farbe));
}
const kasten = (w, h, d, farbe) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lambert(farbe));
function baueBau(b) {
  if (BAUTEN[b.typ].wehr) return baueWehr(b);
  const grp = new THREE.Group(), haus = new THREE.Group(); grp.add(haus); let hoehe = 2;
  const teil = (m, x, y, z) => { m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; haus.add(m); return m; };
  const tuer = (h, z) => teil(kasten(0.55, h, 0.08, 0x2e1c10), 0, h / 2, z);        // Tür an der Seite zur Kamera
  const ausDorf = SPIELER && b.art && GEBAEUDE[b.typ] === undefined || SPIELER && (b.typ === 'langhaus' || b.typ === 'vorrat');
  const echt = ausDorf ? modell(dorfModell(b.art, b.si ?? 0), dorfMass(b.art, b.si ?? 0)) : SPIELER && b.typ === 'palisade' ? modell(mauerModell(b.si ?? 0)) : modell(GEBAEUDE[b.typ], { breite: GEBAEUDE[b.typ].breite * (PROBE ? GEBAEUDE[b.typ].gross : 1) });
  if (echt) { haus.add(echt.grp); hoehe = echt.hoehe; if (b.typ === 'palisade') echt.grp.rotation.y = -b.r; else if (ausDorf) echt.grp.rotation.y = b.r ?? 0; }
  else if (b.typ === 'palisade') { const k = teil(kasten(1.7, 1.8, 0.3, 0x6a4a2a), 0, 0.9, 0); k.rotation.y = -b.r; hoehe = 1.8; }
  else if (b.typ === 'huette' || b.typ === 'haus') { teil(kasten(1.7, 1.5, 1.5, 0x8a6238), 0, 0.75, 0); teil(dach(2.0, 1.2, 1.9, 0xb89a4e), 0, 1.5, 0); teil(kasten(2.05, 0.1, 0.14, 0x6a4a2a), 0, 2.72, 0); tuer(1.0, 0.76); hoehe = 2.8; }
  else if (b.typ === 'vorrat') { teil(kasten(2.1, 1.7, 1.9, 0x9a7446), 0, 0.85, 0); teil(dach(2.4, 1.3, 2.3, 0x7a5a36), 0, 1.7, 0); teil(kasten(2.45, 0.1, 0.14, 0x4e3620), 0, 3.02, 0); tuer(1.1, 0.96); hoehe = 3.1;
    for (const x of [-0.8, 0.8]) teil(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.55, 10), lambert(0x6a4a2a)), x, 0.28, 1.2); }
  else if (b.typ === 'langhaus') { teil(kasten(3.5, 2.0, 2.5, 0x7a5230), 0, 1.0, 0); teil(dach(4.0, 1.9, 3.0, 0x5e3a22), 0, 2.0, 0); teil(kasten(4.1, 0.14, 0.18, 0x3a2414), 0, 3.92, 0); tuer(1.4, 1.26); hoehe = 4.0;
    for (const i of [0, 1, 2, 3]) teil(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 14).rotateX(Math.PI / 2), lambert([0xb23a2e, 0xe0b040, 0x3a6ea8, 0xe0b040][i])), (i < 2 ? -1.45 : 0.65) + (i % 2) * 0.8, 1.2, 1.29); }
  else { teil(kasten(1.0, 3.4, 1.0, 0x6e4a2c), 0, 1.7, 0); teil(kasten(1.6, 0.22, 1.6, 0x5a3a20), 0, 3.5, 0);
    for (const [x, z] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) teil(kasten(0.12, 0.7, 0.12, 0x5a3a20), x, 3.95, z);
    teil(new THREE.Mesh(new THREE.ConeGeometry(1.25, 1.0, 4).rotateY(Math.PI / 4), lambert(0x5e3a22)), 0, 4.8, 0); hoehe = 5.3; }
  const lb = balken(Math.max(1.4, b.radius * 1.6), 0xff6a5a); lb.position.y = hoehe + 0.5; grp.add(lb);
  grp.position.set(b.x, 0, b.z); scene.add(grp);
  return { grp, haus, balken: lb, hoehe, weg: false, t: 0, wackel: 0, modell: !!echt };
}
// Verteidigungen (seit 26.12.): Katapult und Speerschleuder drehen sich zum Ziel und rucken beim Schuss zurück; eine Fallgrube
// sieht man erst, wenn sie zuschnappt. Fehlt das Modell, steht ein Klotz da.
function baueWehr(b) {
  const grp = new THREE.Group(), haus = new THREE.Group(), falle = !!BAUTEN[b.typ].falle, si = wehrStelle(b); grp.add(haus); let hoehe = 1.2;
  const echt = modell(dorfModell(b.typ, si), dorfMass(b.typ, si));
  if (echt) { haus.add(echt.grp); hoehe = echt.hoehe; } else { const k = kasten(b.radius * 1.6, falle ? 0.2 : 1.2, b.radius * 1.6, falle ? 0x2a1c10 : 0x6a4a2a); k.position.y = falle ? 0.1 : 0.6; k.castShadow = true; haus.add(k); }
  haus.rotation.y = b.r ?? 0; haus.visible = !falle;
  const lb = balken(Math.max(1.4, b.radius * 1.6), 0xff6a5a); lb.position.y = hoehe + 0.5; lb.visible = !falle; grp.add(lb);
  grp.position.set(b.x, 0, b.z); scene.add(grp);
  return { grp, haus, balken: lb, hoehe, weg: false, t: 0, wackel: 0, modell: !!echt, falle, r: b.r ?? 0, ziel: null, ruck: 0, auf: 0 };
}
function zeigeWehr(s, dt) {   // vor zeigeBau: Drehung zum Ziel, Rückstoß, Aufklappen
  if (s.falle) { if (s.haus.visible && s.auf < 1) { s.auf = Math.min(1, s.auf + dt / 0.28); const k = 1 + 0.25 * Math.sin(Math.PI * s.auf); s.haus.scale.set(s.auf * k, k, s.auf * k); } return; }
  if (s.weg) return;
  if (s.ziel !== null) { let d = s.ziel - s.r; d = Math.atan2(Math.sin(d), Math.cos(d)); s.r += d * (1 - Math.exp(-dt * 12)); s.haus.rotation.y = s.r; }
  s.ruck = Math.max(0, s.ruck - dt / 0.45); const k = s.ruck * s.ruck * 0.35; s.haus.position.set(-Math.sin(s.r) * k, 0, -Math.cos(s.r) * k); s.haus.rotation.x = 0;
}
function schiesst(bau, x, z) { const s = app.bauBild[bau]; if (!s) return; s.ziel = Math.atan2(x - s.grp.position.x, z - s.grp.position.z); s.ruck = 1; }
function zeigeBau(s, b, dt) {
  if (s.ruck !== undefined) { zeigeWehr(s, dt); if (s.falle) return; }
  setzeBalken(s.balken, b.leben / b.maxLeben);
  if (b.zerstoert && !s.weg) { s.weg = true; s.t = 0; s.haus.traverse(o => { if (o.isMesh && !o.userData.umriss) { o.material = o.material.clone(); o.material.color.multiplyScalar(0.45); } }); }
  if (s.weg) { s.t = Math.min(1, s.t + dt / 0.6); s.haus.scale.set(1 + 0.15 * s.t, lerp(1, 0.14, s.t), 1 + 0.15 * s.t); }
  else if (s.wackel > 0) { s.wackel = Math.max(0, s.wackel - dt); const w = 1 + Math.sin(s.wackel * 60) * 0.03 * (s.wackel / 0.18); s.haus.scale.set(w, 1 / w, w); }
}

// ---------- Krieger (Platzhalter-Figuren aus dem alten Spiel, Anführer aus Tripo und Mixamo) ----------
// Feinheit des Anführers: vorläufig die mittlere, bis der User gewählt hat. Umschalten zum Vergleichen: ?figur=80k|250k|600k
const FEINHEIT = ['80k', '250k', '600k'].includes(Q.get('figur')) ? Q.get('figur') : '250k';
// Axtkämpfer (seit 4.12. eigene Figur): bis zu 6 gleichzeitig auf dem Feld, deshalb vorläufig 80k; ?figur= schaltet alle um
const FEINHEIT_AXT = Q.get('figur') === '80k' ? '80k' : ['250k', '600k'].includes(Q.get('figur')) ? '250k' : '80k';
const AUSSEHEN = {
  // seit 4.12. eigene Figur: einfache Axt rechts, Rundschild links
  schild:    { datei: `modelle/schildtraeger-${FEINHEIT_AXT}.glb`, hoehe: 2.3, ton: 0xffffff, eigen: true, glut: 0.12, lauf: 3.6, tod: 1.3, waffe: 'axtEinfach', links: 'rundschild' },
  axt:       { datei: `modelle/axtkaempfer-${FEINHEIT_AXT}.glb`, hoehe: 2.2, ton: 0xffffff, eigen: true, glut: 0.12, lauf: 3.5, tod: 1.3, waffe: 'axtEinfach' },
  // eigen: die Figur behält ihr eigenes Material. lauf: Tempo, bei dem die Lauf-Bewegung in echter Geschwindigkeit passt. tod: Dauer des Fallens.
  // waffe: Eintrag aus WAFFEN (js/waffen.js), hängt an der rechten Hand.
  anfuehrer: { datei: `modelle/anfuehrer-${FEINHEIT}.glb`, hoehe: 2.5, ton: 0xffffff, eigen: true, glut: 0.1, lauf: 4.0, tod: 1.3, waffe: 'axtAnfuehrer' },
  // seit 5.12. eigene Figur: Bogen links; schuss: Pfeil nehmen, auflegen, spannen läuft zwischen zwei Schüssen
  bogen:     { datei: `modelle/bogenschuetzin-${FEINHEIT_AXT}.glb`, hoehe: 2.0, ton: 0xffffff, eigen: true, glut: 0.12, lauf: 3.4, tod: 1.3, links: 'bogen', schuss: true },
  // seit 5.12. eigene Figur mit Schwert; ihre Hiebe sind Schwert-Bewegungen aus Mixamo (Sword And Shield Slash/Attack)
  wache:     { datei: `modelle/dorfwache-${FEINHEIT_AXT}.glb`, hoehe: 2.2, ton: 0xffffff, eigen: true, glut: 0.1, lauf: 3.5, tod: 1.3, waffe: 'schwert' },
  // Gegner der späteren Dörfer (seit 5.12.); geladen wird nur, wer im gewählten Dorf vorkommt
  feindbogen: { datei: `modelle/bogenschuetze-feind-${FEINHEIT_AXT}.glb`, hoehe: 2.1, ton: 0xffffff, eigen: true, glut: 0.1, lauf: 3.3, tod: 1.3, links: 'bogen', schuss: true },
  hauptmann: { datei: `modelle/hauptmann-${FEINHEIT_AXT}.glb`, hoehe: 2.4, ton: 0xffffff, eigen: true, glut: 0.1, lauf: 3.3, tod: 1.3, waffe: 'schwert' },
  fuerst:    { datei: `modelle/fuerst-${FEINHEIT_AXT}.glb`, hoehe: 2.6, ton: 0xffffff, eigen: true, glut: 0.1, lauf: 3.4, tod: 1.3, waffe: 'schwert' },
  // Gegner der Schnee-Schlachten (seit 8.12. abends): Draugr ohne Waffe (wie im Prompt), Frostriese mit Keule, viel größer als alle anderen
  draugr:    { datei: `modelle/draugr-${FEINHEIT_AXT}.glb`, hoehe: 2.2, ton: 0xffffff, eigen: true, glut: 0.16, lauf: 2.9, tod: 1.3 },
  frostriese: { datei: `modelle/frostriese-${FEINHEIT_AXT}.glb`, hoehe: 4.3, ton: 0xffffff, eigen: true, glut: 0.14, lauf: 2.6, tod: 1.5, waffe: 'keule', riese: true },
  // Kapitel 3 (seit 10.12.): Tripo-Modelle ohne Skelett, Bewegung aus dem Code (js/tierbewegung.js). leucht/licht/zeigerFarbe:
  // Farben wie beim Frostriesen, nur rotglühend bzw. meergrün. Seeschlange schaut zum Land, liegt halb im Wasser (senk).
  drache:    { datei: 'modelle/drache-60k.glb', hoehe: 4.5, maul: [0.95, 0.8], ton: 0xffffff, eigen: true, glut: 0.12, tier: 'drache', riese: true, leucht: 0xff4a12, leuchtStark: 0.22, licht: 0xff8a3a, zeigerFarbe: 0xff9a50, balkenBreite: 3 },
  seeschlange: { datei: 'modelle/seeschlange-60k.glb', hoehe: 4.2, ton: 0xffffff, eigen: true, glut: 0.14, tier: 'schlange', riese: true, leucht: 0x1fbfa0, leuchtStark: 0.2, licht: 0x6affd8, zeigerFarbe: 0x7affe0, senk: 0.12, insMeer: 3.2, balkenBreite: 2.6 },
  // Neue Krieger aus der Kaserne (seit 8.12.), Einstellungen wie auf figur.html
  berserker: { datei: `modelle/berserker-${FEINHEIT_AXT}.glb`, hoehe: 2.35, ton: 0xffffff, eigen: true, glut: 0.12, lauf: 3.5, tod: 1.3, waffe: 'axtEinfach' },
  speer:     { datei: `modelle/speertraeger-${FEINHEIT_AXT}.glb`, hoehe: 2.2, ton: 0xffffff, eigen: true, glut: 0.12, lauf: 3.5, tod: 1.3, waffe: 'speer' },
  schildmaid: { datei: `modelle/schildmaid-${FEINHEIT_AXT}.glb`, hoehe: 2.15, ton: 0xffffff, eigen: true, glut: 0.12, lauf: 3.5, tod: 1.3, waffe: 'schwert', links: 'rundschild' },
  seherin:   { datei: `modelle/seherin-${FEINHEIT_AXT}.glb`, hoehe: 2.1, ton: 0xffffff, eigen: true, glut: 0.14, lauf: 3.3, tod: 1.3, waffe: 'stab' },
  // Reiter (seit Regeln 13): Pferd und Mann als ein Tripo-Modell mit Vierbeiner-Skelett. „lauf“ ist Tripos Schritt-Bewegung (schneller
  // abgespielt), „steh“, „schlag1“ (Aufbäumen) und „tod“ (Umkippen) sind einfache Bewegungen des ganzen Tiers. Keine Waffe in der Hand.
  reiter:    { datei: 'modelle/reiter-80k.glb', hoehe: 2.9, ton: 0xffffff, eigen: true, glut: 0.12, lauf: 2.2, tod: 1.0 },
};
// Geladen werden nur Figuren, die vorkommen: die Gegner dieses Dorfs und die eigene Truppe (seit 8.12. selbst aufgestellt;
// kommt beim Aufstellen ein neuer Krieger dazu, lädt ladeVorlagen ihn vor dem Start nach)
const truppeJetzt = () => { const d = dorfSpeicher.lies(); return WDH ? WDH.kampf.truppe : d && kampfFrei(d) ? PROBE_UEBERFALL ? aufstellung(d) : bereiteTruppe(aktualisiere(d, server.jetzt())) : TRUPPE; };
const BRAUCHT = new Set(['wache', ...FEIND.wachen.map(w => w.typ ?? 'wache'), ...(SCHLACHT ? heerVon(SCHLACHT).map(h => h.typ) : [])]);
const brauche = truppe => { for (const [k, n] of Object.entries(truppe)) if (n > 0) BRAUCHT.add(k); };
// Hinweis im Startfenster, wenn besondere Gegner kommen (seit 8.12. abends)
const GEGNER_HINWEIS = [BRAUCHT.has('draugr') && '💀 ' + T('Draugr: Pfeile richten bei ihnen nur halb so viel aus.'), BRAUCHT.has('frostriese') && '🧊 ' + T('Frostriese: Seine Keule trifft alle, die dicht beieinander stehen.'),
  BRAUCHT.has('seeschlange') && '🐍 ' + T('Seeschlange: Sie liegt vor dem Strand. Setz dort nicht ab, greif von der Seite an.'), BRAUCHT.has('drache') && '🐉 ' + T('Drache: Im Flug treffen ihn nur Pfeile und Speere. Sein Feuer trifft alle, die vor ihm stehen.')].filter(Boolean).join(' ');
const GLUT = 0.38;   // Eigenleuchten: die kleinen Figuren sollen sich von der Wiese abheben
// Feinheit der Waffen: vorläufig 30k, bis der User gewählt hat (?waffe=10k|30k|100k, ?waffe=ohne lässt sie weg)
const WAFFE_FEIN = Q.get('waffe') === 'ohne' ? null : WAFFEN_FEINHEIT.includes(Q.get('waffe')) ? Q.get('waffe') : STANDARD_FEINHEIT;
const waffeDatei = name => WAFFE_FEIN && WAFFEN[name] ? WAFFEN[name].datei(WAFFE_FEIN) : null;
// Aussehen je Ausbau-Stufe (seit 26.12., js/stufenlook.js): Stufen der eigenen Krieger und der Dorfwache des Gegners.
// Vor dem Kampf aus dem eigenen Dorf, ab kampfStart die des Servers (dieselben, mit denen gerechnet wird).
let eigeneStufen = (() => { const d = dorfSpeicher.lies(); return d ? dorfBonus(d).stufen ?? {} : {}; })();
const feindStufen = () => (ZIEL_SERVER?.dorf ?? ZIEL_STAND)?.krieger?.stufen ?? {};
const lookFuer = (typ, eigen) => lookVon(typ, (eigen ? eigeneStufen : feindStufen())[typ] ?? 1);
const loader = new GLTFLoader(), vorlagen = {}, fehlend = []; loader.setMeshoptDecoder(MeshoptDecoder);
// Bilder auf Figuren und Waffen im Raubzug verkleinert (seit 5.12.): die Krieger sind im Bild klein, und mit den neuen
// Gegnern kämen sonst bis zu 8 Figuren mit je 2048er-Bildern zusammen (fast 900 MB Grafikspeicher, Safari stürzt ab).
// Farbe 1024 (Anführer 2048), Unebenheit und Glanz halb so groß, Waffen 512.
function verkleinere(t, max) { const i = t.image; if (!i?.width || i.width <= max || t.userData.klein) return;
  const c = document.createElement('canvas'), f = max / Math.max(i.width, i.height); c.width = Math.round(i.width * f); c.height = Math.round(i.height * f);
  c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); i.close?.(); t.image = c; t.userData.klein = true; t.needsUpdate = true; }
async function ladeVorlagen() {
  const dateien = [...new Set(Object.entries(AUSSEHEN).filter(([k]) => BRAUCHT.has(k)).flatMap(([k, a]) => [a.datei, ...[lookFuer(k, true), lookFuer(k, false)].flatMap(l => [l.waffe ?? a.waffe, l.links ?? a.links]).map(w => w && waffeDatei(w))]).filter(Boolean))]
    .filter(d => !vorlagen[d] && !fehlend.includes(d));
  await Promise.all(dateien.map(async d => { if (Q.get('ohne') === 'modelle') { fehlend.push(d); return; }
    try { const g = await mitWiederholung(() => loader.loadAsync(d)), box = new THREE.Box3().setFromObject(g.scene);
      const held = d === AUSSEHEN.anfuehrer.datei, figur = /modelle\/[a-z-]+-(60k|80k|250k|600k)\.glb$/.test(d);   // sonst eine Waffe
      g.scene.traverse(o => { for (const m of [].concat(o.material || [])) for (const k in m) if (m[k]?.isTexture) verkleinere(m[k], !figur ? 512 : (held ? 2048 : 1024) / (k === 'map' ? 1 : 2)); });
      vorlagen[d] = { szene: g.scene, clips: g.animations, h: box.max.y - box.min.y, y0: box.min.y }; }
    catch (e) { fehlend.push(d); } }));
}
function baueFigur(f) {
  const a = AUSSEHEN[f.typ], v = vorlagen[a.datei], grp = new THREE.Group(), eigen = f.team === 0, look = lookFuer(f.typ, eigen), waffe = look.waffe ?? a.waffe, links = look.links ?? a.links;
  // grp trägt nur die Lage; gedreht wird allein der Körper, damit Ring und Lebensbalken gerade bleiben
  const koerper = new THREE.Group(); grp.add(koerper);
  const s = { grp, koerper, mixer: null, akt: {}, jetzt: null, mats: [], r: f.r, schlagNr: f.schlagNr, zustand: '', totSeit: 0, eigen, glut: a.glut ?? GLUT, eigenMat: !!a.eigen, schreiEnde: 0, hieb: null, ruck: 0, zuck: 0, stossX: 0, stossZ: 0, wipp: 0, blitz: 0, spur: null, spurY: a.hoehe * 0.62 };
  if (!a.tier) koerper.rotation.order = 'YXZ';   // Neigung nach vorn/hinten in Blickrichtung (Hieb, Treffer)
  if (v) { const m = kloneSkelett(v.szene); m.position.y = -v.y0; const halter = new THREE.Group(); halter.add(m); halter.scale.setScalar(a.hoehe / v.h * look.gross); koerper.add(halter);
    m.traverse(o => { if (!o.isMesh) return; o.castShadow = true; o.frustumCulled = false;
      if (a.eigen) { const neu = o.material.clone(); neu.emissive = new THREE.Color(0xffffff); neu.emissiveMap = neu.map; neu.emissiveIntensity = s.glut; faerbeFigur(neu, f.typ, look); o.material = neu; s.mats.push(neu); return; }
      const alt = o.material, neu = new THREE.MeshLambertMaterial({ map: alt.map, color: a.ton });
      neu.color.multiplyScalar(1.9); neu.emissive = new THREE.Color(a.ton); neu.emissiveMap = alt.map; neu.emissiveIntensity = s.glut; o.material = neu; s.mats.push(neu); });
    s.mixer = new THREE.AnimationMixer(m); for (const c of v.clips) s.akt[c.name] = s.mixer.clipAction(c);
    const wv = waffe && vorlagen[waffeDatei(waffe)];   // Waffe in die rechte Hand, leuchtet beim Kriegsschrei mit
    if (wv && v.clips.length) { s.waffe = haengeAn(m, wv.szene, WAFFEN[waffe], a.hoehe);
      s.waffe?.traverse(o => { if (!o.isMesh) return; const neu = o.material.clone(); neu.emissive = new THREE.Color(0xffffff); neu.emissiveMap = neu.map; neu.emissiveIntensity = s.glut; faerbeWaffe(neu, waffe, look, o.geometry); o.material = neu; s.mats.push(neu); }); }
    const sv = links && vorlagen[waffeDatei(links)];   // linke Hand: Schild (Schildträger) oder Bogen (Bogenschützin)
    if (sv && v.clips.length) { s.links = haengeAn(m, sv.szene, WAFFEN[links], a.hoehe, 'Left');
      s.links?.traverse(o => { if (!o.isMesh) return; const neu = o.material.clone(); neu.emissive = new THREE.Color(0xffffff); neu.emissiveMap = neu.map; neu.emissiveIntensity = s.glut; faerbeWaffe(neu, links, look, o.geometry); o.material = neu; s.mats.push(neu); }); }
    // Pfeil auf der Sehne (seit 5.12.): liegt beim Spannen von der rechten Hand zum Bogen, fliegt beim Schuss los
    if (a.schuss && s.links) { m.traverse(o => { if (/RightHand$/.test(o.name)) s.rHand = o; }); if (s.rHand) { s.sehne = new THREE.Mesh(pfeilGeo, pfeilMat); s.sehne.visible = false; grp.add(s.sehne); } }
    if (a.tier) { s.tier = macheTier(m, a.tier); s.tierArt = a.tier; s.hoehe = 0; s.schnapp = 0; s.feuerGlut = 0; s.ab = 0; }   // Drache, Seeschlange: Bewegung aus dem Code
    { const z = stilFuer(m); s.mats = s.mats.map(x => z.get(x) ?? x); }   // Stil: Umrisse, bei „gezeichnet“ Toon (Leuchten bleibt)
  } else { const mat = lambert(new THREE.Color(a.ton).multiplyScalar(0.8)); s.mats.push(mat);
    const k = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, a.hoehe - 1.0, 6, 12), mat); k.position.y = a.hoehe / 2 - 0.1; k.castShadow = true;
    const kopf = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 10), mat); kopf.position.y = a.hoehe - 0.24; kopf.castShadow = true; koerper.add(k, kopf); }
  const gross = f.typ === 'anfuehrer' || !!a.riese;
  const ring = new THREE.Mesh(new THREE.RingGeometry(f.radius * (gross ? 1.25 : 1.05), f.radius * (gross ? 1.75 : 1.45), 24).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: eigen ? 0xffd27a : 0xff5a4a, transparent: true, opacity: 0.9, depthWrite: false }));
  ring.position.y = 0.04; grp.add(ring); s.ring = ring;
  s.balken = balken(a.balkenBreite ?? (a.riese ? 2.2 : gross ? 1.5 : 1.0), eigen ? 0x6fd35a : 0xff6a5a); s.balken.position.y = a.hoehe * look.gross + 0.4; grp.add(s.balken);
  // Frostriese auffälliger (seit 9.12., Wunsch des Users): eisblaues Leuchten, eigenes Licht, pulsierender Ring, Zeiger über dem Kopf
  if (a.riese) { const st = a.leuchtStark ?? 0.55; for (const m of s.mats) if (m.emissive) { m.emissive.set(a.leucht ?? 0x3f8cff); m.emissiveIntensity = st; } s.glut = st;
    ring.material.color.set(a.zeigerFarbe ?? 0x58b4ff); ring.material.blending = THREE.AdditiveBlending; s.puls = ring; s.ringFarbe = a.zeigerFarbe ?? null;
    const licht = new THREE.PointLight(a.licht ?? 0x6ab8ff, 14, 9, 1.6); licht.position.y = a.hoehe * 0.6; grp.add(licht); s.licht = licht;
    const zeiger = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.8, 4).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: a.zeigerFarbe ?? 0x7cc8ff, depthTest: false, transparent: true, opacity: 0.95 }));
    zeiger.renderOrder = 5; zeiger.position.y = a.hoehe + 1.5; grp.add(zeiger); s.zeiger = zeiger; s.zeigerY = a.hoehe + 1.5; s.balken.position.y = a.hoehe + 0.6; }
  grp.position.set(f.x, 0, f.z); koerper.rotation.y = f.r; scene.add(grp); return s;
}
function spiele(s, name, einmal, dauer) { // Bewegung wechseln, weich überblenden
  const a = s.akt[name]; if (!a || (s.jetzt === a && !einmal)) return;
  // Überblendung je Wechsel (seit 2.1. länger, damit nichts hart umschaltet): aus dem Lauf in den Hieb, aus dem Hieb in die Kampfhaltung, Lauf und Stehen
  const vonHieb = s.jetzt === s.akt.schlag1 || s.jetzt === s.akt.schlag2;
  const blende = name.startsWith('schlag') ? (vonHieb ? 0.06 : 0.1) : name === 'tod' ? 0.12 : vonHieb ? 0.25 : 0.2;
  a.reset(); a.setLoop(einmal ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = true; a.timeScale = dauer ? a.getClip().duration / dauer : 1;
  if (s.jetzt && s.jetzt !== a) { a.crossFadeFrom(s.jetzt, blende, false); a.play(); } else a.fadeIn(blende).play(); s.jetzt = a;
}
// Kriegsschrei des Anführers: die Bewegung betrifft nur Oberkörper und Arme und liegt mit hohem Gewicht über dem, was
// die Figur gerade tut. Die Beine laufen oder stehen also weiter.
function rufe(s) { const a = s?.akt.schrei; if (!a) return; const dauer = 1.5;
  a.reset(); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; a.timeScale = a.getClip().duration / dauer; a.weight = 8; a.fadeIn(0.15).play(); s.schreiEnde = zeit + dauer - 0.3; }
// Hieb (seit 1.1.): Der Treffer sitzt K.SCHLAG_VERZUG nach dem Ausholen. Damit die Bewegung dazu passt, läuft sie nicht gleichmäßig ab:
// kurz ausholen, schnell zuschlagen (die Waffe ist im Moment des Treffers am schnellsten), dann ausschwingen und zurück in die Kampfhaltung.
// Nur Bild: die Regeln merken davon nichts.
const hiebPunkte = new Map(), _h0 = new THREE.Vector3(), _h1 = new THREE.Vector3();
function hiebPunkt(v, clip) {   // Anteil der Bewegung, an dem die rechte Hand am schnellsten ist
  if (hiebPunkte.has(clip)) return hiebPunkte.get(clip);
  let p = 0.45, hand = null; v.szene.traverse(o => { if (!hand && /RightHand$/.test(o.name)) hand = o; });
  if (hand) { const m = new THREE.AnimationMixer(v.szene), a = m.clipAction(clip), n = 30; let best = 0; a.play();
    for (let i = 0; i <= n; i++) { a.time = clip.duration * i / n; m.update(0); v.szene.updateMatrixWorld(true); hand.getWorldPosition(_h1); if (i) { const d = _h1.distanceTo(_h0); if (d > best) { best = d; p = (i - 0.5) / n; } } _h0.copy(_h1); }
    m.stopAllAction(); m.uncacheRoot(v.szene); v.szene.updateMatrixWorld(true); }
  p = klemme(p + 0.04, 0.25, 0.7); hiebPunkte.set(clip, p); return p; }
function starteHieb(s, f, a, dauer) { const akt = s.jetzt, v = vorlagen[a.datei]; if (!akt || !s.mixer || !v) return;
  dauer *= 1 + ((f.id * 37) % 9 - 4) * 0.012;   // je Figur ein wenig anders, sonst schlagen alle im Gleichschritt
  akt.timeScale = 0; s.hieb = { akt, t: 0, dauer, lang: akt.getClip().duration, p: hiebPunkt(v, akt.getClip()), tv: Math.min(K.SCHLAG_VERZUG, dauer * 0.5) }; }
function fuehreHieb(s, f, dt) { const h = s.hieb; if (!h) return;
  if (f.zustand !== 'kampf' || s.jetzt !== h.akt) { s.hieb = null; return; }
  h.t += dt; let k;
  if (h.t < h.tv) { const u = h.t / h.tv;   // ausholen (wird langsamer), dann zuschlagen (wird schneller)
    if (u < 0.55) { const w = u / 0.55; k = h.p * 0.5 * (1 - (1 - w) * (1 - w)); s.ruck = -0.09 * Math.sin(w * Math.PI / 2); }
    else { const w = (u - 0.55) / 0.45; k = h.p * (0.5 + 0.5 * w * w); s.ruck = lerp(-0.09, 0.15, w * w); } }
  else { const u = Math.min(1, (h.t - h.tv) / Math.max(0.05, h.dauer - h.tv)), w = 1 - (1 - u) * (1 - u); k = h.p + (1 - h.p) * w; s.ruck = 0.15 * (1 - u) * (1 - u); }
  h.akt.time = k * h.lang;
  if (h.t >= h.dauer) { s.hieb = null; spiele(s, 'steh', false); } }   // zurück in die Kampfhaltung statt in der Endpose zu erstarren
// Waffenspur (seit 2.1.): heller Bogen hinter der Klinge, nur im schnellen Teil des Hiebs; verblasst sofort wieder. Nicht bei Grafik „sparsam“.
const BLITZ = 0.8;   // Aufleuchten einer getroffenen Figur (Zusatz zum Eigenleuchten)
const SPUR_N = 16, SPUR_Z = 4, spurMat = new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
const spurIndex = (() => { const l = []; for (let i = 0; i < SPUR_N - 1; i++) { const a = 2 * i; l.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } return l; })(), _sm = new THREE.Matrix4(), _si = new THREE.Matrix4();
function spurSpitze(s) {   // äußerstes Ende der Waffe, in ihrem eigenen Maß (einmal je Figur gemessen)
  if (s.spitze !== undefined) return s.spitze; s.spitze = null; s.grp.updateMatrixWorld(true);
  const box = new THREE.Box3(); _si.copy(s.waffe.matrixWorld).invert();
  s.waffe.traverse(o => { if (!o.isMesh) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); box.union(o.geometry.boundingBox.clone().applyMatrix4(_sm.multiplyMatrices(_si, o.matrixWorld))); });
  if (box.isEmpty()) return null;
  const g = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3()), ax = g.x >= g.y && g.x >= g.z ? 'x' : g.y >= g.z ? 'y' : 'z';
  c[ax] = Math.abs(box.max[ax]) > Math.abs(box.min[ax]) ? box.max[ax] : box.min[ax]; return s.spitze = c; }
function zieheSpur(s, dt, an) {
  if (dt > 0.05) an = false; else if (dt <= 0) return;   // ruckelt das Bild, gäbe es nur Splitter statt eines Bogens; im kurzen Halt steht auch die Spur
  let p = s.spur;
  if (an && !p) { if (grafik.stufe === 'sparsam' || !spurSpitze(s)) return;
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SPUR_N * 6), 3)); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(SPUR_N * 6), 3)); geo.setIndex(spurIndex);
    p = s.spur = { mesh: new THREE.Mesh(geo, spurMat), n: 0, aus: 0, a: new THREE.Vector3(), b: new THREE.Vector3() }; p.mesh.frustumCulled = false; p.mesh.renderOrder = 3; scene.add(p.mesh); }
  if (!p) return;
  const pos = p.mesh.geometry.attributes.position, far = p.mesh.geometry.attributes.color;
  if (an) { s.grp.updateMatrixWorld(true); s.waffe.getWorldPosition(_h0); s.waffe.localToWorld(_h1.copy(s.spitze)); _h0.lerp(_h1, 0.78);   // nur die Spitze der Waffe zieht die Spur: ein schmaler Streifen
    if (!p.n) { for (let i = 0; i < SPUR_N; i++) { pos.setXYZ(2 * i, _h0.x, _h0.y, _h0.z); pos.setXYZ(2 * i + 1, _h1.x, _h1.y, _h1.z); } p.n = 1; }
    else {   // zwischen zwei Bildern liegt ein gutes Stück Schwung: Zwischenpunkte auf einem Bogen um die Brust der Figur, sonst wäre die Spur eckig
      _sp.set(s.grp.position.x, s.grp.position.y + s.spurY, s.grp.position.z); pos.array.copyWithin(6 * SPUR_Z, 0, (SPUR_N - SPUR_Z) * 6);
      for (let k = 1; k <= SPUR_Z; k++) { const u = k / SPUR_Z, i = SPUR_Z - k; bogen(p.a, _h0, u, _sa); pos.setXYZ(2 * i, _sa.x, _sa.y, _sa.z); bogen(p.b, _h1, u, _sa); pos.setXYZ(2 * i + 1, _sa.x, _sa.y, _sa.z); }
      p.n = Math.min(SPUR_N, p.n + SPUR_Z); }
    p.a.copy(_h0); p.b.copy(_h1); p.aus = 0; pos.needsUpdate = true; }
  else p.aus += dt;
  const blass = 1 - p.aus / 0.12; if (blass <= 0) { loeseSpur(s); return; }
  for (let i = 0; i < SPUR_N; i++) { const w = 1 - i / p.n, h = i < p.n ? blass * w * w * 0.3 : 0; far.setXYZ(2 * i, 0, 0, 0); far.setXYZ(2 * i + 1, h, h * 0.93, h * 0.72); }
  far.needsUpdate = true; }
// Punkt zwischen a und b auf einem Bogen um _sp (Richtung gedreht, Abstand gemittelt)
const _sp = new THREE.Vector3(), _sa = new THREE.Vector3(), _sb = new THREE.Vector3(), _sq = new THREE.Quaternion(), _s1 = new THREE.Quaternion();
function bogen(a, b, u, ziel) { ziel.copy(a).sub(_sp); _sb.copy(b).sub(_sp); const la = ziel.length(), lb = _sb.length(); if (la < 1e-4 || lb < 1e-4) return ziel.copy(a).lerp(b, u);
  ziel.divideScalar(la); _sb.divideScalar(lb); _sq.setFromUnitVectors(ziel, _sb); _s1.identity().slerp(_sq, u); return ziel.applyQuaternion(_s1).multiplyScalar(la + (lb - la) * u).add(_sp); }
function loeseSpur(s) { if (!s.spur) return; scene.remove(s.spur.mesh); s.spur.mesh.geometry.dispose(); s.spur = null; }
function zeigeFigur(s, f, dt, anteil, r) {
  const t = EINHEITEN[f.typ], eilig = f.schreiBis > r.zeit && f.zustand !== 'tot';
  const x = f.px === undefined ? f.x : lerp(f.px, f.x, anteil), z = f.pz === undefined ? f.z : lerp(f.pz, f.z, anteil);
  s.grp.position.x = x; s.grp.position.z = z;
  let dr = f.r - s.r; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); s.r += dr * (1 - Math.exp(-dt * 14)); s.koerper.rotation.y = s.r;
  const a = AUSSEHEN[f.typ];
  if (s.zeiger) { const lebt = f.zustand !== 'tot'; s.zeiger.visible = lebt; s.zeiger.position.y = s.zeigerY + Math.sin(zeit * 4) * 0.25; s.zeiger.rotation.y = zeit * 2; if (lebt) s.puls.scale.setScalar(1 + 0.18 * Math.sin(zeit * 5)); }
  if (s.tier) { zeigeTier(s, f, dt, a); return; }
  if (s.schreiEnde && (zeit > s.schreiEnde || f.zustand === 'tot')) { s.akt.schrei.fadeOut(0.3); s.schreiEnde = 0; }
  if (f.zustand === 'tot') { if (s.zustand !== 'tot') { spiele(s, 'tod', true, a.tod ?? 0.9); s.ring.visible = false; s.balken.visible = false; if (!s.mixer) s.koerper.rotation.z = 1.4; }
    s.totSeit += dt; if (s.totSeit > 2.2) s.grp.position.y = -Math.min(1.6, (s.totSeit - 2.2) * 0.9); if (s.totSeit > 4.2) { s.grp.visible = false; loeseSpur(s); } }
  else if (f.zustand === 'kampf') { if (s.schlagNr !== f.schlagNr) { s.schlagNr = f.schlagNr; const dauer = (a.schuss ? t.takt * 0.85 : Math.min(0.7, t.takt * 0.8)) / (eilig ? K.SCHREI_FAKTOR : 1);
      spiele(s, s.akt.schlag2 && f.schlagNr % 2 === 0 ? 'schlag2' : 'schlag1', true, dauer); if (!a.schuss && !f.heilt && EINHEITEN[f.typ].schaden > 0) starteHieb(s, f, a, dauer); } else if (s.zustand !== 'kampf') spiele(s, 'steh', false); }
  else if (f.zustand === 'lauf') { spiele(s, 'lauf', false); if (s.jetzt === s.akt.lauf) s.jetzt.timeScale = t.tempo / (a.lauf ?? 3.4) * (eilig ? K.SCHREI_FAKTOR : 1); }
  else spiele(s, 'steh', false);
  s.zustand = f.zustand; fuehreHieb(s, f, dt); s.mixer?.update(dt);
  { const h = s.hieb; if (s.spur || (h && s.waffe && !a.riese)) zieheSpur(s, dt, !!h && f.zustand === 'kampf' && h.t > h.tv * 0.5 && h.t < h.tv + 0.07); }
  s.blitz = Math.max(0, s.blitz - dt / 0.14);
  // Treffer: ein paar Zentimeter zurückgeworfen und kurz nach hinten geneigt; in der Kampfhaltung leichtes Wippen
  { const ab = Math.exp(-dt * 14); s.stossX *= ab; s.stossZ *= ab; s.zuck *= Math.exp(-dt * 11); if (!s.hieb) s.ruck *= Math.exp(-dt * 12);
    const lebt = f.zustand !== 'tot'; s.wipp += ((lebt && f.zustand === 'kampf' && !s.hieb ? 1 : 0) - s.wipp) * (1 - Math.exp(-dt * 8));
    s.koerper.position.set(lebt ? s.stossX : 0, lebt && s.mixer ? s.wipp * 0.018 * Math.sin(zeit * 7 + f.id) : 0, lebt ? s.stossZ : 0);
    if (s.mixer) s.koerper.rotation.x = lebt ? s.ruck - 0.13 * s.zuck : 0; }
  if (s.sehne) { const j = s.jetzt, an = f.zustand === 'kampf' && j === s.akt.schlag1 && j.time / j.getClip().duration > 0.45;
    s.sehne.visible = an;
    if (an) { s.grp.updateMatrixWorld(true); s.rHand.getWorldPosition(_hand); s.links.getWorldPosition(_bogen).sub(_hand).normalize();
      s.sehne.position.copy(_hand).addScaledVector(_bogen, 0.3).sub(s.grp.position); _bogen.add(s.sehne.position); s.sehne.lookAt(_bogen.add(s.grp.position)); } }
  if (f.zustand !== 'tot') { setzeBalken(s.balken, f.leben / f.maxLeben);
    for (const m of s.mats) if (m.emissiveMap) m.emissiveIntensity = (eilig ? s.glut + (s.eigenMat ? 0.22 : 0.4) * (1 + 0.5 * Math.sin(zeit * 14)) : s.glut) + s.blitz * BLITZ;
    s.ring.material.color.setHex(eilig ? 0xffffff : s.eigen ? 0xffd27a : 0xff5a4a); }
}

// Drache und Seeschlange (seit 10.12.): Höhe, Drehung, Tod und die Bewegung des Netzes (js/tierbewegung.js)
const FLUG_HOEHE = 5.2, FEUER_FLUG = 0.9;   // FEUER_FLUG (seit 2.1.): so lange bleibt der Drache im Bild noch in der Luft, wenn er Feuer speit (in den Regeln landet er im selben Augenblick)
function zeigeTier(s, f, dt, a) {
  const lebt = f.zustand !== 'tot', k = 1 - Math.exp(-dt * 3);
  if (s.zeiger) { s.zeiger.visible = lebt; s.zeiger.position.y = s.zeigerY + s.hoehe + Math.sin(zeit * 4) * 0.25; s.zeiger.rotation.y = zeit * 2; if (lebt) s.puls.scale.setScalar(1 + 0.18 * Math.sin(zeit * 5)); }
  if (s.schlagNr !== f.schlagNr) { s.schlagNr = f.schlagNr; s.schnapp = 1; }
  s.schnapp = Math.max(0, s.schnapp - dt * 2.2); s.feuerGlut = Math.max(0, s.feuerGlut - dt * 1.4);
  if (!lebt) { if (s.zustand !== 'tot') { s.ring.visible = false; s.balken.visible = false; if (s.licht) s.licht.intensity = 0; } s.totSeit += dt; }
  s.zustand = f.zustand;
  const tot = lebt ? 0 : Math.min(1, s.totSeit / 1.4);
  if (s.tierArt === 'drache') {
    // fliegt: hoch über dem Feld, leicht auf und ab; Boden: landet; tot: stürzt und kippt zur Seite
    s.feuerFlug = Math.max(0, (s.feuerFlug ?? 0) - dt); const oben = lebt && (f.fliegt || s.feuerFlug > 0);
    const ziel = oben ? FLUG_HOEHE + Math.sin(zeit * 1.3) * 0.4 : 0;
    s.hoehe += (ziel - s.hoehe) * (lebt ? k : Math.min(1, dt * 4)); s.koerper.position.y = s.hoehe;
    s.flug = (s.flug ?? 1) + ((oben ? 1 : 0) - (s.flug ?? 1)) * (1 - Math.exp(-dt * 4));
    s.koerper.rotation.x = lebt ? -0.12 * s.flug + 0.15 * s.feuerGlut : 0; s.koerper.rotation.z = 1.2 * tot;
    s.balken.position.y = a.hoehe + 0.4 + s.hoehe;
    if (s.licht) s.licht.intensity = lebt ? 14 + 60 * s.feuerGlut : 0;
    s.tier.bewege(zeit, { flug: Math.max(s.flug, tot), feuer: s.feuerGlut, tot });
  } else {
    // Seeschlange: liegt halb im Wasser (a.senk), schaut ungefähr zum Land (−z), taucht unter und wieder auf
    const unten = !!f.unten || !lebt, ziel = unten ? -a.hoehe * 1.15 : -a.hoehe * (a.senk ?? 0);
    s.hoehe += (ziel - s.hoehe) * (1 - Math.exp(-dt * (unten ? 2.2 : 3))); s.koerper.position.y = s.hoehe;
    let w = f.r - Math.PI; w = Math.atan2(Math.sin(w), Math.cos(w)); const blick = Math.PI + Math.max(-0.9, Math.min(0.9, w));
    let dr = blick - s.r; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); s.r += dr * (1 - Math.exp(-dt * 3)); s.koerper.rotation.y = s.r;
    // der Leib liegt hinter dem Kopf im Meer: Körper um insMeer Meter vom Kopf weg verschoben (Ring und Balken bleiben an ihrem Platz)
    s.koerper.position.x = -Math.sin(s.r) * (a.insMeer ?? 0); s.koerper.position.z = -Math.cos(s.r) * (a.insMeer ?? 0);
    s.balken.visible = lebt && !f.unten; s.ring.visible = lebt && !f.unten; if (s.zeiger) s.zeiger.visible = lebt && !f.unten;
    s.tier.bewege(zeit, { schnapp: s.schnapp, tot });
  }
  if (lebt) { setzeBalken(s.balken, f.leben / f.maxLeben); if (s.blitz > 0 || s.blitzte) { s.blitz = Math.max(0, s.blitz - dt / 0.14); s.blitzte = s.blitz > 0; for (const m of s.mats) if (m.emissiveMap) m.emissiveIntensity = s.glut + s.blitz * BLITZ; } }
  if (!lebt && s.totSeit > 4.5) s.grp.visible = false;
}

// =====================================================================
// Effekte und Ton
// =====================================================================
const fleck = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), v = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  v.addColorStop(0, 'rgba(255,255,255,1)'); v.addColorStop(0.4, 'rgba(255,255,255,.55)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const teile = [];
function funken(x, y, z, farbe, n, wucht, staub = false) {
  if (grafik.stufe === 'sparsam') n = Math.ceil(n / 2);
  for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fleck, color: farbe, blending: staub ? THREE.NormalBlending : THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: staub ? 0.6 : 1 }));
    const a = Math.random() * 6.283, v = (0.4 + Math.random()) * wucht; s.position.set(x, y, z);
    s.userData = { vx: Math.cos(a) * v, vy: (staub ? 0.6 : 1) + Math.random() * wucht * 0.8, vz: Math.sin(a) * v, t: 0, d: (staub ? 0.8 : 0.3) + Math.random() * 0.3, g: (staub ? 0.7 : 0.16) + Math.random() * 0.25, fall: staub ? 1.5 : 9, o: staub ? 0.6 : 1 };
    scene.add(s); teile.push(s); }
}
// Trümmer (seit 1.1.): kantige Brocken bei großen Einschlägen (Keule, Katapult, Drachenfeuer); fliegen im Bogen, prallen einmal ab
const brockenGeo = new THREE.DodecahedronGeometry(0.11, 0), brockenMat = {};
function truemmer(x, z, n, farbe, wucht = 4) {
  if (grafik.stufe === 'sparsam') n = Math.ceil(n / 2);
  const mat = brockenMat[farbe] ??= new THREE.MeshLambertMaterial({ color: farbe, flatShading: true });
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(brockenGeo, mat), a = Math.random() * 6.283, v = (0.5 + Math.random()) * wucht * 0.5, g = 0.6 + Math.random() * 1.1;
    m.position.set(x + Math.cos(a) * 0.3, 0.2, z + Math.sin(a) * 0.3); m.scale.setScalar(g); m.rotation.set(a, a * 2, 0);
    m.userData = { brocken: true, t: 0, d: 0.7 + Math.random() * 0.5, vx: Math.cos(a) * v, vy: 2.5 + Math.random() * wucht, vz: Math.sin(a) * v, g }; scene.add(m); teile.push(m); }
}
// Treffer an einer Figur (seit 1.1.): Funken in Brusthöhe, etwas Staub am Boden, die Figur wird ein paar Zentimeter vom Gegner weggestoßen.
// Verschoben wird nur das Bild (s.koerper), nie die Figur der Regeln.
function trefferBild(e) {
  const r = app.r, g = r.figuren[e.id], s = app.figBild?.get(e.id), a = g && AUSSEHEN[g.typ], y = (s?.hoehe ?? 0) + (a?.hoehe ?? 2) * 0.55;
  funken(e.x, y, e.z, 0xffe8c0, 4, 2.4); if (!g?.fliegt) funken(e.x, 0.15, e.z, 0xb8a888, 2, 1.0, true);
  if (s && g && g.zustand !== 'tot') s.blitz = 1;   // kurz aufleuchten
  if (!g || !s || s.tier || g.zustand === 'tot') return;
  let dx = -Math.sin(g.r), dz = -Math.cos(g.r), nah = 4;   // weg vom nächsten Gegner; ist keiner nah (Pfeil, Stein), dann nach hinten
  for (const h of r.figuren) { if (h.team === g.team || h.zustand === 'tot') continue; const d = Math.hypot(g.x - h.x, g.z - h.z); if (d < nah && d > 0.01) { nah = d; dx = (g.x - h.x) / d; dz = (g.z - h.z) / d; } }
  const w = a?.riese ? 0.03 : 0.08; s.stossX = klemme(s.stossX + dx * w, -0.14, 0.14); s.stossZ = klemme(s.stossZ + dz * w, -0.14, 0.14); s.zuck = a?.riese ? 0.3 : 1;
}
const pfeilGeo = new THREE.BoxGeometry(0.05, 0.05, 0.7), pfeilMat = new THREE.MeshBasicMaterial({ color: 0x3a2a18 });
function pfeil(e) { const m = new THREE.Mesh(pfeilGeo, pfeilMat); m.userData = { pfeil: true, t: 0, d: Math.max(0.08, e.dauer), a: new THREE.Vector3(e.vx, e.vy, e.vz), b: new THREE.Vector3(e.nx, e.ny, e.nz) }; m.position.copy(m.userData.a); scene.add(m); teile.push(m); }
// Katapult, Speerschleuder, Pech (seit 26.12.): Stein im hohen Bogen, dicker Speer, brennende Lache
const steinGeo = new THREE.IcosahedronGeometry(0.34, 0), steinMat = new THREE.MeshLambertMaterial({ color: 0x8a857c, flatShading: true }), speerGeo = new THREE.CylinderGeometry(0.05, 0.05, 1.9, 6).rotateX(Math.PI / 2), speerMat = new THREE.MeshLambertMaterial({ color: 0x5a3c20 });
const spitzeGeo = new THREE.ConeGeometry(0.11, 0.34, 6).rotateX(Math.PI / 2).translate(0, 0, 1.1), spitzeMat = new THREE.MeshLambertMaterial({ color: 0xb8bcc2 });
function fliege(m, e, art) { m.userData = { [art]: true, t: 0, d: Math.max(0.08, e.dauer), a: new THREE.Vector3(e.vx, e.vy, e.vz), b: new THREE.Vector3(e.nx, e.ny, e.nz) }; m.position.copy(m.userData.a); m.castShadow = true; scene.add(m); teile.push(m); }
function lache(x, z, r, farbe, d, o) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: o, depthWrite: false })); m.position.set(x, 0.05, z); m.userData = { pfuetze: true, t: 0, d, o }; scene.add(m); teile.push(m); }
function welle(x, z, farbe = 0xffe2a0, weit = K.SCHREI_RADIUS) { const m = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));
  m.position.set(x, 0.08, z); m.userData = { welle: true, t: 0, d: 0.55, weit }; scene.add(m); teile.push(m); }
// Blitz (seit Regeln 12): heller Zickzack vom Himmel, kurz ein Licht am Boden
function blitz(x, z) {
  const pkt = []; let px = x + (Math.random() - 0.5) * 4, pz = z + (Math.random() - 0.5) * 2;
  for (let y = 26; y > 0; y -= 2.6) { pkt.push(new THREE.Vector3(px, y, pz)); px += (x - px) * 0.35 + (Math.random() - 0.5) * 1.6; pz += (z - pz) * 0.35 + (Math.random() - 0.5) * 1.6; } pkt.push(new THREE.Vector3(x, 0.1, z));
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pkt, false, 'catmullrom', 0), 24, 0.13, 5), new THREE.MeshBasicMaterial({ color: 0xf4fbff, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false }));
  m.userData = { pfuetze: true, t: 0, d: 0.45, o: 1 }; scene.add(m); teile.push(m);
  const l = new THREE.PointLight(0xbfe0ff, 260, 26); l.position.set(x, 3, z); scene.add(l); setTimeout(() => scene.remove(l), 160);
}
// Staub (seit Regeln 12): große, langsam aufsteigende Wolke beim Einsturz
function staubWolke(x, z, r = 1.5, n = 9) { if (grafik.stufe === 'sparsam') n = Math.ceil(n / 2);
  for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fleck, color: 0xb8a890, depthWrite: false, transparent: true, opacity: 0.5 })), a = Math.random() * 6.283, d = Math.random() * r;
    s.position.set(x + Math.cos(a) * d, 0.4 + Math.random() * 0.8, z + Math.sin(a) * d);
    s.userData = { vx: Math.cos(a) * 0.9, vy: 0.9 + Math.random() * 0.8, vz: Math.sin(a) * 0.9, t: 0, d: 1.6 + Math.random() * 1.2, g: 1.6 + Math.random() * 1.6, fall: 0.4, o: 0.5 }; scene.add(s); teile.push(s); } }
// Brand (seit Regeln 12): zerstörte Häuser brennen und rauchen eine Weile nach
const braende = [];
function zeigeBraende(dt) {
  for (let i = braende.length - 1; i >= 0; i--) { const b = braende[i]; b.t += dt; if (b.t > b.bis) { braende.splice(i, 1); continue; }
    b.n = (b.n ?? 0) + dt * (grafik.stufe === 'sparsam' ? 5 : 11) * (1 - b.t / b.bis * 0.6);
    while (b.n >= 1) { b.n--; const rauch = Math.random() < 0.45, a = Math.random() * 6.283, d = Math.random() * b.r * 0.6;
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fleck, color: rauch ? 0x3a3632 : [0xff5a10, 0xff8a20, 0xffc040][Math.floor(Math.random() * 3)], blending: rauch ? THREE.NormalBlending : THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: rauch ? 0.45 : 0.9 }));
      s.position.set(b.x + Math.cos(a) * d, rauch ? 1.4 : 0.3, b.z + Math.sin(a) * d);
      s.userData = { vx: 0.5 + (Math.random() - 0.5) * 0.4, vy: rauch ? 1.6 + Math.random() : 1.2 + Math.random() * 1.2, vz: (Math.random() - 0.5) * 0.4, t: 0, d: rauch ? 2.4 + Math.random() * 1.4 : 0.6 + Math.random() * 0.5, g: rauch ? 1.3 + Math.random() : 0.7 + Math.random() * 0.5, fall: rauch ? -0.2 : 0.2, o: rauch ? 0.45 : 0.9 };
      scene.add(s); teile.push(s); } }
}
const _p = new THREE.Vector3();
function bewegeTeile(dt) {
  for (let i = teile.length - 1; i >= 0; i--) { const s = teile[i], u = s.userData; u.t += dt; const k = u.t / u.d;
    if (k >= 1) { scene.remove(s); if (!u.pfeil && !u.stein && !u.brocken) { s.material.dispose(); if (u.welle || u.pfuetze) s.geometry.dispose(); } teile.splice(i, 1); continue; }
    if (u.stein) { s.position.copy(u.a).lerp(u.b, k); s.position.y += Math.sin(Math.PI * k) * (1.2 + u.d * 3.2); s.rotation.x += dt * 7; s.rotation.z += dt * 4; continue; }
    if (u.brocken) { u.vy -= 14 * dt; s.position.x += u.vx * dt; s.position.y += u.vy * dt; s.position.z += u.vz * dt; if (s.position.y < 0.06) { s.position.y = 0.06; u.vy *= -0.35; u.vx *= 0.6; u.vz *= 0.6; }
      s.rotation.x += dt * 9; s.rotation.z += dt * 6; s.scale.setScalar(u.g * (k > 0.7 ? (1 - k) / 0.3 : 1)); continue; }
    if (u.pfuetze) { s.material.opacity = u.o * (1 - k * k); continue; }
    if (u.zahl) { s.position.y = u.y0 + u.h * (1 - (1 - k) * (1 - k)); s.material.opacity = k < 0.6 ? 1 : (1 - k) / 0.4; continue; }
    if (u.pfeil) { _p.copy(u.a).lerp(u.b, k); _p.y += Math.sin(Math.PI * k) * (0.6 + u.d * 2); s.lookAt(_p); s.position.copy(_p); continue; }
    if (u.welle) { s.scale.setScalar(lerp(0.5, u.weit, k)); s.material.opacity = 0.9 * (1 - k); continue; }
    u.vy -= u.fall * dt; s.position.x += u.vx * dt; s.position.y = Math.max(0.05, s.position.y + u.vy * dt); s.position.z += u.vz * dt; s.scale.setScalar(u.g * (1 + k * (u.fall < 5 ? 1.5 : -0.5))); s.material.opacity = u.o * (1 - k); }
}
function weltZuBild(x, z, y = 0) { _p.set(x, y, z).project(camera); return { x: (_p.x * 0.5 + 0.5) * innerWidth, y: (-_p.y * 0.5 + 0.5) * innerHeight }; }
function schweb(x, z, y, text, html = false) { const p = weltZuBild(x, z, y), el = document.createElement('div'); el.className = 'schweb'; if (html) el.innerHTML = text; else el.textContent = text;   // html nur für eigenen Inhalt (Beute-Bilder)
  el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`; document.body.appendChild(el); setTimeout(() => el.remove(), 1450); }
let ac = null, letzterSchlag = 0;
function ton(freq, dauer, art = 'square', laut = 0.07, ziel = freq) { if (!geraeuschAn() || !app.läuft || tonInfo().geladen.length) return;
  try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = art; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, ziel), t + dauer); g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dauer); } catch (e) {} }
let wackel = 0, bannerUhr = 0, hinweisUhr = 0;
// Beben bei großen Treffern (seit 1.1.): kurzes Wackeln des Bildes, Ausschlag im Verhältnis zum Kamera-Abstand (bei jedem Zoom gleich gut zu sehen)
const bebe = { t: 0, d: 0.2, s: 0 };
function beben(staerke, dauer = 0.2) { if (bebe.t <= 0 || staerke >= bebe.s) { bebe.s = staerke; bebe.d = dauer; bebe.t = dauer; } }
// Kurzer Halt bei großen Treffern (seit 2.1.): das Geschehen steht für einen Wimpernschlag, Funken und Beben laufen weiter. Die Regeln rechnen in
// festen Schritten und merken davon nichts. Nicht im schnellen Vorlauf.
let stopp = 0;
function halt(d = 0.07) { if (app.tempo <= 2) stopp = Math.max(stopp, d); }
// Schadenszahlen (seit 2.1.), nur bei großen Treffern (Keule, Katapult, Drachenfeuer): steigen kurz auf und verblassen
const zahlBilder = new Map();
function zahl(x, y, z, n, farbe) {
  const k = n + farbe; let tex = zahlBilder.get(k);
  if (!tex) { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.font = '900 84px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 12; g.lineJoin = 'round'; g.strokeStyle = '#1c0f06'; g.strokeText('-' + n, 128, 66); g.fillStyle = farbe; g.fillText('-' + n, 128, 66); tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; zahlBilder.set(k, tex); }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, fog: false })), g = kam.d * 0.085;
  s.scale.set(g, g / 2, 1); s.renderOrder = 6; s.position.set(x + (Math.random() - 0.5) * 0.5, y, z); s.userData = { zahl: true, t: 0, d: 0.8, y0: y, h: kam.d * 0.035 }; scene.add(s); teile.push(s); }
function zeigeZahlen(liste) {   // je großem Schlag eine Zahl: der Schaden aller Treffer dieses Rechenschritts, die zu ihm gehören
  for (const e of liste) { if (e.art !== 'wucht' && e.art !== 'einschlag' && e.art !== 'feuer') continue;
    let summe = 0, n = 0, x = 0, z = 0, y = 0, eigen = false;
    for (const t of liste) { if (t.art !== 'treffer' || t.id === undefined || t.gezeigt) continue;
      if (e.art === 'feuer' ? !e.ziele?.includes(t.id) : Math.hypot(t.x - e.x, t.z - e.z) > e.r + 0.01) continue;
      t.gezeigt = true; const g = app.r.figuren[t.id]; summe += t.schaden; n++; x += t.x; z += t.z; eigen ||= g?.team === 0; y = Math.max(y, (app.figBild?.get(t.id)?.hoehe ?? 0) + (AUSSEHEN[g?.typ]?.hoehe ?? 2)); }
    if (n) zahl(x / n, y + 1.2, z / n, summe, eigen ? '#ff7a5a' : '#ffe9b0'); }
}
function verteile(liste) { if (grafik.stufe !== 'sparsam' || liste.length < 40) zeigeZahlen(liste); for (const e of liste) fx(e); }
function banner(text, ms = 1100) { const el = $('banner'); el.textContent = text; el.classList.add('an'); clearTimeout(bannerUhr); bannerUhr = setTimeout(() => el.classList.remove('an'), ms); }
function hinweis(text, falsch = false, ms = 0) { const el = $('hinweis'); el.textContent = text; el.classList.toggle('falsch', falsch); el.classList.toggle('an', !!text); clearTimeout(hinweisUhr); if (ms) hinweisUhr = setTimeout(() => el.classList.remove('an'), ms); }
const BEUTE_BILD = Object.fromEntries(Object.keys(ROH_BILD).map(k => [k, rohBild(k)])), BEUTE_NAME = ROH_NAME;   // gemalte Bilder wie im eigenen Dorf (seit 9.12.)

const _bogen = new THREE.Vector3(), _hand = new THREE.Vector3();
// Feuer des Drachen: Flammen aus dem Maul schräg nach unten in die Richtung des Kegels, über gut eine halbe Sekunde
function feuerStoss(e) {
  const s = app.figBild.get(e.id); if (s) { s.feuerGlut = 1; s.feuerFlug = FEUER_FLUG; }
  const A = AUSSEHEN.drache, dx = Math.sin(e.r), dz = Math.cos(e.r), mx = e.x + dx * A.hoehe * A.maul[0], mz = e.z + dz * A.hoehe * A.maul[0], my = (s?.hoehe ?? FLUG_HOEHE) + A.hoehe * A.maul[1], n = grafik.stufe === 'sparsam' ? 12 : 24;
  beben(0.009); klang('feuer') || ton(90, 0.8, 'sawtooth', 0.08, 40);
  // Flammen als Strom vom Maul bis auf den Boden vor ihm (e.lang Meter weit): jedes Flämmchen startet irgendwo auf der
  // Strecke, fliegt weiter in Stromrichtung und wird dabei größer und blasser
  const vorn = A.hoehe * A.maul[0];
  for (let b = 0; b < 7; b++) setTimeout(() => { for (let i = 0; i < n; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: fleck, color: [0xff4a08, 0xff7a18, 0xffa830][i % 3], blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    const k = Math.random(), w = (Math.random() * 2 - 1) * e.winkel * k, c = Math.cos(w), si = Math.sin(w), d = 0.35 + Math.random() * 0.25;
    const weit = Math.max(e.lang * 0.5, vorn + 1.5) + Math.random() * 3, gx = e.x + dx * weit, gz = e.z + dz * weit;   // vor dem Maul auf den Boden
    const tx = mx + ((gx - mx) * c - (gz - mz) * si), tz = mz + ((gz - mz) * c + (gx - mx) * si);   // Ziel am Boden, im Kegel gedreht
    sp.position.set(mx + (tx - mx) * k, my * (1 - k), mz + (tz - mz) * k);
    sp.userData = { vx: (tx - mx) / 0.9, vy: -my / 0.9 + 1.5, vz: (tz - mz) / 0.9, t: 0, d, g: 0.5 + k * 1.1, fall: 1, o: 0.55 };
    scene.add(sp); teile.push(sp); } }, b * 80);
  setTimeout(() => { for (const id of e.ziele ?? []) { const g = app.r.figuren[id]; if (g) funken(g.x, 0.6, g.z, 0xffa040, 6, 2.6); }
    const weit = Math.max(e.lang * 0.5, vorn + 1.5) + 1.5, gx = e.x + dx * weit, gz = e.z + dz * weit; truemmer(gx, gz, 7, 0x2a1c14, 3.5); funken(gx, 0.3, gz, 0xffc060, 10, 3.5); funken(gx, 0.3, gz, 0x4a4038, 6, 2, true); beben(0.007); halt(0.06); vibriere(50); }, 380);
}
function fx(e) { // Ereignisse aus den Regeln ⇒ Bild und Ton
  const r = app.r;
  if (e.art === 'gesetzt') { funken(e.x, 0.2, e.z, 0xe8d8a8, 5, 1.6, true); if (e.team !== 1) klang('absetzen') || ton(520, 0.08, 'sine', 0.05, 320);
    if (e.typ === 'drache') { banner(T('Der Drache greift an!'), 1800); wackel = Math.max(wackel, 0.45); klang('drache', { tonhoehe: 0 }) || klang('riese', { tonhoehe: 0 }) || ton(60, 1.0, 'sawtooth', 0.12, 35); setTimeout(() => klang('horn', { laut: 0.6, tonhoehe: 0 }), 700); }
    if (e.typ === 'frostriese') { banner(T('Der Frostriese kommt!'), 1600); wackel = Math.max(wackel, 0.4); klang('riese', { tonhoehe: 0 }) || ton(70, 0.9, 'sawtooth', 0.12, 40); setTimeout(() => klang('horn', { laut: 0.6, tonhoehe: 0 }), 500); } }
  // Keule des Frostriesen: eisblaue Welle um den Getroffenen, der Boden bebt
  else if (e.art === 'wucht') { app.wuchten++; welle(e.x, e.z, 0xa8dcff, e.r); funken(e.x, 0.3, e.z, 0xd8f0ff, 10, 3, true); funken(e.x, 0.7, e.z, 0xeaf6ff, 8, 3.6); truemmer(e.x, e.z, 9, SCHNEE ? 0xdcecf8 : 0x7a6a58, 4.5); beben(0.012); halt(); vibriere(35); klang('riese', { laut: 0.8 }) || ton(75, 0.3, 'sawtooth', 0.09, 35); }
  else if (e.art === 'pfeil') { const s = e.id !== undefined && app.figBild.get(e.id);   // Pfeil der Bogenschützin fliegt vom Bogen los
    if (s?.links) { s.links.getWorldPosition(_bogen); e = { ...e, vx: _bogen.x, vy: _bogen.y, vz: _bogen.z }; }
    pfeil(e); klang('pfeil', { laut: e.turm !== undefined ? 0.7 : 1 }) || (e.turm !== undefined && ton(900, 0.05, 'triangle', 0.02, 500)); }
  // Verteidigungen (seit 26.12.)
  else if (e.art === 'stein') { app.wehrSchuesse++; schiesst(e.bau, e.nx, e.nz); fliege(new THREE.Mesh(steinGeo, steinMat), e, 'stein'); funken(e.vx, 1.2, e.vz, 0xc8b898, 4, 1.4, true); klang('axt', { laut: 0.7 }) || ton(110, 0.2, 'triangle', 0.06, 60); }
  else if (e.art === 'einschlag') { welle(e.x, e.z, 0xe8d0a0, e.r); lache(e.x, e.z, e.r * 0.8, 0x2a2018, 1.6, 0.5); funken(e.x, 0.3, e.z, 0xa89880, 12, 3, true); funken(e.x, 0.5, e.z, 0xffd9a0, 8, 4); truemmer(e.x, e.z, 10, 0x6a5a48, 5); beben(0.010); halt(); vibriere(35); klang('einsturz', { laut: 0.5 }) || ton(80, 0.25, 'sawtooth', 0.08, 35); }
  else if (e.art === 'bolzen') { app.wehrSchuesse++; schiesst(e.bau, e.nx, e.nz); const m = new THREE.Mesh(speerGeo, speerMat); m.add(new THREE.Mesh(spitzeGeo, spitzeMat)); fliege(m, e, 'pfeil'); klang('pfeil', { laut: 1, tonhoehe: 0 }) || ton(500, 0.1, 'triangle', 0.04, 250); }
  else if (e.art === 'pech') { app.wehrSchuesse++; lache(e.x, e.z, e.r, 0x14100c, 1.3, 0.45); for (const id of e.ziele) { const g = r.figuren[id]; if (g) funken(g.x, 0.3, g.z, 0xff8a28, 6, 1.8); } funken(e.x, 1.4, e.z, 0xff7a18, 6, 1.6);
    if (zeit - (app.pechUhr ?? -9) > 1.2) { app.pechUhr = zeit; klang('zischen', { laut: 0.6 }) || ton(200, 0.3, 'sawtooth', 0.03, 90); } }
  else if (e.art === 'falle') { app.fallen++; const s = app.bauBild[e.bau]; if (s) { s.haus.visible = true; s.auf = 0; s.haus.scale.set(0.01, 1, 0.01); } funken(e.x, 0.2, e.z, 0x8a7050, 14, 2.6, true); schweb(e.x, e.z, 2.4, T('Fallgrube!')); wackel = Math.max(wackel, 0.2); klang('fall', { laut: 1 }); klang('einsturz', { laut: 0.35 }) || ton(140, 0.3, 'sawtooth', 0.08, 40); }
  else if (e.art === 'treffer') { if (e.bau !== undefined) { app.bauBild[e.bau].wackel = 0.18; funken(e.x + (Math.random() - 0.5), 0.9, e.z + 0.8, 0xd8b070, 2, 2); } else trefferBild(e);
    if (zeit - letzterSchlag > 0.07) { letzterSchlag = zeit; klang(e.bau !== undefined ? 'axt' : (e.id & 1 ? 'schwert' : 'axt')) || ton(e.bau !== undefined ? 130 : 180, 0.09, 'sawtooth', 0.035, 60); } }
  else if (e.art === 'tod') { funken(e.x, 1, e.z, e.team === 0 ? 0xffb090 : 0xffe0a0, 8, 3); klang('fall', { tonhoehe: 0.12 }) || ton(e.team === 0 ? 150 : 240, 0.25, 'sawtooth', 0.06, 50); }
  else if (e.art === 'einsturz') { const b = r.bauten[e.bau]; funken(e.x, 1, e.z, 0x9a8a78, 16, 2.6, true); staubWolke(e.x, e.z, b.radius); if (!BAUTEN[e.typ].mauer) braende.push({ x: e.x, z: e.z, r: b.radius, t: 0, bis: 26 }); funken(e.x, 1.2, e.z, 0xffb060, 10, 4); wackel = Math.max(wackel, BAUTEN[e.typ].haupt ? 0.7 : 0.35); klang('einsturz', { laut: BAUTEN[e.typ].haupt ? 1 : BAUTEN[e.typ].mauer ? 0.45 : 0.75 }) || ton(90, 0.5, 'sawtooth', 0.11, 30);
    const lohn = BEUTE.filter(k => e.beute[k]).map(k => `${BEUTE_BILD[k]} +${e.beute[k]}`).join('  '); schweb(e.x, e.z, 2.5, lohn || T`${TF(BAUTEN[b.typ].name)} zerstört`, !!lohn); if (BAUTEN[e.typ].haupt) banner(T('Langhaus gefallen!')); }
  else if (e.art === 'schrei') { welle(e.x, e.z); rufe(app.figBild.get(r.anfuehrer()?.id)); banner(T('Kriegsschrei!'), 900); wackel = Math.max(wackel, 0.3); if (!klang('schrei', { tonhoehe: 0 })) { ton(180, 0.6, 'sawtooth', 0.1, 520); setTimeout(() => ton(260, 0.5, 'square', 0.06, 640), 90); } vibriere([40, 30, 90]); }
  else if (e.art === 'heil') { app.heilungen++; welle(e.x, e.z, 0x8affb0, EINHEITEN.seherin.reichweite); for (const id of e.ziele) { const g = r.figuren[id]; funken(g.x, 1.3, g.z, 0x9affc0, 3, 1.2); } klang('heil') || ton(780, 0.18, 'sine', 0.03, 1040); }
  // Drache (seit 10.12.): Feuerstoß in einem Kegel, Landung wirbelt Staub auf; Seeschlange taucht unter und auf
  else if (e.art === 'feuer') { app.feuerstoesse++; feuerStoss(e); }
  else if (e.art === 'landung') { const auf = () => { funken(e.x, 0.3, e.z, 0x9a8a78, 14, 3, true); wackel = Math.max(wackel, 0.3); klang('riese', { laut: 0.7 }); };   // Staub und Ton erst, wenn er im Bild aufsetzt
    const warte = [...app.figBild.values()].some(s => s.feuerFlug > 0) ? (FEUER_FLUG + 0.5) * 1000 / Math.max(1, app.tempo) : 0; if (warte) setTimeout(auf, warte); else auf(); }
  else if (e.art === 'abheben') { funken(e.x, 0.3, e.z, 0x9a8a78, 10, 2.5, true); klang('fluegel'); }
  else if (e.art === 'tauch') { app.taucher++; welle(e.x, e.z, 0xd8fff4, 3.5); funken(e.x, 0.4, e.z - 1, 0xeefcff, 16, 3, true); klang('platsch') || ton(120, 0.3, 'triangle', 0.05, 60); if (!e.unten) klang('zischen', { laut: 0.8 }); }
  else if (e.art === 'daneben') { if (zeit - (app.danebenUhr ?? 0) > 1.2) { app.danebenUhr = zeit; const g = r.figuren[e.id]; schweb(e.x, e.z, g?.fliegt ? FLUG_HOEHE + 1 : 2.2, g?.fliegt ? T('in der Luft!') : T('abgetaucht!')); } }
  // Fähigkeiten und Zauber (seit Regeln 12)
  else if (e.art === 'kraft') { banner(TF(KRAFT_NAME[e.typ]) + '!', 900); for (const id of e.ids) { const g = r.figuren[id]; if (g) { funken(g.x, 1.4, g.z, 0xffd27a, 5, 1.6); welle(g.x, g.z, 0xffd27a, 1.3); } } klang('horn', { laut: 0.5, tonhoehe: 0.2 }) || ton(330, 0.25, 'triangle', 0.06, 660); vibriere(30); }
  else if (e.art === 'zauber') { if (e.was === 'blitz') { blitz(e.x, e.z); welle(e.x, e.z, 0xcfe8ff, e.r); funken(e.x, 0.5, e.z, 0xeaf6ff, 22, 5); funken(e.x, 0.3, e.z, 0x8a8a8a, 10, 2.5, true); wackel = Math.max(wackel, 0.6); klang('einsturz', { laut: 0.9, tonhoehe: 0.3 }) || ton(60, 0.5, 'sawtooth', 0.14, 30); vibriere([20, 20, 120]); }
    else { welle(e.x, e.z, 0x8affb0, e.r); funken(e.x, 1, e.z, 0x9affc0, 18, 2.2); klang('heil', { tonhoehe: 0 }) || ton(660, 0.3, 'sine', 0.05, 990); } }
  else if (e.art === 'ende') setTimeout(zeigeErgebnis, 1300);
}

// =====================================================================
// Kamera: fest von schräg oben, das ganze Feld passt zwischen Anzeige oben und Karten unten
// =====================================================================
// Kamera schräg von oben, seit 1.12. drehbar (Wunsch des User: „seitlicher, nicht so frontal“, „Schräg von der Ecke +
// drehen“). Sie schaut auf einen Punkt am Boden (kam.x, kam.s), aus der Richtung kam.dreh (0 = von vorn, vom Meer her).
// Ein Finger wischt, zwei Finger zoomen (auseinander/zusammen) und drehen (kreisen). Mausrad zoomt am Rechner.
// Zu Beginn: schräg von der vorderen rechten Ecke, nah genug, dass die Häuser groß sind. ?auto startet herausgezoomt.
const kam = { d: 60, s: 0, x: 0, dreh: 32 * Math.PI / 180, dStart: 40, dMax: 60, fertig: false }, NEIGUNG = 44 * Math.PI / 180;
function setzeKamera(wx = 0, wz = 0) { const x = kam.x + wx, z = kam.s + wz, w = kam.d * Math.cos(NEIGUNG);
  if (scene.fog) { scene.fog.near = kam.d * 1.1; scene.fog.far = kam.d * 3.2; }   // leichter Dunst nur in der Ferne, gleich bei jedem Zoom
  camera.position.set(x + Math.sin(kam.dreh) * w, kam.d * Math.sin(NEIGUNG), z + Math.cos(kam.dreh) * w); camera.lookAt(x, 0, z); camera.updateMatrixWorld(); }
// freier Bereich für die Karte (Pixel): oben die Anzeige, dazu die Leiste der Karten je nach Variante
const RAND = { oben: 40, unten: 74, links: 0, rechts: 0 };
const ndc = y => 1 - 2 * y / innerHeight;   // Bildschirm-Höhe in Pixeln → -1..1
function passeAn() {
  const w = innerWidth, h = innerHeight; renderer.setPixelRatio(regler.wert()); renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  // dMax: aus der jetzigen Richtung passt die ganze Karte ins Bild
  const oben = ndc(RAND.oben), unten = ndc(h - RAND.unten), xl = -1 + 2 * RAND.links / w + 0.015, xr = 1 - 2 * RAND.rechts / w - 0.015, merk = { x: kam.x, s: kam.s, d: kam.d }; kam.x = 0; kam.s = 0; kam.dMax = 0;
  for (let d = 10; d <= 220; d += 1) { kam.d = d; setzeKamera(); let passt = true;
    for (const [x, z] of [[-HX, -HZ], [HX, -HZ], [-HX, HZ], [HX, HZ]]) { _p.set(x, 0, z).project(camera); if (_p.x < xl || _p.x > xr || _p.y > oben || _p.y < unten) passt = false; }
    if (passt) { kam.dMax = d; break; } }
  kam.dMax ||= 120; kam.dStart = kam.dMax * 0.42;
  if (!kam.fertig) { const ganz = Q.has('auto') || !!WDH; kam.d = ganz ? kam.dMax * 0.8 : kam.dStart; kam.x = ganz ? 0 : 1; kam.s = ganz ? 0 : -1; kam.fertig = true;
    // Seit Regeln 12 startet der Raubzug näher am Dorf, wo der Bildschirm das hergibt (Tablets, hohe Fenster): Das Langhaus muss unter der
    // Anzeige oben bleiben und 6 m Wiese vor der Mauer über den Karten. Auf flachen Handys füllt das Dorf diesen Streifen schon aus,
    // dort bleibt es beim alten Abstand.
    if (!ganz && !SCHLACHT && MAUER) { const alt = { d: kam.d, s: kam.s }, maß = id => document.getElementById(id)?.getBoundingClientRect(), o = maß('oben'), k = maß('karten');
      const obenY = ndc(Math.max(120, o?.bottom ?? 0) + 6), untenY = ndc((k && k.width > k.height && k.top > h / 2 ? k.top : h - RAND.unten - 46) - 6), lh = FEIND.bauten?.find(b => b.typ === 'langhaus'), hinten = lh ? [lh.x, lh.z] : [0, MAUER.z0];
      const passt = () => { setzeKamera(); _p.set(0, 0, MAUER.z1 + 6).project(camera); const vorn = _p.y; _p.set(hinten[0], 0, hinten[1]).project(camera); return vorn >= untenY && _p.y <= obenY; };
      let gut = false; for (const f of [0.34, 0.37, 0.4]) { kam.d = kam.dMax * f; for (kam.s = -3; kam.s <= 8 && !(gut = passt()); kam.s += 0.5); if (gut) break; }
      if (!gut) Object.assign(kam, alt); } }
  else Object.assign(kam, merk);
  kam.d = klemme(kam.d, kam.dMax * 0.3, kam.dMax); setzeKamera();
}
function zoome(faktor) { kam.d = klemme(kam.d * faktor, kam.dMax * 0.3, kam.dMax * 0.85); setzeKamera(); }
function drehe(winkel) { kam.dreh += winkel; setzeKamera(); }
function schiebe(dx, dz) { kam.x = klemme(kam.x + dx, -HX, HX); kam.s = klemme(kam.s + dz, -HZ, HZ); setzeKamera(); }
window.addEventListener('resize', passeAn);

// =====================================================================
// Bedienung: Karte wählen, auf den Strand tippen (halten setzt mehrere ab), Kriegsschrei
// =====================================================================
const strahl = new THREE.Raycaster(), ebene = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), _m = new THREE.Vector2(), _treff = new THREE.Vector3();
function bodenPunkt(cx, cy) { _m.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); strahl.setFromCamera(_m, camera); return strahl.ray.intersectPlane(ebene, _treff) ? { x: _treff.x, z: _treff.z } : null; }
const eingabe = { halten: null };
function nimmEreignisse() { const r = app.r; verteile(r.ereignisse.splice(0)); }
function absetzenWelt(typ, x, z) { // true, wenn ein Krieger abgesetzt wurde
  const r = app.r; if (!r || r.fertig || !app.läuft) return false;
  const f = r.setze(typ, x, z); if (!f) return false;
  nimmEreignisse(); app.gesetzt++; if (app.gesetzt === 1) hinweis('');
  if (!(r.vorrat[app.karte] > 0)) app.karte = KARTEN.find(k => r.vorrat[k] > 0) ?? app.karte;
  zeichneKarten(); return true;
}
function absetzen(cx, cy) {
  const r = app.r, p = bodenPunkt(cx, cy); if (!p || !r || r.fertig) return false;
  if (!(r.vorrat[app.karte] > 0)) return false;
  // nach jedem Absetzen ein kleiner Versatz, damit beim Halten niemand genau aufeinander steht
  const x = klemme(p.x + ((app.gesetzt % 3) - 1) * 0.28, -HX + 0.45, HX - 0.45), z = klemme(p.z, -HZ + 0.45, HZ - 0.35);
  if (!r.darfAbsetzen(x, z)) { zone.userData.rot = 0.5; hinweis(SCHLACHT ? T('Nur in deiner Hälfte absetzen, vor der leuchtenden Linie') : T('Nicht in der Palisade absetzen, nur außerhalb der leuchtenden Linie'), true, 1600); ton(140, 0.12, 'square', 0.04, 90); return false; }
  return absetzenWelt(app.karte, x, z);
}
// Ein Finger: kurz tippen setzt ab (auf dem Strand) oder zeigt den Hinweis; halten setzt alle 0,2 s einen weiteren ab;
// wischen schiebt die Karte. Zwei Finger zoomen. Mausrad zoomt am Rechner.
const finger = new Map(); let pinch = 0, winkel = null;
const nahStrand = (cx, cy) => { const p = bodenPunkt(cx, cy); return !!(p && app.r && app.r.darfAbsetzen(klemme(p.x, -HX + 0.45, HX - 0.45), klemme(p.z, -HZ + 0.45, HZ - 0.35))); };   // darf man hier absetzen?
canvas.addEventListener('pointerdown', e => { if (hochkant()) return; try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
  finger.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, zug: false });
  if (finger.size === 2) { loslassen(); const [a, b] = [...finger.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); winkel = Math.atan2(b.y - a.y, b.x - a.x); for (const f of finger.values()) f.zug = true; return; }
  if (app.läuft && !app.r.fertig && !app.zauber && nahStrand(e.clientX, e.clientY)) eingabe.halten = { id: e.pointerId, x: e.clientX, y: e.clientY, t: 0, n: 0 }; });
canvas.addEventListener('pointermove', e => { const f = finger.get(e.pointerId); if (!f) return;
  if (finger.size === 2) { f.x = e.clientX; f.y = e.clientY; const [a, b] = [...finger.values()], d = Math.hypot(a.x - b.x, a.y - b.y), w = Math.atan2(b.y - a.y, b.x - a.x);
    if (pinch && d > 0) zoome(pinch / d); if (winkel !== null) { let dw = w - winkel; dw = Math.atan2(Math.sin(dw), Math.cos(dw)); drehe(-dw); } pinch = d; winkel = w; return; }
  if (!f.zug && Math.hypot(e.clientX - f.x0, e.clientY - f.y0) > 10) { f.zug = true; const h = eingabe.halten; if (h && h.id === e.pointerId && h.n === 0) eingabe.halten = null; }
  const h = eingabe.halten; if (h && h.id === e.pointerId) { h.x = e.clientX; h.y = e.clientY; }
  if (f.zug && !(h && h.id === e.pointerId)) { const a = bodenPunkt(f.x, f.y), b = bodenPunkt(e.clientX, e.clientY); if (a && b) schiebe(a.x - b.x, a.z - b.z); }
  f.x = e.clientX; f.y = e.clientY; });
const loslassen = e => { const h = eingabe.halten; if (h && (!e || e.pointerId === h.id)) eingabe.halten = null; };
const fingerWeg = e => { const f = finger.get(e.pointerId), h = eingabe.halten;
  // kurzer Tipp ohne Wischen: ein Krieger (oder der Hinweis, dass nur der Strand geht)
  if (f && !f.zug && finger.size === 1 && app.läuft && !app.r.fertig && !(h && h.id === e.pointerId && h.n > 0)) { if (app.zauber) zaubere(e.clientX, e.clientY); else if (!app.bot || Q.has('auto')) absetzen(e.clientX, e.clientY); }
  finger.delete(e.pointerId); if (finger.size < 2) { pinch = 0; winkel = null; } loslassen(e); };
for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, fingerWeg);
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) window.addEventListener(t, e => { if (finger.has(e.pointerId)) fingerWeg(e); else loslassen(e); });
canvas.addEventListener('wheel', e => { zoome(1 + e.deltaY * 0.001); }, { passive: true });
window.addEventListener('blur', () => loslassen()); document.addEventListener('visibilitychange', () => loslassen());
canvas.addEventListener('contextmenu', e => e.preventDefault());
// Fähigkeiten und Zauber (seit Regeln 12): Knöpfe über den Karten. Eine Fähigkeit wirkt sofort auf alle Krieger der Art; ein Zauber
// wartet auf einen Tipp ins Feld.
const KRAFT_BILD = { schild: '🛡️', axt: '💨', bogen: '🏹', berserker: '🔥', speer: '🔱', schildmaid: '⚔️', seherin: '✨', reiter: '🐎' }, ZAUBER_BILD = { blitz: '⚡', heilung: '💚' };
function nutzeKraft(typ) { const r = app.r; if (!r || !app.läuft || !r.kraft(typ)) return false; nimmEreignisse(); zeigeKraefte(); return true; }
function zaubereWelt(was, x, z) { const r = app.r; if (!r || !app.läuft || !r.zaubere(was, x, z)) return false; app.zauber = null; nimmEreignisse(); zeigeKraefte(); return true; }
function zaubere(cx, cy) { const p = bodenPunkt(cx, cy); if (!p) return false; if (!zaubereWelt(app.zauber, klemme(p.x, -HX, HX), klemme(p.z, -HZ, HZ))) { app.zauber = null; zeigeKraefte(); return false; } hinweis(''); return true; }
function zeigeKraefte() {
  const el = $('kraefte'), r = app.r; if (!el) return;
  const da = r && app.läuft && !r.fertig && !app.bot ? [...KARTEN.filter(k => r.kraftMoeglich(k)).map(k => 'k:' + k), ...Object.keys(ZAUBER).filter(z => r.zauberMoeglich(z)).map(z => 'z:' + z)] : [], stand = da.join() + '|' + (app.zauber ?? '');
  if (stand === app.kraftStand) return; app.kraftStand = stand;
  el.innerHTML = da.map(d => { const [art, k] = d.split(':'); return art === 'k' ? `<button data-kraft="${k}"><span>${KRAFT_BILD[k]}</span><small>${TF(KRAFT_NAME[k])}</small></button>`
    : `<button data-zauber="${k}" class="zauber${app.zauber === k ? ' an' : ''}"><span>${ZAUBER_BILD[k]}</span><small>${TF(ZAUBER[k].name)}</small></button>`; }).join('');
  el.style.display = da.length ? 'flex' : 'none';
  for (const b of el.querySelectorAll('[data-kraft]')) b.onclick = () => { if (nutzeKraft(b.dataset.kraft)) klang('klick'); };
  for (const b of el.querySelectorAll('[data-zauber]')) b.onclick = () => { app.zauber = app.zauber === b.dataset.zauber ? null : b.dataset.zauber; klang('klick'); eingabe.halten = null;
    hinweis(app.zauber ? (app.zauber === 'blitz' ? T('Tippe auf die Stelle, die der Blitz treffen soll') : T('Tippe auf deine Krieger, die geheilt werden sollen')) : ''); zeigeKraefte(); };
}
function schreie() { const r = app.r; if (!r || !app.läuft || !r.schreie()) return false; nimmEreignisse(); return true; }
$('schrei').addEventListener('click', schreie);
$('aufgeben').addEventListener('click', () => { const r = app.r; if (r && app.läuft && !r.fertig) { r.gibAuf(); nimmEreignisse(); } });

function zeichneKarten() {
  const r = app.r, el = $('karten'); el.innerHTML = '';
  const mit = app.truppe ?? TRUPPE;
  for (const typ of KARTEN.filter(k => mit[k] > 0)) { const t = EINHEITEN[typ], n = r ? r.vorrat[typ] ?? 0 : TRUPPE[typ], b = document.createElement('button');
    b.className = 'kk' + (app.karte === typ && n > 0 ? ' an' : ''); b.dataset.karte = typ; b.disabled = n <= 0;
    // Bild der Figur (bilder/figuren/<typ>.webp, seit 7.12.); fehlt es, bleibt das Zeichen
    b.innerHTML = `<span class="bild">${t.bild}</span><img src="${kriegerBild(typ, app.dorf ? eigeneStufen[typ] ?? 1 : 1)}" alt="" draggable="false" onerror="this.remove()"><b>${TF(t.name)}</b><i>×${n}</i>`;
    b.addEventListener('click', () => { app.karte = typ; zeichneKarten(); klang('klick'); }); el.appendChild(b); }
}
// Mögliche Beute: was die noch stehenden Gebäude hergeben, gerechnet wie die Gutschrift im Ergebnis (seit 7.12.)
function moeglicheBeute() {
  if (SCHLACHT) { const lohn = staerkereSchlacht(SCHLACHT, KRAFT).beute; return app.dorf ? schlachtLohn(app.dorf, lohn, SCHLACHT.nr, 1) : { ...lohn }; }   // Lohn für einen Sieg
  const roh = Object.fromEntries(BEUTE.map(k => [k, 0]));
  for (const b of app.r.bauten) if (!b.zerstoert) for (const k of BEUTE) roh[k] += b.beute?.[k] ?? 0;
  return app.dorf ? mehrBeute(app.dorf, roh, SPIELER ? 1 : app.beuteFaktor ?? 1) : roh;
}
function zeigeBeute(neu = false) {
  const m = moeglicheBeute(), el = $('beuteZeilen');
  if (neu) { app.beuteArten = BEUTE.filter(k => m[k] > 0); app.beuteAlt = {}; $('zielName').textContent = feindName() ?? '';
    el.innerHTML = app.beuteArten.length ? app.beuteArten.map(k => `<div data-roh="${k}"><span>${BEUTE_BILD[k]}</span><em style="font-style:normal">${m[k]}</em></div>`).join('') : `<div class="leer">${T('keine')}</div>`; }
  for (const k of app.beuteArten ?? []) { if (app.beuteAlt[k] === m[k]) continue;
    const z = el.querySelector(`[data-roh="${k}"]`); if (!z) continue; z.querySelector('em').textContent = m[k];
    if (app.beuteAlt[k] !== undefined) { z.classList.add('faellt'); setTimeout(() => z.classList.remove('faellt'), 650); }
    app.beuteAlt[k] = m[k]; }
}
function zeigeAnzeige() {
  zeigeBeute();
  const r = app.r, rest = Math.max(0, Math.ceil(r.constructor.dauer - r.zeit)), n = r.runen();
  $('uhr').textContent = `${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')}`;
  $('prozent').textContent = SCHLACHT ? T`Feinde übrig ${r.feindeUebrig()}` : T`Zerstört ${r.prozent()} %`; $('runen').textContent = '◆'.repeat(n) + '◇'.repeat(3 - n);
  $('schrei').style.display = app.läuft && r.schreiMoeglich() && !WDH ? 'block' : 'none'; zeigeKraefte();
}

// =====================================================================
// Ablauf
// =====================================================================
let zeit = 0;
function raeumeAuf() { braende.length = 0; for (const s of app.figBild?.values() ?? []) { scene.remove(s.grp); loeseSpur(s); } for (const s of app.bauBild ?? []) scene.remove(s.grp); for (const t of teile.splice(0)) scene.remove(t); }
// Eigenes Dorf (dorf.html, js/wirtschaft.js): gibt es einen Spielstand, bringt er Bonus und mehr Krieger mit, und die
// Beute landet nach dem Raubzug im Dorf. Ohne Spielstand (oder mit ?auto, ?neu) ist es der Probekampf wie bisher.
// Seit 10.12. liegt das Dorf auf dem Server (js/server.js): vk_dorf ist nur die Anzeige-Kopie. Ein Kampf mit Dorf beginnt
// mit kampfStart (Startzahl, Truppe, Bonus vom Server) und endet mit kampfEnde (der Server rechnet nach und verbucht).
// Gesperrt (seit 8.12., Wunsch des Users „abdichten“): eine auf der Karte noch gesperrte Schlacht oder ein gesperrtes Dorf
// lässt sich nicht über die Adresse spielen. Nur mit eigenem Dorf samt Vorratshaus; ohne bleibt es der Probekampf.
function gesperrt() {
  const d = dorfSpeicher.lies(); if (!d || !kampfFrei(d) || WDH) return null;
  if (SCHLACHT) return schlachtFrei(d, SCHLACHT.nr) ? null : (SCHLACHTEN[SCHLACHT.nr - 2]?.kapitel ?? 1) !== (SCHLACHT.kapitel ?? 1) ? TF(DOERFER[KAPITEL[SCHLACHT.kapitel - 1].ab - 1].name) : TF(SCHLACHTEN[SCHLACHT.nr - 2]?.name) ?? T('der vorigen Schlacht');
  if (!SPIELER && !dorfFrei(d, DORF_NR)) return TF(DOERFER[dorfVorher(DORF_NR) - 1]?.name) ?? T('dem vorigen Dorf');
  return null;
}
// Einführung für Neue (seit 11.12.): Tipps nur beim ersten Raubzug mit eigenem Dorf (nicht im Probekampf, nicht mit ?auto)
const tipp = tippAnzeige();
setInterval(() => {
  const d = !SPIELER && !Q.has('auto') ? (app.dorf ?? dorfSpeicher.lies()) : null;
  if (!d || !kampfFrei(d) || gesperrt() || WDH) return tipp.zeige(null);
  const ort = app.läuft && !app.r?.fertig ? 'raubzug' : $('start').classList.contains('an') ? 'raubzug-start' : 'anderes';
  tipp.zeige(naechsterTipp(d, ort, tipp.gesehen(), { gesetzt: app.gesetzt, schrei: $('schrei').style.display === 'block' }));
}, 300);
async function starte(opt = {}) {
  if (gesperrt() || app.startet) return;
  const dorf = dorfSpeicher.lies(); app.dorf = dorf ? aktualisiere(dorf, Date.now()) : null;
  app.ohneVorrat = !!app.dorf && !kampfFrei(app.dorf); if (app.ohneVorrat) app.dorf = null;   // ohne Vorratshaus: Probekampf, nichts wird verbucht
  let b = app.dorf ? dorfBonus(app.dorf) : null, truppe = app.dorf ? truppeJetzt() : TRUPPE;   // nur wer ausgebildet ist; beim Probe-Überfall alle
  app.seed = opt.seed ?? (Q.get('seed') ? +Q.get('seed') : (Date.now() & 0x7fffffff) || 1); app.kampf = null;
  if (app.dorf && !PROBE_UEBERFALL) {   // Kampf beim Server anmelden (Probe-Überfall aufs eigene Dorf: nichts wird verbucht): er wählt die Startzahl und merkt sich Ziel und Truppe
    const art = SCHLACHT ? { art: 'schlacht', nr: SCHLACHT.nr } : GEGNER ? (GEGNER.bot !== undefined ? { art: 'bot', bot: GEGNER.bot } : { art: 'spieler', opfer: GEGNER.id }) : { art: 'dorf', nr: DORF_NR };
    app.startet = true; $('los').disabled = true; $('meldung').textContent = T('Einen Moment …');
    const e = await server.aktion('kampfStart', art, { sofort: false }).fertig;
    app.startet = false; $('los').disabled = false; $('meldung').textContent = '';
    if (!e.ok) { $('meldung').textContent = (TF(e.fehler) ?? T('Der Server antwortet nicht.')) + (e.status === 0 ? ' ' + T('Ohne Verbindung zählt kein Kampf.') : ''); $('start').classList.add('an'); return; }
    const a = e.antwort; app.kampf = a; truppe = a.truppe; b = a.bonus; app.seed = a.seed;
    if (server.LOKAL && Q.get('seed')) { app.seed = +Q.get('seed'); const st = server.liesStand(); st.laufend.seed = app.seed; server.ersetze(st); }   // nur Prüfungen: feste Startzahl
    app.gemerkt = -1;
    if (a.ziel) ZIEL_SERVER = a.ziel;
    KRAFT = a.kraft ?? 3; WEHR_AN = !!a.wehr; eigeneStufen = b?.stufen ?? {}; brauche(truppe); for (const w of neuesFeind().wachen) BRAUCHT.add(w.typ ?? 'wache');
    await ladeVorlagen();   // Dorf inzwischen ausgebaut, andere Dorfwache oder andere Waffen: Fehlendes nachladen
  }
  if (WDH) { truppe = WDH.kampf.truppe; b = WDH.kampf.bonus; app.seed = WDH.seed; eigeneStufen = b?.stufen ?? {}; }
  raeumeAuf(); app.truppe = truppe;
  app.r = neuerKampf(app.seed, truppe, b); app.beuteFaktor = neuesFeind().faktor; app.figBild = new Map(); app.bauBild = app.r.bauten.map(baueBau);
  app.verbucht = false; app.heilungen = 0; app.wuchten = 0; app.wehrSchuesse = 0; app.fallen = 0; app.pechUhr = -9; app.feuerstoesse = 0; app.taucher = 0; app.beute = null; app.läuft = true; app.rest = 0; app.gesetzt = 0; app.karte = KARTEN.find(k => truppe[k] > 0); eingabe.halten = null; wackel = 0; bebe.t = 0;
  app.schon = !!app.kampf?.schon; app.erster = !!app.kampf?.erster; app.zauber = null; app.kraftStand = '';
  app.bot = WDH ? { plan: [...WDH.eingaben].sort((a, b) => a.tick - b.tick), i: 0 } : Q.has('auto') ? { plan: (SCHLACHT ? botSchlacht(truppe) : botEingaben(Q.get('auto') || 'klug', truppe, SPIELER ? angriffsOrt(neuesFeind()) : undefined)).sort((a, b) => a.tick - b.tick), i: 0 } : null;
  $('start').classList.remove('an'); $('ergebnis').classList.remove('an'); $('oben').style.display = 'grid'; $('karten').style.display = 'flex'; zeigeBeute(true);
  if (SCHLACHT) $('beuteTitel').textContent = T('Lohn für den Sieg');
  musik(kampfMusik()); klang('horn', { tonhoehe: 0 });
  if (WDH) { $('karten').style.display = 'none'; banner(T`${WDH.name ?? T('Ein Wikinger')} überfällt dein Dorf`, 2600); }
  else if (app.erster) setTimeout(() => { if (app.läuft) banner(T('Dein erster Raubzug: Odin ist mit dir!'), 2400); }, 600);
  zeichneKarten(); zeigeKraefte(); hinweis(app.bot ? '' : SCHLACHT ? T('Wähle eine Karte und tippe in deiner Hälfte des Feldes, vor der leuchtenden Linie') : T('Wähle eine Karte und tippe außerhalb der Palisade auf die Wiese oder den Strand')); uhr.getDelta();
}
// Kampf beim Server beenden (seit 10.12.): er rechnet ihn aus Startzahl und Eingaben nach und verbucht Runen, Beute,
// Aufgaben, Ruhm. Angezeigt wird sein Ergebnis; weicht es ab, steht „Nachgerechnet“ dabei.
async function verbucheAmServer(r, n) {
  app.verbucht = true; app.beute = null;
  if (GEGNER) try { localStorage.removeItem('vk_gegner'); } catch (e) {}   // ein Gegner, ein Überfall
  const meldet = ' · ' + T('Wird gemeldet …');
  $('ergText').textContent += meldet; $('ergBeute').innerHTML = '';
  const e = await server.aktion('kampfEnde', { seed: app.seed, eingaben: r.eingaben.slice() }, { sofort: false }).fertig;
  if (e.ok || server.LOKAL || e.status === 200) server.merkeKampf(null);
  let t = $('ergText').textContent.replace(meldet, '');
  if (!e.ok && e.status === 0) { $('ergText').textContent = t + ' · ' + T('Keine Verbindung. Der Kampf wird beim nächsten Öffnen nachgemeldet.'); return; }
  if (!e.ok) { $('ergText').textContent = t + ' · ' + T`Konnte nicht gemeldet werden (${TF(e.fehler) ?? T('keine Verbindung')}). Dieser Kampf zählt nicht.`; return; }
  const a = e.antwort; app.gemeldet = a; app.beute = a.beute ?? {};
  if (a.runen !== n) { n = a.runen; $('ergTitel').textContent = ergTitel(n);
    $('ergRunen').textContent = '◆'.repeat(n) + '◇'.repeat(3 - n); t += ' · ' + (n === 1 ? T`Nachgerechnet: ${n} Rune` : T`Nachgerechnet: ${n} Runen`); }
  if (a.zuSpaet) t += ' · ' + T('Zu spät gemeldet: zählt als verloren.');
  if (GEGNER && a.art === 'spieler' && a.ruhm) t += ' · ' + T`+${a.ruhm} Ruhm`;
  if (GEGNER && a.art === 'bot' && n > 0 && a.ruhmNeu != null) t += ' · ' + T`+${10 * n} Ruhm`;
  if (SCHLACHT && n > 0 && !a.erst) t += ' · ' + T('Schon einmal gewonnen: halber Lohn.');
  if (SCHLACHT && n > 0 && a.erst && SCHLACHT.nr < SCHLACHTEN.length && (SCHLACHTEN[SCHLACHT.nr].kapitel ?? 1) === (SCHLACHT.kapitel ?? 1)) t += ' · ' + T`Neue Schlacht frei: ${TF(SCHLACHTEN[SCHLACHT.nr].name)}.`;
  if (!SCHLACHT && !GEGNER && a.erst) { const neu = DOERFER.filter((_, i) => dorfVorher(i + 1) === DORF_NR && kapitelVon(i + 1) === kapitelVon(DORF_NR)).map(x => TF(x.name));
    if (neu.length) t += ' · ' + T`Neu frei: ${neu.join(', ')}.`;
    const kn = KAPITEL.find(k => k.ab === DORF_NR); if (kn) { t += ` · ${kn.nr === 3 ? '🐉' : '❄️'} ` + T`Kapitel ${kn.nr} „${TF(kn.name)}“ ist frei!`; app.kapitelNeu = kn.nr; } }
  const voll = BEUTE.filter(k => (app.beute[k] ?? 0) > (a.da?.[k] ?? 0)); if (voll.length) t += ' · ' + T`Lager voll: nicht alles passte hinein (${voll.map(k => TF(BEUTE_NAME[k])).join(', ')}).`;
  $('ergText').textContent = t; zeigeVerlust();
  $('ergBeute').innerHTML = BEUTE.filter(k => app.beute[k]).map(k => `<span>${BEUTE_BILD[k]} ${app.beute[k]} ${TF(BEUTE_NAME[k])}</span>`).join('');
}
// Wer im Kampf abgesetzt wurde, ist weg (seit 26.12.): Namen und gleich „Truppe auffüllen“
function zeigeVerlust() {
  const el = $('ergTruppe'), weg = Object.entries(app.gemeldet?.weg ?? {}), d = weg.length && $('ergebnis').classList.contains('an') && eigenesDorf(); if (!d) { el.innerHTML = ''; return; }
  if (!el.firstChild) el.innerHTML = '<div></div><div></div>';
  const t = T`Eingesetzt, müssen neu ausgebildet werden: ${weg.map(([k, n]) => `${n} × ${TF(EINHEITEN[k].name)}`).join(', ')}`; if (el.firstChild.textContent !== t) el.firstChild.textContent = t;
  zeigeNachschub(el.lastChild, { stand: eigenesDorf, jetzt: server.jetzt, tu: (aktion, daten) => { const e = server.aktion(aktion, daten); if (e.ok) klang('klick'); zeigeVerlust(); e.fertig.then(zeigeVerlust); } });
}
const eigenesDorf = () => { const d = dorfSpeicher.lies(); return d && aktualisiere(d, server.jetzt()); };
setInterval(() => { if ($('ergebnis').classList.contains('an')) zeigeVerlust(); else if ($('start').classList.contains('an') && !app.startet) zeigeAufstellung(); }, 1000);
// Musik im Kampf (seit Regeln 12): gegen Fürst, Frostriese, Drache und Seeschlange das Endgegner-Stück, sonst wechseln sich zwei Stücke ab
const kampfMusik = () => ['fuerst', 'frostriese', 'drache', 'seeschlange'].some(k => BRAUCHT.has(k)) ? 'endgegner' : ((SCHLACHT ? SCHLACHT.nr : SPIELER ? app.seed : DORF_NR) & 1) ? 'kampf' : 'kampf2';
const ergTitel = n => n === 3 ? T('Großer Sieg!') : n > 0 ? T('Sieg!') : SCHLACHT ? T('Schlacht verloren') : T('Raubzug gescheitert');
function zeigeErgebnis() {
  const r = app.r; if (!r?.fertig) return; app.läuft = false; app.gemeldet = null; $('ergTruppe').innerHTML = ''; eingabe.halten = null; $('karten').style.display = 'none'; $('schrei').style.display = 'none'; hinweis('');
  { const sieg = r.runen() > 0 && !WDH; musik(null); klang(sieg ? 'sieg' : 'niederlage', { tonhoehe: 0 }); setTimeout(() => { if (!app.läuft) musik(sieg ? 'sieg-lang' : 'dorf'); }, sieg ? 3800 : 4500);
    $('ergebnis').classList.toggle('sieg', sieg); $('kraefte').style.display = 'none'; app.kraftStand = ''; app.zauber = null; }
  const n = r.runen(), sek = Math.round(r.zeit), gefallen = r.figuren.filter(f => f.team === 0 && f.zustand === 'tot').length, alle = r.figuren.filter(f => f.team === 0).length;
  $('ergTitel').textContent = ergTitel(n);
  $('ergRunen').textContent = '◆'.repeat(n) + '◇'.repeat(3 - n);
  const dauer = `${Math.floor(sek / 60)}:${String(sek % 60).padStart(2, '0')}`;
  $('ergText').textContent = SCHLACHT
    ? T`${feindName()}: ${r.heer.length - r.feindeUebrig()} von ${r.heer.length} Gegnern besiegt in ${dauer} · ${gefallen} von ${alle} Kriegern gefallen`
      + (n === 0 ? '. ' + T('Tipp: Schildträger nach vorn, Bogenschützen dahinter, und den Kriegsschrei rufen, wenn die Heere aufeinandertreffen.') : n < 3 ? '. ' + T('Mehr Runen gibt es, wenn mehr deiner Krieger überleben.') : '')
    : T`${feindName()}: ${r.prozent()} % zerstört in ${dauer} · ${gefallen} von ${alle} Kriegern gefallen`
      + (n === 0 ? '. ' + T('Tipp: Schildträger zuerst, sie fangen die Pfeile der Türme ab. Den Kriegsschrei im Dorf auslösen.') : '');
  // Mit Dorf: der Server rechnet nach und verbucht (einmal je Kampf)
  if (app.kampf && !app.verbucht) verbucheAmServer(r, n);
  const zeig = r.beute;
  if (!app.kampf) $('ergBeute').innerHTML = BEUTE.filter(k => zeig[k]).map(k => `<span>${BEUTE_BILD[k]} ${zeig[k]} ${TF(BEUTE_NAME[k])}</span>`).join('');
  if (WDH) { $('ergTitel').textContent = T('Wiederholung'); $('ergText').textContent = T`So hat ${WDH.name ?? T('Ein Wikinger')} dein Dorf überfallen: ${r.prozent()} % zerstört.` + ' ' + T('Tipp: Mauern und Türme verbessern, dann wird es schwerer.'); }
  else if (PROBE_UEBERFALL) $('ergText').textContent += ' · ' + T('Probe-Überfall auf dein eigenes Dorf: nichts wird verbucht.');
  if (app.schon && app.kampf) $('ergText').textContent += ' · ' + T('Schonzeit: Bis dein Langhaus Stufe 3 hat, kommen alle deine Krieger zurück.');
  if (app.ohneVorrat) $('ergText').textContent += ' · ' + T('Probekampf: Beute zählt erst, wenn in deinem Dorf ein Vorratshaus steht.');
  $('insDorf').style.display = app.dorf || app.ohneVorrat ? '' : 'none';
  $('nochmal').style.display = GEGNER || WDH || app.erster ? 'none' : '';
  if (Q.get('konto') === 'test') $('insDorf').href = 'dorf.html?konto=test';   // ein gefundener Gegner lässt sich nur einmal überfallen
  $('ergebnis').classList.add('an');
}
// Starten: fehlen Figuren der Aufstellung (neu dazu genommen), erst laden
async function losGehts() { brauche(truppeJetzt()); $('los').disabled = $('nochmal').disabled = true; await ladeVorlagen(); pruefeFehlt(); $('los').disabled = $('nochmal').disabled = false; starte(); }
$('los').addEventListener('click', losGehts); // „Nochmal“: fehlen Krieger, zuerst das Startfenster zum Auffüllen
$('nochmal').addEventListener('click', () => { const d = app.kampf && eigenesDorf(); if (d && Object.keys(fehlende(d)).length + d.krieger.reihe.length) { $('ergebnis').classList.remove('an'); zeigeAufstellung(); $('start').classList.add('an'); return; } losGehts(); });

// Truppe aufstellen (seit 8.12., Wunsch des Users): im Startfenster je Krieger − / Anzahl / +, bis die Plätze voll sind
function zeigeAufstellung() {
  const el = $('aufstellung'), d = dorfSpeicher.lies(); if (!el) return;
  if (!d || !raubzugFrei(d) || app.gesperrt || WDH) { el.innerHTML = ''; el.style.display = 'none'; el.closest('.karte').classList.remove('breit'); return; }
  el.style.display = ''; el.closest('.karte').classList.add('breit');
  zeigeKarten(el, 'raubzug', { stand: eigenesDorf, jetzt: server.jetzt, fuss: (PROBE_UEBERFALL ? ' <b>' + T('Beim Testen kämpft deine volle Truppe, und niemand geht verloren.') + '</b>' : '') + (GEGNER_HINWEIS ? ` <span id="aGegner">${GEGNER_HINWEIS}</span>` : ''),
    tu: (aktion, daten) => { const e = server.aktion(aktion, daten); if (e.ok) klang('klick'); else $('meldung').textContent = TF(e.fehler); zeigeAufstellung(); e.fertig.then(zeigeAufstellung); } });
}
const zeichneTon = () => { $('sTon').textContent = stand.ton ? T('Ton: an') : T('Ton: aus'); };
$('sTon').addEventListener('click', () => { const an = !stand.ton; setzeMusik(an); setzeGeraeusch(an); zeichneTon(); });   // ein Schalter für beides; einzeln im Dorf-Menü
// Stil wie im Dorf-Menü (seit 2.12.): ein Tipp schaltet weiter Echt → Gemischt → Gezeichnet, gilt auch im Dorf
$('sStil').textContent = '⚙️ ' + T`Stil: ${{ echt: T('Echt'), gemischt: T('Gemischt'), gezeichnet: T('Gezeichnet') }[STIL]}`;
$('sStil').addEventListener('click', () => waehleStil(STILE[(STILE.indexOf(STIL) + 1) % STILE.length]));

const uhr = new THREE.Clock();
function schritt(r) { // ein Rechenschritt samt allem, was davor an Eingaben fällig ist
  const bot = app.bot; if (bot) while (bot.i < bot.plan.length && bot.plan[bot.i].tick <= r.tick) { const e = bot.plan[bot.i++]; if (e.art === 'setze') absetzenWelt(e.typ, e.x, e.z); else if (e.art === 'schrei') schreie(); else if (e.art === 'kraft') nutzeKraft(e.typ); else if (e.art === 'zauber') zaubereWelt(e.was, e.x, e.z); else if (e.art === 'ende') { r.gibAuf(); nimmEreignisse(); } }
  for (const f of r.figuren) { f.px = f.x; f.pz = f.z; }
  r.step(); verteile(r.ereignisse);
}
// ?fps: kleine Anzeige „Bilder pro Sekunde“ zum Messen auf dem Handy des Users
const fps = Q.has('fps') ? Object.assign(document.body.appendChild(document.createElement('div')), { style: 'position:fixed;left:8px;top:58px;z-index:50;font:700 13px system-ui;color:#fff;text-shadow:0 1px 3px #000;pointer-events:none' }) : null;
const fpsZaehler = { t: 0, n: 0 };
function bild() {
  requestAnimationFrame(bild); const echt0 = uhr.getDelta(), echt = Math.min(0.1, echt0); zeit += echt; const r = app.r; wind.value = zeit;
  { const vor = regler.wert(); regler.bild(echt0); if (regler.wert() !== vor) { speicher.schreib('schaerfe', String(regler.wert())); } }
  if (fps) { fpsZaehler.t += echt0; fpsZaehler.n++; if (fpsZaehler.t >= 1) { fps.textContent = T`${Math.round(fpsZaehler.n / fpsZaehler.t)} Bilder pro Sekunde · ${Math.round(renderer.info.render.triangles / 1000)} Tsd. Flächen`; fpsZaehler.t = 0; fpsZaehler.n = 0; } }
  if (feuer.licht) { feuer.licht.intensity = 16 + Math.sin(zeit * 13) * 3 + Math.sin(zeit * 23.7) * 2.5; feuer.glut.material.opacity = 0.7 + Math.sin(zeit * 17) * 0.15; }
  const lauf = stopp > 0 ? 0 : echt; stopp = Math.max(0, stopp - echt0);   // kurzer Halt bei großen Treffern: Kampf und Figuren stehen, Effekte laufen
  if (r && app.läuft) {
    if (!grafik.mess.fertig && !r.fertig) { const g = grafik.mess; g.t += echt; g.n++; if (g.t >= 4) { g.fertig = true; const stufe = g.n / g.t < 40 ? 'sparsam' : 'hoch'; speicher.schreib('grafikAuto', stufe); if (stufe !== grafik.stufe) setzeGrafik(stufe); } }
    const h = eingabe.halten; if (h && !r.fertig) { h.t += echt; if (h.t >= 0.2) { h.t = 0; if (absetzen(h.x, h.y)) h.n++; else eingabe.halten = null; } }
    app.rest += lauf * app.tempo; let n = 0; while (app.rest >= DT && n++ < 90) { app.rest -= DT; if (!r.fertig) schritt(r); }
  }
  if (r && app.kampf && !app.verbucht && r.eingaben.length !== app.gemerkt) { app.gemerkt = r.eingaben.length; server.merkeKampf({ seed: app.seed, eingaben: r.eingaben }); }   // falls die App jetzt geschlossen wird
  if (r) { const anteil = r.fertig ? 1 : klemme(app.rest / DT, 0, 1);
    for (const f of r.figuren) { let s = app.figBild.get(f.id); if (!s) { s = baueFigur(f); app.figBild.set(f.id, s); } if (s.grp.visible) zeigeFigur(s, f, lauf, anteil, r); }
    r.bauten.forEach((b, i) => zeigeBau(app.bauBild[i], b, echt)); zeigeAnzeige(); }
  // Strand leuchtet, solange man absetzen kann; rot, wenn daneben getippt wurde
  const kann = r && app.läuft && !r.fertig && r.rest() > 0, z = zone.userData; z.rot = Math.max(0, z.rot - echt);
  zone.material.color.setHex(z.rot > 0 ? 0xff5a4a : 0xffd27a); zone.material.opacity = z.rot > 0 ? 0.35 : kann ? 0.1 + 0.06 * Math.sin(zeit * 4) : 0; zoneRand.material.opacity = kann ? 0.55 : 0;
  zeigeBraende(echt); bewegeTeile(echt);
  wackel = Math.max(0, wackel - echt * 1.6); bebe.t = Math.max(0, bebe.t - echt); const bw = bebe.t > 0 ? bebe.s * kam.d * bebe.t / bebe.d : 0;
  setzeKamera((wackel ? (Math.random() - 0.5) * wackel : 0) + bw * Math.sin(zeit * 74), (wackel ? (Math.random() - 0.5) * wackel : 0) + bw * Math.cos(zeit * 57));
  renderer.render(scene, camera);
}

async function init() {
  if (dorfSpeicher.lies()) await Promise.race([server.meldeNach(), new Promise(f => setTimeout(f, 4000))]);   // ein unterbrochener Kampf zählt zuerst
  brauche(truppeJetzt()); zeigeAufstellung();
  app.r = neuerKampf(1); if (SCHLACHT || LICHT) lichtDerSchlacht(); else if (SCHNEE) lichtImSchnee(); maleBoden(app.r.bauten.filter(b => !BAUTEN[b.typ].falle)); await ladeBauten(); baueKulisse(); setzeGrafik(grafik.stufe); zeichneTon(); await ladeVorlagen();
  app.figBild = new Map(); app.bauBild = app.r.bauten.map(baueBau);   // Dorf schon hinter dem Startfenster zeigen
  renderer.compile(scene, camera); requestAnimationFrame(bild);
  $('meldung').textContent = fehlend.length ? T('Figuren nicht geladen, es geht mit Ersatzfiguren weiter.') : ''; $('los').disabled = false;
  pruefeFehlt(); setTimeout(pruefeFehlt, 6000);   // Boden-Bilder melden ihren zweiten Fehlversuch erst später
  VK.bereit = true; if (Q.has('start')) starte();
}
// Was trotz zweitem Versuch nicht ankam (seit 11.12.): Figuren, Gebäude, Boden-Bilder. Mit ?ohne=modelle gewollt, kein Hinweis.
const fehltListe = () => Q.get('ohne') === 'modelle' ? [] : [...fehlend, ...Object.keys(bauVorlagen).filter(d => bauVorlagen[d] === null), ...bodenStand.fehlend];
function pruefeFehlt() { zeigeFehlt(fehltListe().length); }
const VK = window.VK = { tipp: () => tipp.jetzt(), bereit: false, app, grafik, kam, regler, zoome, schiebe, drehe, zeichnung: () => ({ dreiecke: renderer.info.render.triangles, aufrufe: renderer.info.render.calls }), K, EINHEITEN, BAUTEN, TRUPPE, KARTEN, Raubzug, Feldschlacht, fehlend, starte, absetzenWelt, schreie, weltZuBild, setzeGrafik,
  info: () => { const r = app.r; return { ton: tonInfo(), schlacht: SCHLACHT?.nr ?? null, gelaende: SCHLACHT?.gelaende ?? null, schnee: SCHNEE, feindeUebrig: r.feindeUebrig?.() ?? null, sieg: r.sieg ?? null, moeglich: r ? moeglicheBeute() : null, stil: STIL, schaerfe: regler.wert(), dorfNr: DORF_NR, dorfName: FEIND.name, spieler: SPIELER, feld: [2 * HX, 2 * HZ], typen: [...new Set(r.figuren.map(f => f.typ))], sehnen: [...(app.figBild?.values() ?? [])].filter(x => x.sehne?.visible).length, läuft: app.läuft, zeit: r.zeit, tick: r.tick, fertig: r.fertig, grund: r.grund, runen: r.runen(), prozent: r.prozent(), karte: app.karte, vorrat: { ...r.vorrat },
    eigene: r.eigene().length, wachen: r.figuren.filter(f => f.team === 1 && f.zustand !== 'tot').length, schreiMoeglich: r.schreiMoeglich(), schreiAktiv: r.schrei.bis > r.zeit && !r.schrei.frei,
    bauten: r.bauten.map(b => ({ typ: b.typ, leben: b.leben, max: b.maxLeben, zerstoert: b.zerstoert })), beute: { ...r.beute }, boden: { ...bodenStand }, fehlt: fehltListe(), gebaeudeModelle: (app.bauBild || []).filter(s => s.modell).length, kulisse: stand.kulisse || 0, baeume: stand.baeume || 0, texturMB: texturMB(scene, Object.values(bodenUniforms).map(u => u.value)) }; } };
if (GEGNER && SPIELER) { const h = document.querySelector('#start h1'); if (h) h.textContent = T`Überfall auf ${GEGNER.name}`;
  const p = document.querySelector('#start p'); if (p) p.textContent = T`Das Dorf eines anderen Wikingers (Ruhm ${GEGNER.ruhm ?? 0}). Er ist nicht da, seine Wachen und Türme verteidigen. Du kannst bis zu einem Fünftel seines Lagers rauben.`; }
else if (SPIELER) { const h = document.querySelector('#start h1'); if (h) h.textContent = T('Probe-Überfall');
  const p = document.querySelector('#start p'); if (p) p.innerHTML = `<b>${T('So sehen andere Wikinger dein Dorf.')}</b> ${T('Greif es selbst an und schau, wo es schwach ist. Beute und Runen zählen hier nicht.')}`; }
else if (SCHLACHT) { const h = document.querySelector('#start h1'); if (h) h.textContent = TF(SCHLACHT.name); $('los').textContent = T('Schlacht starten');
  const p = document.querySelector('#start p'); if (p) p.innerHTML = `<b>${SCHNEE ? T`Feldschlacht ${SCHLACHT.nr} von ${SCHLACHTEN.length} im Schnee.` : T`Feldschlacht ${SCHLACHT.nr} von ${SCHLACHTEN.length}.`}</b> ${T('Kein Dorf, keine Türme: der Gegner schickt sein Heer in Wellen über das Feld. Setze deine Krieger in deiner Hälfte ab und besiege alle Gegner.')}${GEGNER_HINWEIS ? ' ' + GEGNER_HINWEIS : ''}`; }
else if (DORF_NR > 1 || Q.has('dorf')) { const h = document.querySelector('#start h1'); if (h) h.textContent = `${feindName()}`;
  const kp = kapitelVon(DORF_NR), p = document.querySelector('#start p');
  // der fett gedruckte Anfang („Probekampf.“, schon übersetzt) wird durch Dorf bzw. Kapitel ersetzt
  if (p) p.innerHTML = (kp > 1 ? `<b>${T`Kapitel ${kp} · ${TF(KAPITEL[kp - 1].name)}, Dorf ${DORF_NR - (kp === 3 ? 18 : 12)} von 6.`}</b> ` : `<b>${T`Dorf ${DORF_NR} von 12.`}</b> `) + p.innerHTML.replace(/^<b>[^<]*<\/b> /, '') + (kp > 1 && GEGNER_HINWEIS ? ' ' + GEGNER_HINWEIS : ''); }
{ const vor = gesperrt(); if (vor) { const p = $('startText'); p.innerHTML = T`<b>Noch gesperrt:</b> hol zuerst eine Rune in ${vor}.`;
  $('los').style.display = 'none'; const a = document.createElement('a'); a.id = 'gesperrtZurueck'; a.className = 'gross'; a.href = 'dorf.html';
  a.textContent = T('Zurück ins Dorf'); a.style.cssText = 'display:inline-block;text-decoration:none'; $('los').after(a); app.gesperrt = vor; } }
init().catch(e => { console.error(e); $('meldung').textContent = T`Fehler beim Start: ${e.message}`; });
