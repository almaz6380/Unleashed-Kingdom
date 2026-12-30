// Konto über Supabase (seit 6.12., Wunsch des Users: „man soll einen Account anlegen können“, gewählt: E-Mail und
// Passwort). Ohne Bibliothek, nur fetch auf die Schnittstellen von Supabase:
//   /auth/v1/signup, /auth/v1/token (Passwort bzw. Verlängern), /auth/v1/recover, /auth/v1/user, /auth/v1/logout,
//   /functions/v1/dorf (seit 10.12. liegt das Dorf auf dem Server, js/server.js; der Spielstand ist für das Handy nur lesbar).
// Die Anmeldung liegt in localStorage `vk_konto`. ?konto=test nimmt eine Test-Adresse (tests/raubzug.test.cjs spielt
// dort den Dienst nach).
import { SUPABASE } from './konto-einstellung.js';
import { T, SPRACHE } from './sprache.js';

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
  if (status === 0) return T('Keine Verbindung zum Internet. Versuch es gleich nochmal.');
  if (m.includes('invalid login') || code === 'invalid_credentials') return T('E-Mail oder Passwort stimmt nicht.');
  if (m.includes('not confirmed') || code === 'email_not_confirmed') return T('Bitte bestätige zuerst deine E-Mail (Link in deinem Postfach).');
  if (m.includes('already registered') || code === 'user_already_exists') return T('Mit dieser E-Mail gibt es schon ein Konto. Melde dich an.');
  if (m.includes('password') && (m.includes('6') || m.includes('short') || m.includes('weak'))) return T('Das Passwort ist zu kurz oder zu einfach (mindestens 6 Zeichen).');
  if (m.includes('email') && (m.includes('invalid') || m.includes('format'))) return T('Diese E-Mail-Adresse sieht nicht richtig aus.');
  if (m.includes('sending') && m.includes('mail')) return T('Die Bestätigungs-Mail ließ sich nicht verschicken. Bitte versuch es später nochmal.');
  if (status === 429 || m.includes('rate limit')) return T('Zu viele Versuche. Bitte warte ein paar Minuten.');
  if (m.includes('same') && m.includes('password')) return T('Das neue Passwort muss anders sein als das alte.');
  return T`Das hat nicht geklappt (${status || '?'}). Versuch es später nochmal.`;
}

async function rufe(pfad, { methode = 'GET', daten, token, kopf = {}, behalten = false } = {}) {
  let antwort;
  try {
    antwort = await fetch(ZIEL.adresse + pfad, { method: methode, keepalive: behalten, signal: AbortSignal.timeout?.(25000),   // sonst hängt eine Anfrage bei schlechtem Netz ewig und mit ihr alle weiteren
      headers: { apikey: ZIEL.schluessel, Authorization: 'Bearer ' + (token || ZIEL.schluessel), 'Content-Type': 'application/json', ...kopf },
      body: daten === undefined ? undefined : JSON.stringify(daten) });
  } catch (_) { return { ok: false, status: 0, j: null, fehler: text(0) }; }
  let j = null; try { const t = await antwort.text(); j = t ? JSON.parse(t) : null; } catch (_) {}
  return { ok: antwort.ok, status: antwort.status, j, fehler: antwort.ok ? '' : text(antwort.status, j), unbestaetigt: !antwort.ok && (j?.error_code === 'email_not_confirmed' || /not confirmed/i.test(j?.msg ?? '')) };
}

function nimmSitzung(j) {
  if (!j?.access_token) return null;
  const s = { access_token: j.access_token, refresh_token: j.refresh_token, bis: Date.now() + (+j.expires_in || 3600) * 1000,
    email: j.user?.email ?? lies()?.email ?? '', id: j.user?.id ?? lies()?.id ?? '', ...((j.user ? j.user.is_anonymous : lies()?.gast) ? { gast: true } : {}) };
  merke(s); return s;
}

// Registrieren mit Wikinger-Name (seit 6.12., supabase/namen.sql): der Name wird vorher geprüft und reist mit;
// in der Datenbank wird daraus der Spieler. Ist er doch vergeben, scheitert das Registrieren.
export const NAME_REGEL = /^[A-Za-zÄÖÜäöüß0-9 _-]{3,16}$/;
export async function nameFrei(name) {
  if (!NAME_REGEL.test(name)) return { ok: false, fehler: T('Name: 3 bis 16 Zeichen, nur Buchstaben, Ziffern, Leerzeichen, - und _.') };
  const a = await rufe('/rest/v1/rpc/name_frei', { methode: 'POST', daten: { n: name } });
  if (!a.ok) return { ok: false, fehler: a.status === 404 ? T('Namen sind im Netz noch nicht eingerichtet.') : a.fehler };
  return a.j === true ? { ok: true } : { ok: false, fehler: T('Diesen Namen hat schon ein anderer Wikinger.') };
}
export async function registriere(email, passwort, name) {
  if (name !== undefined) { const f = await nameFrei(name); if (!f.ok) return f; }
  const a = await rufe('/auth/v1/signup?redirect_to=' + encodeURIComponent(zurueck()), { methode: 'POST', daten: { email, password: passwort, data: { ...(name ? { name } : {}), sprache: SPRACHE } } });   // sprache: für die Mail-Vorlagen (supabase/mails)
  if (!a.ok) {
    // 500 heißt nur dann „Name vergeben“, wenn er jetzt wirklich vergeben ist (13.12.: beim User kam die Meldung, obwohl
    // der Name frei war; der wahre Grund war ein anderer Fehler beim Anlegen)
    if (a.status === 500 && name) { const f = await nameFrei(name); if (!f.ok) return f; }
    return { ok: false, fehler: a.fehler };
  }
  if (nimmSitzung(a.j)) return { ok: true, angemeldet: true };
  // Hat die E-Mail schon ein bestätigtes Konto, sagt Supabase trotzdem „ok“, schickt aber keine Mail. Erkennbar nur an der leeren Liste identities.
  if ((a.j?.identities ?? a.j?.user?.identities)?.length === 0) return { ok: false, fehler: text(400, { code: 'user_already_exists' }) };
  return { ok: true, bestaetigen: true };   // Supabase schickt eine Mail mit Bestätigungs-Link
}
// Als Gast spielen (seit Regeln 12, Wunsch des Users: „sofort losspielen“): Supabase legt ein Konto ohne E-Mail an (im Dashboard
// „Allow anonymous sign-ins“). Der Name reist mit wie beim Registrieren. Das Dorf hängt dann an diesem Handy, bis man es mit
// sichere() an E-Mail und Passwort bindet. aus: true = Gäste sind im Projekt nicht erlaubt (dann der alte Weg mit E-Mail).
export const istGast = () => !!lies()?.gast;
export async function gast(name) {
  const f = await nameFrei(name); if (!f.ok) return f;
  const a = await rufe('/auth/v1/signup', { methode: 'POST', daten: { data: { name, sprache: SPRACHE } } });
  if (!a.ok) { if (a.status === 500) { const g = await nameFrei(name); if (!g.ok) return g; }
    return { ok: false, fehler: a.fehler, aus: a.status === 422 || a.status === 400 || /anonymous/i.test(JSON.stringify(a.j ?? '')) }; }
  const s = nimmSitzung(a.j); if (!s) return { ok: false, fehler: text(a.status, a.j), aus: true };
  merke({ ...s, gast: true }); return { ok: true };
}
// Gast-Dorf sichern: E-Mail und Passwort an das bestehende Konto hängen. Supabase schickt eine Mail zum Bestätigen; erst danach
// gilt die E-Mail (bis dahin bleibt man auf diesem Handy angemeldet und weiter Gast).
export async function sichere(email, passwort) {
  const s = await frisch(); if (!s) return { ok: false, fehler: T('Bitte melde dich neu an.') };
  const a = await rufe('/auth/v1/user?redirect_to=' + encodeURIComponent(zurueck()), { methode: 'PUT', token: s.access_token, daten: { email, password: passwort } });
  if (!a.ok) return { ok: false, fehler: a.fehler };
  const fertig = a.j?.email === email && !a.j?.is_anonymous;
  merke({ ...lies(), ...(fertig ? { gast: false, email } : {}) }); return { ok: true, bestaetigen: !fertig };
}
// Anmelden mit E-Mail oder Wikinger-Name: zum Namen gibt die Datenbank die E-Mail nur heraus, wenn das Passwort stimmt
export async function meldeAn(kennung, passwort) {
  let email = kennung;
  if (!kennung.includes('@')) {
    const n = await rufe('/rest/v1/rpc/email_fuer_name', { methode: 'POST', daten: { n: kennung, passwort } });
    if (!n.ok) return { ok: false, fehler: String(n.j?.message ?? '').includes('zu viele') ? T('Zu viele falsche Versuche. Bitte warte 15 Minuten.') : n.fehler };
    if (!n.j) return { ok: false, fehler: T('Name oder Passwort stimmt nicht.') };
    email = n.j;
  }
  const a = await rufe('/auth/v1/token?grant_type=password', { methode: 'POST', daten: { email, password: passwort } });
  if (!a.ok) return { ok: false, fehler: a.fehler, ...(a.unbestaetigt ? { unbestaetigt: true, email } : {}) };   // richtiges Passwort, aber der Link wurde nie angetippt
  return nimmSitzung(a.j) ? { ok: true } : { ok: false, fehler: text(a.status, a.j) };
}
// Hilfe bei falscher E-Mail (seit 23.12.): Bestätigungs-Mail erneut schicken bzw. das nie bestätigte Konto verwerfen, damit der
// Wikinger-Name wieder frei ist (supabase/verwerfen.sql, nur mit richtigem Passwort). verwirf: { ok } oder { bestaetigt } oder Fehler
export async function nochmalSenden(email) {
  const a = await rufe('/auth/v1/resend?redirect_to=' + encodeURIComponent(zurueck()), { methode: 'POST', daten: { type: 'signup', email } });
  return a.ok ? { ok: true } : { ok: false, fehler: a.status === 429 ? T('Bitte warte eine Minute und versuch es dann nochmal.') : a.fehler };
}
export async function verwirf(name, passwort) {
  const a = await rufe('/rest/v1/rpc/konto_verwerfen', { methode: 'POST', daten: { n: name, passwort } });
  if (!a.ok) return { ok: false, fehler: String(a.j?.message ?? '').includes('zu viele') ? T('Zu viele falsche Versuche. Bitte warte 15 Minuten.') : a.fehler };
  if (a.j === 'ok') return { ok: true };
  return a.j === 'bestaetigt' ? { ok: false, bestaetigt: true } : { ok: false, fehler: T('Name oder Passwort stimmt nicht.') };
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
  const s = await frisch(); if (!s) return { ok: false, fehler: T('Bitte melde dich neu an.') };
  const a = await rufe('/rest/v1/rpc/konto_loeschen', { methode: 'POST', token: s.access_token, daten: {} });
  if (!a.ok) return { ok: false, fehler: a.fehler };
  merke(null); return { ok: true };
}
export async function vergessen(email) {
  const a = await rufe('/auth/v1/recover?redirect_to=' + encodeURIComponent(zurueck()), { methode: 'POST', daten: { email } });
  return a.ok ? { ok: true } : { ok: false, fehler: a.fehler };
}
export async function neuesPasswort(passwort) {
  const s = await frisch(); if (!s) return { ok: false, fehler: T('Bitte melde dich neu an.') };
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
  if (!h.has('access_token')) return { fehler: T('Der Link aus der Mail ist abgelaufen oder schon benutzt. Bitte fordere einen neuen an.') };
  const s = nimmSitzung({ access_token: h.get('access_token'), refresh_token: h.get('refresh_token'), expires_in: h.get('expires_in') });
  const u = await rufe('/auth/v1/user', { token: s.access_token });
  if (u.ok && u.j) { const { gast: _, ...ohne } = s; merke({ ...ohne, email: u.j.email ?? '', id: u.j.id ?? '', ...(u.j.is_anonymous ? { gast: true } : {}) }); }   // nach „Dorf sichern“ ist man kein Gast mehr
  return { art: h.get('type') || 'signup' };
}

// Edge Function aufrufen (seit 10.12.: das Dorf auf dem Server, js/server.js): { ok, status, j, fehler }
export const rufeFunktion = (name, daten, token) => rufe('/functions/v1/' + name, { methode: 'POST', token, daten });

// ---------- Überfälle auf andere Spieler (seit 6.12., Tabellen und Funktionen in supabase/ueberfall.sql) ----------
// Eigener Wikinger: { name, ruhm, schutz_bis } oder null (noch kein Name); bei Fehler { fehler }
export async function ladeSpieler() {
  const s = await frisch(); if (!s) return { fehler: 'abgemeldet' };
  const a = await rufe('/rest/v1/spieler?select=name,ruhm,schutz_bis&id=eq.' + encodeURIComponent(s.id), { token: s.access_token });
  if (!a.ok) return { fehler: a.status === 404 ? T('Überfälle sind im Netz noch nicht eingerichtet.') : a.fehler };
  return Array.isArray(a.j) && a.j.length ? a.j[0] : null;
}
export async function waehleName(name) {
  const s = await frisch(); if (!s) return { ok: false, fehler: T('Bitte melde dich neu an.') };
  if (!NAME_REGEL.test(name)) return { ok: false, fehler: T('3 bis 16 Zeichen: Buchstaben, Ziffern, Leerzeichen, - und _.') };
  const a = await rufe('/rest/v1/spieler', { methode: 'POST', token: s.access_token, kopf: { Prefer: 'return=minimal' }, daten: { id: s.id, name } });
  if (a.ok) return { ok: true };
  if (a.status === 409 || a.j?.code === '23505') return { ok: false, fehler: T('Diesen Namen hat schon ein anderer Wikinger.') };
  return { ok: false, fehler: a.fehler };
}
// Dorf und Lager, die andere sehen, schreibt seit 10.12. nur noch der Server (supabase/server.sql).
// ein Gegner { id, name, ruhm, dorf, lager }, null (gerade keiner frei) oder { fehler }
export async function sucheGegner(ausser = []) {
  const s = await frisch(); if (!s) return { fehler: T('Bitte melde dich neu an.') };
  const a = await rufe('/rest/v1/rpc/gegner_suchen', { methode: 'POST', token: s.access_token, daten: { ausser } });
  if (!a.ok) return { fehler: a.fehler };
  return Array.isArray(a.j) && a.j.length ? a.j[0] : null;
}
// Runen, Beute und Ruhm meldet seit 10.12. nur noch der Server (Aktion kampfEnde, js/server.js).
// Überfälle auf mich, die ich noch nicht gesehen habe
export async function neueBerichte() {
  const s = await frisch(); if (!s) return [];
  const a = await rufe('/rest/v1/ueberfall?select=id,angreifer_name,zeit,runen,beute&gesehen=is.false&opfer=eq.' + encodeURIComponent(s.id) + '&order=zeit', { token: s.access_token });
  return a.ok && Array.isArray(a.j) ? a.j : [];
}
// Kriegsbuch: die letzten 20 Überfälle auf mich und meine letzten 20 auf andere Spieler (beide darf ich lesen, ueberfall.sql).
// ansehbar: Der Kampf zum Nachspielen ist noch da (7 Tage). Die Namen der Opfer kommen aus der Tabelle spieler.
export async function kriegsbuch() {
  const s = await frisch(); if (!s) return { fehler: 'Bitte melde dich neu an.' };
  const feld = '/rest/v1/ueberfall?select=id,angreifer,angreifer_name,opfer,zeit,runen,beute,ruhm,ansehbar:kampf->truppe&order=zeit.desc&limit=20&', ich = encodeURIComponent(s.id);
  const [ab, an] = await Promise.all([rufe(feld + 'opfer=eq.' + ich, { token: s.access_token }), rufe(feld + 'angreifer=eq.' + ich, { token: s.access_token })]);
  if (!ab.ok || !an.ok || !Array.isArray(ab.j) || !Array.isArray(an.j)) return { fehler: (ab.ok ? an : ab).fehler ?? 'Keine Verbindung.' };
  const ids = [...new Set(an.j.map(u => u.opfer))].filter(i => /^[0-9a-f-]{36}$/i.test(i)), namen = {};
  if (ids.length) { const n = await rufe('/rest/v1/spieler?select=id,name&id=in.(' + ids.join(',') + ')', { token: s.access_token }); if (n.ok && Array.isArray(n.j)) for (const x of n.j) namen[x.id] = x.name; }
  return { abwehr: ab.j.map(u => ({ ...u, ansehbar: !!u.ansehbar })), angriff: an.j.map(u => ({ ...u, ansehbar: false, opfer_name: namen[u.opfer] ?? '?' })) };
}
export async function gesehen(ids) {
  const s = await frisch(); if (!s || !ids.length) return;
  await rufe('/rest/v1/ueberfall?id=in.(' + ids.map(Number).join(',') + ')', { methode: 'PATCH', token: s.access_token, kopf: { Prefer: 'return=minimal' }, daten: { gesehen: true } });
}

// ---------- Clans mit Chat (seit 7.12., Tabellen und Funktionen in supabase/clans.sql) ----------
// Fehler der Datenbank in einfache Sätze
function clanText(a) {
  const m = String(a.j?.message ?? '');
  if (a.status === 404) return T('Clans sind im Netz noch nicht eingerichtet.');
  for (const [k, t] of [['zu schnell', T('Nicht so schnell, warte einen Moment.')], ['ist voll', T('Dieser Clan ist voll (30 Wikinger).')], ['vergeben', T('Diesen Clan-Namen gibt es schon.')],
    ['nicht erlaubt', T('Dieser Clan-Name ist nicht erlaubt.')], ['ungültig', T('Clan-Name: 3 bis 20 Zeichen, nur Buchstaben, Ziffern, Leerzeichen, - und _.')],
    ['schon in einem', T('Du bist schon in einem Clan.')], ['nicht mehr', T('Diesen Clan gibt es nicht mehr.')], ['keinem Clan', T('Du bist in keinem Clan mehr.')],
    ['nur der Anführer', T('Das darf nur der Anführer.')], ['erst einen Namen', T('Wähle zuerst deinen Wikinger-Namen.')]]) if (m.includes(k)) return t;
  return a.fehler;
}
async function clanRuf(fn, daten = {}) {
  const s = await frisch(); if (!s) return { ok: false, fehler: T('Bitte melde dich neu an.') };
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
// Einladung in den Clan (seit Regeln 12): Link auf die Web-Fassung, der die Clan-Suche mit diesem Namen öffnet
export const einladung = name => IM_NETZ + '?clan=' + encodeURIComponent(name);
export const clanLoeschen = nachricht => clanRuf('clan_loeschen', { nachricht });
// Seit Regeln 12 (supabase/etappen.sql): Rangliste, Clan-Ziel der Woche, Rangliste der Clans
export async function rangliste() { const a = await clanRuf('rangliste'); return a.ok && a.j ? a.j : { fehler: a.fehler || T('Die Rangliste ist noch nicht eingerichtet.') }; }
export async function clanZiel() { const a = await clanRuf('clan_ziel'); return a.ok ? a.j : { fehler: a.fehler }; }
// Clan gegen Clan: { punkte, siege, gegner: { name, zeichen, mitglieder, punkte } | null, letzte: { name, wir, sie, sieg } | null }; null, solange der Server das nicht kennt
export async function clanDuell() { const a = await clanRuf('clan_duell_stand'); return a.ok ? a.j : null; }
export async function clanRangliste() { const a = await clanRuf('clan_rangliste'); return a.ok ? (a.j ?? []) : { fehler: a.fehler }; }
// Ein Überfall zum Ansehen: { seed, eingaben, kampf, angreifer_name } oder null
export async function ueberfallZumAnsehen(id) {
  const s = await frisch(); if (!s) return null;
  const a = await rufe('/rest/v1/ueberfall?select=id,seed,eingaben,kampf,angreifer_name,runen&id=eq.' + Number(id), { token: s.access_token });
  return a.ok && a.j?.[0]?.kampf ? a.j[0] : null;
}
// Nachrichten des eigenen Clans nach der Nummer `nach` (die Datenbank zeigt nur den eigenen Clan), die neuesten 60
export async function clanNachrichten(nach = 0) {
  const s = await frisch(); if (!s) return { fehler: 'abgemeldet' };
  const a = await rufe('/rest/v1/clan_nachricht?select=id,von,von_name,zeit,art,inhalt&order=id.desc&limit=60&id=gt.' + (+nach || 0), { token: s.access_token });
  return a.ok && Array.isArray(a.j) ? a.j.reverse() : { fehler: clanText(a) };
}
