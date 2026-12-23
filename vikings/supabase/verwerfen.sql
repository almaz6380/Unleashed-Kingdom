-- Vikings – „E-Mail war falsch“ (seit 23.12.): ein noch nie bestätigtes Konto wieder verwerfen, damit der Wikinger-Name frei wird.
-- Braucht vorher ueberfall.sql und namen.sql. Einmal im SQL Editor ausführen, darf mehrfach laufen. Enthält keine Schlüssel.
-- Geht nur mit richtigem Passwort (nach 5 falschen Versuchen 15 Minuten Pause, wie beim Anmelden) und nie bei bestätigten Konten.
-- Antwort: 'ok' (gelöscht), 'falsch' (Name oder Passwort stimmt nicht), 'bestaetigt' (Konto ist schon bestätigt, nichts gelöscht).
create or replace function public.konto_verwerfen(n text, passwort text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare wer uuid;
begin
  if public.email_fuer_name(n, passwort) is null then return 'falsch'; end if;
  select s.id into wer from public.spieler s where lower(s.name) = lower(n);
  perform 1 from auth.users u where u.id = wer and u.email_confirmed_at is null for update;   -- sperrt: gleichzeitiges Bestätigen wartet
  if not found then return 'bestaetigt'; end if;
  delete from public.spieler s where s.id = wer;
  delete from auth.users u where u.id = wer;
  return 'ok';
end $$;
revoke all on function public.konto_verwerfen(text, text) from public;
grant execute on function public.konto_verwerfen(text, text) to anon, authenticated;
