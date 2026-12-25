// Leichte Fassungen für das Dorf (seit 26.12.): Figuren der Dorfwache (modelle/klein/, 16.000 Flächen, Bilder 512, nur „steh“)
// und die Kiefer für den Wald auf noch gesperrtem Land (modelle/dorf/kiefer-fern.glb). Naht und Gewichte bleiben, nur Dreiecke fallen weg.
// Aufruf (mit @gltf-transform/*, meshoptimizer, sharp):  node vikings/werkzeug/klein.mjs <ein.glb> <aus.glb> <Flächen> [Bildgröße] [Bewegungen,…]
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import sharp from 'sharp';
import { dequantize, weld, meshopt, prune, resample, textureCompress } from '@gltf-transform/functions'; import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
const [EIN, AUS, ZIEL, BILD = '512', NUR = ''] = process.argv.slice(2); await MeshoptDecoder.ready; await MeshoptEncoder.ready; await MeshoptSimplifier.ready; MeshoptSimplifier.useExperimentalFeatures = true;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(EIN); await doc.transform(dequantize(), weld());
if (NUR) for (const m of doc.getRoot().listMaterials()) m.setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null).setMetallicFactor(0).setRoughnessFactor(0.85);   // im Dorf sind sie klein: nur das Farbbild
if (NUR) for (const a of doc.getRoot().listAnimations()) if (!NUR.split(',').includes(a.getName())) a.dispose();
for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
  const g = k => p.getAttribute(k).getArray(), pos = new Float32Array(g('POSITION')), uv = g('TEXCOORD_0'), nor = g('NORMAL'), n = pos.length / 3, idx = new Uint32Array(p.getIndices().getArray()), attr = new Float32Array(n * 5);
  for (let i = 0; i < n; i++) attr.set([uv[i * 2], uv[i * 2 + 1], nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]], i * 5);
  const [neu, f] = MeshoptSimplifier.simplifyWithAttributes(idx, pos, 3, attr, 5, [1, 1, 0.1, 0.1, 0.1], null, Math.round(+ZIEL * 3), 1.0, ['Permissive']);
  p.getIndices().setArray(new Uint32Array(neu)); console.log(EIN.split('/').pop(), idx.length / 3, '→', neu.length / 3, 'Fehler', f.toFixed(4)); }
await doc.transform(prune(), resample(), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [+BILD, +BILD], quality: 82 }), meshopt({ encoder: MeshoptEncoder, level: 'medium' })); await io.write(AUS, doc);
