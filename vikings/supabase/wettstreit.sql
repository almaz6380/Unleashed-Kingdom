-- Vikings – Clan gegen Clan: jede Woche tritt jeder Clan gegen einen ähnlich großen an. Wer mehr Runen sammelt, gewinnt.
-- Braucht vorher clans.sql und etappen.sql. Einmal im SQL Editor ausführen, darf mehrfach laufen. Enthält keine Schlüssel.

create table if not exists public.clan_duell (
  woche int not null,
  a bigint not null references public.clan(id) on delete cascade,
  b bigint not null references public.clan(id) on delete cascade,
  punkte_a int,                -- Endstand, sobald die Woche vorbei ist
  punkte_b int,
  sieger bigint references public.clan(id) on delete set null,
  primary key (woche, a),
  unique (woche, b)
);
alter table public.clan_duell enable row level security;

-- Legt die Paare der laufenden Woche an (einmal, beim ersten Blick eines Spielers) und hält den Endstand der Wochen davor fest.
-- Paare: Clans nach Größe und Ruhm sortiert, immer zwei Nachbarn gegeneinander. Bleibt einer übrig, hat er diese Woche frei.
create or replace function public.clan_duell_paare() returns void
language plpgsql security definer set search_path = public as $$
declare w int := public.spiel_woche();
begin
  perform pg_advisory_xact_lock(74120, w);
  update public.clan_duell d set
      punkte_a = coalesce((select p.punkte from public.clan_punkte p where p.clan = d.a and p.woche = d.woche), 0),
      punkte_b = coalesce((select p.punkte from public.clan_punkte p where p.clan = d.b and p.woche = d.woche), 0)
    where d.woche < w and d.punkte_a is null;
  update public.clan_duell d set sieger = case when d.punkte_a > d.punkte_b then d.a when d.punkte_b > d.punkte_a then d.b end
    where d.woche < w and d.sieger is null and d.punkte_a is not null and d.punkte_a <> d.punkte_b;
  if exists (select 1 from public.clan_duell d where d.woche = w) then return; end if;
  insert into public.clan_duell (woche, a, b)
    select w, min(t.id) filter (where t.nr % 2 = 1), min(t.id) filter (where t.nr % 2 = 0)
      from (select c.id, row_number() over (order by count(s.id) desc, coalesce(sum(s.ruhm), 0) desc, c.id) as nr
              from public.clan c join public.spieler s on s.clan = c.id group by c.id) t
     group by (t.nr - 1) / 2
    having count(*) = 2
    on conflict do nothing;
end $$;

-- Für das Spiel: Gegner dieser Woche mit beiden Ständen, die Siege des eigenen Clans und das Ergebnis der letzten Woche
create or replace function public.clan_duell_stand() returns jsonb
language plpgsql security definer set search_path = public as $$
declare c bigint; w int := public.spiel_woche(); g bigint; l public.clan_duell;
begin
  select s.clan into c from public.spieler s where s.id = auth.uid();
  if c is null then return null; end if;
  perform public.clan_duell_paare();
  select case when d.a = c then d.b else d.a end into g from public.clan_duell d where d.woche = w and c in (d.a, d.b);
  select * into l from public.clan_duell d where d.woche = w - 1 and c in (d.a, d.b);
  return jsonb_build_object(
    'punkte', coalesce((select p.punkte from public.clan_punkte p where p.clan = c and p.woche = w), 0),
    'siege', (select count(*) from public.clan_duell d where d.sieger = c),
    'gegner', (select jsonb_build_object('name', x.name, 'zeichen', x.zeichen,
                 'mitglieder', (select count(*) from public.spieler m where m.clan = x.id),
                 'punkte', coalesce((select p.punkte from public.clan_punkte p where p.clan = x.id and p.woche = w), 0))
                 from public.clan x where x.id = g),
    'letzte', case when l.woche is null then null else jsonb_build_object(
                 'name', (select x.name from public.clan x where x.id = case when l.a = c then l.b else l.a end),
                 'wir', case when l.a = c then l.punkte_a else l.punkte_b end,
                 'sie', case when l.a = c then l.punkte_b else l.punkte_a end,
                 'sieg', l.sieger is not null and l.sieger = c) end);
end $$;

revoke all on function public.clan_duell_paare() from public, anon, authenticated;
revoke all on function public.clan_duell_stand() from public, anon;
grant execute on function public.clan_duell_stand() to authenticated;
