// Entfernt die flache Erdplatte, auf die Tripo Gebäude stellt (2.12., Wunsch des Users: Holzfällerlager Stufe 2
// „größer, ohne dass es mehr Platz auf dem Feld einnimmt“). Weg kommen alle Dreiecke, deren drei Punkte in den
// untersten --dicke (Anteil der Höhe, Vorgabe 0.04) liegen; danach werden ungenutzte Punkte entfernt, damit die
// Maße des Modells nur noch die Gebäude zählen. Immer am Bild nachprüfen (Räder, liegende Stämme).
// Aufruf: node platte-weg.mjs <ein.glb> <aus.glb> [--dicke=0.04]
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dequantize, compactPrimitive, prune, meshopt } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';

const [EIN, AUS] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const DICKE = +(process.argv.find(a => a.startsWith('--dicke='))?.split('=')[1] ?? 0.04);
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(EIN); await doc.transform(dequantize());
let y0 = Infinity, y1 = -Infinity;
for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) { const a = p.getAttribute('POSITION').getArray(); for (let i = 1; i < a.length; i += 3) { y0 = Math.min(y0, a[i]); y1 = Math.max(y1, a[i]); } }
const grenze = y0 + (y1 - y0) * DICKE; let weg = 0, alle = 0;
for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
  const pos = p.getAttribute('POSITION').getArray(), idx = p.getIndices(), I = idx.getArray(), neu = [];
  for (let t = 0; t < I.length; t += 3) { alle++; const tief = [0, 1, 2].every(k => pos[I[t + k] * 3 + 1] < grenze); if (tief) { weg++; continue; } neu.push(I[t], I[t + 1], I[t + 2]); }
  idx.setArray(new Uint32Array(neu)); compactPrimitive(p);
}
await doc.transform(prune(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await io.write(AUS, doc);
console.log(`Erdplatte: ${weg} von ${alle} Dreiecken entfernt (unter ${(DICKE * 100).toFixed(1)} % der Höhe)`);
