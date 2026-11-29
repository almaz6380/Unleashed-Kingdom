// Macht aus dem großen Tripo-Export (Millionen Dreiecke, 4K-Texturen) mehrere Fassungen:
//   <name>-master.glb   bis 2 Mio. Dreiecke, gepackt, Texturen unverändert  → Vorlage im Repo, nur wenn das Original zu
//                       schwer ist (über 30 MB) oder mit --master. Sonst wird das Original selbst aufgehoben.
//   <name>-<n>k.glb     Fassungen fürs Spiel zum Vergleichen (ohne Skelett)
//   <name>-mixamo.glb   grobe Hilfsfigur, daraus macht obj-fuer-mixamo.mjs die ZIP für Mixamo
// Alle Fassungen schauen nach +z und stehen auf y = 0. Tripo liefert das nicht immer so (die Handy-App dreht die Figur
// zur Seite und legt die Mitte in den Ursprung): Die Blickrichtung wird erkannt (Arme = breitere waagerechte Achse,
// vorn = wohin die Fußspitzen zeigen) und lässt sich mit --dreh=<Grad um y> vorgeben. Immer am Bild nachprüfen.
// Waffen (--art=waffe): Fassungen 100k/30k/10k, stehen senkrecht, Klinge oben und nach +z, Griff mittig auf y = 0.
// Schilde (--art=schild): Fassungen 100k/30k/10k, Scheibe aufrecht, Buckel nach +z, Mitte im Ursprung.
// Bögen (--art=bogen): Fassungen 100k/30k/10k, aufrecht, Sehne hinten (−z), Griff in der Mitte im Ursprung.
// Gebäude (--art=gebaeude): Fassungen 300k/100k/30k, auf dem Boden und mittig. Alle drei ohne Hilfsfigur für Mixamo.
// Aufruf: node figur-stufen.mjs <gross.glb> <zielordner> <name> [mixamo] [--art=figur|waffe|schwert|bogen|schild|gebaeude] [--dreh=<Grad>] [--master]
import { NodeIO, Document } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { meshopt, dequantize } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
const OPT = Object.fromEntries(process.argv.slice(2).filter(a => a.startsWith('--')).map(a => { const [k, v = '1'] = a.slice(2).split('='); return [k, v]; }));
const [EIN, ZIEL, NAME = 'figur', NUR] = process.argv.slice(2).filter(a => !a.startsWith('--'));   // NUR: 'mixamo' baut nur die Hilfsfigur neu
await MeshoptDecoder.ready; await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
fs.mkdirSync(ZIEL, { recursive: true });

const quelle = await io.read(EIN); await quelle.transform(dequantize());
const prim = quelle.getRoot().listMeshes()[0].listPrimitives()[0], mat = prim.getMaterial();
let P = new Float32Array(prim.getAttribute('POSITION').getArray()), N = new Float32Array(prim.getAttribute('NORMAL').getArray()),
  T = new Float32Array(prim.getAttribute('TEXCOORD_0').getArray()), I = new Uint32Array(prim.getIndices().getArray());
const bild = { farbe: mat.getBaseColorTexture(), normal: mat.getNormalTexture(), rm: mat.getMetallicRoughnessTexture() };
console.log('Quelle:', I.length / 3, 'Dreiecke,', P.length / 3, 'Punkte');

// ---------- Doppelte Punkte zusammenlegen ----------
// Der Export von der Tripo-Web-Seite legt an harten Kanten Punkte doppelt an, die sich nur in der Normale unterscheiden
// (beim Schildträger 90.000). Solche Nähte sperren das Vereinfachen: es blieb bei 138.000 Dreiecken hängen. Punkte mit
// gleichem Ort und gleicher Textur-Koordinate werden deshalb zu einem, die Normalen gemittelt.
{ const n = P.length / 3, ort = new Map(), id = new Uint32Array(n); let u = 0;
  for (let i = 0; i < n; i++) { const k = `${P[i * 3]},${P[i * 3 + 1]},${P[i * 3 + 2]},${T[i * 2]},${T[i * 2 + 1]}`; let v = ort.get(k); if (v === undefined) { v = u++; ort.set(k, v); } id[i] = v; }
  if (u < n) { const P2 = new Float32Array(u * 3), N2 = new Float32Array(u * 3), T2 = new Float32Array(u * 2);
    for (let i = 0; i < n; i++) { const v = id[i]; for (let c = 0; c < 3; c++) { P2[v * 3 + c] = P[i * 3 + c]; N2[v * 3 + c] += N[i * 3 + c]; } T2[v * 2] = T[i * 2]; T2[v * 2 + 1] = T[i * 2 + 1]; }
    for (let v = 0; v < u; v++) { const l = Math.hypot(N2[v * 3], N2[v * 3 + 1], N2[v * 3 + 2]) || 1; N2[v * 3] /= l; N2[v * 3 + 1] /= l; N2[v * 3 + 2] /= l; }
    for (let i = 0; i < I.length; i++) I[i] = id[I[i]];
    console.log(`doppelte Punkte zusammengelegt: ${n} → ${u}`); P = P2; N = N2; T = T2; } }

// ---------- Ausrichtung ----------
// Figur: Blick nach +z, Füße auf y = 0.  Waffe: lange Achse nach oben, Klinge (breiteres Ende) oben, Klinge zeigt nach
// +z, Griff steht auf y = 0 in der Mitte.  Gebäude: nur auf den Boden gestellt und mittig.
const ART = OPT.art ?? 'figur';
const grenzen = () => { const g = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (let i = 0; i < P.length; i += 3) for (let c = 0; c < 3; c++) { g[c] = Math.min(g[c], P[i + c]); g[c + 3] = Math.max(g[c + 3], P[i + c]); } return g; };
const drehe = (w, achse) => { const co = Math.cos(w), si = Math.sin(w), [a, b] = achse === 'y' ? [0, 2] : achse === 'x' ? [1, 2] : [0, 1];
  for (const A of [P, N]) for (let i = 0; i < A.length; i += 3) { const u = A[i + a], v = A[i + b]; A[i + a] = u * co + v * si; A[i + b] = -u * si + v * co; } };
if (ART === 'waffe' || ART === 'schwert') {
  let g = grenzen(); const lang = [0, 1, 2].reduce((m, c) => g[c + 3] - g[c] > g[m + 3] - g[m] ? c : m, 0);
  if (lang === 0) drehe(Math.PI / 2, 'z'); if (lang === 2) drehe(-Math.PI / 2, 'x');   // lange Achse nach y
  g = grenzen(); const L = g[4] - g[1];
  const band = (von, bis) => { const b = [Infinity, Infinity, -Infinity, -Infinity]; let sx = 0, sz = 0, n = 0;
    for (let i = 0; i < P.length; i += 3) { const h = (P[i + 1] - g[1]) / L; if (h < von || h > bis) continue; b[0] = Math.min(b[0], P[i]); b[1] = Math.min(b[1], P[i + 2]); b[2] = Math.max(b[2], P[i]); b[3] = Math.max(b[3], P[i + 2]); sx += P[i]; sz += P[i + 2]; n++; }
    return { breite: Math.max(b[2] - b[0], b[3] - b[1]), x: sx / n, z: sz / n, b }; };
  if (ART === 'schwert') {
    // Schwert: die Parierstange ist die breiteste Stelle und sitzt am Griff-Ende; sie kommt nach unten. Die Schneiden
    // zeigen in die Richtung, in die die Parierstange reicht; diese Richtung wird z (wie die Klinge der Axt).
    let breit = 0, hb = 0; for (let h = 0; h < 1; h += 0.025) { const b = band(h, h + 0.025).breite; if (b > breit) { breit = b; hb = h; } }
    if (hb > 0.5) { drehe(Math.PI, 'x'); g = grenzen(); hb = 1 - hb; }
    const pb = band(hb, hb + 0.025).b; if (pb[2] - pb[0] > pb[3] - pb[1]) drehe(Math.PI / 2, 'y');
    g = grenzen(); const s0 = band(0.02, Math.max(0.05, hb - 0.01));
    if (OPT.dreh) drehe(+OPT.dreh * Math.PI / 180, 'y');
    for (let i = 0; i < P.length; i += 3) { P[i] -= s0.x; P[i + 2] -= s0.z; P[i + 1] -= g[1]; }
    console.log(`Schwert: lange Achse war ${'xyz'[lang]}, Parierstange bei ${(hb * 100).toFixed(0)} % der Länge (unten), Schneiden nach ±z, Griff mittig auf y = 0, Länge ${L.toFixed(3)}`);
  } else {
  if (band(0, 0.25).breite > band(0.75, 1).breite) drehe(Math.PI, 'x');   // breiteres Ende (Klinge) nach oben
  g = grenzen();
  // Klinge zeigt dorthin, wo der Kopf am weitesten vom Schaft absteht. Der Schaft ist oft leicht schräg: seine Linie
  // geht durch die Mitte des Griffs (5–20 % der Länge) und die Mitte des Schafts unter dem Kopf (45–60 %).
  const L2 = g[4] - g[1], s0 = band(0.05, 0.2), s1 = band(0.45, 0.6), h0 = 0.125, h1 = 0.525;
  let ax = 0, az = 0, weit = 0;
  for (let i = 0; i < P.length; i += 3) { const h = (P[i + 1] - g[1]) / L2; if (h < 0.7) continue;
    const t = (h - h0) / (h1 - h0), dx = P[i] - (s0.x + (s1.x - s0.x) * t), dz = P[i + 2] - (s0.z + (s1.z - s0.z) * t), d = Math.hypot(dx, dz);
    if (d > weit) { weit = d; ax = dx; az = dz; } }
  const w = OPT.dreh !== undefined ? +OPT.dreh * Math.PI / 180 : weit > 0.05 * L2 ? Math.atan2(ax, az) : 0;
  for (let i = 0; i < P.length; i += 3) { P[i] -= s0.x; P[i + 2] -= s0.z; P[i + 1] -= g[1]; }
  drehe(w, 'y');
  console.log(`Waffe: lange Achse war ${'xyz'[lang]}, Klinge oben, um ${(w * 180 / Math.PI).toFixed(0)}° gedreht (Klinge steht ${(weit * 100 / L2).toFixed(1)} % der Länge vom Schaft ab), Griff mittig auf y = 0, Länge ${L2.toFixed(3)}`);
  }
} else if (ART === 'bogen') {
  // Bogen: lange Achse nach oben, die Krümmung liegt in der y-z-Ebene, die Sehne hinten (−z, zum Schützen hin), der
  // Rücken des Bogens vorn (+z, Schussrichtung); der Griff in der Mitte liegt im Ursprung.
  let g = grenzen(); const lang = [0, 1, 2].reduce((m, c) => g[c + 3] - g[c] > g[m + 3] - g[m] ? c : m, 0);
  if (lang === 0) drehe(Math.PI / 2, 'z'); if (lang === 2) drehe(-Math.PI / 2, 'x');
  g = grenzen(); if (g[3] - g[0] > g[5] - g[2]) { drehe(Math.PI / 2, 'y'); g = grenzen(); }   // Krümmung nach z
  const L = g[4] - g[1], mittel = (von, bis) => { let s = 0, n = 0; for (let i = 0; i < P.length; i += 3) { const h = (P[i + 1] - g[1]) / L; if (h >= von && h <= bis) { s += P[i + 2]; n++; } } return s / n; };
  const spitzen = (mittel(0, 0.04) + mittel(0.96, 1)) / 2, griffZ = mittel(0.45, 0.55);
  if (spitzen > griffZ) { drehe(Math.PI, 'y'); g = grenzen(); }
  if (OPT.dreh) drehe(+OPT.dreh * Math.PI / 180, 'y');
  let gx = 0, gz = 0, n = 0; for (let i = 0; i < P.length; i += 3) { const h = (P[i + 1] - g[1]) / L; if (h >= 0.45 && h <= 0.55) { gx += P[i]; gz += P[i + 2]; n++; } }
  gx /= n; gz /= n; const my = (g[1] + g[4]) / 2;
  for (let i = 0; i < P.length; i += 3) { P[i] -= gx; P[i + 1] -= my; P[i + 2] -= gz; }
  console.log(`Bogen: lange Achse war ${'xyz'[lang]}, Länge ${L.toFixed(3)}, Krümmung ${(g[5] - g[2]).toFixed(3)} tief, Sehne hinten (−z), Griff im Ursprung`);
  // --sehne=<Anteil>: Tripo macht die Sehne als dickes Band. Die Punkte der Sehne werden zu ihrer Mittellinie gezogen
  // (Querschnitt × Anteil). Die Sehne ist alles, was in der Höhe h näher an der Linie zwischen den Spitzen liegt als am
  // Wurfarm; an den Spitzen (unterste und oberste 2 %), wo sie festgebunden ist, bleibt alles, wie es ist.
  if (OPT.sehne) {
    const f = +OPT.sehne, gb = grenzen(), H = gb[4] - gb[1], hoch = i => (P[i + 1] - gb[1]) / H, S = 50;
    // je Scheibe die z-Werte sortieren: Die Sehne ist der Teil unterhalb der größten Lücke (zwischen Sehne und Wurfarm
    // ist Luft). Ohne deutliche Lücke (an den Spitzen) gehört nichts zur Sehne.
    const zs = Array.from({ length: S }, () => []), sc = i => Math.min(S - 1, Math.floor(hoch(i) * S));
    for (let i = 0; i < P.length; i += 3) zs[sc(i)].push(P[i + 2]);
    const grenze = zs.map(a => { a.sort((p, q) => p - q); let best = 0, b = -Infinity; for (let j = 1; j < a.length; j++) if (a[j] - a[j - 1] > best) { best = a[j] - a[j - 1]; b = (a[j] + a[j - 1]) / 2; } return best > (+OPT.luecke || 0.01) * H ? b : -Infinity; });
    const frei = i => P[i + 2] < grenze[sc(i)];
    // Nahe den Spitzen liegt die Sehne am Wurfarm an, dort gibt es keine Lücke. Deshalb zählt jedes zusammenhängende
    // Stück des Netzes, dessen Punkte im freien Teil überwiegend zur Sehne gehören, ganz zur Sehne.
    const nv = P.length / 3, el = new Int32Array(nv).map((_, i) => i), wurzel = x => { while (el[x] !== x) { el[x] = el[el[x]]; x = el[x]; } return x; };
    for (let t = 0; t < I.length; t += 3) { const a = wurzel(I[t]); el[wurzel(I[t + 1])] = a; el[wurzel(I[t + 2])] = a; }
    const ja = new Map(), alle = new Map();
    for (let v = 0; v < nv; v++) { const h = hoch(v * 3); if (h < 0.15 || h > 0.85) continue; const r = wurzel(v); alle.set(r, (alle.get(r) ?? 0) + 1); if (frei(v * 3)) ja.set(r, (ja.get(r) ?? 0) + 1); }
    const sehnenStueck = new Set([...alle].filter(([r, n]) => (ja.get(r) ?? 0) / n > 0.8 && n > 50).map(([r]) => r));
    const istSehne = i => sehnenStueck.size ? sehnenStueck.has(wurzel(i / 3)) : frei(i);
    console.log(`Sehne: ${sehnenStueck.size} zusammenhängende Stücke erkannt (von ${new Set([...Array(nv).keys()].map(wurzel)).size})`);
    const cx = new Array(S).fill(0), cz = new Array(S).fill(0), cn = new Array(S).fill(0);
    for (let i = 0; i < P.length; i += 3) if (istSehne(i)) { const s = sc(i); cx[s] += P[i]; cz[s] += P[i + 2]; cn[s]++; }
    for (let s = 0; s < S; s++) if (cn[s]) { cx[s] /= cn[s]; cz[s] /= cn[s]; }
    // Mittellinie stetig: zwischen den Scheiben-Mitten linear eingeblendet (sonst entstehen Treppen)
    const gueltig = [...Array(S).keys()].filter(s => cn[s]);
    const linie = h => { const t = h * S - 0.5; let a = gueltig[0], b = gueltig[gueltig.length - 1];
      for (const s of gueltig) { if (s <= t) a = s; if (s >= t) { b = s; break; } }
      const u = b === a ? 0 : Math.min(1, Math.max(0, (t - a) / (b - a))); return [cx[a] + (cx[b] - cx[a]) * u, cz[a] + (cz[b] - cz[a]) * u]; };
    // an den Spitzen weich ausblenden: unterhalb 2 % und oberhalb 98 % der Höhe bleibt alles, ab 4 % ist die Sehne dünn
    const glatt = (h, w) => h <= 0.02 || h >= 0.98 ? 0 : Math.min(1, Math.min(h - 0.02, 0.98 - h) / 0.02) * w;
    let n = 0, dicke = 0;
    for (let i = 0; i < P.length; i += 3) { if (!istSehne(i)) continue; const h = hoch(i), [mx, mz] = linie(h);
      const k = 1 - glatt(h, 1 - f); dicke = Math.max(dicke, Math.abs(P[i + 2] - mz)); P[i] = mx + (P[i] - mx) * k; P[i + 2] = mz + (P[i + 2] - mz) * k; n++; }
    console.log(`Sehne dünner: ${n} Punkte zur Mittellinie gezogen (Querschnitt × ${f}), vorher bis ${(dicke * 2 / H * 100).toFixed(1)} % der Länge dick`);
  }
} else if (ART === 'schild') {
  // Schild: die dünne Achse wird z, die gewölbte Seite (Buckel) zeigt nach +z, die Mitte der Scheibe liegt im Ursprung
  let g = grenzen(); const duenn = [0, 1, 2].reduce((m, c) => g[c + 3] - g[c] < g[m + 3] - g[m] ? c : m, 0);
  if (duenn === 0) drehe(Math.PI / 2, 'y'); if (duenn === 1) drehe(Math.PI / 2, 'x');
  g = grenzen(); let mz = 0; for (let i = 2; i < P.length; i += 3) mz += P[i]; mz /= P.length / 3;   // Ebene der Scheibe
  const buckelVorn = g[5] - mz >= mz - g[2];
  if (!buckelVorn) { drehe(Math.PI, 'y'); g = grenzen(); mz = 0; for (let i = 2; i < P.length; i += 3) mz += P[i]; mz /= P.length / 3; }
  if (OPT.dreh) drehe(+OPT.dreh * Math.PI / 180, 'z');
  const cx = (g[0] + g[3]) / 2, cy = (g[1] + g[4]) / 2;
  for (let i = 0; i < P.length; i += 3) { P[i] -= cx; P[i + 1] -= cy; P[i + 2] -= mz; }
  console.log(`Schild: dünne Achse war ${'xyz'[duenn]}, Buckel ${buckelVorn ? 'war schon' : 'jetzt'} vorn (+z), Durchmesser ${(g[4] - g[1]).toFixed(3)}, Dicke ${(g[5] - g[2]).toFixed(3)}, Mitte im Ursprung`);
} else if (ART === 'gebaeude') {
  const g = grenzen(); if (OPT.dreh) drehe(+OPT.dreh * Math.PI / 180, 'y');
  for (let i = 0; i < P.length; i += 3) { P[i] -= (g[0] + g[3]) / 2; P[i + 1] -= g[1]; P[i + 2] -= (g[2] + g[5]) / 2; }
  console.log(`Gebäude: auf den Boden gestellt und mittig, ${(g[3] - g[0]).toFixed(3)} × ${(g[4] - g[1]).toFixed(3)} × ${(g[5] - g[2]).toFixed(3)}`);
} else {
const g = grenzen();
const hoehe = g[4] - g[1];
let dreh = OPT.dreh !== undefined ? +OPT.dreh : null;
if (dreh === null) {
  const armeAufZ = g[5] - g[2] > g[3] - g[0], a = armeAufZ ? 0 : 2;   // a: Achse, entlang der die Figur schaut
  let zehen = 0, nz = 0, knoechel = 0, nk = 0;
  for (let i = 0; i < P.length; i += 3) { const h = (P[i + 1] - g[1]) / hoehe; if (h < 0.03) { zehen += P[i + a]; nz++; } else if (h > 0.06 && h < 0.1) { knoechel += P[i + a]; nk++; } }
  const vorn = zehen / nz >= knoechel / nk ? 1 : -1;
  dreh = armeAufZ ? (vorn > 0 ? -90 : 90) : (vorn > 0 ? 0 : 180);
  console.log(`Ausrichtung erkannt: Arme entlang ${armeAufZ ? 'z' : 'x'}, Fußspitzen ${((zehen / nz - knoechel / nk) / hoehe * 100).toFixed(1)} % der Höhe vor dem Knöchel`);
}
{ const w = dreh * Math.PI / 180, co = Math.cos(w), si = Math.sin(w);
  for (const A of [P, N]) for (let i = 0; i < A.length; i += 3) { const x = A[i], z = A[i + 2]; A[i] = x * co + z * si; A[i + 2] = -x * si + z * co; }
  for (let i = 1; i < P.length; i += 3) P[i] -= g[1]; }
console.log(`gedreht um ${dreh}°, auf den Boden gestellt (um ${(-g[1]).toFixed(3)} gehoben), Höhe ${hoehe.toFixed(3)}`);
}

function vereinfache(soll, fehler, flags) {
  const t0 = performance.now();
  const [idx, err] = MeshoptSimplifier.simplifyWithAttributes(I, P, 3, N, 3, [0.5, 0.5, 0.5], null, soll * 3, fehler, flags);
  // nur die noch benutzten Punkte behalten
  const neu = new Int32Array(P.length / 3).fill(-1); let n = 0; const I2 = new Uint32Array(idx.length);
  for (let i = 0; i < idx.length; i++) { const v = idx[i]; if (neu[v] < 0) neu[v] = n++; I2[i] = neu[v]; }
  const P2 = new Float32Array(n * 3), N2 = new Float32Array(n * 3), T2 = new Float32Array(n * 2);
  for (let v = 0; v < neu.length; v++) { const k = neu[v]; if (k < 0) continue; P2.set(P.subarray(v * 3, v * 3 + 3), k * 3); N2.set(N.subarray(v * 3, v * 3 + 3), k * 3); T2.set(T.subarray(v * 2, v * 2 + 2), k * 2); }
  console.log(`  ${soll} gewünscht → ${I2.length / 3} Dreiecke, ${n} Punkte, Abweichung ${(err * 1000).toFixed(2)} mm je Meter, ${((performance.now() - t0) / 1000).toFixed(1)} s`);
  return { P: P2, N: N2, T: T2, I: I2 };
}

// texturen: { farbe: 4096 | 2048 | 'roh', normal: ..., rm: ... }; fehlt ein Eintrag, kommt die Karte nicht mit
const gewarnt = new Set();
async function schreibe(datei, netz, texturen, packen, genau) {   // genau: feiner gerastert, für den Master
  const doc = new Document(), buf = doc.createBuffer(), acc = (typ, arr) => doc.createAccessor().setType(typ).setArray(arr).setBuffer(buf);
  const m = doc.createMaterial(NAME).setRoughnessFactor(texturen.rm ? 1 : 0.85).setMetallicFactor(texturen.rm ? 1 : 0);
  const tex = async (art, format) => { const g = texturen[art], q = bild[art]; if (!g || !q) return null;
    if (g === 'roh') return doc.createTexture(art).setImage(q.getImage()).setMimeType(q.getMimeType());
    const roh = Buffer.from(q.getImage()), breite = (await sharp(roh).metadata()).width, kante = Math.min(g, breite);   // nie größer als die Vorlage
    if (kante < g && !gewarnt.has(art)) { gewarnt.add(art); console.log(`    Hinweis: ${art} ist in der Vorlage nur ${breite} Pixel breit`); }
    const s = sharp(roh).resize(kante, kante);
    return format === 'jpeg' ? doc.createTexture(art).setImage(await s.jpeg({ quality: 90 }).toBuffer()).setMimeType('image/jpeg')
      : doc.createTexture(art).setImage(await s.webp({ quality: art === 'normal' ? 92 : 88 }).toBuffer()).setMimeType('image/webp'); };
  const format = packen ? 'webp' : 'jpeg';
  const f = await tex('farbe', format), nm = await tex('normal', format), rm = await tex('rm', format);
  if (f) m.setBaseColorTexture(f); if (nm) m.setNormalTexture(nm); if (rm) m.setMetallicRoughnessTexture(rm);
  const p = doc.createPrimitive().setAttribute('POSITION', acc('VEC3', netz.P)).setAttribute('NORMAL', acc('VEC3', netz.N)).setAttribute('TEXCOORD_0', acc('VEC2', netz.T)).setIndices(acc('SCALAR', netz.I)).setMaterial(m);
  doc.createScene(NAME).addChild(doc.createNode(NAME).setMesh(doc.createMesh(NAME).addPrimitive(p)));
  if (packen) await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'medium', ...(genau ? { quantizePosition: 16, quantizeNormal: 12, quantizeTexcoord: 16 } : {}) }));
  const ziel = path.join(ZIEL, datei); await io.write(ziel, doc);
  console.log(`    ${datei}: ${(fs.statSync(ziel).size / 1024 / 1024).toFixed(1)} MB`);
}

if (!NUR) {
  // Master: nur wenn das Original zu schwer fürs Repo ist (über 30 MB) oder mit --master. Bis 2 Mio. Dreiecke bleibt das
  // Netz vollständig und wird nur gepackt; Texturen unverändert. (Der Anführer, 4,95 Mio., bekam am 27.11. 1 Mio.)
  if (OPT.master || fs.statSync(EIN).size > 30e6) await schreibe(`${NAME}-master.glb`, I.length / 3 > 2000000 ? vereinfache(2000000, 0.01, []) : { P, N, T, I }, { farbe: 'roh', normal: 'roh', rm: 'roh' }, true, true);
  const STUFEN = {
    figur:    [[600000, { farbe: 4096, normal: 4096, rm: 2048 }], [250000, { farbe: 4096, normal: 2048, rm: 2048 }], [80000, { farbe: 2048, normal: 2048, rm: 1024 }]],
    schwert:  [[100000, { farbe: 2048, normal: 2048, rm: 2048 }], [30000, { farbe: 2048, normal: 2048, rm: 1024 }], [10000, { farbe: 1024, normal: 1024, rm: 1024 }]],
    waffe:    [[100000, { farbe: 2048, normal: 2048, rm: 2048 }], [30000, { farbe: 2048, normal: 2048, rm: 1024 }], [10000, { farbe: 1024, normal: 1024, rm: 1024 }]],
    bogen:    [[100000, { farbe: 2048, normal: 2048, rm: 2048 }], [30000, { farbe: 2048, normal: 2048, rm: 1024 }], [10000, { farbe: 1024, normal: 1024, rm: 1024 }]],
    schild:   [[100000, { farbe: 2048, normal: 2048, rm: 2048 }], [30000, { farbe: 2048, normal: 2048, rm: 1024 }], [10000, { farbe: 1024, normal: 1024, rm: 1024 }]],
    gebaeude: [[300000, { farbe: 4096, normal: 2048, rm: 2048 }], [100000, { farbe: 2048, normal: 2048, rm: 2048 }], [30000, { farbe: 2048, normal: 2048, rm: 1024 }]],
  }[ART];
  // --stufen=8000,3000: eigene Flächenzahlen statt der festen (z. B. leichte Bäume für den Wald), Texturen dann 1024
  const eigene = OPT.stufen ? OPT.stufen.split(',').map(z => [+z, { farbe: 1024, normal: 1024, rm: 1024 }]) : null;
  for (const [zahl, tx] of eigene ?? STUFEN) await schreibe(`${NAME}-${zahl >= 1000 ? zahl / 1000 + 'k' : zahl}.glb`, vereinfache(zahl, 0.05, []), tx, true);
}
// Hilfsfigur für Mixamo (nur Figuren), man sieht sie im Spiel nie. Ohne 'Permissive': über Textur-Nähte hinweg zu
// vereinfachen verschmiert die Textur, und der User sieht die Figur in Mixamo.
if (ART === 'figur') await schreibe(`${NAME}-mixamo.glb`, vereinfache(24000, 0.03, []), { farbe: 2048 }, false);
