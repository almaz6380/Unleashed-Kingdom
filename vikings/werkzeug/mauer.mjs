// Mauerstücke vereinfachen, ohne dass das Bild auf der Fläche verrutscht: die Naht zwischen Bildteilen zählt mit (Lage im Bild und Richtung als Gewicht)
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dequantize, weld, meshopt, prune } from '@gltf-transform/functions'; import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
const [EIN, AUS, ZIEL] = process.argv.slice(2); await MeshoptDecoder.ready; await MeshoptEncoder.ready; await MeshoptSimplifier.ready; MeshoptSimplifier.useExperimentalFeatures = true;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(EIN); await doc.transform(dequantize(), weld());
for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
  const g = k => p.getAttribute(k).getArray(), pos = new Float32Array(g('POSITION')), uv = g('TEXCOORD_0'), nor = g('NORMAL'), n = pos.length / 3, idx = new Uint32Array(p.getIndices().getArray()), attr = new Float32Array(n * 5);
  for (let i = 0; i < n; i++) attr.set([uv[i * 2], uv[i * 2 + 1], nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]], i * 5);
  const [neu, f] = MeshoptSimplifier.simplifyWithAttributes(idx, pos, 3, attr, 5, [2, 2, 0.15, 0.15, 0.15], null, Math.round(+ZIEL * 3), 1.0, process.argv[5] === 'naht' ? [] : ['Permissive']);
  p.getIndices().setArray(new Uint32Array(neu)); console.log(EIN.split('/').pop(), idx.length / 3, '→', neu.length / 3, 'Fehler', f.toFixed(4)); }
await doc.transform(prune(), meshopt({ encoder: MeshoptEncoder, level: 'medium' })); await io.write(AUS, doc);
