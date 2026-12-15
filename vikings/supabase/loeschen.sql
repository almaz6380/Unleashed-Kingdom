-- Konto löschen (seit 9.12., Pflicht für den App Store und Google Play): ein angemeldeter Spieler löscht sein Konto
-- samt allem, was dazugehört. Im Supabase SQL Editor ausführen (braucht ueberfall.sql; namen.sql und clans.sql sind
-- freiwillig). Darf mehrfach laufen.
-- Gelöscht werden: Spielstand (Tabelle spielstand), Spieler (Name, Ruhm, Dorf, Lager), Überfall-Berichte und Siege
-- gegen Computer-Dörfer (hängen am Spieler), Käufe im Shop (kauf.sql), eigene Clan-Nachrichten und Meldungen, Anmelde-Sperren zum Namen und das
-- Konto selbst (E-Mail, Passwort). Ist man der Letzte im Clan, verschwindet der Clan samt Chat (wie beim Verlassen).
create or replace function public.konto_loeschen() returns void
language plpgsql security definer set search_path = public as $$
declare ich uuid := auth.uid(); n text;
begin
  if ich is null then raise exception 'nicht angemeldet'; end if;
  select s.name into n from public.spieler s where s.id = ich;
  if to_regprocedure('public.clan_verlassen()') is not null then perform public.clan_verlassen(); end if;
  if to_regclass('public.clan_nachricht') is not null then delete from public.clan_nachricht m where m.von = ich; end if;
  if to_regclass('public.spielstand') is not null then execute 'delete from public.spielstand where nutzer = $1' using ich; end if;
  if to_regclass('public.kauf') is not null then execute 'delete from public.kauf where nutzer = $1' using ich; end if;   -- seit 15.12.
  if n is not null and to_regclass('public.anmelde_versuche') is not null then delete from public.anmelde_versuche a where a.name = lower(n); end if;
  delete from public.spieler s where s.id = ich;
  delete from auth.users u where u.id = ich;
end $$;
revoke all on function public.konto_loeschen() from public, anon;
grant execute on function public.konto_loeschen() to authenticated;
