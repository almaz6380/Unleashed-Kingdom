// Streckt den glatten Schaft des Speers (Wunsch: Schaft war viel zu kurz, die Spitze fast halb so lang wie der Speer).
// Alle Punkte unterhalb von GRENZE (Anteil der Länge von unten, unter der Lederbindung) werden nach unten gedehnt.
// Aufruf: node speer-strecken.mjs <ein.glb> <aus.glb> [faktor = 5] [grenze = 0.30]
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dequantize, meshopt } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const [EIN, AUS, F = 5, G = 0.30] = process.argv.slice(2);
const doc = await io.read(EIN); await doc.transform(dequantize());
const prims = doc.getRoot().listMeshes().flatMap(m => m.listPrimitives());
let y0 = 1e9, y1 = -1e9; for (const p of prims) { const a = p.getAttribute('POSITION').getArray(); for (let i = 1; i < a.length; i += 3) { y0 = Math.min(y0, a[i]); y1 = Math.max(y1, a[i]); } }
const yg = y0 + (y1 - y0) * +G;
for (const p of prims) { const acc = p.getAttribute('POSITION'), a = acc.getArray().slice(); for (let i = 1; i < a.length; i += 3) if (a[i] < yg) a[i] = yg - (yg - a[i]) * +F; acc.setArray(a); }
await doc.transform(meshopt({ encoder: MeshoptEncoder }));
await io.write(AUS, doc); console.log('gestreckt', AUS, 'Schaft-Anteil vorher', (+G).toFixed(2), 'nachher', ((+G * F) / (+G * F + 1 - G)).toFixed(2));
