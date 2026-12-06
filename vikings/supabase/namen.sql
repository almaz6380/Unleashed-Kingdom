-- Vikings – Wikinger-Name schon beim Registrieren, Anmelden mit Name oder E-Mail (seit 6.12.).
-- Braucht vorher supabase/ueberfall.sql. Einmal im SQL Editor ausführen, darf mehrfach laufen. Enthält keine Schlüssel.

-- Namen ohne Rücksicht auf Groß- und Kleinschreibung eindeutig („Ragnar“ und „ragnar“ gehen nicht beide)
create unique index if not exists spieler_name_klein on public.spieler (lower(name));

-- Ist der Name frei? (auch vor dem Anmelden aufrufbar)
create or replace function public.name_frei(n text) returns boolean
language sql stable security definer set search_path = public as $$
  select n ~ '^[A-Za-zÄÖÜäöüß0-9 _-]{3,16}$' and not exists (select 1 from public.spieler s where lower(s.name) = lower(n));
$$;

-- Beim Registrieren schickt das Spiel den Namen mit; hier wird daraus der Wikinger. Ist der Name vergeben,
-- scheitert das Registrieren (das Spiel prüft vorher mit name_frei und sagt es freundlich).
create or replace function public.neuer_nutzer() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(new.raw_user_meta_data ->> 'name', '') <> '' then
    insert into public.spieler (id, name) values (new.id, new.raw_user_meta_data ->> 'name');
  end if;
  return new;
end $$;
drop trigger if exists vikings_neuer_nutzer on auth.users;
create trigger vikings_neuer_nutzer after insert on auth.users for each row execute function public.neuer_nutzer();

-- Anmelden mit Name: gibt die E-Mail nur heraus, wenn das Passwort stimmt (sonst null).
-- Nach 5 falschen Versuchen ist der Name 15 Minuten gesperrt.
create table if not exists public.anmelde_versuche (name text primary key, fehler int not null default 0, seit timestamptz not null default now());
alter table public.anmelde_versuche enable row level security;
revoke all on public.anmelde_versuche from anon, authenticated;

create or replace function public.email_fuer_name(n text, passwort text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare u record; v public.anmelde_versuche;
begin
  select * into v from public.anmelde_versuche a where a.name = lower(n);
  if v.name is not null and v.fehler >= 5 and v.seit > now() - interval '15 minutes' then raise exception 'zu viele Versuche'; end if;
  select a.email, a.encrypted_password into u from auth.users a join public.spieler s on s.id = a.id where lower(s.name) = lower(n);
  if u.email is not null and u.encrypted_password is not null and u.encrypted_password <> ''
     and u.encrypted_password = crypt(passwort, u.encrypted_password) then
    delete from public.anmelde_versuche a where a.name = lower(n);
    return u.email;
  end if;
  insert into public.anmelde_versuche as a (name, fehler, seit) values (lower(n), 1, now())
    on conflict (name) do update set
      fehler = case when a.seit < now() - interval '15 minutes' then 1 else a.fehler + 1 end,
      seit = case when a.seit < now() - interval '15 minutes' then now() else a.seit end;
  return null;
end $$;

revoke all on function public.name_frei(text) from public;
revoke all on function public.email_fuer_name(text, text) from public;
revoke all on function public.neuer_nutzer() from public, anon, authenticated;
grant execute on function public.name_frei(text) to anon, authenticated;
grant execute on function public.email_fuer_name(text, text) to anon, authenticated;
