// Nachrechnen eines Überfalls auf einen anderen Spieler (seit 10.12., Wunsch des Users: „Schutz vor Schummeln“).
// Reine Rechnung wie sim.js: läuft im Spiel, in den Tests (Node) und auf dem Server (Supabase Edge Function
// `supabase/functions/pruefe-ueberfall`, die diese Datei von GitHub Pages lädt). Der Server glaubt dem Handy nur noch
// Startzahl, Eingaben und Truppe; Runen und Beute rechnet er selbst aus.
import { Raubzug, EINHEITEN, BEUTE, plaetzeVon } from './sim.js';
import { DORF_GEBAEUDE, MAX_STUFE, bonus, freieKrieger, plaetze } from './wirtschaft.js';
import { alsZiel } from './ziel.js';

export const MAX_EINGABEN = 600;   // mehr Krieger als Plätze kann man ohnehin nicht absetzen; schützt die Rechenzeit

// Stufen eines hochgeladenen Dorfs (spieler.dorf.stufe), fehlende Gebäude = 0
export const stufenVon = dorf => Object.fromEntries(Object.keys(DORF_GEBAEUDE).map(k => [k, Math.max(0, Math.min(MAX_STUFE, Math.floor(+(dorf?.stufe?.[k]) || 0)))]));

// Truppe prüfen: nur freigeschaltete Krieger, höchstens so viele Plätze wie das Dorf hat, genau ein Anführer
export function truppeErlaubt(stand, truppe) {
  if (!truppe || typeof truppe !== 'object') return false;
  const frei = freieKrieger(stand), t = {};
  for (const [k, n] of Object.entries(truppe)) {
    if (!(k in EINHEITEN) || !Number.isInteger(n) || n < 0 || n > 40) return false;
    if (k === 'anfuehrer') { if (n > 1) return false; } else if (n > 0 && !frei.includes(k)) return false;
    t[k] = n;
  }
  return plaetzeVon(t) <= plaetze(stand);
}

// eingaben: [{ tick, art: 'setze'|'schrei'|'ende', typ, x, z }] wie raubzug.eingaben
export function eingabenGueltig(eingaben) {
  if (!Array.isArray(eingaben) || eingaben.length > MAX_EINGABEN) return false;
  return eingaben.every(e => e && Number.isInteger(e.tick) && e.tick >= 0 && e.tick <= 200 * 30 && ['setze', 'schrei', 'ende', 'kraft', 'zauber'].includes(e.art)
    && (e.art !== 'setze' || (typeof e.typ === 'string' && Number.isFinite(e.x) && Number.isFinite(e.z)))
    && (e.art !== 'kraft' || typeof e.typ === 'string') && (e.art !== 'zauber' || (typeof e.was === 'string' && Number.isFinite(e.x) && Number.isFinite(e.z))));
}

// angreifer: hochgeladenes Dorf des Angreifers ({ stufe }); ziel: Dorf und Lager des Opfers beim Sperren
// ({ dorf: { orte, stufe }, lager }); Ergebnis { ok, runen, beute, prozent } oder { ok: false, fehler }
export function pruefeUeberfall({ angreifer, ziel, name = 'Fremdes Dorf', seed, eingaben, truppe }) {
  if (!Number.isInteger(seed)) return { ok: false, fehler: 'Startzahl fehlt' };
  if (!eingabenGueltig(eingaben)) return { ok: false, fehler: 'Eingaben ungültig' };
  if (!ziel?.dorf?.orte) return { ok: false, fehler: 'Dorf des Gegners fehlt' };
  const stand = { stufe: stufenVon(angreifer) };
  if (!truppeErlaubt(stand, truppe)) return { ok: false, fehler: 'Truppe passt nicht zum Dorf' };
  const feind = alsZiel({ ...ziel.dorf, roh: ziel.lager ?? {} }, name);
  const r = Raubzug.wiederhole(seed, feind, truppe, eingaben, bonus(stand));
  return { ok: true, runen: r.runen(), prozent: r.prozent(), beute: Object.fromEntries(BEUTE.map(k => [k, Math.floor(r.beute[k] ?? 0)])) };
}
