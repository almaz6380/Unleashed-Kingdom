// Konto über Supabase (seit 6.12., Wunsch des Users: „man soll einen Account anlegen können“, gewählt: E-Mail und
// Passwort). Ohne Bibliothek, nur fetch auf die Schnittstellen von Supabase:
//   /auth/v1/signup, /auth/v1/token (Passwort bzw. Verlängern), /auth/v1/recover, /auth/v1/user, /auth/v1/logout,
//   /rest/v1/spielstand (eine Zeile je Spieler: nutzer, daten, geaendert; Zeilen-Regeln: jeder nur seine eigene).
// Die Anmeldung liegt in localStorage `vk_konto`. ?konto=test nimmt eine Test-Adresse (tests/raubzug.test.cjs spielt
// dort den Dienst nach).
import { SUPABASE } from './konto-einstellung.js';

const Q = new URLSearchParams(location.search);
const ZIEL = Q.get('konto') === 'test' ? { adresse: 'https://konto.test', schluessel: 'test-schluessel' } : SUPABASE;
export const eingerichtet = () => !!(ZIEL.adresse && ZIEL.schluessel);

const lies = () => { try { return JSON.parse(localStorage.getItem('vk_konto') || 'null'); } catch (_) { return null; } };
const merke = s => { try { if (s) localStorage.setItem('vk_konto', JSON.stringify(s)); else localStorage.removeItem('vk_konto'); } catch (_) {} };
export const sitzung = () => lies();
export const angemeldet = () => !!lies()?.access_token;

// Rücksprung-Adresse für Mails (Bestätigen, Passwort vergessen): diese Seite ohne Zusätze
const zurueck = () => location.origin + location.pathname;

// Fehlermeldungen von Supabase in einfache Sätze
function text(status, j) {
  const m = String(j?.msg || j?.message || j?.error_description || j?.error || '').toLowerCase(), code = String(j?.error_code || j?.code || '');
  if (status === 0) return 'Keine Verbindung zum Internet. Versuch es gleich nochmal.';
  if (m.includes('invalid login') || code === 'invalid_credentials') return 'E-Mail oder Passwort stimmt nicht.';
  if (m.includes('not confirmed') || code === 'email_not_confirmed') return 'Bitte bestätige zuerst deine E-Mail (Link in deinem Postfach).';
  if (m.includes('already registered') || code === 'user_already_exists') return 'Mit dieser E-Mail gibt es schon ein Konto. Melde dich an.';
  if (m.includes('password') && (m.includes('6') || m.includes('short') || m.includes('weak'))) return 'Das Passwort ist zu kurz oder zu einfach (mindestens 6 Zeichen).';
  if (m.includes('email') && (m.includes('invalid') || m.includes('format'))) return 'Diese E-Mail-Adresse sieht nicht richtig aus.';
  if (status === 429 || m.includes('rate limit')) return 'Zu viele Versuche. Bitte warte ein paar Minuten.';
  if (m.includes('same') && m.includes('password')) return 'Das neue Passwort muss anders sein als das alte.';
  return 'Das hat nicht geklappt (' + (status || '?') + '). Versuch es später nochmal.';
}

async function rufe(pfad, { methode = 'GET', daten, token, kopf = {}, behalten = false } = {}) {
  let antwort;
  try {
    antwort = await fetch(ZIEL.adresse + pfad, { method: methode, keepalive: behalten,
      headers: { apikey: ZIEL.schluessel, Authorization: 'Bearer ' + (token || ZIEL.schluessel), 'Content-Type': 'application/json', ...kopf },
      body: daten === undefined ? undefined : JSON.stringify(daten) });
  } catch (_) { return { ok: false, status: 0, j: null, fehler: text(0) }; }
  let j = null; try { const t = await antwort.text(); j = t ? JSON.parse(t) : null; } catch (_) {}
  return { ok: antwort.ok, status: antwort.status, j, fehler: antwort.ok ? '' : text(antwort.status, j) };
}

function nimmSitzung(j) {
  if (!j?.access_token) return null;
  const s = { access_token: j.access_token, refresh_token: j.refresh_token, bis: Date.now() + (+j.expires_in || 3600) * 1000,
    email: j.user?.email ?? lies()?.email ?? '', id: j.user?.id ?? lies()?.id ?? '' };
  merke(s); return s;
}

export async function registriere(email, passwort) {
  const a = await rufe('/auth/v1/signup?redirect_to=' + encodeURIComponent(zurueck()), { methode: 'POST', daten: { email, password: passwort } });
  if (!a.ok) return { ok: false, fehler: a.fehler };
  if (nimmSitzung(a.j)) return { ok: true, angemeldet: true };
  return { ok: true, bestaetigen: true };   // Supabase schickt eine Mail mit Bestätigungs-Link
}
export async function meldeAn(email, passwort) {
  const a = await rufe('/auth/v1/token?grant_type=password', { methode: 'POST', daten: { email, password: passwort } });
  if (!a.ok) return { ok: false, fehler: a.fehler };
  return nimmSitzung(a.j) ? { ok: true } : { ok: false, fehler: text(a.status, a.j) };
}
// Anmeldung verlängern, wenn sie in weniger als 2 Minuten abläuft
export async function frisch() {
  const s = lies(); if (!s?.refresh_token) return null;
  if (s.bis - Date.now() > 120000) return s;
  const a = await rufe('/auth/v1/token?grant_type=refresh_token', { methode: 'POST', daten: { refresh_token: s.refresh_token } });
  if (a.ok) return nimmSitzung(a.j);
  if (a.status >= 400 && a.status < 500) merke(null);   // abgelaufen oder gesperrt: neu anmelden
  return null;
}
export async function meldeAb() {
  const s = lies(); merke(null);
  if (s?.access_token) await rufe('/auth/v1/logout', { methode: 'POST', token: s.access_token });
}
export async function vergessen(email) {
  const a = await rufe('/auth/v1/recover?redirect_to=' + encodeURIComponent(zurueck()), { methode: 'POST', daten: { email } });
  return a.ok ? { ok: true } : { ok: false, fehler: a.fehler };
}
export async function neuesPasswort(passwort) {
  const s = await frisch(); if (!s) return { ok: false, fehler: 'Bitte melde dich neu an.' };
  const a = await rufe('/auth/v1/user', { methode: 'PUT', daten: { password: passwort }, token: s.access_token });
  return a.ok ? { ok: true } : { ok: false, fehler: a.fehler };
}
// Kommt man über einen Link aus einer Mail zurück, steht die Anmeldung hinter # in der Adresse.
// Gibt 'recovery' (Passwort vergessen), 'signup' (E-Mail bestätigt), einen Fehlertext oder null zurück.
export async function ausLink() {
  if (!location.hash || location.hash.length < 2) return null;
  const h = new URLSearchParams(location.hash.slice(1));
  if (!h.has('access_token') && !h.has('error') && !h.has('error_description')) return null;
  history.replaceState(null, '', location.pathname + location.search);   // Zugangsdaten aus der Adresse entfernen
  if (!h.has('access_token')) return { fehler: 'Der Link aus der Mail ist abgelaufen oder schon benutzt. Bitte fordere einen neuen an.' };
  const s = nimmSitzung({ access_token: h.get('access_token'), refresh_token: h.get('refresh_token'), expires_in: h.get('expires_in') });
  const u = await rufe('/auth/v1/user', { token: s.access_token });
  if (u.ok && u.j) merke({ ...s, email: u.j.email ?? '', id: u.j.id ?? '' });
  return { art: h.get('type') || 'signup' };
}

// Spielstand im Netz: { daten, geaendert } oder null; bei Fehler { fehler }
export async function ladeStand() {
  const s = await frisch(); if (!s) return { fehler: 'abgemeldet' };
  const a = await rufe('/rest/v1/spielstand?select=daten,geaendert&nutzer=eq.' + encodeURIComponent(s.id), { token: s.access_token });
  if (!a.ok) return { fehler: a.fehler };
  return Array.isArray(a.j) && a.j.length ? a.j[0] : null;
}
export async function speichereStand(daten, { behalten = false } = {}) {
  const s = await frisch(); if (!s) return { ok: false, fehler: 'abgemeldet' };
  const a = await rufe('/rest/v1/spielstand?on_conflict=nutzer', { methode: 'POST', token: s.access_token, behalten,
    kopf: { Prefer: 'resolution=merge-duplicates,return=minimal' }, daten: { nutzer: s.id, daten, geaendert: new Date().toISOString() } });
  return a.ok ? { ok: true } : { ok: false, fehler: a.fehler };
}
