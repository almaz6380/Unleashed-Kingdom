// Bewegung für Drache und Seeschlange aus dem Code (seit 10.12., Wunsch des Users: „Ich baue Bewegung im Code“).
// Die Tripo-Modelle haben kein Skelett, und Mixamo kann keine Tiere. Deshalb werden die Punkte des Netzes jedes Bild
// selbst verschoben: Flügel drehen um die Schulter, der Schwanz pendelt, der Schlangenleib wogt, der Kopf schnappt.
// Welche Punkte zu Flügel, Schwanz, Hals gehören, steht in Gewichten (0…1), die einmal beim Bauen aus der Lage des
// Punkts berechnet werden. Lage in „Modell-Maßen“: Mitte des Modells = 0, längste halbe Seite = 1; Kopf nach +z, oben +y.
// Gemessen an den Modellen vom 29.11.: Drache: Flügel bei |x| > 0,17 und z −0,15 … 0,55 (Spannweite = x ±1), Schwanz
// ab z < −0,2, Kopf ab z > 0,55. Seeschlange: Leib liegt flach (y < −0,15), Hals steigt bei z ≈ 0,7 auf, Kopf oben vorn.
import * as THREE from 'three';

const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Für jede Fläche des Modells: Punkte als eigene, veränderbare Liste (Float32), Ruhelage und Gewichte.
export function macheTier(modell, art) {
  const netze = []; modell.traverse(o => { if (o.isMesh) netze.push(o); });
  // gemeinsame Grenzen aller Netze (meist nur eins)
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (const o of netze) { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)]; for (let c = 0; c < 3; c++) { lo[c] = Math.min(lo[c], v[c]); hi[c] = Math.max(hi[c], v[c]); } } }
  const mitte = lo.map((l, c) => (l + hi[c]) / 2), L = Math.max(...lo.map((l, c) => (hi[c] - l) / 2));
  const teile = netze.map(o => {
    const alt = o.geometry.attributes.position, n = alt.count, ruhe = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { ruhe[i * 3] = alt.getX(i); ruhe[i * 3 + 1] = alt.getY(i); ruhe[i * 3 + 2] = alt.getZ(i); }
    o.geometry = o.geometry.clone(); const pos = new THREE.BufferAttribute(ruhe.slice(), 3); pos.setUsage(THREE.DynamicDrawUsage); o.geometry.setAttribute('position', pos);
    // Gewichte je Punkt: [Flügel, Schwanz, Kopf] beim Drachen, [Leib, Hals] bei der Schlange
    const w = new Float32Array(n * 3), M = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const X = (ruhe[i * 3] - mitte[0]) / L, Y = (ruhe[i * 3 + 1] - mitte[1]) / L, Z = (ruhe[i * 3 + 2] - mitte[2]) / L; M[i * 3] = X; M[i * 3 + 1] = Y; M[i * 3 + 2] = Z;
      if (art === 'drache') { w[i * 3] = ss(0.17, 0.35, Math.abs(X)) * ss(-0.2, -0.02, Z); w[i * 3 + 1] = Math.pow(ss(-0.15, -0.95, Z), 1.4) * (1 - w[i * 3]); w[i * 3 + 2] = ss(0.5, 0.85, Z); }
      else { w[i * 3] = 1 - ss(-0.25, -0.05, Y); w[i * 3 + 1] = ss(-0.2, 0.35, Y) * ss(0.4, 0.75, Z); } }
    return { pos, ruhe, w, M };
  });
  return { art, L, mitte, teile, bewege: (t, z) => (art === 'drache' ? drache : schlange)(teile, L, mitte, t, z) };
}

// z: { flug 0…1 (Flügel schlagen kräftig), feuer 0…1 (Kopf nach vorn gereckt), tot 0…1 }
function drache(teile, L, mitte, t, z) {
  const amp = 0.12 + 0.46 * z.flug, w = t * (1.1 + 1.1 * z.flug) * Math.PI * 2;
  const auf = Math.sin(w) * amp - 0.35 * (z.tot || 0);   // > 0: Flügelspitzen gehen hoch
  for (const { pos, ruhe, w: g, M } of teile) { const a = pos.array;
    for (let i = 0; i < a.length; i += 3) { let X = M[i], Y = M[i + 1], Z = M[i + 2];
      const fl = g[i], sw = g[i + 1], ko = g[i + 2];
      if (fl > 0) { const s = X > 0 ? 1 : -1, x0 = 0.17 * s, y0 = 0.12, biege = 0.6 + 0.7 * ss(0.35, 1, Math.abs(X)), wi = s * auf * biege * fl, c = Math.cos(wi), si = Math.sin(wi), dx = X - x0, dy = Y - y0;
        X = x0 + dx * c - dy * si; Y = y0 + dx * si + dy * c; }
      if (sw > 0) { const p = t * 2.2 + Z * 4.5; X += 0.11 * Math.sin(p) * sw; Y += (0.035 * Math.sin(p * 0.7 + 1) + 0.05 * z.flug) * sw; }
      if (ko > 0) { Y += (0.025 * Math.sin(t * 1.7) - 0.06 * z.feuer) * ko; Z += 0.07 * z.feuer * ko; X += 0.02 * Math.sin(t * 0.9) * ko; }
      a[i] = X * L + mitte[0]; a[i + 1] = Y * L + mitte[1]; a[i + 2] = Z * L + mitte[2]; }
    pos.needsUpdate = true; }
}

// z: { schnapp 0…1 (Kopf stößt vor), tot 0…1 }
function schlange(teile, L, mitte, t, z) {
  for (const { pos, w: g, M } of teile) { const a = pos.array;
    for (let i = 0; i < a.length; i += 3) { let X = M[i], Y = M[i + 1], Z = M[i + 2];
      const le = g[i], ha = g[i + 1];
      if (le > 0) { const p = t * 2.4 + Z * 6; X += 0.045 * Math.sin(p) * le; Y += 0.03 * Math.sin(p + 1.3) * le; }
      if (ha > 0) { X += 0.07 * Math.sin(t * 1.1) * ha; Y += (0.03 * Math.sin(t * 1.6) - 0.16 * z.schnapp - 0.3 * z.tot) * ha; Z += (0.03 * Math.sin(t * 1.3) + 0.28 * z.schnapp) * ha; }
      a[i] = X * L + mitte[0]; a[i + 1] = Y * L + mitte[1]; a[i + 2] = Z * L + mitte[2]; }
    pos.needsUpdate = true; }
}
