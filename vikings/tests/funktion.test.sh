#!/bin/bash
# Prüft die Edge Function „dorf“ (supabase/functions/dorf/index.ts) in Deno gegen ein nachgebautes Supabase
# (tests/funktion/supabase-nachgebaut.mjs: Spielstand mit Version, Spieler, Server-Funktionen). Die Regeln kommen wie
# auf Supabase über die Pages-Adresse, hier umgeleitet auf den Prüf-Server.
# Voraussetzung: im Repo-Ordner läuft  python3 -m http.server 8766  und Deno ist installiert (DENO=<pfad>, sonst „deno“).
# Aufruf:  bash vikings/tests/funktion.test.sh
cd "$(dirname "$0")/funktion" || exit 1
DENO=${DENO:-deno}
export KAUF_DATEI=$(node kauf-vorbereiten.mjs) || exit 1
KAUF_TEST=$(node -e 'const d=require(process.env.KAUF_DATEI);console.log(JSON.stringify({wurzel:d.wurzel,api:d.api,konto:d.konto}))')
node supabase-nachgebaut.mjs > /dev/null 2>&1 & MOCK=$!
KAUF_TEST="$KAUF_TEST" SUPABASE_URL=http://localhost:8799 SUPABASE_SERVICE_ROLE_KEY=dienst $DENO run --no-lock --allow-net --allow-env --allow-import \
  --import-map=import_map.json --reload=http://localhost:8766 ../../supabase/functions/dorf/index.ts > /dev/null 2>&1 & FN=$!
for i in $(seq 1 60); do curl -s -o /dev/null http://localhost:8000 && break; sleep 0.5; done
node anfragen.mjs; ERG=$?
kill $MOCK $FN 2>/dev/null
rm -rf "$(dirname "$KAUF_DATEI")"
exit $ERG
