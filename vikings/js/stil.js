// Vikings – Bild-Stil zum Vergleichen (seit 2.12., Wunsch des Users: „gemischt ausprobieren. wie würde gezeichnet
// aussehen?“). Alle Modelle sind im echten Stil; die Stile ändern nur Licht, Farben und Umrisse:
//   echt        wie bisher
//   gemischt    wärmeres, helleres Licht, kräftigere Farben, dünne dunkle Umrisse um Häuser und Figuren
//   gezeichnet  nur zum Ansehen: flache Licht-Stufen (Toon), dicke Umrisse, sehr kräftige Farben, klarer Himmel.
//               Annäherung: ein echter Zeichentrick-Stil bräuchte neue, einfachere Modelle.
// Schalter ?stil=echt|gemischt|gezeichnet, gemerkt in localStorage vk_stil. Vorgabe bleibt „echt“, bis er entscheidet.
import * as THREE from 'three';

export const STILE = ['echt', 'gemischt', 'gezeichnet'];
export const STIL = (() => {
  const q = new URLSearchParams(location.search).get('stil');
  if (STILE.includes(q)) { try { localStorage.setItem('vk_stil', q); } catch (_) {} return q; }
  try { const s = localStorage.getItem('vk_stil'); if (STILE.includes(s)) return s; } catch (_) {}
  return 'echt';
})();
export function waehleStil(s) { try { localStorage.setItem('vk_stil', s); } catch (_) {} const u = new URL(location.href); u.searchParams.delete('stil'); location.href = u.href; }

const WERTE = {
  gemischt:   { satt: 1.14, kontrast: 1.03, hell: 1.08, sonne: 1.12, himmel: 1.15, sonnenFarbe: 0xffdcae, nebel: 1.5, luft: 0x9fbfd4, umriss: 0.0007 },
  gezeichnet: { satt: 1.32, kontrast: 1.05, hell: 1.15, sonne: 1.2, himmel: 1.45, sonnenFarbe: 0xffe6c0, nebel: 0, luft: 0x8ec8ee, umriss: 0.0015 },
};
const W = WERTE[STIL];

// Farbabstimmung des ganzen Bilds: ACES wie bisher, danach Sättigung und Kontrast (kostet fast nichts)
if (W) THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(
  'vec3 CustomToneMapping( vec3 color ) { return color; }',
  `vec3 CustomToneMapping( vec3 color ) { vec3 c = ACESFilmicToneMapping( color ); float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
    c = mix( vec3( l ), c, ${W.satt.toFixed(3)} ); c = ( c - 0.5 ) * ${W.kontrast.toFixed(3)} + 0.5; return clamp( c, 0.0, 1.0 ); }`);

// Licht und Himmel nach dem Stil (einmal nach dem Aufbau der Szene)
export function wendeStilAn(renderer, scene, { sonne, himmel } = {}) {
  if (!W) return;
  renderer.toneMapping = THREE.CustomToneMapping; renderer.toneMappingExposure *= W.hell;
  if (sonne) { sonne.intensity *= W.sonne; sonne.color.set(W.sonnenFarbe); }
  if (himmel) himmel.intensity *= W.himmel;
  scene.background = new THREE.Color(W.luft);
  if (scene.fog) { if (W.nebel) { scene.fog.color.set(W.luft); scene.fog.far *= W.nebel; scene.fog.near *= W.nebel; } else scene.fog = null; }
}

// Umriss: Rückseiten der Form, im Bild nach außen geschoben (Dicke wächst mit dem Abstand, wirkt deshalb überall gleich
// dick); geht auch bei Figuren mit Skelett. Eine Form, ein Material für alle: kein zusätzliches Bild im Speicher.
const umrissMat = W && new THREE.MeshBasicMaterial({ color: 0x1b140e, side: THREE.BackSide });
if (umrissMat) umrissMat.onBeforeCompile = sh => {
  sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', `
    vec3 umN = normal;
    #ifdef USE_SKINNING
      umN = objectNormal;
    #endif
    vec4 umW = modelMatrix * vec4( transformed, 1.0 );
    umW.xyz += normalize( mat3( modelMatrix ) * umN ) * ${W.umriss.toFixed(5)} * length( cameraPosition - umW.xyz );
    vec4 mvPosition = viewMatrix * umW;
    gl_Position = projectionMatrix * mvPosition;`);
};
// Toon-Licht in drei harten Stufen (nur „gezeichnet“)
const stufen = (() => { if (STIL !== 'gezeichnet') return null; const d = new Uint8Array([70, 160, 255]), t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toonVon = new Map();
function toon(m) {
  if (!m || m.isMeshToonMaterial || m.isMeshBasicMaterial) return m;
  if (toonVon.has(m)) return toonVon.get(m);
  const t = new THREE.MeshToonMaterial({ map: m.map ?? null, color: m.color?.clone() ?? new THREE.Color(0xffffff), gradientMap: stufen,
    transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest, side: m.side,
    emissive: m.emissive?.clone() ?? new THREE.Color(0), emissiveMap: m.emissiveMap ?? null, emissiveIntensity: m.emissiveIntensity ?? 1 });
  if (m.umgefaerbt) { t.onBeforeCompile = m.onBeforeCompile; t.customProgramCacheKey = m.customProgramCacheKey; t.umgefaerbt = true; }   // Farben der Ausbau-Stufe (js/stufenlook.js)
  toonVon.set(m, t); return t;
}

// Ein Modell nach dem Stil umbauen: Umrisse dazu, bei „gezeichnet“ Toon-Materialien.
// Gibt eine Zuordnung alt → neu zurück (für Code, der sich Materialien gemerkt hat, z. B. das Leuchten im Raubzug).
// Bäume ohne Umriss ({ umriss: false }): viele dünne Nadeln werden sonst zu schwarzen Klecksen (2.12. gesehen).
export function stilFuer(wurzel, { umriss = true } = {}) {
  const neu = new Map(); if (!W || !wurzel) return neu;
  const netze = []; wurzel.traverse(k => { if (k.isMesh && !k.userData.umriss && !k.isInstancedMesh) netze.push(k); });
  for (const k of netze) {
    if (STIL === 'gezeichnet') { const alt = k.material; k.material = Array.isArray(alt) ? alt.map(toon) : toon(alt); if (!Array.isArray(alt)) neu.set(alt, k.material); }
    if (!umriss) continue;
    const u = k.isSkinnedMesh ? new THREE.SkinnedMesh(k.geometry, umrissMat) : new THREE.Mesh(k.geometry, umrissMat);
    if (k.isSkinnedMesh) { u.bind(k.skeleton, k.bindMatrix); u.frustumCulled = false; }
    u.userData.umriss = true; u.castShadow = false; u.receiveShadow = false; u.raycast = () => {};   // nicht antippbar, wirft keinen Schatten
    k.add(u);
  }
  return neu;
}
