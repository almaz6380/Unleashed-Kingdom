// Baut die zwei SQL-Texte, mit denen der User SEIN Dorf zum Prüfen voll ausbaut und wieder zurückholt (seit 25.12., sein Wunsch:
// „ich will, dass mein dorf ausgemaxt ist, damit ich alles prüfen kann … aber nur mein dorf, die anderen bleiben normal“).
// Aufruf: node vikings/werkzeug/testdorf.mjs  → supabase/testdorf-an.sql, supabase/testdorf-zurueck.sql (er fügt sie selbst im SQL Editor ein)
import { writeFileSync } from 'node:fs';
import { BAUARTEN, rasterOrt, passt, freierPlatz, hoechstens, neueId, anzahl } from '../js/dorfplan.js';
import { DORF_GEBAEUDE, MAX_STUFE, ERSTE_SCHRITTE, ROHSTOFFE, lagerGrenze, neuerSpielstand } from '../js/wirtschaft.js';
import { DOERFER, SCHLACHTEN } from '../js/sim.js';

export function testDorf() {
  const d = neuerSpielstand(0), orte = []; for (const k of Object.keys(DORF_GEBAEUDE)) d.stufe[k] = MAX_STUFE;
  const fest = (art, x, z, r = 0) => { const o = rasterOrt({ id: neueId(orte, art), art, x, z, r }); if (art === 'palisade') o.s = MAX_STUFE; const p = passt(orte, o); if (p.ok) orte.push(o); return p.ok; };
  const nah = (art, x, z, r = 0) => { const o = freierPlatz(orte, art, x, z, r); if (!o) throw new Error('kein Platz: ' + art); orte.push({ ...o, id: neueId(orte, art) }); };
  // zwei Mauerringe; das Tor vorn im inneren
  fest('tor', 0, 15, 90); nah('werft', -18, 24);   // die Werft steht am Ufer in der äußeren Mauer
  for (const [x0, x1, z0, z1] of [[-24, 24, -33, 15], [-36, 36, -45, 21]]) {
    for (let x = x0 + 3; x < x1; x += 6) for (const z of [z0, z1]) fest('palisade', x, z);
    for (let z = z0 + 3; z < z1; z += 6) for (const x of [x0, x1]) fest('palisade', x, z, 90); }
  // Gebäude: Hauptgebäude in der Mitte, Rohstoffe und Türme zwischen den Ringen
  nah('langhaus', 0, -16); nah('methalle', -14, -24); nah('kaserne', 15, -25, 90); nah('trainingsplatz', 16, -9); nah('schmiede', -15, -8, 90); nah('vorratshaus', -14, 4); nah('eisenmine', 14, 6);
  nah('holzfaeller', -30, -20); nah('lehmgrube', 30, -20, 90); nah('wachturm', -30, -39); nah('wachturm', 30, -39); nah('wachturm', 30, 8);
  nah('feuerstelle', 0, 2); nah('golddrache', 0, -39); nah('brunnen', 5, 6); for (const x of [-7, 7]) nah('kriegsbanner', x, 11); for (const x of [-8, 8]) nah('kriegsbanner', x, -28);
  for (const x of [-30, -30]) nah('huette', x, 6); nah('runenstein', -6, 5);
  // Verteidigungen (seit 26.12.): Katapulte innen, Schleudern hinten zwischen den Ringen, Pechkessel an den Seiten, Fallgruben vor der Mauer
  for (const x of [-4, 6]) nah('katapult', x, -4); for (const x of [-12, 12]) nah('speerschleuder', x, -39);
  for (const [x, z] of [[-30, -8], [30, -8], [-18, 18]]) nah('pechkessel', x, z);
  for (const [x, z] of [[-39, -36], [-39, -24], [-39, -12], [-39, 0], [39, -36], [39, -24], [39, -12], [39, 0]]) nah('falle', x, z);
  for (const z of [-33, 15, -9]) for (const x of [-27, -33, 27, 33]) if (anzahl(orte, 'palisade') < hoechstens('palisade', d.stufe)) fest('palisade', x, z);   // Rest: Querstücke zwischen den Ringen
  d.orte = orte;
  const karte = L => Object.fromEntries(L.map((_, i) => [i + 1, 1]));
  return { stufe: d.stufe, orte, roh: Object.fromEntries(ROHSTOFFE.map(r => [r, lagerGrenze(d, r)])), voll: d.voll, schritte: Object.fromEntries(ERSTE_SCHRITTE.map(s => [s.geb, true])),
    runen: karte(DOERFER), schlachten: karte(SCHLACHTEN), besitz: Object.fromEntries(Object.keys(BAUARTEN).filter(a => BAUARTEN[a].gold).map(a => [a, anzahl(orte, a)])) };
}

const kopf = (was, extra) => `-- Vikings: ${was}
-- Nur EIN Dorf wird geändert: das mit dem Namen unten. Alle anderen bleiben, wie sie sind.
-- 1. Unten zwischen den Strichen deinen Wikinger-Namen eintragen. 2. Auf Run tippen. 3. Spiel ganz schließen und neu öffnen.${extra}

select set_config('testdorf.name', 'DEIN-NAME', false);
`;
// genau ein Konto, sonst Abbruch ohne jede Änderung
const konto = `  select count(*) into n from public.spieler s where lower(s.name) = lower(trim(current_setting('testdorf.name')));
  if n <> 1 then raise exception 'Kein Dorf mit dem Namen "%" gefunden. Es wurde nichts geändert.', current_setting('testdorf.name'); end if;
  select s.id into ich from public.spieler s where lower(s.name) = lower(trim(current_setting('testdorf.name')));`;
const ende = `\nselect 'fertig' as ergebnis;\n`;

export function sqlAn() {
  const t = testDorf(), j = o => `'${JSON.stringify(o)}'::jsonb`;
  return kopf('dein Dorf zum Prüfen voll ausbauen', '\n-- Dein jetziges Dorf wird vorher gesichert. Zurück geht es mit testdorf-zurueck.sql.') + `
create table if not exists public.testdorf_sicherung (
  nutzer uuid primary key references auth.users on delete cascade, daten jsonb not null, zeit timestamptz not null default now());
alter table public.testdorf_sicherung enable row level security;
revoke all on public.testdorf_sicherung from public, anon, authenticated;

do $$
declare n int; ich uuid; alt jsonb;
begin
${konto}
  select p.daten into alt from public.spielstand p where p.nutzer = ich for update;
  if alt is null or not (alt ? 'server') then raise exception 'Zu diesem Namen gibt es noch kein Dorf. Öffne zuerst das Spiel. Es wurde nichts geändert.'; end if;
  insert into public.testdorf_sicherung (nutzer, daten) values (ich, alt) on conflict (nutzer) do nothing;   -- ein zweites Mal überschreibt die Sicherung nicht
  update public.spielstand p set version = p.version + 1, geaendert = now(), daten = (alt - 'laufend' - 'aufstellung' - 'botSchutz') || jsonb_build_object(
    'zeit', floor(extract(epoch from now()) * 1000)::bigint, 'bau', null, 'neben', '[]'::jsonb, 'arbeiter2', true, 'arbeiter3', true,
    'raubzuege', greatest(1, coalesce((alt ->> 'raubzuege')::int, 0)),
    'karte', coalesce(alt -> 'karte', '{}'::jsonb) || jsonb_build_object(
      'runen', ${j(t.runen)} || coalesce(alt #> '{karte,runen}', '{}'::jsonb),
      'schlachten', ${j(t.schlachten)} || coalesce(alt #> '{karte,schlachten}', '{}'::jsonb)),
    'stufe', ${j(t.stufe)},
    'roh', ${j(t.roh)},
    'voll', ${j(t.voll)},
    'schritte', ${j(t.schritte)},
    'besitz', ${j(t.besitz)},
    'orte', ${j(t.orte)})
  where p.nutzer = ich;
  update public.spieler s set schutz_bis = greatest(s.schutz_bis, now() + interval '3 days') where s.id = ich;   -- niemand plündert die vollen Lager
end $$;
` + ende;
}
export function sqlZurueck() {
  return kopf('dein altes Dorf nach dem Prüfen zurückholen', '') + `
do $$
declare n int; ich uuid; alt jsonb; jetzt jsonb;
begin
${konto}
  select t.daten into alt from public.testdorf_sicherung t where t.nutzer = ich;
  if alt is null then raise exception 'Für diesen Namen gibt es keine Sicherung. Es wurde nichts geändert.'; end if;
  select p.daten into jetzt from public.spielstand p where p.nutzer = ich for update;
  if jetzt ? 'kaeufe' then alt := alt || jsonb_build_object('kaeufe', jetzt -> 'kaeufe'); end if;   -- schon gutgeschriebene Käufe nie ein zweites Mal
  if exists (select 1 from public.kauf k where k.nutzer = ich and k.produkt = 'vikings.arbeiter3') then alt := alt || '{"arbeiter3": true}'::jsonb; end if;
  update public.spielstand p set version = p.version + 1, geaendert = now(), daten = alt - 'laufend' where p.nutzer = ich;
  update public.spieler s set schutz_bis = now() where s.id = ich;
  delete from public.testdorf_sicherung t where t.nutzer = ich;
end $$;
` + ende;
}
if (process.argv[1]?.endsWith('testdorf.mjs')) {
  const w = (n, t) => writeFileSync(new URL('../supabase/' + n, import.meta.url), t);
  w('testdorf-an.sql', sqlAn()); w('testdorf-zurueck.sql', sqlZurueck());
  const t = testDorf(), z = {}; for (const o of t.orte) z[o.art] = (z[o.art] ?? 0) + 1; console.log(z, t.roh, sqlAn().length, 'Zeichen');
}
