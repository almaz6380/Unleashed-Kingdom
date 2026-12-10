#!/bin/bash
# Prüft die Supabase-Dateien (supabase/*.sql) an einem echten Postgres 16 im Container (seit 7.12.).
# Supabase wird nur grob nachgebaut: Rollen anon/authenticated, auth.users, auth.uid() aus einer Einstellung.
# Aufruf (als root):  bash vikings/tests/datenbank.test.sh
set -u
cd "$(dirname "$0")/.."
pg_ctlcluster 16 main start 2>/dev/null
P="su postgres -c"
$P "dropdb --if-exists vk_test" && $P "createdb -T template0 -E UTF8 --locale=C.UTF-8 vk_test" || exit 1
SQL=$(mktemp); chmod 644 "$SQL"
q() { printf '%s\n' "$1" > "$SQL"; $P "psql -X -q -t -A -v ON_ERROR_STOP=1 -d vk_test -f $SQL" 2>&1; }
fehler=0
ok() { if [ "$1" = "$2" ]; then echo "  ✓ $3"; else echo "  ✗ $3 (erwartet: $2, bekommen: $1)"; fehler=$((fehler+1)); fi; }
# als Spieler: q als angemeldeter Nutzer mit der id $1
als() { q "set role authenticated; set request.jwt.claim.sub = '$1'; $2"; }

q "
do \$\$ begin create role anon nologin; exception when duplicate_object then null; end \$\$;
do \$\$ begin create role authenticated nologin; exception when duplicate_object then null; end \$\$;
do \$\$ begin create role service_role nologin; exception when duplicate_object then null; end \$\$;
create schema auth; create schema extensions; create extension pgcrypto schema extensions;
create table auth.users (id uuid primary key, email text, encrypted_password text, raw_user_meta_data jsonb);
create table public.spielstand (nutzer uuid primary key references auth.users on delete cascade, daten jsonb, geaendert timestamptz default now());
create function auth.uid() returns uuid language sql stable as \$f\$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid \$f\$;
grant usage on schema auth, public to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;" >/dev/null
for f in ueberfall namen clans clans bots bots loeschen loeschen pruefung pruefung; do   # clans, bots, loeschen und pruefung zweimal: darf mehrfach laufen
  cp "supabase/$f.sql" "$SQL"; out=$($P "psql -X -q -v ON_ERROR_STOP=1 -d vk_test -f $SQL" 2>&1) || { echo "  ✗ supabase/$f.sql: $out"; exit 1; }
done
echo "  ✓ ueberfall.sql, namen.sql, clans.sql, bots.sql, loeschen.sql und pruefung.sql (zweimal) laufen ohne Fehler"

A=00000000-0000-0000-0000-00000000000a; B=00000000-0000-0000-0000-00000000000b; C=00000000-0000-0000-0000-00000000000c
q "insert into auth.users (id, email, raw_user_meta_data) values
  ('$A', 'a@x.de', '{\"name\":\"Ragnar\"}'), ('$B', 'b@x.de', '{\"name\":\"Astrid\"}'), ('$C', 'c@x.de', '{\"name\":\"Bjorn\"}');
  update public.spieler set dorf = '{}', lager = '{\"gold\":100}';" >/dev/null

echo "Siege gegen Computer-Dörfer (bots.sql)"
R0=$(als $C "select ruhm from public.spieler where id = '$C'")
ok "$(als $C "select public.melde_bot_sieg(7, 2)")" "$((R0 + 20))" "Sieg mit 2 Runen gegen einen Bot: +20 Ruhm"
ok "$(als $C "select public.melde_bot_sieg(7, 9)")" "$((R0 + 50))" "mehr als 3 Runen zählen als 3"
for i in 1 2 3 4 5 6 7 8; do als $C "select public.melde_bot_sieg(7, 1)" >/dev/null; done
ok "$(als $C "select public.melde_bot_sieg(7, 3)")" "$((R0 + 130))" "nach 10 Siegen am Tag gibt es keinen Ruhm mehr"
ok "$(q "set role anon; select public.melde_bot_sieg(1, 3)" | grep -c 'denied')" "1" "ohne Anmeldung gesperrt"
ok "$(als $C "select count(*) from public.bot_sieg" | grep -c 'denied')" "1" "die Liste der Siege kann niemand lesen"
q "update public.spieler set ruhm = 0 where id = '$C'; delete from public.bot_sieg;" >/dev/null

echo "Gründen und Beitreten"
ok "$(als $A "select public.mein_clan() is null")" "t" "ohne Clan: mein_clan ist leer"
ok "$(als $A "select public.clan_gruenden('Fuck Clan', '🐺')" | grep -c 'nicht erlaubt')" "1" "Schimpfwort im Clan-Namen wird abgelehnt"
ok "$(als $A "select public.clan_gruenden('X', '🐺')" | grep -c 'ungültig')" "1" "zu kurzer Clan-Name wird abgelehnt"
CL=$(als $A "select public.clan_gruenden('Die Wölfe', '🐻')")
ok "$(als $A "select public.mein_clan()->>'name' || (public.mein_clan()->>'zeichen')")" "Die Wölfe🐻" "Ragnar gründet „Die Wölfe“"
ok "$(als $B "select public.clan_gruenden('die wölfe', '🐺')" | grep -c 'vergeben')" "1" "gleicher Name (andere Schreibung) ist vergeben"
ok "$(als $A "select public.clan_gruenden('Noch einer', '🐺')" | grep -c 'schon')" "1" "zweiter Clan geht nicht"
ok "$(als $B "select name || mitglieder from public.clan_liste('wölf')")" "Die Wölfe1" "Astrid findet den Clan mit der Suche"
als $B "select public.clan_beitreten($CL)" >/dev/null
ok "$(als $A "select jsonb_array_length(public.mein_clan()->'mitglieder')")" "2" "Astrid tritt bei, jetzt 2 Mitglieder"
ok "$(als $B "update public.spieler set clan = null where id = '$B'" | grep -c 'denied')" "1" "den Clan direkt umschreiben ist verboten"

echo "Chat"
als $A "select public.clan_senden('text', 'Hallo Astrid, schau auf www.beispiel.de oder ruf an: 0664 123 45 67, du Arschloch')" >/dev/null
T=$(als $B "select inhalt from public.clan_nachricht where art = 'text' order by id desc limit 1")
ok "$(echo "$T" | grep -c 'beispiel\|0664\|Arschloch')" "0" "Link, Nummer und Schimpfwort ersetzt: „$T“"
ok "$(als $A "select public.clan_senden('text', 'gleich nochmal')" | grep -c 'zu schnell')" "1" "zweite Nachricht innerhalb von 2 Sekunden: zu schnell"
als $B "select public.clan_senden('satz', '3')" >/dev/null
ok "$(als $A "select inhalt from public.clan_nachricht where art = 'satz'")" "3" "fester Satz Nummer 3"
ok "$(als $B "select public.clan_senden('satz', '99')" | grep -c 'unbekannt')" "1" "unbekannter Satz wird abgelehnt"
ok "$(als $C "select count(*) from public.clan_nachricht")" "0" "Bjorn (ohne Clan) sieht keine Nachrichten"
ok "$(als $C "select public.clan_senden('text', 'hi')" | grep -c 'keinem Clan')" "1" "Bjorn kann nicht schreiben"
ok "$(als $B "insert into public.clan_nachricht (clan, von, von_name, art, inhalt) values ($CL, '$B', 'Astrid', 'text', 'x')" | grep -c 'denied')" "1" "am Filter vorbei direkt schreiben ist verboten"
sleep 2.1; ok "$(als $A "select public.clan_senden('text', 'Morgen 10 Uhr Raubzug, 500 Gold und 1000 Holz!')" | grep -c 'Raubzug, 500 Gold und 1000 Holz')" "1" "normale Zahlen und Wörter bleiben stehen"

echo "Melden, Löschen, Rauswerfen"
M=$(als $A "select id from public.clan_nachricht where art = 'text' order by id limit 1")
als $C "select public.clan_beitreten($CL)" >/dev/null
als $B "select public.clan_melden($M, 'Beleidigung')" >/dev/null
ok "$(als $B "select count(*) from public.clan_nachricht where id = $M")" "1" "eine Meldung: Nachricht bleibt"
als $C "select public.clan_melden($M, 'Beleidigung')" >/dev/null
ok "$(als $B "select count(*) from public.clan_nachricht where id = $M")" "0" "zwei Meldungen: Nachricht ausgeblendet"
ok "$(q "select count(*) || ' ' || min(von_name) from public.clan_meldung")" "2 Ragnar" "Meldungen liegen für den Betreiber bereit"
ok "$(als $B "select count(*) from public.clan_meldung" | grep -c 'denied')" "1" "Spieler können die Meldungen nicht lesen"
S=$(als $B "select id from public.clan_nachricht where art = 'satz'")
ok "$(als $B "select public.clan_loeschen($S)" | grep -c 'Anführer')" "1" "nur der Anführer löscht"
als $A "select public.clan_loeschen($S)" >/dev/null
ok "$(als $B "select count(*) from public.clan_nachricht where id = $S")" "0" "Anführer löscht eine Nachricht"
ok "$(als $B "select public.clan_rauswerfen('$C')" | grep -c 'Anführer')" "1" "nur der Anführer wirft raus"
als $A "select public.clan_rauswerfen('$C')" >/dev/null
ok "$(als $C "select public.mein_clan() is null")" "t" "Ragnar wirft Bjorn raus"

echo "Überfälle und Verlassen"
ok "$(als $A "select count(*) from public.gegner_suchen('{$C}')")" "0" "Clan-Mitglieder werden nicht als Gegner gefunden (ohne Bjorn bliebe nur Astrid aus dem eigenen Clan)"
q "update public.spieler set gesperrt_bis = now(), gesperrt_von = null" >/dev/null
als $C "select public.clan_gruenden('Raben', '🦅')" >/dev/null
ok "$(als $A "select name from public.gegner_suchen('{}')")" "Bjorn" "Spieler anderer Clans schon"
echo "Schutz vor Schummeln (pruefung.sql)"
ok "$(q "select ziel_abbild->'lager'->>'gold' from public.spieler where id = '$C'")" "100" "beim Sperren wird Bjorns Dorf und Lager festgehalten"
q "update public.spieler set lager = '{\"gold\":1000}' where id = '$C'" >/dev/null
ok "$(als $A "select public.melde_ueberfall('$C', 1, '[]', 3, '{\"gold\":999}')" | grep -c 'denied')" "1" "das Handy darf Runen und Beute nicht mehr selbst melden"
ok "$(als $A "select public.melde_ueberfall_geprueft('$A', '$C', 1, '[]', 3, '{\"gold\":999}')" | grep -c 'denied')" "1" "das nachgerechnete Melden darf nur der Server"
RA=$(q "select ruhm from public.spieler where id = '$A'")
ok "$(q "set role service_role; select public.melde_ueberfall_geprueft('$A', '$C', 1, '[]', 2, '{\"gold\":999}')")" '{"beute": {"gold": 20, "holz": 0, "lehm": 0, "eisen": 0}, "runen": 2}' "der Server meldet 2 Runen: Beute höchstens 20 % des festgehaltenen Lagers"
ok "$(q "select (lager->>'gold') || ' ' || (ziel_abbild is null) || ' ' || (schutz_bis > now()) from public.spieler where id = '$C'")" "980 true true" "Bjorn verliert 20 Gold, Abbild gelöscht, 8 h Schutz"
ok "$(q "select ruhm from public.spieler where id = '$A'")" "$((RA + 20))" "Ragnar bekommt 20 Ruhm"
ok "$(q "set role service_role; select public.melde_ueberfall_geprueft('$A', '$C', 1, '[]', 2, '{}')" | grep -c 'kein laufender')" "1" "derselbe Überfall zählt nur einmal"
als $A "select public.clan_verlassen()" >/dev/null
ok "$(als $B "select (public.mein_clan()->>'anfuehrer') = '$B'")" "t" "Anführer geht: Astrid wird Anführerin"
ok "$(als $B "select count(*) from public.clan_nachricht where art = 'info' and inhalt like '%Anführer%'")" "1" "Hinweis im Chat"
als $B "select public.clan_verlassen()" >/dev/null
ok "$(q "select count(*) from public.clan where id = $CL")" "0" "die Letzte geht: Clan samt Chat gelöscht"
ok "$(q "select count(*) from public.clan_nachricht where clan = $CL")" "0" "keine Nachrichten übrig"

echo "Konto löschen (loeschen.sql)"
q "insert into public.spielstand (nutzer, daten) values ('$C', '{}'), ('$A', '{}')" >/dev/null
als $C "select public.clan_senden('text', 'Hallo')" >/dev/null
ok "$(q "set role anon; select public.konto_loeschen()" | grep -c 'denied')" "1" "ohne Anmeldung gesperrt"
CC=$(q "select clan from public.spieler where id = '$C'")
als $C "select public.konto_loeschen()" >/dev/null
ok "$(q "select (select count(*) from auth.users where id = '$C') + (select count(*) from public.spieler where id = '$C') + (select count(*) from public.spielstand where nutzer = '$C') + (select count(*) from public.bot_sieg where spieler = '$C') + (select count(*) from public.clan_nachricht where von = '$C')")" "0" "Bjorn löscht sein Konto: Konto, Spieler, Spielstand, Siege und Nachrichten weg"
ok "$(q "select count(*) from public.clan where id = $CC")" "0" "er war allein im Clan: Clan samt Chat weg"
ok "$(q "select count(*) from auth.users")$(q "select count(*) from public.spielstand")" "21" "die anderen Konten und Spielstände bleiben"
ok "$(als $A "select name from public.gegner_suchen('{}')" | grep -c Bjorn)" "0" "Bjorn wird nicht mehr als Gegner gefunden"
ok "$(q "select public.name_frei('Bjorn')")" "t" "der Name ist wieder frei"

rm -f "$SQL"
[ $fehler -eq 0 ] && echo "Alles grün" || { echo "$fehler Prüfung(en) fehlgeschlagen"; exit 1; }
