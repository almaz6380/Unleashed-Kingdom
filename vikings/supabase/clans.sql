-- Vikings – Clans mit Chat (seit 7.12., Wunsch des Users: „feste Sätze und freier Chat“).
-- Braucht vorher supabase/ueberfall.sql und supabase/namen.sql. Einmal im Supabase-Projekt ausführen:
-- linke Leiste „SQL Editor“ → „New query“ → alles hier einfügen → „Run“. Darf mehrfach laufen. Enthält keine Schlüssel.
-- Regeln (Vorschläge, der User kann ändern): höchstens 30 Mitglieder, jeder darf frei beitreten, der Anführer darf
-- hinauswerfen und Nachrichten löschen. Clan-Ruhm = Ruhm aller Mitglieder zusammen. Clan-Mitglieder überfallen sich
-- nicht gegenseitig. Chat: höchstens 200 Zeichen, Links, E-Mail-Adressen, Telefonnummern und Schimpfwörter werden auf
-- dem Server durch ★★★ ersetzt; höchstens eine Nachricht je 2 Sekunden und 20 je Minute; nach 30 Tagen gelöscht.
-- Zwei Meldungen verschiedener Spieler blenden eine Nachricht aus. Meldungen sieht nur der Betreiber
-- (Supabase → Table Editor → clan_meldung).

create table if not exists public.clan (
  id bigint generated always as identity primary key,
  name text not null check (name ~ '^[A-Za-zÄÖÜäöüß0-9 _-]{3,20}$'),
  zeichen text not null default '🐺',
  anfuehrer uuid references public.spieler(id) on delete set null,
  erstellt timestamptz not null default now()
);
create unique index if not exists clan_name_klein on public.clan (lower(name));
alter table public.clan enable row level security;
drop policy if exists "clan lesen" on public.clan;
create policy "clan lesen" on public.clan for select to authenticated using (true);
revoke all on public.clan from anon, authenticated;
grant select on public.clan to authenticated;

-- Mitgliedschaft steht beim Spieler; ändern nur über die Funktionen unten (Spalten-Rechte aus ueberfall.sql)
alter table public.spieler add column if not exists clan bigint references public.clan(id) on delete set null;
alter table public.spieler add column if not exists clan_seit timestamptz;

create table if not exists public.clan_nachricht (
  id bigint generated always as identity primary key,
  clan bigint not null references public.clan(id) on delete cascade,
  von uuid references public.spieler(id) on delete set null,
  von_name text not null,
  zeit timestamptz not null default now(),
  art text not null check (art in ('text', 'satz', 'info')),
  inhalt text not null check (length(inhalt) <= 200),
  versteckt boolean not null default false
);
create index if not exists clan_nachricht_clan on public.clan_nachricht (clan, id);
create index if not exists clan_nachricht_von on public.clan_nachricht (von, zeit);
alter table public.clan_nachricht enable row level security;
drop policy if exists "nachricht lesen" on public.clan_nachricht;
create policy "nachricht lesen" on public.clan_nachricht for select to authenticated
  using (not versteckt and clan = (select s.clan from public.spieler s where s.id = auth.uid()));
revoke all on public.clan_nachricht from anon, authenticated;
grant select on public.clan_nachricht to authenticated;

create table if not exists public.clan_meldung (
  id bigint generated always as identity primary key,
  nachricht bigint not null references public.clan_nachricht(id) on delete cascade,
  melder uuid not null references public.spieler(id) on delete cascade,
  grund text not null,
  inhalt text not null,          -- Kopie: so bleibt die Nachricht für den Betreiber lesbar
  von_name text not null,
  zeit timestamptz not null default now(),
  unique (nachricht, melder)
);
alter table public.clan_meldung enable row level security;
revoke all on public.clan_meldung from anon, authenticated;   -- nur der Betreiber im Supabase-Dashboard

-- ---------- Hilfen ----------
-- Text säubern: Links, E-Mails, Telefonnummern und Schimpfwörter (Wortanfang, Groß/klein egal) → ★★★
create or replace function public.sauber(t text) returns text
language plpgsql immutable set search_path = public as $$
declare w text; x text := regexp_replace(coalesce(t, ''), '\s+', ' ', 'g');
begin
  x := regexp_replace(x, '(https?://|www\.)\S*', '★★★', 'gi');
  x := regexp_replace(x, '\S+@\S+', '★★★', 'g');
  x := regexp_replace(x, '\S+\.(com|de|at|ch|net|org|io|gg|ly|me|tv|xyz|ru|info|app)\M\S*', '★★★', 'gi');
  x := regexp_replace(x, '\+?(\d[ /().-]{0,2}){7,}\d', '★★★', 'g');   -- 8 Ziffern und mehr: Telefonnummer
  foreach w in array array[
    'arsch', 'fick', 'fotze', 'hure', 'hurens', 'wichs', 'wixx', 'wix', 'schlampe', 'nutte', 'missgeburt', 'spast', 'spasti',
    'behindi', 'mongo', 'schwuchtel', 'kanake', 'neger', 'nigg', 'hitler', 'nazi', 'heil hitler', 'sieg heil', 'kinderf',
    'pädo', 'paedo', 'vergewalt', 'bitch', 'fuck', 'fck', 'shit', 'cunt', 'pussy', 'whore', 'slut', 'faggot', 'fag',
    'retard', 'asshole', 'motherf', 'penis', 'vagina', 'porno', 'porn', 'sex', 'titten', 'muschi', 'schwanzlutsch',
    'kys', 'kill yourself', 'bring dich um', 'verreck', 'krepier', 'hurensohn', 'bastard', 'drecksau', 'scheiß', 'scheiss', 'kacke']
  loop
    x := regexp_replace(x, '\m' || w || '\w*', '★★★', 'gi');
  end loop;
  return btrim(x);
end $$;

-- Anführer eines Clans: der eingetragene, sonst (Konto gelöscht) das älteste Mitglied
create or replace function public.clan_fuehrer(c bigint) returns uuid
language sql stable security definer set search_path = public as $$
  select coalesce((select k.anfuehrer from public.clan k where k.id = c and exists (select 1 from public.spieler s where s.id = k.anfuehrer and s.clan = c)),
                  (select s.id from public.spieler s where s.clan = c order by s.clan_seit nulls last, s.id limit 1));
$$;

create or replace function public.clan_info(c bigint, t text) returns void
language sql security definer set search_path = public as $$
  insert into public.clan_nachricht (clan, von, von_name, art, inhalt) values (c, null, '', 'info', left(t, 200));
$$;

-- ---------- Funktionen für das Spiel ----------
-- Eigener Clan mit Mitgliedern, oder null
create or replace function public.mein_clan() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare ich public.spieler; k public.clan; f uuid;
begin
  select * into ich from public.spieler s where s.id = auth.uid();
  if ich.id is null or ich.clan is null then return null; end if;
  select * into k from public.clan c where c.id = ich.clan;
  f := public.clan_fuehrer(k.id);
  return jsonb_build_object('id', k.id, 'name', k.name, 'zeichen', k.zeichen, 'anfuehrer', f, 'ich', ich.id,
    'mitglieder', (select jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name, 'ruhm', s.ruhm, 'seit', s.clan_seit) order by s.ruhm desc, s.name)
                   from public.spieler s where s.clan = k.id));
end $$;

-- Clans zum Beitreten: die stärksten zuerst, mit Suche im Namen
create or replace function public.clan_liste(suche text default '')
returns table (id bigint, name text, zeichen text, mitglieder int, ruhm int)
language sql stable security definer set search_path = public as $$
  select c.id, c.name, c.zeichen, count(s.id)::int, coalesce(sum(s.ruhm), 0)::int
    from public.clan c left join public.spieler s on s.clan = c.id
   where coalesce(suche, '') = '' or c.name ilike '%' || replace(replace(suche, '%', ''), '_', '') || '%'
   group by c.id having count(s.id) > 0
   order by coalesce(sum(s.ruhm), 0) desc, count(s.id) desc, c.id
   limit 30;
$$;

create or replace function public.clan_gruenden(n text, z text) returns bigint
language plpgsql security definer set search_path = public as $$
declare ich public.spieler; neu bigint; nn text := btrim(regexp_replace(coalesce(n, ''), '\s+', ' ', 'g'));
begin
  select * into ich from public.spieler s where s.id = auth.uid() for update;
  if ich.id is null then raise exception 'erst einen Namen wählen'; end if;
  if ich.clan is not null then raise exception 'schon in einem Clan'; end if;
  if nn !~ '^[A-Za-zÄÖÜäöüß0-9 _-]{3,20}$' then raise exception 'Clan-Name ungültig'; end if;
  if public.sauber(nn) <> nn then raise exception 'Clan-Name nicht erlaubt'; end if;
  if exists (select 1 from public.clan c where lower(c.name) = lower(nn)) then raise exception 'Clan-Name vergeben'; end if;
  if z is null or z not in ('🐺', '🦅', '🐻', '🐉', '⚓', '🪓', '🛡️', '🔥', '🐗', '🌊') then z := '🐺'; end if;
  insert into public.clan (name, zeichen, anfuehrer) values (nn, z, ich.id) returning id into neu;
  update public.spieler s set clan = neu, clan_seit = now() where s.id = ich.id;
  perform public.clan_info(neu, ich.name || ' hat den Clan gegründet.');
  return neu;
end $$;

create or replace function public.clan_beitreten(c bigint) returns void
language plpgsql security definer set search_path = public as $$
declare ich public.spieler; k public.clan;
begin
  select * into ich from public.spieler s where s.id = auth.uid() for update;
  if ich.id is null then raise exception 'erst einen Namen wählen'; end if;
  if ich.clan is not null then raise exception 'schon in einem Clan'; end if;
  select * into k from public.clan x where x.id = c for update;
  if k.id is null then raise exception 'Clan gibt es nicht mehr'; end if;
  if (select count(*) from public.spieler s where s.clan = k.id) >= 30 then raise exception 'Clan ist voll'; end if;
  update public.spieler s set clan = k.id, clan_seit = now() where s.id = ich.id;
  perform public.clan_info(k.id, ich.name || ' ist dem Clan beigetreten.');
end $$;

create or replace function public.clan_verlassen() returns void
language plpgsql security definer set search_path = public as $$
declare ich public.spieler; f uuid; rest int;
begin
  select * into ich from public.spieler s where s.id = auth.uid() for update;
  if ich.id is null or ich.clan is null then return; end if;
  perform 1 from public.clan c where c.id = ich.clan for update;
  f := public.clan_fuehrer(ich.clan);
  update public.spieler s set clan = null, clan_seit = null where s.id = ich.id;
  select count(*) into rest from public.spieler s where s.clan = ich.clan;
  if rest = 0 then delete from public.clan c where c.id = ich.clan; return; end if;   -- letzter geht: Clan samt Chat weg
  perform public.clan_info(ich.clan, ich.name || ' hat den Clan verlassen.');
  if f = ich.id then
    update public.clan c set anfuehrer = (select s.id from public.spieler s where s.clan = ich.clan order by s.clan_seit, s.id limit 1) where c.id = ich.clan
      returning anfuehrer into f;
    perform public.clan_info(ich.clan, (select s.name from public.spieler s where s.id = f) || ' ist jetzt Anführer.');
  end if;
end $$;

create or replace function public.clan_rauswerfen(wer uuid) returns void
language plpgsql security definer set search_path = public as $$
declare ich public.spieler; o public.spieler;
begin
  select * into ich from public.spieler s where s.id = auth.uid();
  if ich.clan is null or public.clan_fuehrer(ich.clan) is distinct from ich.id then raise exception 'nur der Anführer'; end if;
  select * into o from public.spieler s where s.id = wer for update;
  if o.id is null or o.clan is distinct from ich.clan or o.id = ich.id then raise exception 'nicht in deinem Clan'; end if;
  update public.spieler s set clan = null, clan_seit = null where s.id = o.id;
  perform public.clan_info(ich.clan, o.name || ' wurde aus dem Clan geworfen.');
end $$;

-- Nachricht schicken: art 'text' (frei, wird gesäubert) oder 'satz' (Nummer eines festen Satzes im Spiel, 0–29)
create or replace function public.clan_senden(art text, inhalt text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare ich public.spieler; t text; neu public.clan_nachricht;
begin
  select * into ich from public.spieler s where s.id = auth.uid();
  if ich.clan is null then raise exception 'in keinem Clan'; end if;
  if art = 'satz' then
    if inhalt !~ '^[0-9]{1,2}$' or inhalt::int > 29 then raise exception 'unbekannter Satz'; end if;
    t := inhalt;
  elsif art = 'text' then
    t := public.sauber(left(coalesce(inhalt, ''), 200));
    if t = '' then raise exception 'leere Nachricht'; end if;
  else raise exception 'unbekannte Art'; end if;
  if exists (select 1 from public.clan_nachricht m where m.von = ich.id and m.zeit > now() - interval '2 seconds')
     or (select count(*) from public.clan_nachricht m where m.von = ich.id and m.zeit > now() - interval '1 minute') >= 20 then
    raise exception 'zu schnell';
  end if;
  delete from public.clan_nachricht m where m.clan = ich.clan and m.zeit < now() - interval '30 days';
  insert into public.clan_nachricht (clan, von, von_name, art, inhalt) values (ich.clan, ich.id, ich.name, art, t) returning * into neu;
  return jsonb_build_object('id', neu.id, 'von', neu.von, 'von_name', neu.von_name, 'zeit', neu.zeit, 'art', neu.art, 'inhalt', neu.inhalt);
end $$;

-- Melden: zwei Meldungen verschiedener Spieler blenden die Nachricht aus
create or replace function public.clan_melden(nachricht bigint, grund text) returns void
language plpgsql security definer set search_path = public as $$
declare ich public.spieler; m public.clan_nachricht;
begin
  select * into ich from public.spieler s where s.id = auth.uid();
  select * into m from public.clan_nachricht x where x.id = nachricht for update;
  if m.id is null or m.clan is distinct from ich.clan or m.von = ich.id or m.art = 'info' then raise exception 'nicht meldbar'; end if;
  insert into public.clan_meldung (nachricht, melder, grund, inhalt, von_name)
    values (m.id, ich.id, left(coalesce(grund, ''), 40), m.inhalt, m.von_name) on conflict do nothing;
  if (select count(*) from public.clan_meldung x where x.nachricht = m.id) >= 2 then
    update public.clan_nachricht x set versteckt = true where x.id = m.id;
  end if;
end $$;

-- Der Anführer löscht eine Nachricht (bleibt für Meldungen gespeichert, ist aber für alle ausgeblendet)
create or replace function public.clan_loeschen(nachricht bigint) returns void
language plpgsql security definer set search_path = public as $$
declare ich public.spieler;
begin
  select * into ich from public.spieler s where s.id = auth.uid();
  if ich.clan is null or public.clan_fuehrer(ich.clan) is distinct from ich.id then raise exception 'nur der Anführer'; end if;
  update public.clan_nachricht x set versteckt = true where x.id = nachricht and x.clan = ich.clan;
end $$;

-- Gegner suchen wie in ueberfall.sql, aber nie jemanden aus dem eigenen Clan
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
     and (ich.clan is null or s.clan is distinct from ich.clan)
   order by abs(s.ruhm - ich.ruhm) + random() * 200
   limit 1 for update skip locked;
  if g.id is null then return; end if;
  update public.spieler s set gesperrt_bis = now() + interval '6 minutes', gesperrt_von = ich.id where s.id = g.id;
  return query select g.id, g.name, g.ruhm, g.dorf, g.lager;
end $$;

revoke all on function public.sauber(text) from public, anon, authenticated;
revoke all on function public.clan_fuehrer(bigint) from public, anon, authenticated;
revoke all on function public.clan_info(bigint, text) from public, anon, authenticated;
revoke all on function public.mein_clan() from public, anon;
revoke all on function public.clan_liste(text) from public, anon;
revoke all on function public.clan_gruenden(text, text) from public, anon;
revoke all on function public.clan_beitreten(bigint) from public, anon;
revoke all on function public.clan_verlassen() from public, anon;
revoke all on function public.clan_rauswerfen(uuid) from public, anon;
revoke all on function public.clan_senden(text, text) from public, anon;
revoke all on function public.clan_melden(bigint, text) from public, anon;
revoke all on function public.clan_loeschen(bigint) from public, anon;
revoke all on function public.gegner_suchen(uuid[]) from public, anon;
grant execute on function public.mein_clan() to authenticated;
grant execute on function public.clan_liste(text) to authenticated;
grant execute on function public.clan_gruenden(text, text) to authenticated;
grant execute on function public.clan_beitreten(bigint) to authenticated;
grant execute on function public.clan_verlassen() to authenticated;
grant execute on function public.clan_rauswerfen(uuid) to authenticated;
grant execute on function public.clan_senden(text, text) to authenticated;
grant execute on function public.clan_melden(bigint, text) to authenticated;
grant execute on function public.clan_loeschen(bigint) to authenticated;
grant execute on function public.gegner_suchen(uuid[]) to authenticated;
