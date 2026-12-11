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
import { fuehreAus, neuesDorf, bereinige, zieheAb, abbild, lagerVon, REGELN, UMZUG_BIS } from '../../../js/dorfserver.js';

const KOPF = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, apikey, content-type, x-client-info',
  'access-control-allow-methods': 'POST, OPTIONS', 'content-type': 'application/json' };
const antwort = (status: number, daten: unknown) => new Response(JSON.stringify(daten), { status, headers: KOPF });
// geheimer Schlüssel des Projekts: alter Art (JWT) oder neuer Art (sb_secret_…); nur hier auf dem Server, nie im Spiel
const URL_ = Deno.env.get('SUPABASE_URL')!;
const DIENST = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || (() => { try { return Object.values(JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}'))[0] as string; } catch { return ''; } })();
const ALS_DIENST: Record<string, string> = DIENST.startsWith('sb_') ? { apikey: DIENST } : { apikey: DIENST, authorization: 'Bearer ' + DIENST };
const dienst = (pfad: string, init: RequestInit = {}) => fetch(URL_ + pfad, { ...init, headers: { ...ALS_DIENST, 'content-type': 'application/json' } });
const rpc = async (name: string, daten: unknown) => { const r = await dienst('/rest/v1/rpc/' + name, { method: 'POST', body: JSON.stringify(daten) });
  const j = await r.json().catch(() => null); return { ok: r.ok, status: r.status, j }; };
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
  const daten = b.daten ?? {};
  try {
    // eigener Spieler (Schutz aus echten Überfällen) und beim Überfall der gesperrte Gegner
    const sp = await dienst(`/rest/v1/spieler?select=id,schutz_bis&id=eq.${ich}`), ichSp = sp.ok ? (await sp.json())[0] : null;
    let gegner: Stand = null;
    if (b.aktion === 'kampfStart' && daten.art === 'spieler') {
      const o = String(daten.opfer ?? ''); if (!/^[0-9a-f-]{36}$/i.test(o)) return antwort(400, { message: 'Gegner fehlt' });
      const g = await dienst(`/rest/v1/spieler?select=id,name,dorf,lager,ziel_abbild,gesperrt_von,gesperrt_bis&id=eq.${o}`), z = g.ok ? (await g.json())[0] : null;
      if (!z || z.gesperrt_von !== ich || Date.parse(z.gesperrt_bis) < Date.now()) return antwort(200, { ok: false, fehler: 'Dieser Gegner ist nicht mehr frei. Such einen neuen.' });
      const ab = z.ziel_abbild ?? { dorf: z.dorf, lager: z.lager };
      gegner = { id: z.id, name: z.name, dorf: ab.dorf, lager: ab.lager };
    }
    let botRuhm: number | null | undefined; let gemeldet: { erlaubt: Stand; extra: Stand } | null = null;   // ein Überfall wird nur einmal gemeldet
    for (let versuch = 0; versuch < 3; versuch++) {
      const jetzt = Date.now(), { stand: roh, version } = await lade(ich), stand = erster(roh, b.alt, jetzt);
      const umgebung: Stand = { jetzt, wurf: zufall, gegner, schutzOnline: ichSp?.schutz_bis ? Date.parse(ichSp.schutz_bis) : 0 };
      let e: Ergebnis = fuehreAus(stand, { name: b.aktion, daten }, umgebung);
      if (!e.ok) { if (version === 0 || stand !== roh) { const v = await speichere(ich, version, stand); if (v === null) continue; }
        return antwort(200, { ok: false, fehler: e.fehler, stand, regeln: REGELN }); }
      let extra: Stand = {};
      // Überfall auf einen Spieler: verbuchen (Ruhm, Schutz, Bericht), dann die Beute vom Dorf des Opfers abziehen
      const u = e.antwort?.ueberfall;
      if (u && !gemeldet) {
        const m = await rpc('melde_ueberfall_geprueft', { angreifer: ich, opfer: u.opfer, seed: u.seed, eingaben: u.eingaben, runen: u.runen, beute: u.beute });
        const erlaubt = m.ok ? m.j?.beute ?? {} : {};
        if (m.ok) for (let w = 0; w < 3; w++) { const o = await lade(u.opfer); if (!o.stand) break; const os = erster(o.stand, null, jetzt);
          zieheAb(os, erlaubt, jetzt); if (await speichere(u.opfer, o.version, os) !== null) break; }
        gemeldet = { erlaubt, extra: { gemeldet: m.ok, ruhm: m.ok ? 10 * (m.j?.runen ?? 0) : 0 } };
      }
      if (u && gemeldet) { e = fuehreAus(stand, { name: b.aktion, daten }, { ...umgebung, erlaubt: gemeldet.erlaubt }); extra = gemeldet.extra; }
      if (e.antwort?.art === 'bot' && e.antwort.runen > 0 && ichSp) {
        botRuhm ??= (await rpc('melde_bot_sieg_geprueft', { wer: ich, bot: e.antwort.bot, runen: e.antwort.runen })).j ?? null; extra = { ruhmNeu: botRuhm };
      }
      const v = await speichere(ich, version, e.stand);
      if (v === null) continue;   // ein anderes Gerät war schneller: neu laden und nochmal (ein Überfall bleibt einmal gemeldet)
      return antwort(200, { ok: true, stand: e.stand, antwort: { ...e.antwort, ...extra, ueberfall: undefined }, version: v, regeln: REGELN });
    }
    return antwort(409, { message: 'Gerade zu viel los, bitte nochmal.' });
  } catch (f) { return antwort(500, { message: String((f as Error)?.message ?? f) }); }
});
