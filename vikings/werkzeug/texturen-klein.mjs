// Verkleinert die Bilder auf den Oberflächen eines Modells (Farbe, Normal-, Rauheits-Karte), Form bleibt gleich.
// Aufruf: node texturen-klein.mjs <ein.glb> <aus.glb> [--farbe=1024] [--normal=512] [--rest=512]
// Grund (30.11.): Das Dorf hatte 19 Modelle mit je zwei 2048er-Bildern, zusammen fast 900 MB im Grafikspeicher;
// Safari auf dem iPhone stürzte ab („wiederholt ein Problem aufgetreten“).
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';

const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
const opt = Object.fromEntries(process.argv.slice(2).filter(a => a.startsWith('--')).map(a => a.slice(2).split('=')));
const [EIN, AUS] = args, GR = { farbe: +(opt.farbe || 1024), normal: +(opt.normal || 512), rest: +(opt.rest || 512) };
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(EIN), art = new Map();
for (const m of doc.getRoot().listMaterials()) {
  if (m.getBaseColorTexture()) art.set(m.getBaseColorTexture(), 'farbe');
  if (m.getNormalTexture()) art.set(m.getNormalTexture(), 'normal');
}
for (const t of doc.getRoot().listTextures()) {
  const a = art.get(t) || 'rest', ziel = GR[a], bild = sharp(Buffer.from(t.getImage())), { width } = await bild.metadata();
  if (width <= ziel && t.getMimeType() === 'image/webp') { console.log(a, width, 'bleibt'); continue; }
  const neu = await bild.resize(Math.min(width, ziel)).webp({ quality: a === 'farbe' ? 88 : 90 }).toBuffer();
  t.setImage(new Uint8Array(neu)).setMimeType('image/webp'); console.log(a, width, '→', Math.min(width, ziel));
}
await io.write(AUS, doc);
