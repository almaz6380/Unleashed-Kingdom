// Ton (seit 9.12., Wunsch des Users: Wikinger-Musik beim Start, im Spiel Wikinger-Geräusche; mit kie.ai erzeugt).
// Musik `ton/dorf.mp3` (Dorf, leise in Schleife) und `ton/kampf.mp3` (Raubzug und Schlacht), Geräusche `ton/<name>.mp3`.
// Browser spielen Ton erst nach dem ersten Tippen: `entsperren()` hängt sich an das erste Tippen der Seite.
// Einstellungen in localStorage: `vk_musik` und `vk_geraeusch` ('1'/'0'); das alte `vk_ton` gilt als Vorgabe für beide.
const lies = (k, d) => { try { const v = localStorage.getItem('vk_' + k); return v === null ? d : v; } catch (e) { return d; } };
const schreib = (k, v) => { try { localStorage.setItem('vk_' + k, v); } catch (e) {} };
const alt = lies('ton', '1');
export const GERAEUSCHE = ['absetzen', 'axt', 'bauen', 'einsturz', 'fall', 'heil', 'horn', 'klick', 'muenzen', 'niederlage', 'pfeil', 'riese', 'schrei', 'schwert', 'sieg', 'treffer',
  'drache', 'feuer', 'fluegel', 'platsch', 'zischen'];   // seit 10.12.: Drache und Seeschlange (Kapitel 3)
// Lautstärke je Geräusch (Spitzen sind beim Zuschneiden auf -1 dB gebracht) und kleinster Abstand in Sekunden,
// damit es im Getümmel nicht prasselt
const LAUT = { drache: 0.9, feuer: 0.75, fluegel: 0.5, platsch: 0.6, zischen: 0.55, axt: 0.35, schwert: 0.3, treffer: 0.3, pfeil: 0.25, fall: 0.45, absetzen: 0.35, klick: 0.4, heil: 0.4, muenzen: 0.55, bauen: 0.55 };
const ABSTAND = { platsch: 1, zischen: 2, fluegel: 1, axt: 0.09, schwert: 0.09, treffer: 0.08, pfeil: 0.07, fall: 0.12, absetzen: 0.06, klick: 0.05 };
// seit Regeln 12 sechs Stücke mehr: Startbild, Dorf am Abend, Karte, zweite Kampfmusik, Endgegner, Sieg
const MUSIK_LAUT = { dorf: 0.32, kampf: 0.38, start: 0.34, 'dorf-abend': 0.3, karte: 0.32, kampf2: 0.36, endgegner: 0.38, 'sieg-lang': 0.34 };

let ac = null, haupt = null, musikBus = null, offen = false;
const puffer = new Map(), laden = new Map(), zuletzt = new Map();
const stand = { musik: lies('musik', alt) === '1', geraeusch: lies('geraeusch', alt) === '1', titel: null, quelle: null, gain: null, gespielt: 0 };
const basis = new URL('../ton/', import.meta.url);

function kontext() {
  if (ac) return ac;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  try { ac = new AC(); haupt = ac.createGain(); haupt.connect(ac.destination); musikBus = ac.createGain(); musikBus.connect(haupt); } catch (e) { ac = null; }
  return ac;
}
function hole(name) {
  if (puffer.has(name)) return Promise.resolve(puffer.get(name));
  if (laden.has(name)) return laden.get(name);
  const p = fetch(new URL(name + '.mp3', basis)).then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status)))
    .then(b => new Promise((ok, nein) => kontext().decodeAudioData(b, ok, nein)))
    .then(pf => { puffer.set(name, pf); return pf; }).catch(() => { laden.delete(name); return null; });
  laden.set(name, p); return p;
}

// Erst beim ersten Tippen darf Ton starten (iPhone und Android verlangen das). Danach läuft die gewünschte Musik an.
export function entsperren() {
  const los = () => { if (!kontext()) return; ac.resume?.(); offen = true;
    // ganz kurzer stummer Ton: so gibt iOS den Lautsprecher frei
    try { const s = ac.createBufferSource(); s.buffer = ac.createBuffer(1, 1, 22050); s.connect(ac.destination); s.start(0); } catch (e) {}
    if (stand.titel && !stand.quelle) starteTitel(stand.titel);
    for (const n of GERAEUSCHE) hole(n);
  };
  for (const art of ['pointerdown', 'touchend', 'keydown']) addEventListener(art, los, { capture: true, passive: true });
  // Seite im Hintergrund (App gewechselt, Bildschirm aus): Ton aus, beim Zurückkommen wieder an
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend?.(); else if (offen) ac.resume?.(); });
}

export function spiele(name, { laut = 1, tonhoehe = 0.06 } = {}) {
  if (!stand.geraeusch || !offen || !ac) return false;
  const jetzt = ac.currentTime; if (jetzt - (zuletzt.get(name) ?? -9) < (ABSTAND[name] ?? 0.03)) return false;
  zuletzt.set(name, jetzt);
  const pf = puffer.get(name); if (!pf) { hole(name); return false; }
  try { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = pf;
    s.playbackRate.value = 1 + (Math.random() * 2 - 1) * tonhoehe;   // jede Wiederholung klingt etwas anders
    g.gain.value = (LAUT[name] ?? 0.7) * laut; s.connect(g).connect(haupt); s.start(); stand.gespielt++; return true; } catch (e) { return false; }
}

async function starteTitel(titel) {
  const pf = await hole(titel); if (!pf || stand.titel !== titel || !stand.musik || stand.quelle) return;
  const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime; s.buffer = pf; s.loop = true;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(MUSIK_LAUT[titel] ?? 0.3, t + 2);
  s.connect(g).connect(musikBus); s.start(); stand.quelle = s; stand.gain = g;
}
function stoppeTitel() {
  const s = stand.quelle, g = stand.gain; stand.quelle = stand.gain = null; if (!s) return;
  try { const t = ac.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 1.2); s.stop(t + 1.3); } catch (e) {}
}
// musik('dorf' | 'kampf' | null): weich überblenden; vor dem ersten Tippen nur vormerken
export function musik(titel) {
  if (stand.titel === titel && stand.quelle) return;
  stand.titel = titel; stoppeTitel();
  if (titel && stand.musik && offen && ac) starteTitel(titel);
}

export function setzeMusik(an) { stand.musik = an; schreib('musik', an ? '1' : '0'); if (!an) stoppeTitel(); else if (stand.titel && offen) starteTitel(stand.titel); }
export function setzeGeraeusch(an) { stand.geraeusch = an; schreib('geraeusch', an ? '1' : '0'); }
export const musikAn = () => stand.musik, geraeuschAn = () => stand.geraeusch;
// für Tests: was gerade läuft
export const tonInfo = () => ({ entsperrt: offen, musik: stand.musik, geraeusch: stand.geraeusch, titel: stand.titel, laeuft: !!stand.quelle,
  geladen: [...puffer.keys()].sort(), gespielt: stand.gespielt, zustand: ac?.state ?? null });
