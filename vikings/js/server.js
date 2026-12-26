// Das Handy und der Server (seit 10.12., Wunsch des Users: „alles auf den Server“). Das Dorf liegt auf dem Server
// (Edge Function „dorf“, supabase/functions/dorf/index.ts). Das Handy schickt nur noch Wünsche (Aktionen) und zeigt,
// was der Server zurückgibt. localStorage `vk_dorf` ist nur noch eine Anzeige-Kopie.
// Damit ein Tipp sofort wirkt, rechnet das Handy dieselbe Aktion mit denselben Regeln (js/dorfserver.js) gleich selbst
// aus; kommt die Antwort des Servers, gilt seine. Weist der Server etwas ab, kehrt das Dorf zu seinem Stand zurück.
//
// Lokal (nur für die Prüfungen, localStorage `vk_server` = 'lokal', oder ohne eingerichtetes Konto): Das Handy rechnet
// alles selbst mit derselben Datei, nichts geht ins Netz. Online zählt davon nichts.
import * as konto from './konto.js';
import { fuehreAus, REGELN } from './dorfserver.js';
import { T } from './sprache.js';

const liesLS = k => { try { return localStorage.getItem(k); } catch (_) { return null; } };
export const LOKAL = liesLS('vk_server') === 'lokal' || !konto.eingerichtet();
let uhr = () => Date.now();
export const setzeUhr = f => { uhr = f; };   // Tests spulen die Zeit vor (nur lokal)
export const jetzt = () => uhr();

// Anzeige-Kopie
export function liesStand() { try { const t = localStorage.getItem('vk_dorf'); return t ? JSON.parse(t) : null; } catch (_) { return null; } }
function schreib(s) { try { if (s) localStorage.setItem('vk_dorf', JSON.stringify(s)); } catch (_) {} }
// Nur lokal (Prüfungen): den Stand direkt setzen
export function ersetze(s) { if (LOKAL) schreib(s); }

// Wer zuhört: neuer Stand (vom Server) und Fehler (keine Verbindung, abgewiesen)
const hoerer = { stand: [], fehler: [] };
export const beiStand = f => hoerer.stand.push(f);
export const beiFehler = f => hoerer.fehler.push(f);
const melde = (art, ...x) => { for (const f of hoerer[art]) try { f(...x); } catch (e) { console.error(e); } };

// Zustand der Verbindung (für die Anzeige)
export const netz = { verbunden: LOKAL, wartet: 0, fehler: '', veraltet: false, server: null };
let basis = null;            // letzter Stand vom Server
const offen = [];            // Aktionen, die der Server noch nicht bestätigt hat (in Reihenfolge)
let kette = Promise.resolve();

async function frage(name, daten) {
  const s = await konto.frisch(); if (!s) return { ok: false, status: 401, fehler: T('Bitte melde dich an.') };
  const alt = (() => { const d = liesStand(); return d && !d.server ? d : undefined; })();   // Umzug: Dorf von vor dem Server einmal mitschicken
  const a = await konto.rufeFunktion('dorf', { aktion: name, daten, regeln: REGELN, alt }, s.access_token);
  if (!a.ok) return { ok: false, status: a.status, fehler: a.status === 0 ? T('Keine Verbindung zum Server.') : a.status === 404 ? T('Der Server ist noch nicht eingerichtet.') : (a.j?.message ?? a.fehler) };
  return { ...a.j, status: 200 };
}

// Eine Aktion: rechnet sofort auf dem Handy (Ergebnis zurück, gleich), schickt sie an den Server; `fertig` ist ein
// Versprechen auf die Antwort des Servers { ok, stand, antwort, fehler }.
// sofort: false = nicht vorab auf dem Handy rechnen (Kämpfe, Laden: dort entscheidet nur der Server, mit seinem Zufall)
// leise: Fehler nicht anzeigen (Nachmelden)
export function aktion(name, daten = {}, { sofort = true, leise = false } = {}) {
  const vorher = liesStand();
  if (LOKAL) {
    // Schein-Kauf (?kaufvorschau) nur lokal, für das Prüfer-Bild und die Prüfungen: gutschreiben ohne Store
    if (name === 'kauf' && daten.plattform === 'vorschau') { const kauf = { produkt: daten.produkt, transaktion: 'vs:' + daten.beleg };
      const e = fuehreAus(vorher, { name: 'gutschrift', daten: kauf }, { jetzt: uhr(), erlaubt: { kauf } }); if (e.ok) schreib(e.stand); return { ...e, fertig: Promise.resolve(e) }; }
    const e = fuehreAus(vorher, { name, daten }, { jetzt: uhr(), wurf: Math.random });
    if (e.ok) schreib(e.stand);
    return { ...e, fertig: Promise.resolve(e) };
  }
  let vorab = { ok: true, stand: vorher };
  if (sofort && vorher) { vorab = fuehreAus(vorher, { name, daten }, { jetzt: uhr() }); if (!vorab.ok) return { ...vorab, fertig: Promise.resolve(vorab) }; schreib(vorab.stand); }
  const eintrag = { name, daten, sofort }; offen.push(eintrag); netz.wartet++;
  const fertig = kette = kette.then(async () => {
    const a = await frage(name, daten);
    offen.splice(offen.indexOf(eintrag), 1); netz.wartet--;
    if (a.status !== 200) {   // keine Verbindung oder Server-Fehler: zurück zum letzten bestätigten Stand
      netz.verbunden = a.status !== 0 ? netz.verbunden : false; netz.fehler = a.fehler;
      if (basis) { schreib(basis); melde('stand', basis); }
      if (!leise) melde('fehler', a.fehler, a.status); return { ok: false, fehler: a.fehler, status: a.status };
    }
    netz.verbunden = true; netz.fehler = ''; netz.server = a.regeln;
    if (a.regeln > REGELN) netz.veraltet = true;   // der Server hat neuere Regeln: Seite neu laden
    if (a.stand) { basis = a.stand; let s = a.stand;
      for (const o of offen) if (o.sofort) { const e = fuehreAus(s, { name: o.name, daten: o.daten }, { jetzt: uhr() }); if (e.ok) s = e.stand; }   // noch Unbestätigtes darüber
      schreib(s); melde('stand', s); }
    if (!a.ok && !leise) melde('fehler', a.fehler, 200);
    return a;
  });
  return { ...vorab, antwort: {}, fertig };
}
// Ein Kampf, der nicht zu Ende gemeldet wurde (App geschlossen, kein Netz): Das Handy merkt sich während des Kampfs Startzahl und Eingaben
// und meldet ihn beim nächsten Öffnen nach. So gehen nur die Krieger verloren, die wirklich abgesetzt wurden.
export function merkeKampf(k) { try { if (k) localStorage.setItem('vk_kampf', JSON.stringify(k)); else localStorage.removeItem('vk_kampf'); } catch (_) {} }
export async function meldeNach() {
  let k = null; try { k = JSON.parse(liesLS('vk_kampf') ?? 'null'); } catch (_) {} if (!k) return null;
  const e = await aktion('kampfEnde', { seed: k.seed, eingaben: k.eingaben ?? [] }, { sofort: false, leise: true }).fertig;
  if (LOKAL || e.status === 200) merkeKampf(null);   // angenommen oder längst erledigt; ohne Netz beim nächsten Mal wieder
  return e.ok ? e.antwort : null;
}
// Stand vom Server holen (dabei rechnet er auch Angriffe von Computer-Wikingern aus)
export const lade = () => aktion('laden', {}, { sofort: false }).fertig;
