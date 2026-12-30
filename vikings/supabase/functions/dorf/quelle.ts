// Edge Function „dorf“ (seit 10.12.): das ganze Dorf auf dem Server. Jede Anfrage ist eine Aktion des Spielers (bauen,
// sammeln, Kampf beginnen, Kampf beenden …). Die Funktion lädt seinen Spielstand, rückt die Zeit mit der Uhr des
// Servers vor, wendet die Aktion mit den Spielregeln an (js/dorfserver.js, dieselben wie im Spiel), speichert und
// schickt den neuen Stand zurück. Was nicht erlaubt ist, wird abgewiesen.
//
// Anlegen im Supabase-Dashboard: Edge Functions → Deploy a new function → Via Editor, Name „dorf“, diesen Text
// einfügen, Deploy; danach unter Details „Verify JWT“ ausschalten (die Funktion prüft die Anmeldung selbst).
// Schlüssel braucht es keine: SUPABASE_URL und den geheimen Schlüssel stellt Supabase selbst bereit.
// Das ist die Quelle. Eingefügt wird index.ts: `werkzeug/funktion-buendeln.mjs` packt diese Datei samt den Spielregeln
// (js/dorfserver.js und alles, was es braucht) in eine einzige Datei. Supabase lädt beim Deploy keine Dateien von
// fremden Seiten (11.12.: „Cannot import from almaz6380.github.io“). Ändern sich die Regeln: neu bündeln und neu einfügen.
import { fuehreAus, neuesDorf, bereinige, zieheAb, abbild, lagerVon, REGELN, UMZUG_BIS, zuAlt, fuerAlte } from '../../../js/dorfserver.js';
import { SHOP } from '../../../js/wirtschaft.js';
import { clanZiel } from '../../../js/mehr.js';
import { pruefeApple, pruefeGoogle } from './kauf.js';

const KOPF = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, apikey, content-type, x-client-info',
  'access-control-allow-methods': 'POST, OPTIONS', 'content-type': 'application/json' };
const antwort = (status: number, daten: unknown) => new Response(JSON.stringify(daten), { status, headers: KOPF });
// geheimer Schlüssel des Projekts: alter Art (JWT) oder neuer Art (sb_secret_…); nur hier auf dem Server, nie im Spiel
const URL_ = Deno.env.get('SUPABASE_URL')!;
const DIENST = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || (() => { try { return Object.values(JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}'))[0] as string; } catch { return ''; } })();
const ALS_DIENST: Record<string, string> = DIENST.startsWith('sb_') ? { apikey: DIENST } : { apikey: DIENST, authorization: 'Bearer ' + DIENST };
const dienst = (pfad: string, init: RequestInit = {}) => fetch(URL_ + pfad, { ...init, headers: { ...ALS_DIENST, 'content-type': 'application/json', ...(init.headers as Record<string, string> ?? {}) } });
const rpc = async (name: string, daten: unknown) => { const r = await dienst('/rest/v1/rpc/' + name, { method: 'POST', body: JSON.stringify(daten) });
  const j = await r.json().catch(() => null); return { ok: r.ok, status: r.status, j }; };
// Käufe (seit 15.12.): Apple ohne Schlüssel; Google braucht das Dienstkonto als Secret PLAY_DIENSTKONTO (JSON, trägt der
// User selbst im Dashboard ein: Edge Functions → Secrets). KAUF_TEST setzen nur die Prüfungen (eigene Test-Wurzel und
// nachgebaute Google-API); Secrets kann ohnehin nur der Besitzer des Projekts setzen.
const KAUF_TEST = (() => { try { return JSON.parse(Deno.env.get('KAUF_TEST') ?? 'null'); } catch { return null; } })();
const PLAY = (() => { try { return JSON.parse(Deno.env.get('PLAY_DIENSTKONTO') ?? 'null'); } catch { return null; } })();
// deno-lint-ignore no-explicit-any
async function pruefeKauf(d: any, ich: string): Promise<any> {
  const p = SHOP[d?.produkt as string]; if (!p) return { ok: false, fehler: 'Unbekanntes Produkt' };
  const r = d.plattform === 'ios' ? await pruefeApple(d.beleg, KAUF_TEST ? { wurzel: KAUF_TEST.wurzel } : {})
    : d.plattform === 'android' ? await pruefeGoogle(d.beleg, d.produkt, { konto: PLAY ?? KAUF_TEST?.konto, dauerhaft: !!p.dauerhaft, ...(KAUF_TEST ? { api: KAUF_TEST.api } : {}) })
    : { ok: false, fehler: 'Unbekannte Plattform' };
  if (!r.ok) return r;
  if (r.produkt !== d.produkt) return { ok: false, fehler: 'Falsches Produkt' };
  if (r.konto && String(r.konto).toLowerCase() !== ich.toLowerCase()) return { ok: false, fehler: 'Dieser Kauf gehört zu einem anderen Konto' };
  const k = await dienst(`/rest/v1/kauf?select=nutzer&transaktion=eq.${encodeURIComponent(r.transaktion)}`);
  if (!k.ok) throw new Error(k.status === 404 ? 'kauf.sql fehlt noch' : 'Käufe nicht lesbar');
  const z = (await k.json())[0]; if (z && z.nutzer !== ich) return { ok: false, fehler: 'Dieser Kauf gehört zu einem anderen Konto' };
  return { ...r, plattform: d.plattform };
}
const zufall = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
// deno-lint-ignore no-explicit-any
type Stand = any;
// deno-lint-ignore no-explicit-any
type Ergebnis = any;

// Spielstand laden: { stand, version } (version 0 = noch keine Zeile)
async function lade(id: string): Promise<{ stand: Stand | null; version: number }> {
  const r = await dienst(`/rest/v1/spielstand?select=daten,version&nutzer=eq.${id}`);
  if (!r.ok) throw new Error('Spielstand nicht lesbar (' + r.status + ')');
  const z = (await r.json())[0];
  return z ? { stand: z.daten, version: z.version ?? 0 } : { stand: null, version: 0 };
}
async function speichere(id: string, version: number, stand: Stand) {
  const r = await rpc('nimm_stand', { nutzer: id, alte_version: version, daten: stand, dorf: abbild(stand), lager: lagerVon(stand) });
  if (!r.ok) throw new Error(r.status === 404 ? 'server.sql fehlt noch' : 'Speichern fehlgeschlagen');
  return r.j as number | null;   // null: ein anderes Gerät war schneller
}
// Ein Dorf, das noch nie über den Server lief: einmal übernehmen (Umzug), sonst neu
function erster(stand: Stand | null, alt: unknown, jetzt: number) {
  if (stand && stand.server) return stand;
  if (stand) return bereinige(stand, jetzt) ?? neuesDorf(jetzt);                         // Konto von vor dem Umbau
  if (alt && jetzt < UMZUG_BIS) return bereinige(alt, jetzt) ?? neuesDorf(jetzt);         // Dorf nur auf dem Handy
  return neuesDorf(jetzt);
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: KOPF });
  if (req.method !== 'POST') return antwort(405, { message: 'nur POST' });
  const nutzer = await fetch(URL_ + '/auth/v1/user', { headers: { apikey: DIENST, authorization: req.headers.get('authorization') ?? '' } });
  if (!nutzer.ok) return antwort(401, { message: 'Bitte melde dich neu an.' });
  const ich = (await nutzer.json()).id as string;
  let b: { aktion?: string; daten?: Record<string, unknown>; regeln?: number; alt?: unknown };
  try { b = await req.json(); } catch { return antwort(400, { message: 'kaputte Anfrage' }); }
  if (typeof b.aktion !== 'string') return antwort(400, { message: 'Aktion fehlt' });
  let daten = b.daten ?? {}, aktion = b.aktion;
  const regeln = Number.isInteger(b.regeln) ? b.regeln as number : REGELN;
  try {
    // Kauf: erst bei Apple bzw. Google prüfen, dann als Gutschrift verbuchen (nur mit erlaubt.kauf)
    // deno-lint-ignore no-explicit-any
    let kauf: any = null;
    if (aktion === 'kauf') { kauf = await pruefeKauf(daten, ich); if (!kauf.ok) console.error('Kauf abgelehnt:', kauf.fehler, String(daten.plattform), String(daten.produkt)); if (!kauf.ok) return antwort(200, { ok: false, fehler: kauf.fehler, regeln: REGELN });
      aktion = 'gutschrift'; daten = { produkt: kauf.produkt, transaktion: kauf.transaktion }; }
    // eigener Spieler (Schutz aus echten Überfällen) und beim Überfall der gesperrte Gegner
    const sp = await dienst(`/rest/v1/spieler?select=*&id=eq.${ich}`), ichSp = sp.ok ? (await sp.json())[0] : null;
    let gegner: Stand = null;
    if (aktion === 'kampfStart' && daten.art === 'spieler') {
      const o = String(daten.opfer ?? ''); if (!/^[0-9a-f-]{36}$/i.test(o)) return antwort(400, { message: 'Gegner fehlt' });
      const g = await dienst(`/rest/v1/spieler?select=id,name,dorf,lager,ziel_abbild,gesperrt_von,gesperrt_bis&id=eq.${o}`), z = g.ok ? (await g.json())[0] : null;
      if (!z || z.gesperrt_von !== ich || Date.parse(z.gesperrt_bis) < Date.now()) return antwort(200, { ok: false, fehler: 'Dieser Gegner ist nicht mehr frei. Such einen neuen.' });
      const ab = z.ziel_abbild ?? { dorf: z.dorf, lager: z.lager };
      gegner = { id: z.id, name: z.name, dorf: ab.dorf, lager: ab.lager };
    }
    // Seit Regeln 12 (supabase/etappen.sql). Fehlt das SQL noch, bleibt alles wie vorher: die neuen Dinge gibt es dann einfach nicht.
    let spenden: Stand = null, mehr: Stand = null;
    if (regeln >= 12 && aktion === 'laden') { const r = await rpc('spenden_holen', { wer: ich }); if (r.ok && Array.isArray(r.j) && r.j.length) spenden = r.j; }
    if (regeln >= 12 && aktion === 'spenden') { const an = String(daten.an ?? ''); if (!/^[0-9a-f-]{36}$/i.test(an)) return antwort(400, { message: 'Empfänger fehlt' });
      const r = await rpc('spende_erlaubt', { von: ich, an }); if (r.ok && r.j === true) mehr = { spende: an }; }
    if (regeln >= 12 && aktion === 'truhe') { const r = await rpc('clan_stand', { wer: ich }); if (r.ok && r.j && r.j.punkte >= clanZiel(r.j.mitglieder)) mehr = { truhe: true }; }
    let clanGemeldet = false;
    let botRuhm: number | null | undefined; let gemeldet: { erlaubt: Stand; extra: Stand } | null = null;   // ein Überfall wird nur einmal gemeldet
    for (let versuch = 0; versuch < 3; versuch++) {
      const jetzt = Date.now(), { stand: roh, version } = await lade(ich), stand = erster(roh, b.alt, jetzt);
      // App älter als das Dorf (Stufe 4–10 seit Regeln 4): nichts tun und keinen Stand schicken, den sie falsch zeigen würde
      if (zuAlt(stand, regeln)) return antwort(200, { ok: false, fehler: 'Bitte aktualisiere die App. · Please update the app.', regeln: REGELN });
      const umgebung: Stand = { jetzt, regeln, wurf: zufall, gegner, schutzOnline: ichSp?.schutz_bis ? Date.parse(ichSp.schutz_bis) : 0, ruhm: Number.isFinite(ichSp?.ruhm) ? ichSp.ruhm : null, spenden,
        erlaubt: kauf ? { kauf: { produkt: kauf.produkt, transaktion: kauf.transaktion } } : mehr };
      let e: Ergebnis = fuehreAus(stand, { name: aktion, daten }, umgebung);
      if (!e.ok) { if (version === 0 || stand !== roh) { const v = await speichere(ich, version, stand); if (v === null) continue; }
        return antwort(200, { ok: false, fehler: e.fehler, stand: fuerAlte(stand, regeln), regeln: REGELN }); }
      let extra: Stand = {};
      // Überfall auf einen Spieler: verbuchen (Ruhm, Schutz, Bericht), dann die Beute vom Dorf des Opfers abziehen
      const u = e.antwort?.ueberfall;
      if (u && !gemeldet) {
        const m = await rpc('melde_ueberfall_geprueft', { angreifer: ich, opfer: u.opfer, seed: u.seed, eingaben: u.eingaben, runen: u.runen, beute: u.beute });
        const erlaubt = m.ok ? m.j?.beute ?? {} : {};
        if (m.ok && u.kampf) await rpc('merke_kampf', { angreifer: ich, opfer: u.opfer, seed: u.seed, kampf: u.kampf }).catch(() => null);   // damit das Opfer den Überfall ansehen kann
        if (m.ok) for (let w = 0; w < 3; w++) { const o = await lade(u.opfer); if (!o.stand) break; const os = erster(o.stand, null, jetzt);
          zieheAb(os, erlaubt, jetzt, u.fallen); if (await speichere(u.opfer, o.version, os) !== null) break; }
        gemeldet = { erlaubt, extra: { gemeldet: m.ok, ruhm: m.ok ? 10 * (m.j?.runen ?? 0) : 0 } };
      }
      if (u && gemeldet) { e = fuehreAus(stand, { name: aktion, daten }, { ...umgebung, erlaubt: gemeldet.erlaubt }); extra = gemeldet.extra; }
      if (e.antwort?.art === 'bot' && e.antwort.runen > 0 && ichSp) {
        botRuhm ??= (await rpc('melde_bot_sieg_geprueft', { wer: ich, bot: e.antwort.bot, runen: e.antwort.runen })).j ?? null; extra = { ruhmNeu: botRuhm };
      }
      const v = await speichere(ich, version, e.stand);
      if (v === null) continue;   // ein anderes Gerät war schneller: neu laden und nochmal (ein Überfall bleibt einmal gemeldet)
      // erst nach dem Speichern: Krieger an den Clan-Freund, Runen fürs Clan-Ziel der Woche
      if (e.antwort?.spende) await rpc('spende_merken', { von: ich, an: e.antwort.spende.an, typ: e.antwort.spende.typ }).catch(() => null);
      if (aktion === 'kampfEnde' && e.antwort?.runen > 0 && ichSp?.clan && !clanGemeldet) { clanGemeldet = true; await rpc('clan_plus', { wer: ich, n: e.antwort.runen }).catch(() => null); }
      if (kauf) {   // erst nach dem Speichern: Kauf merken (über Konten hinweg) und bei Google verbrauchen bzw. bestätigen
        await dienst('/rest/v1/kauf', { method: 'POST', headers: { prefer: 'resolution=ignore-duplicates' } as HeadersInit,
          body: JSON.stringify({ transaktion: kauf.transaktion, nutzer: ich, produkt: kauf.produkt, plattform: kauf.plattform, umgebung: kauf.umgebung ?? null }) });
        if (kauf.abschliessen) extra = { ...extra, abgeschlossen: await kauf.abschliessen().catch(() => false) };
      }
      return antwort(200, { ok: true, stand: fuerAlte(e.stand, regeln), antwort: { ...e.antwort, ...extra, ueberfall: undefined }, version: v, regeln: REGELN });
    }
    return antwort(409, { message: 'Gerade zu viel los, bitte nochmal.' });
  } catch (f) { console.error('Fehler bei', String(b.aktion).slice(0, 40), String((f as Error)?.message ?? f)); return antwort(500, { message: String((f as Error)?.message ?? f) }); }
});
