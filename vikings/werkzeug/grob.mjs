// Grobe Fassung eines Kulissen-Modells: Netz stark vereinfachen (auch über Ränder hinweg), Form bleibt ungefähr
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dequantize, weld, meshopt, prune } from '@gltf-transform/functions'; import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
const [EIN, AUS, ZIEL] = process.argv.slice(2); await MeshoptDecoder.ready; await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(EIN); await doc.transform(dequantize(), weld());
for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
  const pos = p.getAttribute('POSITION').getArray(), idx = new Uint32Array(p.getIndices().getArray()), n = Math.round(+ZIEL * 3);
  let neu = MeshoptSimplifier.simplify(idx, pos, 3, n, 1.0, [])[0];
  if (neu.length > n * 1.3) neu = MeshoptSimplifier.simplifySloppy(idx, pos, 3, null, n, 1.0)[0];
  p.getIndices().setArray(new Uint32Array(neu)); console.log(EIN.split('/').pop(), idx.length / 3, '→', neu.length / 3); }
await doc.transform(prune(), meshopt({ encoder: MeshoptEncoder, level: 'medium' })); await io.write(AUS, doc);
