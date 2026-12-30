-- Vikings – Rangliste, Clan-Ziel der Woche, Krieger für Clan-Freunde, Überfall ansehen (Regeln 12).
-- Braucht vorher ueberfall.sql, namen.sql, clans.sql und server.sql. Einmal im SQL Editor ausführen, darf mehrfach laufen.
-- Enthält keine Schlüssel.

-- ---------- Überfall ansehen: was das Opfer zum Nachspielen braucht (Dorf beim Angriff, Truppe, Stärke des Angreifers) ----------
alter table public.ueberfall add column if not exists kampf jsonb;
create or replace function public.merke_kampf(angreifer uuid, opfer uuid, seed int, kampf jsonb) returns void
language sql security definer set search_path = public as $$
  update public.ueberfall u set kampf = merke_kampf.kampf
   where u.id = (select x.id from public.ueberfall x where x.angreifer = merke_kampf.angreifer and x.opfer = merke_kampf.opfer and x.seed = merke_kampf.seed order by x.zeit desc limit 1);
  -- alte Kämpfe brauchen niemand mehr: nach 7 Tagen wieder leeren, sonst wächst die Tabelle
  update public.ueberfall u set kampf = null where u.kampf is not null and u.zeit < now() - interval '7 days';
$$;

-- ---------- Rangliste: die 50 Wikinger mit dem meisten Ruhm und der eigene Platz ----------
create or replace function public.rangliste() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'liste', (select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'name', t.name, 'ruhm', t.ruhm, 'clan', t.zeichen) order by t.ruhm desc, t.name), '[]'::jsonb)
                from (select s.id, s.name, s.ruhm, c.zeichen from public.spieler s left join public.clan c on c.id = s.clan order by s.ruhm desc, s.name limit 50) t),
    'platz', (select 1 + count(*) from public.spieler s, public.spieler ich where ich.id = auth.uid() and s.ruhm > ich.ruhm),
    'ruhm', (select s.ruhm from public.spieler s where s.id = auth.uid()),
    'alle', (select count(*) from public.spieler));
$$;

-- ---------- Clan-Ziel der Woche: alle sammeln Runen ----------
create table if not exists public.clan_punkte (
  clan bigint not null references public.clan(id) on delete cascade,
  woche int not null,
  punkte int not null default 0,
  primary key (clan, woche)
);
alter table public.clan_punkte enable row level security;
-- Woche wie im Spiel (js/wirtschaft.js wocheNr): beginnt am Montag, Weltzeit
create or replace function public.spiel_woche() returns int
language sql stable as $$ select floor((extract(epoch from now()) + 259200) / 604800)::int; $$;

create or replace function public.clan_plus(wer uuid, n int) returns void
language plpgsql security definer set search_path = public as $$
declare c bigint;
begin
  select s.clan into c from public.spieler s where s.id = wer;
  if c is null or n is null or n <= 0 then return; end if;
  insert into public.clan_punkte (clan, woche, punkte) values (c, public.spiel_woche(), least(n, 3))
    on conflict (clan, woche) do update set punkte = public.clan_punkte.punkte + least(n, 3);
  delete from public.clan_punkte p where p.woche < public.spiel_woche() - 8;
end $$;

-- Stand des eigenen Clans in dieser Woche (für den Server: wer; für das Spiel: der Angemeldete)
create or replace function public.clan_stand(wer uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('clan', s.clan,
    'punkte', coalesce((select p.punkte from public.clan_punkte p where p.clan = s.clan and p.woche = public.spiel_woche()), 0),
    'mitglieder', (select count(*) from public.spieler m where m.clan = s.clan))
  from public.spieler s where s.id = wer and s.clan is not null;
$$;
create or replace function public.clan_ziel() returns jsonb
language sql stable security definer set search_path = public as $$ select public.clan_stand(auth.uid()); $$;

-- Rangliste der Clans: Runen dieser Woche, bei Gleichstand der Ruhm
create or replace function public.clan_rangliste()
returns table (id bigint, name text, zeichen text, mitglieder int, ruhm int, punkte int)
language sql stable security definer set search_path = public as $$
  select c.id, c.name, c.zeichen, count(s.id)::int, coalesce(sum(s.ruhm), 0)::int,
         coalesce((select p.punkte from public.clan_punkte p where p.clan = c.id and p.woche = public.spiel_woche()), 0)
    from public.clan c join public.spieler s on s.clan = c.id
   group by c.id
   order by 6 desc, 5 desc, c.id
   limit 30;
$$;

-- ---------- Krieger für Clan-Freunde ----------
create table if not exists public.clan_spende (
  id bigint generated always as identity primary key,
  von uuid not null references auth.users(id) on delete cascade,
  an uuid not null references auth.users(id) on delete cascade,
  typ text not null,
  zeit timestamptz not null default now()
);
create index if not exists clan_spende_an on public.clan_spende (an);
alter table public.clan_spende enable row level security;

-- Darf `von` an `an` schicken? Gleicher Clan, nicht an sich selbst, und beim Freund warten noch keine 6
create or replace function public.spende_erlaubt(von uuid, an uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select von <> an
     and exists (select 1 from public.spieler a, public.spieler b where a.id = von and b.id = an and a.clan is not null and a.clan = b.clan)
     and (select count(*) from public.clan_spende x where x.an = spende_erlaubt.an) < 6;
$$;
create or replace function public.spende_merken(von uuid, an uuid, typ text) returns void
language plpgsql security definer set search_path = public as $$
declare a public.spieler; b public.spieler;
begin
  if not public.spende_erlaubt(von, an) then return; end if;
  select * into a from public.spieler s where s.id = von; select * into b from public.spieler s where s.id = an;
  insert into public.clan_spende (von, an, typ) values (von, an, left(typ, 20));
  perform public.clan_info(a.clan, a.name || ' ⚔️→ ' || b.name);
end $$;
-- Was für `wer` angekommen ist: gibt die Krieger-Arten zurück und leert den Posteingang
create or replace function public.spenden_holen(wer uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare l jsonb;
begin
  with weg as (delete from public.clan_spende x where x.an = wer returning x.typ, x.id)
  select coalesce(jsonb_agg(w.typ order by w.id), '[]'::jsonb) into l from weg w;
  return l;
end $$;

-- ---------- Rechte ----------
revoke all on function public.merke_kampf(uuid, uuid, int, jsonb) from public, anon, authenticated;
revoke all on function public.clan_plus(uuid, int) from public, anon, authenticated;
revoke all on function public.clan_stand(uuid) from public, anon, authenticated;
revoke all on function public.spende_erlaubt(uuid, uuid) from public, anon, authenticated;
revoke all on function public.spende_merken(uuid, uuid, text) from public, anon, authenticated;
revoke all on function public.spenden_holen(uuid) from public, anon, authenticated;
revoke all on function public.rangliste() from public, anon;
revoke all on function public.clan_ziel() from public, anon;
revoke all on function public.clan_rangliste() from public, anon;
grant execute on function public.rangliste() to authenticated;
grant execute on function public.clan_ziel() to authenticated;
grant execute on function public.clan_rangliste() to authenticated;
do $$ begin
  grant execute on function public.merke_kampf(uuid, uuid, int, jsonb) to service_role;
  grant execute on function public.clan_plus(uuid, int) to service_role;
  grant execute on function public.clan_stand(uuid) to service_role;
  grant execute on function public.spende_erlaubt(uuid, uuid) to service_role;
  grant execute on function public.spende_merken(uuid, uuid, text) to service_role;
  grant execute on function public.spenden_holen(uuid) to service_role;
exception when undefined_object then null; end $$;
