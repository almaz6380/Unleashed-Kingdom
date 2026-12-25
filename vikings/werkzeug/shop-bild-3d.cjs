// Macht die Bilder der Gebäude für den Shop (seit 22.12.) aus den 3D-Modellen der Stufe 1: bilder/shop/<art>.webp, durchsichtiger Grund.
// Voraussetzung: im Repo-Ordner läuft  python3 -m http.server 8766. Aufruf: NODE_PATH=$(npm root -g) node vikings/werkzeug/shop-bilder.cjs [art …]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const ZIEL = path.join(__dirname, '..', 'bilder', 'shop');
(async () => {
  fs.mkdirSync(ZIEL, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('FEHLER', e.message));
  await p.route('**/vikings/_shop.html', r => r.fulfill({ contentType: 'text/html', body: `<script type="importmap">{"imports":{"three":"../lib/three.module.min.js","three/addons/":"../lib/jsm/"}}</script>` }));
  await p.goto('http://localhost:8766/vikings/_shop.html');
  const bilder = await p.evaluate(async nur => {
    const THREE = await import('three'), { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js'), { MeshoptDecoder } = await import('three/addons/libs/meshopt_decoder.module.js');
    const { BAUARTEN } = await import('./js/dorfplan.js'), { keinMetall } = await import('./js/nachladen.js');
    const G = 512, r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(G, G); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.25;
    const lader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), aus = {};
    for (const art of nur.length ? nur : Object.keys(BAUARTEN)) {
      if (art === 'langhaus' && !nur.length) continue;
      const st = BAUARTEN[art].stufen[0], name = st.m, obj = (await lader.loadAsync('modelle/dorf/' + name + '.glb')).scene; keinMetall(obj);
      const s = new THREE.Scene(); s.add(new THREE.HemisphereLight(0xdfe9ff, 0x6b5a3c, 2.2)); const l = new THREE.DirectionalLight(0xfff0d0, 3.4); l.position.set(-3, 5, 5); s.add(l);
      const dreh = new THREE.Group(); dreh.add(obj); dreh.rotation.y = (st.r ?? 0) * Math.PI / 180 + 0.55; s.add(dreh); s.updateMatrixWorld(true);
      // Ausschnitt so eng wie möglich: alle Punkte ins Bild rechnen
      const k = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 400), box = new THREE.Box3().setFromObject(dreh), m = box.getCenter(new THREE.Vector3()), gr = box.getSize(new THREE.Vector3()).length();
      k.position.set(m.x, m.y + gr * 0.55, m.z + gr); k.lookAt(m); k.updateMatrixWorld(true); k.far = gr * 4;
      const b2 = new THREE.Box2(), v = new THREE.Vector3(); obj.traverse(o => { if (!o.isMesh) return; const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld).applyMatrix4(k.matrixWorldInverse); b2.expandByPoint(v); } });
      const h = Math.max(b2.max.x - b2.min.x, b2.max.y - b2.min.y) / 2 * 1.04, cx = (b2.min.x + b2.max.x) / 2, cy = (b2.min.y + b2.max.y) / 2;
      k.left = cx - h; k.right = cx + h; k.top = cy + h; k.bottom = cy - h; k.updateProjectionMatrix(); r.render(s, k);
      const c = document.createElement('canvas'); c.width = c.height = 224; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(r.domElement, 0, 0, 224, 224); aus[art] = c.toDataURL('image/webp', 0.86);
    }
    return aus; }, process.argv.slice(2));
  for (const [a, d] of Object.entries(bilder)) { const buf = Buffer.from(d.split(',')[1], 'base64'); fs.writeFileSync(path.join(ZIEL, a + '.webp'), buf); console.log(a, buf.length); }
  await b.close();
})();
