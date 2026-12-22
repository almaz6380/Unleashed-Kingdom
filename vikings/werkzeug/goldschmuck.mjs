// Baut den besonderen Schmuck für Gold (seit 22.12.) aus vorhandenen Modellen, ohne neue Tripo-Modelle:
// brunnen (Tripo-Modell des Users, leichter), golddrache (unser Drache vergoldet auf einem Steinsockel). Das Kriegsbanner ist teil-banner.glb.
// Aufruf in einem Ordner mit @gltf-transform/*, meshoptimizer, sharp: node goldschmuck.mjs <vikings-Ordner> <brunnen-30k.glb>
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'; import sharp from 'sharp';
import { dequantize, simplify, weld, prune, dedup, meshopt, textureCompress, flatten } from '@gltf-transform/functions';
const [R, BRUNNEN] = process.argv.slice(2);
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const lies = async (f, anteil) => { const d = await io.read(f); await d.transform(dequantize(), flatten(), weld(), simplify({ simplifier: MeshoptSimplifier, ratio: anteil, error: 0.01 })); return d; };
const fertig = async (d, name, px) => { await d.transform(textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [px, px] }), prune(), dedup(), meshopt({ encoder: MeshoptEncoder, level: 'medium' })); await io.write(`${R}/modelle/dorf/${name}.glb`, d); console.log(name); };
// Drehkörper mit flachen Seiten: Profil [[Radius, Höhe] …] von unten nach oben
function saeule(d, name, profil, ecken, farbe, metall, rauh) {
  const P = [], N = []; const punkt = (i, [r, y]) => { const w = (i + 0.5) / ecken * 2 * Math.PI; return [Math.sin(w) * r, y, Math.cos(w) * r]; };
  const drei = (a, b, c) => { const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n); if (l < 1e-9) return; for (const p of [a, b, c]) { P.push(...p); N.push(...n.map(v => v / l)); } };
  for (let j = 0; j + 1 < profil.length; j++) for (let i = 0; i < ecken; i++) { const a = punkt(i, profil[j]), b = punkt(i + 1, profil[j]), c = punkt(i + 1, profil[j + 1]), e = punkt(i, profil[j + 1]); drei(a, b, c); drei(a, c, e); }
  const r = d.getRoot(), buf = r.listBuffers()[0], acc = v => d.createAccessor().setType('VEC3').setArray(new Float32Array(v)).setBuffer(buf);
  const m = d.createMaterial(name).setBaseColorFactor([...farbe, 1]).setMetallicFactor(metall).setRoughnessFactor(rauh);
  const node = d.createNode(name).setMesh(d.createMesh(name).addPrimitive(d.createPrimitive().setAttribute('POSITION', acc(P)).setAttribute('NORMAL', acc(N)).setIndices(d.createAccessor().setType('SCALAR').setArray(Uint16Array.from({ length: P.length / 3 }, (_, i) => i)).setBuffer(buf)).setMaterial(m))); r.listScenes()[0].addChild(node); return node;
}
const STEIN = [0.23, 0.215, 0.195], GOLD = [0.83, 0.49, 0.1];
{ const d = await lies(BRUNNEN, 0.5); await fertig(d, 'brunnen', 1024); }
{ const d = await lies(`${R}/modelle/drache-60k.glb`, 0.4), r = d.getRoot(), H = 0.3;
  for (const m of r.listMaterials()) m.setBaseColorTexture(null).setMetallicRoughnessTexture(null).setBaseColorFactor([...GOLD, 1]).setMetallicFactor(0.45).setRoughnessFactor(0.34).setEmissiveTexture(null).setEmissiveFactor([0.1, 0.05, 0.005]);
  for (const n of r.listScenes()[0].listChildren()) { const t = n.getTranslation(); n.setTranslation([t[0], t[1] + H - 0.01, t[2]]); }
  saeule(d, 'stein', [[0.3, 0], [0.3, 0.05], [0.25, 0.07], [0.225, 0.1], [0.215, 0.23], [0.25, 0.25], [0.25, H], [0, H]], 8, STEIN, 0, 0.95);
  saeule(d, 'ring', [[0.22, 0.135], [0.232, 0.14], [0.23, 0.18], [0.216, 0.185]], 8, GOLD, 0.45, 0.35);
  await fertig(d, 'golddrache', 1024); }
