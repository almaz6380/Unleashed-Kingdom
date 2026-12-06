// Mitwachsende Bildschärfe (seit 6.12., Wunsch des Users: keine Anzeige „Bilder pro Sekunde“, aber so flüssig wie möglich).
// Misst laufend die Bilder pro Sekunde. Ruckelt es (unter 50 für 2 s), wird das Bild eine Stufe weniger scharf
// gerechnet; läuft es lange glatt (über 57 für 5 s), wieder eine Stufe schärfer, höchstens bis zur Obergrenze.
const STUFEN = [2, 1.75, 1.5, 1.25, 1];

export function tempoRegler(renderer, { max = 2, start } = {}) {
  const geraet = typeof devicePixelRatio === 'number' ? devicePixelRatio : 1;
  const r = { max, schaerfe: 0, bilder: 0, t: 0, n: 0, schlecht: 0, gut: 0, ruhe: 0, aus: false };
  // erlaubte Stufen: nicht über Gerät und Obergrenze
  const erlaubt = () => { const o = Math.min(geraet, r.max); const s = STUFEN.filter(x => x <= o + 1e-6); return s.length ? s : [Math.min(1, o)]; };
  r.setzeMax = m => { r.max = m; const s = erlaubt(); if (r.schaerfe > s[0] || !s.includes(r.schaerfe)) r.setze(s[0]); };
  r.setze = s => { r.schaerfe = s; renderer.setPixelRatio(s); renderer.setSize(innerWidth, innerHeight, false); };
  r.wert = () => r.schaerfe;
  // je Bild aufrufen mit der echten Zeit seit dem letzten Bild (ungekappt)
  r.bild = dt => {
    if (!(dt > 0) || dt > 0.5) return;   // Tab im Hintergrund oder Ladepause: nicht werten
    r.t += dt; r.n++;
    if (r.t < 0.5) return;
    const f = r.n / r.t; r.bilder = Math.round(f); const fenster = r.t; r.t = 0; r.n = 0;
    if (r.aus) return;
    if (r.ruhe > 0) { r.ruhe -= fenster; return; }   // nach einem Wechsel kurz abwarten
    const s = erlaubt(), i = s.indexOf(r.schaerfe);
    if (f < 50) { r.schlecht += fenster; r.gut = 0; } else if (f > 57) { r.gut += fenster; r.schlecht = 0; } else { r.schlecht = 0; r.gut = 0; }
    if (r.schlecht >= 2 && i < s.length - 1) { r.setze(s[i + 1]); r.schlecht = 0; r.ruhe = 1; }
    else if (r.gut >= 5 && i > 0) { r.setze(s[i - 1]); r.gut = 0; r.ruhe = 1; }
  };
  r.setze(start && erlaubt().includes(start) ? start : erlaubt()[0]);
  return r;
}
