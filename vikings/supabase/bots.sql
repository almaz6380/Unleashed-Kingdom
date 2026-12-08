-- Vikings – Ruhm für Siege gegen Computer-Dörfer (seit 9.12.). Einmal im Supabase-Projekt ausführen:
-- linke Leiste „SQL Editor“ → „New query“ → alles hier einfügen → „Run“. Darf mehrfach laufen. Braucht ueberfall.sql.
-- Regeln (Vorschlag, der User kann ändern): +10 Ruhm je Rune wie bei echten Überfällen, höchstens 10 gemeldete
-- Siege je Tag (sonst ließe sich Ruhm mit Bot-Kämpfen beliebig sammeln).

create table if not exists public.bot_sieg (
  id bigint generated always as identity primary key,
  spieler uuid not null references public.spieler(id) on delete cascade,
  bot int not null,
  runen int not null check (runen between 0 and 3),
  zeit timestamptz not null default now()
);
create index if not exists bot_sieg_spieler on public.bot_sieg (spieler, zeit);
alter table public.bot_sieg enable row level security;
revoke all on public.bot_sieg from anon, authenticated;

-- gibt den neuen Ruhm zurück (oder den alten, wenn heute schon 10 Siege gemeldet wurden)
create or replace function public.melde_bot_sieg(bot int, runen int)
returns int
language plpgsql security definer set search_path = public as $$
declare r int := greatest(0, least(3, runen)); n int; neu int;
begin
  if auth.uid() is null or not exists (select 1 from public.spieler s where s.id = auth.uid()) then raise exception 'unbekannter Spieler'; end if;
  select count(*) into n from public.bot_sieg b where b.spieler = auth.uid() and b.zeit > now() - interval '1 day';
  if n >= 10 or r = 0 then select s.ruhm into neu from public.spieler s where s.id = auth.uid(); return neu; end if;
  insert into public.bot_sieg (spieler, bot, runen) values (auth.uid(), bot, r);
  update public.spieler s set ruhm = s.ruhm + 10 * r where s.id = auth.uid() returning s.ruhm into neu;
  delete from public.bot_sieg b where b.zeit < now() - interval '7 days';
  return neu;
end $$;
revoke all on function public.melde_bot_sieg(int, int) from public, anon;
grant execute on function public.melde_bot_sieg(int, int) to authenticated;
