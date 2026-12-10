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
// In der App (Capacitor, seit 9.12.) läuft die Seite unter https://localhost bzw. capacitor://localhost: Links aus Mails
// führen dann auf die Seite im Netz (dort bestätigen; in der App danach einfach anmelden).
const IM_NETZ = 'https://almaz6380.github.io/Unleashed-Kingdom/vikings/dorf.html';
const zurueck = () => /^(capacitor:|https?:\/\/localhost$)/.test(location.origin) && window.Capacitor ? IM_NETZ : location.origin + location.pathname;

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

// Registrieren mit Wikinger-Name (seit 6.12., supabase/namen.sql): der Name wird vorher geprüft und reist mit;
// in der Datenbank wird daraus der Spieler. Ist er doch vergeben, scheitert das Registrieren.
export const NAME_REGEL = /^[A-Za-zÄÖÜäöüß0-9 _-]{3,16}$/;
const NAME_TEXT = 'Name: 3 bis 16 Zeichen, nur Buchstaben, Ziffern, Leerzeichen, - und _.';
export async function nameFrei(name) {
  if (!NAME_REGEL.test(name)) return { ok: false, fehler: NAME_TEXT };
  const a = await rufe('/rest/v1/rpc/name_frei', { methode: 'POST', daten: { n: name } });
  if (!a.ok) return { ok: false, fehler: a.status === 404 ? 'Namen sind im Netz noch nicht eingerichtet.' : a.fehler };
  return a.j === true ? { ok: true } : { ok: false, fehler: 'Diesen Namen hat schon ein anderer Wikinger.' };
}
export async function registriere(email, passwort, name) {
  if (name !== undefined) { const f = await nameFrei(name); if (!f.ok) return f; }
  const a = await rufe('/auth/v1/signup?redirect_to=' + encodeURIComponent(zurueck()), { methode: 'POST', daten: { email, password: passwort, ...(name ? { data: { name } } : {}) } });
  if (!a.ok) return { ok: false, fehler: a.status === 500 && name ? 'Diesen Namen hat schon ein anderer Wikinger.' : a.fehler };
  if (nimmSitzung(a.j)) return { ok: true, angemeldet: true };
  return { ok: true, bestaetigen: true };   // Supabase schickt eine Mail mit Bestätigungs-Link
}
// Anmelden mit E-Mail oder Wikinger-Name: zum Namen gibt die Datenbank die E-Mail nur heraus, wenn das Passwort stimmt
export async function meldeAn(kennung, passwort) {
  let email = kennung;
  if (!kennung.includes('@')) {
    const n = await rufe('/rest/v1/rpc/email_fuer_name', { methode: 'POST', daten: { n: kennung, passwort } });
    if (!n.ok) return { ok: false, fehler: String(n.j?.message ?? '').includes('zu viele') ? 'Zu viele falsche Versuche. Bitte warte 15 Minuten.' : n.fehler };
    if (!n.j) return { ok: false, fehler: 'Name oder Passwort stimmt nicht.' };
    email = n.j;
  }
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
// Konto löschen (seit 9.12., supabase/loeschen.sql): löscht Konto, Spieler, Spielstand im Netz und meldet ab.
// Das Dorf auf diesem Handy bleibt (es gehört dann zu keinem Konto mehr).
export async function loescheKonto() {
  const s = await frisch(); if (!s) return { ok: false, fehler: 'Bitte melde dich neu an.' };
  const a = await rufe('/rest/v1/rpc/konto_loeschen', { methode: 'POST', token: s.access_token, daten: {} });
  if (!a.ok) return { ok: false, fehler: a.fehler };
  merke(null); return { ok: true };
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

// ---------- Überfälle auf andere Spieler (seit 6.12., Tabellen und Funktionen in supabase/ueberfall.sql) ----------
// Eigener Wikinger: { name, ruhm, schutz_bis } oder null (noch kein Name); bei Fehler { fehler }
export async function ladeSpieler() {
  const s = await frisch(); if (!s) return { fehler: 'abgemeldet' };
  const a = await rufe('/rest/v1/spieler?select=name,ruhm,schutz_bis&id=eq.' + encodeURIComponent(s.id), { token: s.access_token });
  if (!a.ok) return { fehler: a.status === 404 ? 'Überfälle sind im Netz noch nicht eingerichtet.' : a.fehler };
  return Array.isArray(a.j) && a.j.length ? a.j[0] : null;
}
export async function waehleName(name, dorf, lager) {
  const s = await frisch(); if (!s) return { ok: false, fehler: 'Bitte melde dich neu an.' };
  if (!NAME_REGEL.test(name)) return { ok: false, fehler: '3 bis 16 Zeichen: Buchstaben, Ziffern, Leerzeichen, - und _.' };
  const a = await rufe('/rest/v1/spieler', { methode: 'POST', token: s.access_token, kopf: { Prefer: 'return=minimal' }, daten: { id: s.id, name, dorf, lager } });
  if (a.ok) return { ok: true };
  if (a.status === 409 || a.j?.code === '23505') return { ok: false, fehler: 'Diesen Namen hat schon ein anderer Wikinger.' };
  return { ok: false, fehler: a.fehler };
}
// eigenes Dorf und Lager hochladen, damit andere es überfallen können
export async function zeigeDorf(dorf, lager, { behalten = false } = {}) {
  const s = await frisch(); if (!s) return { ok: false };
  const a = await rufe('/rest/v1/spieler?id=eq.' + encodeURIComponent(s.id), { methode: 'PATCH', token: s.access_token, behalten,
    kopf: { Prefer: 'return=minimal' }, daten: { dorf, lager, geaendert: new Date().toISOString() } });
  return { ok: a.ok };
}
// ein Gegner { id, name, ruhm, dorf, lager }, null (gerade keiner frei) oder { fehler }
export async function sucheGegner(ausser = []) {
  const s = await frisch(); if (!s) return { fehler: 'Bitte melde dich neu an.' };
  const a = await rufe('/rest/v1/rpc/gegner_suchen', { methode: 'POST', token: s.access_token, daten: { ausser } });
  if (!a.ok) return { fehler: a.fehler };
  return Array.isArray(a.j) && a.j.length ? a.j[0] : null;
}
// Ergebnis melden (seit 10.12. Schutz vor Schummeln): die Edge Function „pruefe-ueberfall“ rechnet den Kampf aus Startzahl,
// Eingaben und Truppe nach und verbucht ihr eigenes Ergebnis; zurück kommen Runen und erlaubte Beute. Gibt es die Funktion
// noch nicht (404, vor dem Einrichten), meldet das Handy wie bisher selbst (supabase/pruefung.sql sperrt das danach).
export async function meldeUeberfall(opfer, seed, eingaben, truppe, runen, beute) {
  const s = await frisch(); if (!s) return { ok: false, fehler: 'Bitte melde dich neu an.' };
  const g = await rufe('/functions/v1/pruefe-ueberfall', { methode: 'POST', token: s.access_token, daten: { opfer, seed, eingaben, truppe } });
  if (g.ok) return { ok: true, geprueft: true, runen: g.j?.runen ?? 0, beute: g.j?.beute ?? {} };
  if (g.status !== 404) return { ok: false, fehler: g.j?.message ?? g.fehler };
  const a = await rufe('/rest/v1/rpc/melde_ueberfall', { methode: 'POST', token: s.access_token, daten: { opfer, seed, eingaben, runen, beute } });
  return a.ok ? { ok: true, geprueft: false, runen, beute: a.j ?? {} } : { ok: false, fehler: a.fehler };
}
// Sieg gegen ein Computer-Dorf melden (supabase/bots.sql, seit 9.12.): gibt den neuen Ruhm zurück
export async function meldeBotSieg(bot, runen) {
  const s = await frisch(); if (!s) return { ok: false };
  const a = await rufe('/rest/v1/rpc/melde_bot_sieg', { methode: 'POST', token: s.access_token, daten: { bot, runen } });
  return a.ok ? { ok: true, ruhm: a.j } : { ok: false, fehler: a.fehler };
}
// Überfälle auf mich, die ich noch nicht gesehen habe
export async function neueBerichte() {
  const s = await frisch(); if (!s) return [];
  const a = await rufe('/rest/v1/ueberfall?select=id,angreifer_name,zeit,runen,beute&gesehen=is.false&opfer=eq.' + encodeURIComponent(s.id) + '&order=zeit', { token: s.access_token });
  return a.ok && Array.isArray(a.j) ? a.j : [];
}
export async function gesehen(ids) {
  const s = await frisch(); if (!s || !ids.length) return;
  await rufe('/rest/v1/ueberfall?id=in.(' + ids.map(Number).join(',') + ')', { methode: 'PATCH', token: s.access_token, kopf: { Prefer: 'return=minimal' }, daten: { gesehen: true } });
}

// ---------- Clans mit Chat (seit 7.12., Tabellen und Funktionen in supabase/clans.sql) ----------
// Fehler der Datenbank in einfache Sätze
function clanText(a) {
  const m = String(a.j?.message ?? '');
  if (a.status === 404) return 'Clans sind im Netz noch nicht eingerichtet.';
  for (const [k, t] of [['zu schnell', 'Nicht so schnell, warte einen Moment.'], ['ist voll', 'Dieser Clan ist voll (30 Wikinger).'], ['vergeben', 'Diesen Clan-Namen gibt es schon.'],
    ['nicht erlaubt', 'Dieser Clan-Name ist nicht erlaubt.'], ['ungültig', 'Clan-Name: 3 bis 20 Zeichen, nur Buchstaben, Ziffern, Leerzeichen, - und _.'],
    ['schon in einem', 'Du bist schon in einem Clan.'], ['nicht mehr', 'Diesen Clan gibt es nicht mehr.'], ['keinem Clan', 'Du bist in keinem Clan mehr.'],
    ['nur der Anführer', 'Das darf nur der Anführer.'], ['erst einen Namen', 'Wähle zuerst deinen Wikinger-Namen.']]) if (m.includes(k)) return t;
  return a.fehler;
}
async function clanRuf(fn, daten = {}) {
  const s = await frisch(); if (!s) return { ok: false, fehler: 'Bitte melde dich neu an.' };
  const a = await rufe('/rest/v1/rpc/' + fn, { methode: 'POST', token: s.access_token, daten });
  return a.ok ? { ok: true, j: a.j } : { ok: false, fehler: clanText(a) };
}
// eigener Clan { id, name, zeichen, anfuehrer, ich, mitglieder: [{ id, name, ruhm }] }, null (in keinem) oder { fehler }
export async function meinClan() { const a = await clanRuf('mein_clan'); return a.ok ? a.j : { fehler: a.fehler }; }
export async function clanListe(suche = '') { const a = await clanRuf('clan_liste', { suche }); return a.ok ? (a.j ?? []) : { fehler: a.fehler }; }
export const clanGruenden = (n, z) => clanRuf('clan_gruenden', { n, z });
export const clanBeitreten = c => clanRuf('clan_beitreten', { c });
export const clanVerlassen = () => clanRuf('clan_verlassen');
export const clanRauswerfen = wer => clanRuf('clan_rauswerfen', { wer });
export const clanSenden = (art, inhalt) => clanRuf('clan_senden', { art, inhalt: String(inhalt) });
export const clanMelden = (nachricht, grund) => clanRuf('clan_melden', { nachricht, grund });
export const clanLoeschen = nachricht => clanRuf('clan_loeschen', { nachricht });
// Nachrichten des eigenen Clans nach der Nummer `nach` (die Datenbank zeigt nur den eigenen Clan), die neuesten 60
export async function clanNachrichten(nach = 0) {
  const s = await frisch(); if (!s) return { fehler: 'abgemeldet' };
  const a = await rufe('/rest/v1/clan_nachricht?select=id,von,von_name,zeit,art,inhalt&order=id.desc&limit=60&id=gt.' + (+nach || 0), { token: s.access_token });
  return a.ok && Array.isArray(a.j) ? a.j.reverse() : { fehler: clanText(a) };
}
