// Fäuste für Standbilder (seit 22.12., der User: „die Figuren greifen die Waffen nicht richtig“): schließt die Finger um den Griff
// und legt den Griff in die Handfläche. Ausgangslage ist die Bindehaltung des Skeletts (T-Haltung, Handfläche nach unten).
// Erst nach der Bewegung aufrufen: die Finger werden fest gesetzt.
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z), kn = o => o.name.replace(/^mixamorig:?/i, '');
export function greife(figur, seite, vorlage, w, hoehe, o = {}) {
  let sk = null; figur.traverse(q => { if (q.isSkinnedMesh) sk ??= q.skeleton; });
  const bind = new Map(sk.bones.map((b, i) => [b, sk.boneInverses[i].clone().invert()])), k = {};
  sk.bones.forEach(b => { const n = kn(b); if (n.startsWith(seite + 'Hand')) k[n.slice(seite.length + 4) || 'hand'] = b; });
  k.Pinky1 ??= k.Ring1 ?? k.Middle1;   // manche Hände haben weniger Finger
  const drehung = b => { const q = new THREE.Quaternion(); bind.get(b).decompose(V(), q, V()); return q; }, ort = b => V().setFromMatrixPosition(bind.get(b));
  // Handfläche: senkrecht auf Finger- und Unterarmrichtung, in der T-Haltung nach unten (−y der Figur)
  const h = ort(k.hand), finger = ort(k.Middle1 ?? k.Index1).sub(h).normalize(), unten = V(0, -1, 0); const n = unten.clone().addScaledVector(finger, -unten.dot(finger)).normalize();
  const quer = V().crossVectors(finger, n).normalize();   // Achse: Drehung um quer führt die Finger zur Handfläche
  const winkel = o.winkel ?? [72, 88, 52];
  for (const f of ['Index', 'Middle', 'Ring', 'Pinky']) for (let i = 1; i <= 3; i++) { const b = k[f + i]; if (!b) continue;
    const eltern = b.parent, r = drehung(eltern).invert().multiply(drehung(b)), a = quer.clone().applyQuaternion(drehung(b).invert()).normalize();
    b.quaternion.copy(r).multiply(new THREE.Quaternion().setFromAxisAngle(a, winkel[i - 1] * Math.PI / 180)); }
  if (k.Thumb1) for (let i = 1; i <= 3; i++) { const b = k['Thumb' + i], r = drehung(b.parent).invert().multiply(drehung(b));
    // Daumen legt sich über die Finger: zur Handfläche hin und quer zur Kleinfinger-Seite
    const d = ort(k['Thumb' + (i + 1)] ?? b).sub(ort(b)); if (!d.lengthSq()) continue; d.normalize(); const klein = (k.Pinky1 ? ort(k.Pinky1).sub(ort(k.Index1)) : V()).normalize(), ziel = n.clone().multiplyScalar(.9).add(klein.multiplyScalar(i === 1 ? .25 : .9)).add(finger.clone().multiplyScalar(i === 1 ? .8 : .1)).normalize();
    const a = V().crossVectors(d, ziel).normalize().applyQuaternion(drehung(b).invert()); b.quaternion.copy(r).multiply(new THREE.Quaternion().setFromAxisAngle(a, [20, 30, 35][i - 1] * Math.PI / 180)); }
  if (!vorlage) return null;
  // Waffe im Hand-Raum: Schaft quer durch die Faust (kleiner Finger → Zeigefinger), Klinge vom Handrücken weg nach vorn
  const inv = bind.get(k.hand).clone().invert(), inHand = v => v.clone().transformDirection(inv), mitte = k.Middle1 ? ort(k.Index1).add(ort(k.Pinky1)).multiplyScalar(.5) : ort(k.Index1), L = mitte.distanceTo(h);
  const y = k.Pinky1 ? ort(k.Index1).sub(ort(k.Pinky1)) : quer.clone().multiplyScalar(seite === 'Right' ? 1 : -1); if (!k.Pinky1) { const dau = k.Thumb1 ? ort(k.Thumb1).sub(h) : V(0, 0, 1); if (y.dot(dau) < 0) y.negate(); }
  y.addScaledVector(finger, -y.dot(finger)).normalize(); y.applyAxisAngle(V().crossVectors(y, finger).normalize(), (o.kipp ?? 0.22));
  const z = (o.klinge === 'hand' ? n : finger).clone(); z.addScaledVector(y, -z.dot(y)).normalize(); const x = V().crossVectors(y, z);
  const g = new THREE.Group(), modell = vorlage.clone(true), box = new THREE.Box3().setFromObject(modell), H = box.max.y - box.min.y;
  if (w.art === 'schild') { // Buckelgriff: Scheibe vor den Fingerknöcheln, Buckel nach außen
    const aus = finger.clone(); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(inHand(V().crossVectors(y, aus)), inHand(y), inHand(aus))); }
  else g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(inHand(x), inHand(y), inHand(z)));
  const p = mitte.clone().addScaledVector(finger, L * (o.vor ?? 0.02)).addScaledVector(n, L * (o.tief ?? 0.19)); if (w.art === 'schild') p.addScaledVector(finger, L * (o.weg ?? .55));
  g.position.copy(p.applyMatrix4(inv)); k.hand.updateWorldMatrix(true, false);
  const s = (o.anteil ?? w.anteil) * hoehe / H / k.hand.getWorldScale(V()).x; modell.position.y = -(box.min.y + (o.griff ?? w.griff) * H); g.scale.setScalar(s); g.add(modell);
  modell.traverse(q => { if (q.isMesh) { q.castShadow = q.receiveShadow = true; q.frustumCulled = false; } }); k.hand.add(g); g.name = 'waffe';
  // ziel: Richtung im Bild, in die die Waffe zeigen soll; das Handgelenk dreht sich höchstens `gelenk` Grad dorthin
  if (o.ziel) { g.updateWorldMatrix(true, false); const jetzt = V(0, 1, 0).transformDirection(g.matrixWorld), soll = V(...o.ziel).normalize(), wi = Math.min(jetzt.angleTo(soll), (o.gelenk ?? 55) * Math.PI / 180), a = V().crossVectors(jetzt, soll).normalize();
    const eq = k.hand.parent.getWorldQuaternion(new THREE.Quaternion()), hq = k.hand.getWorldQuaternion(new THREE.Quaternion()); k.hand.quaternion.copy(eq.invert().multiply(new THREE.Quaternion().setFromAxisAngle(a, wi)).multiply(hq)); }
  return g;
}
