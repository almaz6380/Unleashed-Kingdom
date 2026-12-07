-- Vikings – Überfälle auf andere Spieler (seit 6.12.). Einmal im Supabase-Projekt ausführen:
-- linke Leiste „SQL Editor“ → „New query“ → alles hier einfügen → „Run“. Darf mehrfach laufen.
-- Enthält keine Schlüssel. Regeln (Vorschläge, der User kann ändern): Beute höchstens 20 % des Lagers,
-- Schutz 8 Stunden nach einem Überfall mit Rune, Ruhm +10 je Rune für den Angreifer, −5 je Rune für das Opfer.
-- Achtung (seit 7.12.): supabase/clans.sql ändert gegner_suchen (keine Clan-Mitglieder). Wer diese Datei erneut ausführt,
-- führt danach auch clans.sql erneut aus.

-- Ein Wikinger je Konto: Name, Ruhm, sein Dorf (Gebäude und Stufen) und sein Lager
create table if not exists public.spieler (
  id uuid primary key default auth.uid() references auth.users on delete cascade,
  name text not null unique check (name ~ '^[A-Za-zÄÖÜäöüß0-9 _-]{3,16}$'),
  ruhm int not null default 0,
  dorf jsonb,
  lager jsonb,
  schutz_bis timestamptz not null default now(),
  gesperrt_bis timestamptz not null default now(),   -- solange greift gerade jemand an
  gesperrt_von uuid,
  geaendert timestamptz not null default now()
);
alter table public.spieler enable row level security;
drop policy if exists "spieler lesen" on public.spieler;
drop policy if exists "spieler anlegen" on public.spieler;
drop policy if exists "spieler aendern" on public.spieler;
create policy "spieler lesen" on public.spieler for select to authenticated using (true);
create policy "spieler anlegen" on public.spieler for insert to authenticated with check (id = auth.uid());
create policy "spieler aendern" on public.spieler for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
-- Ruhm und Schutz kann niemand selbst setzen, nur die Funktionen unten
revoke all on public.spieler from anon, authenticated;
grant select on public.spieler to authenticated;
grant insert (id, name, dorf, lager) on public.spieler to authenticated;
grant update (name, dorf, lager, geaendert) on public.spieler to authenticated;

-- Jeder Überfall: wer, wen, Ergebnis; die Startzahl und die Eingaben reichen, um den Kampf später nachzuspielen
create table if not exists public.ueberfall (
  id bigint generated always as identity primary key,
  angreifer uuid not null references public.spieler(id) on delete cascade,
  angreifer_name text not null,
  opfer uuid not null references public.spieler(id) on delete cascade,
  zeit timestamptz not null default now(),
  seed int not null,
  eingaben jsonb not null,
  runen int not null check (runen between 0 and 3),
  beute jsonb not null,
  ruhm int not null,
  gesehen boolean not null default false
);
alter table public.ueberfall enable row level security;
drop policy if exists "ueberfall lesen" on public.ueberfall;
drop policy if exists "ueberfall gesehen" on public.ueberfall;
create policy "ueberfall lesen" on public.ueberfall for select to authenticated using (angreifer = auth.uid() or opfer = auth.uid());
create policy "ueberfall gesehen" on public.ueberfall for update to authenticated using (opfer = auth.uid()) with check (opfer = auth.uid());
revoke all on public.ueberfall from anon, authenticated;
grant select on public.ueberfall to authenticated;
grant update (gesehen) on public.ueberfall to authenticated;

-- Gegner suchen: ein anderer Spieler mit ähnlichem Ruhm, ohne Schutz, gerade nicht angegriffen.
-- Er wird für 6 Minuten für alle anderen gesperrt.
create or replace function public.gegner_suchen(ausser uuid[] default '{}')
returns table (id uuid, name text, ruhm int, dorf jsonb, lager jsonb)
language plpgsql security definer set search_path = public as $$
declare ich public.spieler; g public.spieler;
begin
  select * into ich from public.spieler s where s.id = auth.uid();
  if ich.id is null then raise exception 'erst einen Namen wählen'; end if;
  select * into g from public.spieler s
   where s.id <> ich.id and s.dorf is not null and s.schutz_bis < now() and s.gesperrt_bis < now()
     and not (s.id = any(coalesce(ausser, '{}')))
   order by abs(s.ruhm - ich.ruhm) + random() * 200
   limit 1 for update skip locked;
  if g.id is null then return; end if;
  update public.spieler s set gesperrt_bis = now() + interval '6 minutes', gesperrt_von = ich.id where s.id = g.id;
  return query select g.id, g.name, g.ruhm, g.dorf, g.lager;
end $$;

-- Überfall melden: begrenzt die Beute, zieht sie dem Opfer ab, verteilt Ruhm, setzt Schutz, alles in einem Schritt.
-- Gibt die erlaubte Beute zurück.
create or replace function public.melde_ueberfall(opfer uuid, seed int, eingaben jsonb, runen int, beute jsonb)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare ich public.spieler; o public.spieler; k text; erlaubt jsonb := '{}'; n int; r int := greatest(0, least(3, runen));
begin
  select * into ich from public.spieler s where s.id = auth.uid();
  select * into o from public.spieler s where s.id = opfer for update;
  if ich.id is null or o.id is null then raise exception 'unbekannter Spieler'; end if;
  if o.gesperrt_von is distinct from ich.id or o.gesperrt_bis < now() - interval '5 minutes' then raise exception 'kein laufender Überfall'; end if;
  foreach k in array array['holz', 'lehm', 'eisen', 'gold'] loop
    n := least(greatest(coalesce((beute ->> k)::numeric, 0), 0), floor(coalesce((o.lager ->> k)::numeric, 0) * 0.2))::int;
    erlaubt := erlaubt || jsonb_build_object(k, n);
  end loop;
  update public.spieler s set
    lager = (select jsonb_object_agg(e.key, greatest(0, coalesce((o.lager ->> e.key)::numeric, 0) - (e.value)::numeric)) from jsonb_each_text(erlaubt) e) ,
    ruhm = greatest(0, s.ruhm - 5 * r),
    schutz_bis = case when r > 0 then now() + interval '8 hours' else s.schutz_bis end,
    gesperrt_bis = now(), gesperrt_von = null
  where s.id = o.id;
  update public.spieler s set ruhm = s.ruhm + 10 * r where s.id = ich.id;
  insert into public.ueberfall (angreifer, angreifer_name, opfer, seed, eingaben, runen, beute, ruhm)
    values (ich.id, ich.name, o.id, seed, eingaben, r, erlaubt, 10 * r);
  return erlaubt;
end $$;

revoke all on function public.gegner_suchen(uuid[]) from public, anon;
revoke all on function public.melde_ueberfall(uuid, int, jsonb, int, jsonb) from public, anon;
grant execute on function public.gegner_suchen(uuid[]) to authenticated;
grant execute on function public.melde_ueberfall(uuid, int, jsonb, int, jsonb) to authenticated;
