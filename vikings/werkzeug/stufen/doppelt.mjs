// doppelt.mjs ein.glb aus.glb rückseite(+1/-1 auf x) überlappung → Fassade zweimal Rücken an Rücken (für Modelle ohne Rückseite)
import { NodeIO, getBounds } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
const [e, a, s, u] = process.argv.slice(2); await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const d = await io.read(e), sc = d.getRoot().listScenes()[0], b = getBounds(sc), t = b.max[0] - b.min[0], r = +s > 0 ? b.max[0] : b.min[0], cz = (b.min[2] + b.max[2]) / 2, k = sc.listChildren();
const v = -(r - +s * t * +u), A = d.createNode('vorn').setTranslation([v, 0, -cz]), B = d.createNode('hinten').setRotation([0, 1, 0, 0]).setTranslation([-v, 0, cz]);
const kopie = n => { const c = d.createNode(n.getName()).setMatrix(n.getMatrix()).setMesh(n.getMesh()); n.listChildren().forEach(x => c.addChild(kopie(x))); return c; };
for (const n of k) { B.addChild(kopie(n)); sc.removeChild(n); A.addChild(n); }
sc.addChild(A).addChild(B); await io.write(a, d); console.log(b.min, b.max);
