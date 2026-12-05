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
  // einfache Axt (1.6) des Axtkämpfers, seit 4.12.: etwas kürzer als die des Anführers
  axtEinfach:   { datei: f => `modelle/axt-einfach-${f}.glb`, anteil: 0.34, griff: 0.16, tief: 0, vor: 0, neige: 0.45, kehre: false },
  // Schwert (1.9) für Hauptmann und später die Dorfwache, seit 4.12.: Knauf unten, die Faust sitzt am Griff kurz über dem Knauf
  schwert:      { datei: f => `modelle/schwert-${f}.glb`, anteil: 0.44, griff: 0.07, tief: 0, vor: 0, neige: 1.1, kehre: false },   // neige am Bild gewählt (4.12.); richtig gut erst mit Schwert-Bewegungen aus Mixamo (Sword And Shield …)
  // Keule des Frostriesen (seit 4.12.)
  keule:        { datei: f => `modelle/keule-${f}.glb`, anteil: 0.42, griff: 0.12, tief: 0, vor: 0, neige: 0.45, kehre: false },
  // Rundschild (1.7) an der linken Hand des Schildträgers, seit 4.12.: Griff in der Mitte (Buckelgriff), die Scheibe
  // liegt parallel zu Fäusten und Fingern, der Buckel zeigt von der Hand weg. anteil = Durchmesser × Körpergröße.
  rundschild:   { datei: f => `modelle/rundschild-${f}.glb`, art: 'schild', anteil: 0.42, griff: 0.5, tief: 0, vor: 0, kehre: true },
  // Bogen (1.8) in der linken Hand der Bogenschützin, seit 5.12.: Griff in der Mitte quer durch die Faust, der Rücken
  // des Bogens zeigt in Richtung der Finger, die Sehne zur Schützin hin
  // Speer (2.x) des Speerträgers, seit 5.12.: Schaft mit werkzeug/speer-strecken.mjs auf das Fünffache gestreckt (war viel
  // zu kurz); die Faust sitzt im oberen Teil des Schafts
  speer:        { datei: f => `modelle/speer-${f}.glb`, anteil: 1.0, griff: 0.42, tief: 0, vor: 0, neige: -1.0, kehre: false },
  // Stab der Seherin (seit 5.12.): etwa so groß wie sie, die Faust etwa in der Mitte
  stab:         { datei: f => `modelle/stab-seherin-${f}.glb`, anteil: 0.95, griff: 0.45, tief: 0, vor: 0, neige: -1.1, kehre: false },
  bogen:        { datei: f => `modelle/bogen-${f}.glb`, anteil: 0.62, griff: 0.5, tief: 0, vor: 0, neige: 0, kehre: false },
};
export const WAFFEN_FEINHEIT = ['10k', '30k', '100k'];
export const STANDARD_FEINHEIT = '30k';   // vorläufig, bis der User wählt (?waffe=10k|30k|100k)

const knochen = o => o.name.replace(/^mixamorig:?/i, '');

// figur: Objekt mit dem Skelett, vorlage: geladene Szene der Waffe, w: Eintrag aus WAFFEN, hoehe: Körpergröße der
// Figur in der Welt. Gibt die Gruppe am Hand-Knochen zurück oder null, wenn die Hand-Knochen fehlen.
export function haengeAn(figur, vorlage, w, hoehe, seite = 'Right') {
  const k = {}; figur.traverse(o => { const n = knochen(o); if (n.startsWith(seite + 'Hand')) k[n.slice(seite.length + 4) || 'hand'] = o; });
  if (!k.hand || !k.Index1) return null;
  figur.updateWorldMatrix(true, true);
  const inv = k.hand.matrixWorld.clone().invert(), lage = o => o.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv);
  let zeige = lage(k.Index1), klein, mitte;
  if (k.Pinky1 && k.Middle1) { klein = lage(k.Pinky1); mitte = lage(k.Middle1); }
  else {   // Hand mit nur einem Finger-Knochen (Mixamo „Fäustling“, z. B. Schildträger, 4.12.): Lage der Finger wie bei
    // allen vollen Mixamo-Händen gemessen (Hand-Raum: Finger entlang +y, Zeigefinger rechts bei +x, links bei −x)
    const L = zeige.length(), sx = seite === 'Right' ? 1 : -1;
    zeige = new THREE.Vector3(sx * 0.31 * L, 0.95 * L, 0); klein = new THREE.Vector3(-sx * 0.31 * L, 0.95 * L, 0); mitte = new THREE.Vector3(0, L, 0); }
  const y = zeige.clone().sub(klein).normalize();                                        // Schaft
  const z = mitte.clone().sub(y.clone().multiplyScalar(mitte.dot(y))).normalize();      // Klinge: Richtung der Finger
  if (w.kehre && w.art !== 'schild') z.negate();
  const x = new THREE.Vector3().crossVectors(y, z);
  const g = new THREE.Group();
  // Schild: Scheibe (Modell x/y) in der Ebene aus Fingerrichtung und Faust-Querachse, Buckel (Modell +z) entlang der
  // Handflächen-Achse; kehre dreht den Buckel auf die andere Seite
  if (w.art === 'schild') g.quaternion.setFromRotationMatrix(w.kehre ? new THREE.Matrix4().makeBasis(z.clone().negate(), y, x) : new THREE.Matrix4().makeBasis(z, y, x.clone().negate()));
  else g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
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
