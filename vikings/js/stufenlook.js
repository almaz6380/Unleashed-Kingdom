// Vikings – Aussehen der Krieger je Ausbau-Stufe (seit 25.12., Wunsch des Users: „optisch auch anpassen“, ohne Tripo).
// Keine neuen Modelle: Stoff, Kettenhemd, Leder und Fell werden beim Zeichnen umgefärbt, dazu kommen vorhandene Waffen
// (zweite Axt, Rundschild) und etwas Größe. Gebraucht von Kampf (js/spiel.js), Dorfwache (js/dorf.js) und den Kartenbildern.
//
// ZONEN: welche Stellen einer Figur gemeint sind, im Ruhe-Raum des Modells (y −1 Füße … 1 Scheitel, x Breite, z vorn).
//   ton: Farbkreis in Grad [von, bis] (über 360 geht rundherum), satt / hell: Sättigung und Helligkeit 0 … 1 [von, bis]
// STUFEN: ab welcher Stufe was gilt (jede Stufe übernimmt die vorige). Zone → [Farbe, Metall 0 … 1]; waffe / links: Waffe
//   aus js/waffen.js; klinge, schild, bogen …: Farbe der Waffe; glut: Leuchten der Waffe; gross: Faktor.
import * as THREE from 'three';

const ZONEN = {
  anfuehrer:  { stoff: { ton: [185, 260], satt: [0.22, 1], y: [-0.35, 0.72] }, fell: { satt: [0, 0.24], hell: [0.1, 1], y: [0.28, 0.78], fellTeil: true } },
  schild:     { kette: { satt: [0, 0.4], hell: [0.03, 1], y: [-0.3, 0.7], x: 0.43 }, helm: { satt: [0, 0.4], y: [0.76, 1] } },
  axt:        { stoff: { ton: [345, 379], satt: [0.5, 1], y: [-0.35, 0.72] } },
  bogen:      { umhang: { ton: [38, 110], satt: [0.12, 1], y: [0.28, 0.82] }, mieder: { ton: [10, 38], satt: [0.3, 1], y: [0.02, 0.4], x: 0.2 } },
  berserker:  { fell: { ton: [22, 50], satt: [0.2, 1], y: [-0.4, 1], ohne: 'max( smoothstep( 0.02, 0.06, vRuhe.z ) * ( 1.0 - smoothstep( 0.16, 0.2, abs( vRuhe.x ) ) ) * ( 1.0 - smoothstep( 0.62, 0.68, vRuhe.y ) ), max( ( 1.0 - smoothstep( 0.4, 0.46, vRuhe.y ) ) * smoothstep( -0.12, -0.08, vRuhe.z ), smoothstep( 0.36, 0.4, abs( vRuhe.x ) ) ) )' }, hose: { satt: [0, 0.6], y: [-0.62, -0.03], x: 0.3, hell: [0, 0.2] } },
  speer:      { hemd: { ton: [110, 230], satt: [0.03, 1], y: [-0.25, 0.7] }, weste: { ton: [20, 65], satt: [0.06, 0.42], hell: [0.2, 1], y: [0.1, 0.72], x: 0.26 } },
  schildmaid: { panzer: { ton: [10, 60], satt: [0.06, 1], y: [0.0, 0.66], x: 0.24 }, rock: { ton: [180, 270], satt: [0.05, 1], y: [-0.35, 0.72] } },
  seherin:    { gewand: { satt: [0, 0.55], hell: [0, 0.16], y: [-0.92, 0.62] } },
};
const EISEN = 0xa4afb8, BRONZE = 0x8f5a2c, GOLD = 0xdca238, ROT = 0x7d1d18, GRÜN = 0x2c4f30, BLAU = 0x24426f, LILA = 0x46285f, SCHWARZ = 0x1b1c21, WEISS = 0xb9b5aa;
const STUFEN = {
  anfuehrer: { 2: { stoff: [GRÜN, 0] }, 3: { klinge: EISEN }, 4: { stoff: [ROT, 0] }, 5: { fell: [0x4a3426, 0] }, 6: { klinge: BRONZE }, 7: { stoff: [LILA, 0] }, 8: { klinge: GOLD }, 9: { fell: [WEISS, 0] }, 10: { stoff: [SCHWARZ, 0], glut: 0xff8a1a } },
  schild:    { 2: { kette: [0x6d5a45, 0.3], schild: [ROT, WEISS] }, 3: { kette: [EISEN, 0.8], helm: [EISEN, 0.9], klinge: EISEN }, 4: { schild: [SCHWARZ, BRONZE], kette: [BRONZE, 0.8] }, 5: { kette: [0x3a3f48, 0.9], helm: [GOLD, 1], schild: [ROT, GOLD] }, 6: { kette: [GOLD, 1], klinge: GOLD, glut: 0xffa030 } },
  axt:       { 2: { stoff: [GRÜN, 0] }, 3: { stoff: [BLAU, 0], links: 'axtEinfach', klinge: EISEN }, 4: { stoff: [LILA, 0], waffe: 'axtAnfuehrer', links: 'axtAnfuehrer' }, 5: { stoff: [SCHWARZ, 0], klinge: BRONZE }, 6: { stoff: [0xb8860b, 0.45], klinge: GOLD, glut: 0xffa030 } },
  bogen:     { 2: { umhang: [ROT, 0] }, 3: { umhang: [BLAU, 0], mieder: [EISEN, 0.8] }, 4: { umhang: [LILA, 0], bogen: BRONZE }, 5: { umhang: [SCHWARZ, 0], mieder: [GOLD, 0.9] }, 6: { umhang: [WEISS, 0], bogen: GOLD, glut: 0x58c8ff } },
  berserker: { 2: { fell: [0x3d2a1c, 0], klinge: EISEN }, 3: { links: 'axtEinfach', hose: [ROT, 0] }, 4: { fell: [0x1f1d1f, 0], waffe: 'axtAnfuehrer', links: 'axtAnfuehrer' }, 5: { fell: [WEISS, 0], klinge: GOLD, glut: 0xff4a1a } },
  speer:     { 2: { hemd: [ROT, 0] }, 3: { hemd: [BLAU, 0], links: 'rundschild', klinge: EISEN }, 4: { hemd: [LILA, 0], weste: [0x5a5f66, 0.8], schild: [ROT, WEISS] }, 5: { hemd: [SCHWARZ, 0], weste: [GOLD, 0.9], schild: [ROT, GOLD], klinge: GOLD, glut: 0xffa030 } },
  schildmaid: { 2: { rock: [ROT, 0], schild: [ROT, WEISS] }, 3: { panzer: [EISEN, 0.85], klinge: EISEN }, 4: { rock: [LILA, 0], schild: [SCHWARZ, BRONZE], panzer: [BRONZE, 0.8] }, 5: { rock: [WEISS, 0], panzer: [GOLD, 1], schild: [ROT, GOLD], klinge: GOLD, glut: 0xffa030 } },
  seherin:   { 2: { gewand: [BLAU, 0] }, 3: { gewand: [LILA, 0] }, 4: { gewand: [WEISS, 0], glut: 0x7a4cff } },
};
export const MEHR_GROSS = 0.012;   // je Stufe so viel größer

// Alles, was für einen Krieger dieser Stufe gilt: { zonen: { name: [Farbe, Metall] }, waffe, links, klinge, schild, bogen, glut, gross }
export function lookVon(typ, stufe = 1) {
  const l = { zonen: {}, gross: 1 + MEHR_GROSS * (Math.max(1, stufe) - 1) };
  for (const [s, w] of Object.entries(STUFEN[typ] ?? {})) if (+s <= stufe) for (const [k, x] of Object.entries(w)) if (ZONEN[typ]?.[k]) l.zonen[k] = x; else l[k] = x;
  return l;
}

const HSV = `vec3 slHsv( vec3 c ) { c = pow( max( c, 0.0 ), vec3( 0.4545 ) ); float a = max( c.r, max( c.g, c.b ) ), i = min( c.r, min( c.g, c.b ) ), d = a - i, h = 0.0;
  if ( d > 1e-4 ) { if ( a == c.r ) h = mod( ( c.g - c.b ) / d, 6.0 ); else if ( a == c.g ) h = ( c.b - c.r ) / d + 2.0; else h = ( c.r - c.g ) / d + 4.0; } return vec3( h * 60.0, a > 0.0 ? d / a : 0.0, a ); }
  float slBand( float x, float a, float b, float w ) { return smoothstep( a - w, a + w, x ) * ( 1.0 - smoothstep( b - w, b + w, x ) ); }\n`;
const f = x => Number(x).toFixed(4), v3 = c => { const k = new THREE.Color(c); return `vec3( ${f(k.r)}, ${f(k.g)}, ${f(k.b)} )`; };
// Hängt eine Umfärbung in ein Material. teile: GLSL, das maske (0 … 1), farbe und metall je Zone setzt
function faerbe(m, code, schluessel, extra = '') {
  m.onBeforeCompile = sh => {
    sh.vertexShader = 'varying vec3 vRuhe;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vRuhe = position;');
    sh.fragmentShader = 'varying vec3 vRuhe;\n' + HSV + sh.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
  float slMetall = 0.0, slGanz = 0.0; { vec3 roh = diffuseColor.rgb, hsv = slHsv( roh ); float hell = dot( roh, vec3( 0.2126, 0.7152, 0.0722 ) ), maske;\n${code}  }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = mix( roughnessFactor, 0.38, slMetall );')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n  metalnessFactor = mix( metalnessFactor, slMetall, slGanz );')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n  totalEmissiveRadiance = mix( totalEmissiveRadiance, emissive * diffuseColor.rgb, slGanz );${extra}`);
  };
  m.customProgramCacheKey = () => schluessel; m.umgefaerbt = true; m.needsUpdate = true; return m;
}
const setze = (farbe, metall, ref) => `  diffuseColor.rgb = mix( diffuseColor.rgb, ${v3(farbe)} * clamp( hell / ${f(ref)}, 0.1, 1.6 ), maske ); slMetall = max( slMetall * ( 1.0 - maske ), maske * ${f(metall)} ); slGanz = max( slGanz, maske );\n`;

// Material der Figur (eigene Kopie) umfärben
export function faerbeFigur(m, typ, look) {
  const teile = Object.entries(look.zonen); if (!teile.length || !m.map) return m;
  let code = '';
  for (const [name, [farbe, metall]] of teile) { const z = ZONEN[typ][name];
    let k = `slBand( vRuhe.y, ${f(z.y[0])}, ${f(z.y[1])}, 0.012 )`;
    if (z.ton) k += z.ton[1] > 360 ? ` * max( slBand( hsv.x, ${f(z.ton[0])}, 400.0, 4.0 ), slBand( hsv.x, -40.0, ${f(z.ton[1] - 360)}, 4.0 ) )` : ` * slBand( hsv.x, ${f(z.ton[0])}, ${f(z.ton[1])}, 5.0 )`;
    if (z.satt) k += ` * slBand( hsv.y, ${f(z.satt[0] - 0.05)}, ${f(z.satt[1] + 0.05)}, 0.05 )`;
    if (z.hell) k += ` * slBand( hell, ${f(z.hell[0] - 0.01)}, ${f(z.hell[1] + 0.05)}, 0.01 )`;
    if (z.x) k += ` * ( 1.0 - smoothstep( ${f(z.x - 0.02)}, ${f(z.x + 0.02)}, abs( vRuhe.x ) ) )`;
    if (z.ohne) k += ` * ( 1.0 - ${z.ohne} )`;
    code += `  maske = ${k};\n` + setze(farbe, metall, REF[typ]?.[name] ?? 0.12); }
  return faerbe(m, code, 'sl-' + typ + JSON.stringify(look.zonen));
}
// Wie hell die Stelle im Original ungefähr ist (dann trifft die neue Farbe genau)
const REF = { anfuehrer: { fell: 0.3 }, schild: { kette: 0.2, helm: 0.3 }, axt: { stoff: 0.1 }, berserker: { fell: 0.16, hose: 0.07 }, speer: { hemd: 0.38, weste: 0.45 }, bogen: { umhang: 0.12, mieder: 0.14 }, schildmaid: { panzer: 0.12, rock: 0.08 }, seherin: { gewand: 0.05 } };
// Material einer Waffe: helles Metall bzw. Holz umfärben, auf Wunsch leuchten. art: 'rundschild' (zwei Farben), 'bogen' oder Klinge
// Nur die Klinge wird gefärbt, der Griff bleibt Holz; geo: Form der Waffe (für ihre Höhe)
const KLINGE_AB = { axtEinfach: 0.68, axtAnfuehrer: 0.68, speer: 0.78, schwert: 0.12, stab: 0.62 };
export function faerbeWaffe(m, art, look, geo) {
  if (!m.map) return m; let code = '';
  if (art === 'rundschild') { if (!look.schild) return m; const [a, b] = look.schild;
    code = `  maske = 1.0 - smoothstep( 0.075, 0.13, hell );\n${setze(a, 0, 0.05)}  maske = smoothstep( 0.13, 0.2, hell ) ;\n${setze(b, b === GOLD || b === BRONZE ? 0.9 : 0, 0.3)}`; }
  if (!geo.boundingBox) geo.computeBoundingBox(); const B = geo.boundingBox, ab = B.min.y + (KLINGE_AB[art] ?? 0) * (B.max.y - B.min.y), klinge = `smoothstep( ${f(ab)}, ${f(ab + 0.03 * (B.max.y - B.min.y))}, vRuhe.y )`;
  if (art !== 'rundschild') { const c = art === 'bogen' ? look.bogen : look.klinge; if (!c && !look.glut) return m;
    if (c) code = `  maske = ${art === 'bogen' ? '1.0' : klinge};\n` + setze(c, c === WEISS ? 0 : 0.95, 0.14); }
  const g = art !== 'rundschild' && look.glut ? `\n  totalEmissiveRadiance += ${v3(look.glut)} * ${art === 'bogen' ? '1.0' : klinge} * ( 0.25 + 1.2 * pow( 1.0 - abs( dot( normalize( vViewPosition ), normal ) ), 2.0 ) );` : '';
  return faerbe(m, code, 'sw-' + art + [look.schild, look.klinge, look.bogen, g && look.glut, ab].join('_'), g);
}
