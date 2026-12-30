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
do \$\$ begin create role service_role nologin; exception when duplicate_object then null; end \$\$; alter role service_role bypassrls;   -- wie bei Supabase
create schema auth; create schema extensions; create extension pgcrypto schema extensions;
create table auth.users (id uuid primary key, email text, encrypted_password text, raw_user_meta_data jsonb, email_confirmed_at timestamptz);
create table public.spielstand (nutzer uuid primary key references auth.users on delete cascade, daten jsonb, geaendert timestamptz default now());
create function auth.uid() returns uuid language sql stable as \$f\$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid \$f\$;
grant usage on schema auth, public to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
alter table public.spielstand enable row level security;   -- so wie am 6.12. im echten Projekt eingerichtet
create policy \"eigenen lesen\" on public.spielstand for select to authenticated using (nutzer = auth.uid());
create policy \"eigenen anlegen\" on public.spielstand for insert to authenticated with check (nutzer = auth.uid());
create policy \"eigenen aendern\" on public.spielstand for update to authenticated using (nutzer = auth.uid());
grant select, insert, update on public.spielstand to authenticated; grant all on all tables in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;" >/dev/null
for f in ueberfall namen clans clans bots bots server server etappen etappen wettstreit wettstreit kauf kauf loeschen loeschen verwerfen verwerfen; do   # clans, bots, loeschen und server zweimal: darf mehrfach laufen
  cp "supabase/$f.sql" "$SQL"; out=$($P "psql -X -q -v ON_ERROR_STOP=1 -d vk_test -f $SQL" 2>&1) || { echo "  ✗ supabase/$f.sql: $out"; exit 1; }
done
echo "  ✓ ueberfall.sql, namen.sql, clans.sql, bots.sql, server.sql, kauf.sql, loeschen.sql und verwerfen.sql (zweimal) laufen ohne Fehler"

A=00000000-0000-0000-0000-00000000000a; B=00000000-0000-0000-0000-00000000000b; C=00000000-0000-0000-0000-00000000000c
q "insert into auth.users (id, email, raw_user_meta_data) values
  ('$A', 'a@x.de', '{\"name\":\"Ragnar\"}'), ('$B', 'b@x.de', '{\"name\":\"Astrid\"}'), ('$C', 'c@x.de', '{\"name\":\"Bjorn\"}');
  update public.spieler set dorf = '{}', lager = '{\"gold\":100}';" >/dev/null

echo "Siege gegen Computer-Dörfer (bots.sql, seit server.sql nur noch über den Server)"
R0=$(als $C "select ruhm from public.spieler where id = '$C'")
D="set role service_role; select public.melde_bot_sieg_geprueft('$C', 7,"
ok "$(q "$D 2)")" "$((R0 + 20))" "Sieg mit 2 Runen gegen einen Bot: +20 Ruhm"
ok "$(q "$D 9)")" "$((R0 + 50))" "mehr als 3 Runen zählen als 3"
for i in 1 2 3 4 5 6 7 8; do q "$D 1)" >/dev/null; done
ok "$(q "$D 3)")" "$((R0 + 130))" "nach 10 Siegen am Tag gibt es keinen Ruhm mehr"
ok "$(als $C "select public.melde_bot_sieg(7, 3)" | grep -c 'denied')" "1" "das Handy darf Siege nicht mehr selbst melden"
ok "$(als $C "select public.melde_bot_sieg_geprueft('$C', 7, 3)" | grep -c 'denied')" "1" "und auch nicht über die Server-Funktion"
ok "$(q "set role anon; select public.melde_bot_sieg(1, 3)" | grep -c 'denied')" "1" "ohne Anmeldung gesperrt"
ok "$(als $C "select count(*) from public.bot_sieg" | grep -c 'denied')" "1" "die Liste der Siege kann niemand lesen"
q "update public.spieler set ruhm = 0 where id = '$C'; delete from public.bot_sieg;" >/dev/null

echo "Das Dorf auf dem Server (server.sql)"
ok "$(als $A "insert into public.spielstand (nutzer, daten) values ('$A', '{}')" | grep -c 'denied')" "1" "das Handy darf keinen Spielstand anlegen"
q "insert into public.spielstand (nutzer, daten, version) values ('$B', '{\"roh\":{\"gold\":5}}', 4)" >/dev/null
ok "$(als $B "update public.spielstand set daten = '{\"roh\":{\"gold\":99999}}'" | grep -c 'denied')" "1" "das Handy darf seinen Spielstand nicht ändern"
ok "$(als $B "select daten->'roh'->>'gold' from public.spielstand")" "5" "lesen darf es ihn"
ok "$(als $A "select count(*) from public.spielstand")" "0" "fremde Spielstände sieht niemand"
ok "$(als $A "update public.spieler set lager = '{\"gold\":99999}' where id = '$A'" | grep -c 'denied')" "1" "Lager im Netz kann das Handy nicht mehr fälschen"
ok "$(als $A "update public.spieler set dorf = '{}' where id = '$A'" | grep -c 'denied')" "1" "Dorf im Netz auch nicht"
ok "$(als $A "select public.nimm_stand('$A', 0, '{}', '{}', '{}')" | grep -c 'denied')" "1" "speichern darf nur der Server"
N="set role service_role; select public.nimm_stand("
ok "$(q "$N'$A', 0, '{\"roh\":{\"gold\":7}}', '{\"orte\":[]}', '{\"gold\":7}')")" "1" "Server legt Ragnars Spielstand an (Version 1)"
ok "$(q "$N'$A', 0, '{}', '{}', '{}')")" "" "nochmal mit Version 0: abgewiesen (Zeile gibt es schon)"
ok "$(q "$N'$B', 3, '{}', '{}', '{}')")" "" "falsche Version: abgewiesen (anderes Gerät war schneller)"
ok "$(q "$N'$B', 4, '{\"roh\":{\"gold\":6}}', '{\"orte\":[1]}', '{\"gold\":6}')")" "5" "richtige Version: gespeichert, Version 5"
ok "$(q "select (lager->>'gold') || ' ' || jsonb_array_length(dorf->'orte') from public.spieler where id = '$B'")" "6 1" "Dorf und Lager für andere nachgeführt"
q "update public.spieler set dorf = '{}', lager = '{\"gold\":100}'" >/dev/null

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
echo "Schutz vor Schummeln (server.sql)"
ok "$(q "select ziel_abbild->'lager'->>'gold' from public.spieler where id = '$C'")" "100" "beim Sperren wird Bjorns Dorf und Lager festgehalten"
q "update public.spieler set lager = '{\"gold\":1000}' where id = '$C'" >/dev/null
ok "$(als $A "select public.melde_ueberfall('$C', 1, '[]', 3, '{\"gold\":999}')" | grep -c 'denied')" "1" "das Handy darf Runen und Beute nicht mehr selbst melden"
ok "$(als $A "select public.melde_ueberfall_geprueft('$A', '$C', 1, '[]', 3, '{\"gold\":999}')" | grep -c 'denied')" "1" "das nachgerechnete Melden darf nur der Server"
RA=$(q "select ruhm from public.spieler where id = '$A'")
ok "$(q "set role service_role; select public.melde_ueberfall_geprueft('$A', '$C', 1, '[]', 2, '{\"gold\":999}')")" '{"beute": {"gold": 20, "holz": 0, "lehm": 0, "eisen": 0}, "runen": 2}' "der Server meldet 2 Runen: Beute höchstens 20 % des festgehaltenen Lagers"
ok "$(q "select (lager->>'gold') || ' ' || (ziel_abbild is null) || ' ' || (schutz_bis > now()) from public.spieler where id = '$C'")" "980 true true" "Bjorn verliert 20 Gold, Abbild gelöscht, 8 h Schutz"
ok "$(q "select ruhm from public.spieler where id = '$A'")" "$((RA + 20))" "Ragnar bekommt 20 Ruhm"
ok "$(q "set role service_role; select public.melde_ueberfall_geprueft('$A', '$C', 1, '[]', 2, '{}')" | grep -c 'kein laufender')" "1" "derselbe Überfall zählt nur einmal"

echo "Rangliste, Clan-Ziel, Krieger für Freunde, Überfall ansehen (etappen.sql)"
S="set role service_role;"
q "$S select public.merke_kampf('$A', '$C', 1, '{\"truppe\":{\"axt\":2}}')" >/dev/null
ok "$(als $C "select kampf->'truppe'->>'axt' from public.ueberfall where opfer = '$C' order by zeit desc limit 1")" "2" "das Opfer kann den Kampf zum Ansehen lesen"
ok "$(als $B "select count(*) from public.ueberfall where opfer = '$C'")" "0" "ein Dritter sieht ihn nicht"
ok "$(als $A "select count(*) > 0 from public.ueberfall where angreifer = '$A'")" "t" "der Angreifer liest seine eigenen Überfälle (Kriegsbuch)"
ok "$(als $A "select public.merke_kampf('$A', '$C', 1, '{}')" | grep -c denied)" "1" "das Handy darf keinen Kampf hinterlegen"
ok "$(als $A "select (public.rangliste()->>'platz') || ' ' || jsonb_array_length(public.rangliste()->'liste') || ' ' || (public.rangliste()->'liste'->0->>'name')")" "1 3 Ragnar" "Rangliste: der mit dem meisten Ruhm steht oben, eigener Platz stimmt"
ok "$(q "set role anon; select public.rangliste()" | grep -c denied)" "1" "ohne Anmeldung keine Rangliste"
q "$S select public.clan_plus('$A', 2); select public.clan_plus('$B', 9); select public.clan_plus('$C', 1);" >/dev/null
ok "$(als $A "select (public.clan_ziel()->>'punkte') || ' ' || (public.clan_ziel()->>'mitglieder')")" "5 2" "Clan-Ziel: Runen aller Mitglieder zählen zusammen, höchstens 3 je Kampf"
ok "$(als $A "select string_agg(name || ':' || punkte, ',') from public.clan_rangliste()")" "Die Wölfe:5,Raben:1" "Rangliste der Clans nach Runen der Woche"
ok "$(als $A "select public.clan_plus('$A', 3)" | grep -c denied)" "1" "das Handy darf keine Runen gutschreiben"
ok "$(q "$S select public.spende_erlaubt('$A', '$B') || ' ' || public.spende_erlaubt('$A', '$C') || ' ' || public.spende_erlaubt('$A', '$A')")" "true false false" "Krieger schicken: nur im eigenen Clan, nicht an sich selbst"
q "$S select public.spende_merken('$A', '$B', 'axt'); select public.spende_merken('$A', '$B', 'schild'); select public.spende_merken('$A', '$C', 'axt');" >/dev/null
ok "$(q "$S select public.spenden_holen('$B')")$(q "$S select public.spenden_holen('$B')")$(q "$S select public.spenden_holen('$C')")" '["axt", "schild"][][]' "sie kommen einmal an, an Fremde gar nicht"
for i in 1 2 3 4 5 6 7; do q "$S select public.spende_merken('$A', '$B', 'axt')" >/dev/null; done
ok "$(q "$S select jsonb_array_length(public.spenden_holen('$B'))")" "6" "höchstens 6 warten beim Freund"
ok "$(als $B "select count(*) from public.clan_nachricht where art = 'info' and inhalt like 'Ragnar%Astrid'" )" "8" "der Clan sieht im Chat, wer wem Krieger schickt"
ok "$(als $A "select public.spenden_holen('$A')" | grep -c denied)$(als $A "select count(*) from public.clan_spende" | grep -c denied)" "11" "das Handy kommt an die Spenden nicht heran"

echo "Clan gegen Clan (wettstreit.sql)"
ok "$(als $A "select (d->'gegner'->>'name') || ' ' || (d->>'punkte') || ':' || (d->'gegner'->>'punkte') || ' ' || (d->>'siege') || ' ' || (d->'letzte' is null or d->>'letzte' is null) from public.clan_duell_stand() d")" "Raben 5:1 0 true" "die zwei Clans treten diese Woche gegeneinander an, beide Stände sind zu sehen"
ok "$(q "select count(*) from public.clan_duell")" "1" "ein zweiter Blick legt kein zweites Paar an"
q "insert into public.clan_duell (woche, a, b) select woche - 1, a, b from public.clan_duell; insert into public.clan_punkte (clan, woche, punkte) select clan, woche - 1, punkte from public.clan_punkte;" >/dev/null
ok "$(als $A "select (d->>'siege') || ' ' || (d->'letzte'->>'name') || ' ' || (d->'letzte'->>'wir') || ':' || (d->'letzte'->>'sie') || ' ' || (d->'letzte'->>'sieg') from public.clan_duell_stand() d")" "1 Raben 5:1 true" "nach der Woche: Sieg für den Clan mit mehr Runen, er zählt mit"
ok "$(als $C "select (d->>'siege') || ' ' || (d->'letzte'->>'wir') || ':' || (d->'letzte'->>'sie') || ' ' || (d->'letzte'->>'sieg') from public.clan_duell_stand() d")" "0 1:5 false" "der Verlierer sieht dasselbe Ergebnis von seiner Seite"
ok "$(q "set role anon; select public.clan_duell_stand()" | grep -c denied)$(als $A "select public.clan_duell_paare()" | grep -c denied)$(als $A "select count(*) from public.clan_duell" | grep -c denied)" "111" "ohne Anmeldung kein Wettstreit, und das Handy legt keine Paare an"

als $A "select public.clan_verlassen()" >/dev/null
ok "$(als $B "select (public.mein_clan()->>'anfuehrer') = '$B'")" "t" "Anführer geht: Astrid wird Anführerin"
ok "$(als $B "select count(*) from public.clan_nachricht where art = 'info' and inhalt like '%Anführer%'")" "1" "Hinweis im Chat"
als $B "select public.clan_verlassen()" >/dev/null
ok "$(q "select count(*) from public.clan where id = $CL")" "0" "die Letzte geht: Clan samt Chat gelöscht"
ok "$(q "select count(*) from public.clan_nachricht where clan = $CL")" "0" "keine Nachrichten übrig"

echo "Käufe (kauf.sql, seit 15.12.)"
ok "$(als $A "select count(*) from public.kauf" | grep -c 'denied')" "1" "Handys sehen die Käufe nicht"
ok "$(als $A "insert into public.kauf (transaktion, nutzer, produkt, plattform) values ('ap:1', '$A', 'vikings.gold4', 'ios')" | grep -c 'denied')" "1" "und dürfen keine eintragen"
q "set role service_role; insert into public.kauf (transaktion, nutzer, produkt, plattform) values ('ap:1', '$C', 'vikings.gold1', 'ios'), ('gp:2', '$A', 'vikings.gold1', 'android')" >/dev/null
ok "$(q "set role service_role; insert into public.kauf (transaktion, nutzer, produkt, plattform) values ('ap:1', '$A', 'vikings.gold1', 'ios')" | grep -c 'duplicate')" "1" "dieselbe Transaktion nur einmal"
ok "$(q "set role service_role; select count(*) from public.kauf")" "2" "der Server trägt Käufe ein und liest sie"

echo "Konto löschen (loeschen.sql)"
q "insert into public.spielstand (nutzer, daten) values ('$C', '{}'), ('$A', '{}') on conflict do nothing" >/dev/null
als $C "select public.clan_senden('text', 'Hallo')" >/dev/null
ok "$(q "set role anon; select public.konto_loeschen()" | grep -c 'denied')" "1" "ohne Anmeldung gesperrt"
CC=$(q "select clan from public.spieler where id = '$C'")
als $C "select public.konto_loeschen()" >/dev/null
ok "$(q "select (select count(*) from auth.users where id = '$C') + (select count(*) from public.spieler where id = '$C') + (select count(*) from public.spielstand where nutzer = '$C') + (select count(*) from public.bot_sieg where spieler = '$C') + (select count(*) from public.clan_nachricht where von = '$C') + (select count(*) from public.kauf where nutzer = '$C')")" "0" "Bjorn löscht sein Konto: Konto, Spieler, Spielstand, Siege, Nachrichten und Käufe weg"
ok "$(q "select count(*) from public.clan where id = $CC")" "0" "er war allein im Clan: Clan samt Chat weg"
ok "$(q "select count(*) from auth.users")$(q "select count(*) from public.spielstand")$(q "select count(*) from public.kauf")" "221" "die anderen Konten und Spielstände bleiben"
ok "$(als $A "select name from public.gegner_suchen('{}')" | grep -c Bjorn)" "0" "Bjorn wird nicht mehr als Gegner gefunden"
ok "$(q "select public.name_frei('Bjorn')")" "t" "der Name ist wieder frei"

echo "E-Mail war falsch (verwerfen.sql)"
VOR=$(q "select count(*) from auth.users")
q "insert into auth.users (id, email, encrypted_password, raw_user_meta_data, email_confirmed_at) values
  ('00000000-0000-0000-0000-0000000000e1', 'vertippt@x.de', extensions.crypt('drachenboot', extensions.gen_salt('bf', 4)), '{\"name\":\"Vertippt\"}', null),
  ('00000000-0000-0000-0000-0000000000e2', 'echt@x.de', extensions.crypt('drachenboot', extensions.gen_salt('bf', 4)), '{\"name\":\"Echt\"}', now())" >/dev/null
verwirf() { q "set role anon; select public.konto_verwerfen('$1', '$2')"; }
ok "$(verwirf Vertippt falsch123)$(q "select count(*) from auth.users where email = 'vertippt@x.de'")" "falsch1" "falsches Passwort: nichts gelöscht"
ok "$(verwirf Echt drachenboot)$(q "select count(*) from auth.users where email = 'echt@x.de'")" "bestaetigt1" "bestätigtes Konto bleibt, auch mit richtigem Passwort"
ok "$(verwirf Niemand drachenboot)" "falsch" "unbekannter Name: gleiche Antwort wie falsches Passwort"
ok "$(verwirf vertippt drachenboot)" "ok" "nie bestätigtes Konto wird verworfen (auch klein geschrieben)"
ok "$(q "select public.name_frei('Vertippt')")$(q "select count(*) from auth.users")" "t$((VOR+1))" "Name wieder frei, alle anderen Konten bleiben"
for i in 1 2 3 4 5; do verwirf Echt falsch123 >/dev/null; done
ok "$(verwirf Echt drachenboot | grep -c 'zu viele')" "1" "nach 5 falschen Versuchen gesperrt"

echo "Dorf zum Prüfen (testdorf-an.sql, testdorf-zurueck.sql): nur ein Dorf, mit Sicherung"
node --input-type=module -e "
import { writeFileSync as w } from 'node:fs'; import { sqlAn, sqlZurueck } from '$PWD/werkzeug/testdorf.mjs'; import { neuesDorf } from '$PWD/js/dorfserver.js';
import { readFileSync as r } from 'node:fs'; if (r('supabase/testdorf-an.sql', 'utf8') !== sqlAn() || r('supabase/testdorf-zurueck.sql', 'utf8') !== sqlZurueck()) { console.log('  ✗ SQL-Dateien sind nicht aktuell: node werkzeug/testdorf.mjs'); process.exit(1); }
const d = neuesDorf(1000); d.kaeufe = ['alt-1']; d.karte.runen = { 1: 3 }; w('$SQL.dorf', JSON.stringify(d));" || fehler=$((fehler+1))
DORF=$(cat "$SQL.dorf"); rm -f "$SQL.dorf"
q "delete from public.spielstand; insert into public.spielstand (nutzer, daten, version) values ('$A', '$DORF', 5), ('$B', '$DORF', 7); update public.spieler set schutz_bis = now() - interval '1 day'" >/dev/null
lauf() { sed "s/DEIN-NAME/$2/" "supabase/testdorf-$1.sql" > "$SQL"; $P "psql -X -q -t -A -v ON_ERROR_STOP=1 -d vk_test -f $SQL" 2>&1; }
alles() { q "select md5(string_agg(s::text, '|' order by s.nutzer)) from public.spielstand s; select md5(string_agg(s::text, '|' order by s.id)) from public.spieler s"; }
fremd() { q "select md5(string_agg(s::text, '|' order by s.nutzer)) from public.spielstand s where nutzer <> '$A'; select md5(string_agg(s::text, '|' order by s.id)) from public.spieler s where id <> '$A'"; }
V=$(alles); F=$(fremd)
for n in DEIN-NAME Niemand % "" ; do ok "$(lauf an "$n" | grep -c 'nichts geändert')$([ "$(alles)" = "$V" ] && echo gleich)" "1gleich" "Name „$n“: Meldung, nichts geändert"; done
ok "$(lauf an ' ragnar ' | tail -1)" "fertig" "Ragnar (klein geschrieben): fertig"
ok "$(fremd)" "$F" "alle anderen Dörfer und Spieler unverändert"
D() { q "select $1 from public.spielstand where nutzer = '$A'"; }
ok "$(D "version || ' ' || (daten#>>'{stufe,langhaus}') || ' ' || jsonb_array_length(jsonb_path_query_array(daten, '\$.orte[*] ? (@.art == \"palisade\" && @.s == 10)')) || ' ' || (daten#>>'{karte,runen,1}') || (daten#>>'{karte,runen,24}') || ' ' || (daten#>>'{kaeufe,0}')")" "6 10 80 31 alt-1" "Stufe 10, 80 Mauerstücke auf 10, Karte offen, bessere Runen und Käufe bleiben"
ok "$(q "select schutz_bis > now() + interval '2 days' from public.spieler where id = '$A'")" "t" "vor Überfällen geschützt"
[ -n "${DORF_ZIEL:-}" ] && D daten > "$DORF_ZIEL"
ok "$(lauf an Ragnar | tail -1)$(q "select daten#>>'{stufe,langhaus}' from public.testdorf_sicherung")" "fertig1" "zweimal ausgeführt: die Sicherung bleibt das alte Dorf"
ok "$(als $A 'select count(*) from public.testdorf_sicherung' | grep -c denied)" "1" "kein Handy kommt an die Sicherung"
q "update public.spielstand set daten = jsonb_set(daten, '{kaeufe}', '[\"alt-1\", \"neu-2\"]') where nutzer = '$A'" >/dev/null
ok "$(lauf zurueck Astrid | grep -c 'keine Sicherung')" "1" "Zurück für jemanden ohne Sicherung: Meldung"
ok "$(lauf zurueck Ragnar | tail -1)" "fertig" "Zurück: fertig"
ok "$(D "(daten - 'kaeufe') = ('$DORF'::jsonb - 'kaeufe') and daten->'kaeufe' = '[\"alt-1\", \"neu-2\"]' and version = 8")" "t" "altes Dorf genau wie vorher, Käufe nur einmal gutgeschrieben"
ok "$(fremd)$(q 'select count(*) from public.testdorf_sicherung')" "${F}0" "andere immer noch unverändert, Sicherung aufgeräumt"

rm -f "$SQL"
[ $fehler -eq 0 ] && echo "Alles grün" || { echo "$fehler Prüfung(en) fehlgeschlagen"; exit 1; }
