// Vikings – Boden aus den Bildern des Users (Gemini, 30.11.): Gras, Erde und Sand, gemischt über eine Maske, dazu
// Grasbüschel, Blumen und Steine im Wind. Benutzt vom Dorf (dorf.js) und vom Raubzug (spiel.js).
// Die Maske malt jede Seite selbst (Canvas, rot = Erde, grün = Sand, blau = Weg etwas dunkler bzw. Wasser) und
// übergibt sie hier. Jedes Bild wird zweimal in verschiedener Größe und leicht gedreht gelegt und über große, sanfte
// Flecken gemischt, damit man das Wiederholen nicht sieht.
import * as THREE from 'three';
import { mulberry32 } from './sim.js';

const lader = new THREE.TextureLoader();
// große, sanfte Flecken (wiederholbar), gegen das Wiederholungs-Muster und für etwas Leben im Boden
function maleRauschen() {
  const N = 64, W = 256, k = document.createElement('canvas'); k.width = k.height = N; const kg = k.getContext('2d'), r = mulberry32(11), bild = kg.createImageData(N, N);
  for (let i = 0; i < N * N; i++) bild.data.set([r() * 255, r() * 255, r() * 255, 255], i * 4); kg.putImageData(bild, 0, 0);
  const c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'); g.filter = 'blur(6px)';
  for (const dx of [-W, 0, W]) for (const dy of [-W, 0, W]) g.drawImage(k, dx, dy, W, W);   // ringsum, damit es nahtlos bleibt
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

// Maske aus einem Canvas: als Textur für den Boden und zum Nachschlagen, was an einer Stelle liegt
export function maskeAus(canvas, breite, tiefe) {
  const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.NoColorSpace; t.flipY = false;
  const W = canvas.width, H = canvas.height; let d = canvas.getContext('2d').getImageData(0, 0, W, H).data;
  const grund = (x, z) => { const u = Math.floor((x / breite + 0.5) * W), v = Math.floor((z / tiefe + 0.5) * H);
    if (u < 0 || v < 0 || u >= W || v >= H) return 'gras'; const i = (v * W + u) * 4;
    return d[i + 1] > 60 ? (d[i + 2] > 60 ? 'wasser' : 'sand') : d[i] > 40 ? 'erde' : 'gras'; };
  // nach neuem Malen auf dieselbe Leinwand (Dorf: Gebäude verschoben) Maske und grund() auffrischen
  const erneuere = () => { d = canvas.getContext('2d').getImageData(0, 0, W, H).data; t.needsUpdate = true; };
  return { t, grund, breite, tiefe, erneuere };
}

// Material für den Boden. blau: 'weg' (Wege etwas dunkler) oder 'wasser' (blau zeigt das Meer, mit Schaum am Rand).
// nass: [z von, z bis] für nassen Sand (nassHoehe: [y von, y bis], ringsum); wasser: [z hell, z dunkel]; stand: zählt geladene Bilder und Fehler.
// schnee (seit 8.12., Feldschlachten): statt Wiese verschneiter Boden, gerechnet aus der Helligkeit des Gras-Bilds;
// Erde wird zu zertretenem, matschigem Schnee
export function bodenMaterial({ maske, blau = 'weg', nass = null, nassHoehe = null, wasser = [0, 1], stand, gras = 4.0, erde = 3.0, sand = 4.2, schnee = false }) {
  // kommt ein Bild nicht an, nach 1,5 s ein zweiter Versuch (seit 11.12.), erst dann zählt es als fehlend
  const da = () => { if (stand) stand.bodenBilder = (stand.bodenBilder || 0) + 1; };
  const bild = datei => { const t = lader.load(datei, da, undefined, () => setTimeout(() => lader.load(datei, n => { t.image = n.image; t.needsUpdate = true; da(); },
      undefined, () => stand?.fehlend?.push(datei)), 1500));
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  const u = { tGras: { value: bild('bilder/boden/gras.webp') }, tErde: { value: bild('bilder/boden/erde.webp') }, tSand: { value: bild('bilder/boden/sand.webp') },
    tMaske: { value: maske.t }, tRausch: { value: maleRauschen() } };
  const f = v => v.toFixed(2), m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB = position.xz; vH = position.y;').replace('varying vec2 vB;', 'varying vec2 vB; varying float vH;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vB; varying float vH; uniform sampler2D tGras, tErde, tSand, tMaske, tRausch;
vec3 lege(sampler2D t, vec2 p, float m, float w) {          // zwei Lagen in verschiedener Größe, über Flecken gemischt
  vec3 a = texture2D(t, p / m).rgb, b = texture2D(t, mat2(0.8, -0.6, 0.6, 0.8) * p / (m * 1.9) + 0.31).rgb;
  return mix(a, b, smoothstep(0.35, 0.65, w)); }`).replace('#include <map_fragment>', `
  vec3 r1 = texture2D(tRausch, vB / 45.0).rgb, r2 = texture2D(tRausch, vB / 13.0 + 0.5).rgb;
  vec4 mk = texture2D(tMaske, vB / vec2(${f(maske.breite)}, ${f(maske.tiefe)}) + 0.5);
  vec3 gras = lege(tGras, vB, ${f(gras)}, r1.r);
  vec3 grasMittel = texture2D(tGras, vB / ${f(gras)}, 8.0).rgb;     // stark verwischt: so lassen sich die Halme betonen
  gras = grasMittel + (gras - grasMittel) * 1.6; float gl = dot(gras, vec3(0.3, 0.59, 0.11));
  gras = mix(vec3(gl), gras, 1.25);                                  // etwas kräftigeres Grün
  // große Flächen: saftig, trocken oder dunkel, damit die Wiese nicht wie ein Tuch aussieht
  vec3 ton = mix(vec3(0.78, 1.0, 0.62), vec3(1.18, 1.05, 0.66), smoothstep(0.35, 0.75, r1.g));
  ton = mix(ton, vec3(0.62, 0.74, 0.56), smoothstep(0.55, 0.85, r2.r) * 0.7);
  gras *= ton;
  ${schnee ? `gras = vec3(0.84, 0.88, 0.95) * (0.78 + 0.55 * gl) * mix(1.0, 0.9, smoothstep(0.5, 0.85, r2.r));   // Schnee mit leichten Mulden` : ''}
  vec3 erde = lege(tErde, vB, ${f(erde)}, r2.r)${blau === 'weg' ? ' * (1.0 - 0.18 * mk.b)' : ''};
  ${schnee ? 'erde = mix(erde, vec3(0.72, 0.74, 0.78), 0.55);   // zertretener Schnee' : ''}
  vec3 sand = lege(tSand, vB, ${f(sand)}, r1.b) * vec3(0.74, 0.7, 0.6);
  ${nassHoehe ? `sand *= mix(0.5, 1.0, smoothstep(${f(nassHoehe[0])}, ${f(nassHoehe[1])}, vH + (r2.g - 0.5) * 0.25));   // nasser Sand am Ufer (nach Höhe, seit 6.12.)` : ''}
  ${nass ? `sand *= mix(1.0, 0.5, smoothstep(${f(nass[0])}, ${f(nass[1])}, vB.y + (r2.g - 0.5) * 1.5));   // nasser Sand am Wasser` : ''}
  float ke = smoothstep(0.25, 0.75, mk.r + (r2.g - 0.5) * 0.5 + (gl - 0.12) * 1.5);   // unregelmäßiger Rand zwischen Gras und Erde
  float ks = smoothstep(0.3, 0.7, mk.g + (r2.b - 0.5) * 0.4);
  vec3 farbe = mix(mix(gras, erde, ke), sand, ks) * (0.86 + 0.28 * r1.r);
  ${blau === 'wasser' ? `// Meer: hell am Ufer, dunkel draußen, ein heller Schaumstreifen am Rand
  vec3 meer = mix(vec3(0.07, 0.29, 0.42), vec3(0.014, 0.066, 0.13), smoothstep(${f(wasser[0])}, ${f(wasser[1])}, vB.y)) * (0.92 + 0.16 * r2.b);
  float schaum = smoothstep(0.15, 0.4, mk.b) * (1.0 - smoothstep(0.45, 0.8, mk.b));
  farbe = mix(farbe, meer, smoothstep(0.45, 0.8, mk.b)) + schaum * 0.45;` : ''}
  diffuseColor.rgb *= farbe;`);
  };
  return { material: m, uniforms: u };
}

// ---------- Grasbüschel, Blumen und Steine auf der Wiese, im Wind ----------
function maleHalme(blumen) {
  const W = 128, c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'), r = mulberry32(blumen ? 5 : 4);
  for (let i = 0; i < 44; i++) { const x = W / 2 + (r() - 0.5) * W * 0.6, h = W * (0.35 + r() * 0.6), neig = (r() - 0.5) * W * 0.6;
    const grn = 75 + r() * 45; g.strokeStyle = r() < 0.2 ? `rgb(${130 + r() * 30},${120 + r() * 20},${70 + r() * 15})` : `rgb(${grn * 0.72},${grn},${grn * 0.5})`;
    g.lineWidth = 1.2 + r() * 1.8; g.beginPath(); g.moveTo(x, W); g.quadraticCurveTo(x + neig * 0.3, W - h * 0.6, x + neig, W - h); g.stroke(); }
  if (blumen) { const f = ['#e9e4d2', '#e0c24e', '#9c7cc4', '#c9a7d6'][Math.floor(r() * 4)];   // je Büschel eine Blumenart
    for (let i = 0; i < 5; i++) { const x = W * (0.25 + r() * 0.5), y = W * (0.08 + r() * 0.35);
      g.fillStyle = f; g.beginPath(); g.arc(x, y, 2.5 + r() * 2, 0, 7); g.fill(); g.fillStyle = '#d9b444'; g.beginPath(); g.arc(x, y, 1, 0, 7); g.fill(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export const wind = { value: 0 };   // Zeit in Sekunden, jede Seite setzt sie in ihrer Bild-Schleife
function windMaterial(map) {
  const m = new THREE.MeshStandardMaterial({ map, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 1, metalness: 0 });
  m.onBeforeCompile = sh => { sh.uniforms.zeit = wind;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float zeit;').replace('#include <begin_vertex>', `#include <begin_vertex>
  vec2 ort = vec2(instanceMatrix[3][0], instanceMatrix[3][2]);
  float boe = sin(zeit * 1.6 + ort.x * 0.25 + ort.y * 0.18) * 0.6 + sin(zeit * 3.1 + ort.x * 0.7) * 0.25;
  transformed.x += boe * 0.22 * position.y * position.y; transformed.z += boe * 0.08 * position.y;`);
    // Licht wie der Boden: von oben, nicht von der Seite der Halme
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);'); };
  return m;
}
// einfache Zusammenführung gleich gebauter Flächen (ohne Zusatz-Datei)
function vereine(liste) {
  const pos = [], nor = [], uv = [], idx = []; let off = 0;
  for (const g of liste) { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); uv.push(u.getX(i), u.getY(i)); }
    for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + off); off += p.count; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
// bereich: [x von, x bis, z von, z bis]; istGras(x, z): darf hier etwas wachsen; hoehe(x, z): Höhe des Bodens
export function streue(scene, { buesche, blumen, steine, bereich, istGras, hoehe = () => 0, seed = 21 }) {
  const r = mulberry32(seed), [x0, x1, z0, z1] = bereich, ort = () => [x0 + r() * (x1 - x0), z0 + r() * (z1 - z0)], teile = [];
  const halm = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), geo = vereine([halm, halm.clone().rotateY(Math.PI / 3), halm.clone().rotateY(-Math.PI / 3)]);
  const setze = (n, mat, groesse, nachRand) => {
    const im = new THREE.InstancedMesh(geo, mat, Math.max(1, n)), m = new THREE.Matrix4(), q = new THREE.Quaternion(), farbe = new THREE.Color(), oben = new THREE.Vector3(0, 1, 0); let k = 0, versuche = 0;
    while (k < n && versuche++ < n * 20) {
      // in Gruppen: um einen Mittelpunkt gestreut, gern am Rand von Wegen und Häusern
      const [cx, cz] = ort(); if (!istGras(cx, cz)) continue;
      if (nachRand && istGras(cx + 2, cz) && istGras(cx - 2, cz) && istGras(cx, cz + 2) && istGras(cx, cz - 2) && r() < 0.6) continue;
      for (let j = 0; j < 8 && k < n; j++) { const x = cx + (r() - 0.5) * 3, z = cz + (r() - 0.5) * 3; if (!istGras(x, z)) continue;
        const s = groesse * (0.6 + r() * 0.7); q.setFromAxisAngle(oben, r() * 6.3);
        m.compose(new THREE.Vector3(x, hoehe(x, z) - 0.03, z), q, new THREE.Vector3(s * (0.8 + r() * 0.5), s, s * (0.8 + r() * 0.5))); im.setMatrixAt(k, m);
        im.setColorAt(k, farbe.setHSL(0.18 + r() * 0.08, 0.2, 0.5 + r() * 0.3)); k++; } }
    im.count = k; im.receiveShadow = true; im.frustumCulled = false; scene.add(im); teile.push(im); return k; };
  const zahl = { buesche: setze(buesche, windMaterial(maleHalme(false)), 0.5, true), blumen: setze(blumen, windMaterial(maleHalme(true)), 0.45, false) };
  // Steine: kleine verbeulte Kugeln auf der Wiese
  const sg = new THREE.IcosahedronGeometry(1, 2); { const p = sg.attributes.position, rr = mulberry32(9); for (let i = 0; i < p.count; i++) { const f = 0.75 + rr() * 0.45; p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * 0.55, p.getZ(i) * f); } sg.computeVertexNormals(); }
  const st = new THREE.InstancedMesh(sg, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 }), Math.max(1, steine)), m = new THREE.Matrix4(), farbe = new THREE.Color(); let k = 0;
  for (let v = 0; v < steine * 10 && k < steine; v++) { const [x, z] = ort(); if (!istGras(x, z)) continue;
    const s = 0.06 + r() ** 3 * 0.28; m.compose(new THREE.Vector3(x, hoehe(x, z) + s * 0.1, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 0.4, r() * 6.3, r() * 0.4)), new THREE.Vector3(s, s, s));
    st.setMatrixAt(k, m); st.setColorAt(k, farbe.setHSL(0.1 + r() * 0.06, 0.06, 0.05 + r() * 0.08)); k++; }
  st.count = k; st.castShadow = true; st.receiveShadow = true; scene.add(st); zahl.steine = k; teile.push(st);
  // weg(): alles wieder entfernen (Dorf: nach dem Verschieben neu streuen); nicht aufzählbar, damit es nicht in Test-Ausgaben landet
  Object.defineProperty(zahl, 'weg', { enumerable: false, value: () => { for (const t of teile) { scene.remove(t); t.geometry.dispose(); t.material.map?.dispose(); t.material.dispose(); } } });
  return zahl;
}

// Grafikspeicher der Bilder auf allen Oberflächen schätzen (Breite × Höhe × 4 Byte, mit kleineren Stufen ×4/3).
// Über etwa 500 MB stürzt Safari auf dem iPhone ab (30.11. beim User passiert, damals fast 900 MB im Dorf).
export function texturMB(scene, weitere = []) {
  const ts = new Set(weitere); scene.traverse(o => { for (const m of [].concat(o.material || [])) for (const k in m) if (m[k]?.isTexture) ts.add(m[k]); });
  let b = 0; for (const t of ts) { const i = t?.image; if (i?.width) b += i.width * i.height * 4 * 4 / 3; } return Math.round(b / 1e6);
}
