// Waffen in der Hand der eigenen Figuren (Mixamo-Skelett). Probekampf (js/spiel.js) und Ansichts-Seite (figur.html)
// benutzen dieselbe Funktion, damit die Axt überall gleich sitzt.
//
// Die Waffen-Dateien baut werkzeug/figur-stufen.mjs mit --art=waffe: Waffe steht senkrecht, Klinge oben und nach +z,
// Griff mittig auf y = 0. Hier wird sie an den Knochen der Hand gehängt:
//   - der Schaft läuft quer durch die Faust, vom kleinen Finger zum Zeigefinger (Pinky1 → Index1),
//   - die Klinge zeigt in die Richtung der Finger (Hand → Middle1), so wie man eine Axt hält,
//   - die Faust sitzt bei `griff` (Anteil der Länge von unten), die Länge ist `anteil` × Körpergröße der Figur.
// Am Bild prüfen (figur.html?bewegung=schlag1&zeit=0.33&still): `tief` schiebt den Schaft zur Handfläche, `vor` zu den
// Fingern hin (beides als Anteil des Abstands Hand → Fingerknöchel), `kehre` dreht die Klinge um.
import * as THREE from 'three';

export const WAFFEN = {
  axtAnfuehrer: { datei: f => `modelle/axt-anfuehrer-${f}.glb`, anteil: 0.38, griff: 0.16, tief: 0, vor: 0, neige: 0.45, kehre: false },
};
export const WAFFEN_FEINHEIT = ['10k', '30k', '100k'];
export const STANDARD_FEINHEIT = '30k';   // vorläufig, bis der User wählt (?waffe=10k|30k|100k)

const knochen = o => o.name.replace(/^mixamorig:?/i, '');

// figur: Objekt mit dem Skelett, vorlage: geladene Szene der Waffe, w: Eintrag aus WAFFEN, hoehe: Körpergröße der
// Figur in der Welt. Gibt die Gruppe am Hand-Knochen zurück oder null, wenn die Hand-Knochen fehlen.
export function haengeAn(figur, vorlage, w, hoehe, seite = 'Right') {
  const k = {}; figur.traverse(o => { const n = knochen(o); if (n.startsWith(seite + 'Hand')) k[n.slice(seite.length + 4) || 'hand'] = o; });
  if (!k.hand || !k.Index1 || !k.Pinky1 || !k.Middle1) return null;
  figur.updateWorldMatrix(true, true);
  const inv = k.hand.matrixWorld.clone().invert(), lage = o => o.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv);
  const zeige = lage(k.Index1), klein = lage(k.Pinky1), mitte = lage(k.Middle1);
  const y = zeige.clone().sub(klein).normalize();                                        // Schaft
  const z = mitte.clone().sub(y.clone().multiplyScalar(mitte.dot(y))).normalize();      // Klinge: Richtung der Finger
  if (w.kehre) z.negate();
  const x = new THREE.Vector3().crossVectors(y, z);
  const g = new THREE.Group(); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  // neige (Bogenmaß): der Kopf der Waffe kippt zu den Fingerspitzen hin. Ohne Neigung steht der Schaft genau quer zum
  // Unterarm; bei hängendem Arm hält die Figur die Axt dann steif waagerecht nach vorn.
  if (w.neige) g.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), w.neige));
  // Lage: auf der Linie der Fingerknöchel, etwas zum Handgelenk hin; tief/vor schieben nach
  const knoechel = zeige.clone().add(klein).multiplyScalar(0.5), lang = knoechel.length();
  g.position.copy(knoechel).multiplyScalar(0.8 + (w.vor ?? 0)).add(x.clone().multiplyScalar(-(w.tief ?? 0) * lang));
  // Größe: Länge = anteil × Körpergröße, gegen die Skalierung des Knochens ausgeglichen
  const modell = vorlage.clone(true), box = new THREE.Box3().setFromObject(modell), L = box.max.y - box.min.y;
  const s = w.anteil * hoehe / L / k.hand.getWorldScale(new THREE.Vector3()).x;
  modell.position.y = -(box.min.y + w.griff * L); g.scale.setScalar(s); g.add(modell);
  modell.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
  k.hand.add(g); g.name = 'waffe'; return g;
}
