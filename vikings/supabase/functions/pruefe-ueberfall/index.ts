// Edge Function „pruefe-ueberfall“ (seit 10.12.): rechnet einen Überfall nach und verbucht nur das nachgerechnete Ergebnis.
// Anlegen im Supabase-Dashboard: Edge Functions → Deploy a new function → Via Editor, Name pruefe-ueberfall, diesen
// Text einfügen, Deploy; unter Details „Verify JWT“ ausschalten (die Funktion prüft die Anmeldung selbst). Schlüssel
// braucht es keine: SUPABASE_URL und den geheimen Schlüssel stellt Supabase selbst bereit. Die Spielregeln kommen von GitHub Pages, also immer dieselben wie im Spiel.
import { pruefeUeberfall } from 'https://almaz6380.github.io/Unleashed-Kingdom/vikings/js/pruefung.js';

const KOPF = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, apikey, content-type, x-client-info',
  'access-control-allow-methods': 'POST, OPTIONS', 'content-type': 'application/json' };
const antwort = (status: number, daten: unknown) => new Response(JSON.stringify(daten), { status, headers: KOPF });
// geheimer Schlüssel des Projekts: alter Art (JWT) oder neuer Art (sb_secret_…); nur hier auf dem Server, nie im Spiel
const URL_ = Deno.env.get('SUPABASE_URL')!;
const DIENST = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || (() => { try { return Object.values(JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}'))[0] as string; } catch { return ''; } })();
const ALS_DIENST: Record<string, string> = DIENST.startsWith('sb_') ? { apikey: DIENST } : { apikey: DIENST, authorization: 'Bearer ' + DIENST };
const dienst = (pfad: string, init: RequestInit = {}) => fetch(URL_ + pfad, { ...init, headers: { ...ALS_DIENST, 'content-type': 'application/json' } });

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: KOPF });
  if (req.method !== 'POST') return antwort(405, { message: 'nur POST' });
  // wer fragt? (die Anmeldung des Handys)
  const nutzer = await fetch(URL_ + '/auth/v1/user', { headers: { apikey: DIENST, authorization: req.headers.get('authorization') ?? '' } });
  if (!nutzer.ok) return antwort(401, { message: 'Bitte melde dich neu an.' });
  const ich = (await nutzer.json()).id as string;
  let b: { opfer?: string; seed?: number; eingaben?: unknown; truppe?: Record<string, number> };
  try { b = await req.json(); } catch { return antwort(400, { message: 'kaputte Anfrage' }); }
  if (typeof b.opfer !== 'string' || !/^[0-9a-f-]{36}$/i.test(b.opfer)) return antwort(400, { message: 'Gegner fehlt' });
  const z = await dienst(`/rest/v1/spieler?select=id,name,dorf,lager,ziel_abbild,gesperrt_von&id=in.(${ich},${b.opfer})`);
  const zeilen = z.ok ? await z.json() : [];
  const a = zeilen.find((x: { id: string }) => x.id === ich), o = zeilen.find((x: { id: string }) => x.id === b.opfer);
  if (!a || !o) return antwort(400, { message: 'unbekannter Spieler' });
  if (o.gesperrt_von !== ich) return antwort(400, { message: 'kein laufender Überfall' });
  const ziel = o.ziel_abbild ?? { dorf: o.dorf, lager: o.lager };
  const p = pruefeUeberfall({ angreifer: a.dorf, ziel, name: o.name, seed: b.seed, eingaben: b.eingaben, truppe: b.truppe });
  if (!p.ok) return antwort(400, { message: p.fehler });
  const m = await dienst('/rest/v1/rpc/melde_ueberfall_geprueft', { method: 'POST',
    body: JSON.stringify({ angreifer: ich, opfer: b.opfer, seed: b.seed, eingaben: b.eingaben, runen: p.runen, beute: p.beute }) });
  const j = await m.json().catch(() => ({}));
  if (m.status === 404) return antwort(404, { message: 'pruefung.sql fehlt noch' });   // dann meldet das Handy wie bisher
  if (!m.ok) return antwort(400, { message: j?.message ?? 'Melden fehlgeschlagen' });
  return antwort(200, { runen: j.runen, beute: j.beute, prozent: p.prozent });
});
