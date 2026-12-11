// Packt die Edge Function „dorf“ (supabase/functions/dorf/quelle.ts) samt Spielregeln (js/dorfserver.js und alles,
// was es braucht) in eine einzige Datei supabase/functions/dorf/index.ts. Die fügt der User im Supabase-Editor ein.
// Grund (11.12.): Supabase lädt beim Deploy nichts von fremden Seiten („Cannot import from almaz6380.github.io“).
// Aufruf:  ESBUILD=<pfad zu esbuild> node vikings/werkzeug/funktion-buendeln.mjs
// (esbuild z. B. im Scratchpad: npm i esbuild, dann node_modules/.bin/esbuild)
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ordner = path.join(path.dirname(fileURLToPath(import.meta.url)), '../supabase/functions/dorf');
const quelle = path.join(ordner, 'quelle.ts'), ziel = path.join(ordner, 'index.ts');
const code = execFileSync(process.env.ESBUILD || 'esbuild', [quelle, '--bundle', '--format=esm', '--platform=neutral', '--target=es2022', '--charset=utf8'], { encoding: 'utf8', maxBuffer: 64 << 20 });
const regeln = readFileSync(path.join(ordner, '../../../js/dorfserver.js'), 'utf8').match(/export const REGELN = (\d+)/)[1];
const kopf = `// @ts-nocheck
// Edge Function „dorf“ für Supabase, Regeln-Fassung ${regeln}. NICHT VON HAND ÄNDERN: gebaut von
// vikings/werkzeug/funktion-buendeln.mjs aus quelle.ts und den Spielregeln in vikings/js/.
// Anlegen: Supabase → Edge Functions → Deploy a new function → Via Editor, Name „dorf“, diesen ganzen Text einfügen,
// Deploy function; danach „Verify JWT“ ausschalten.
`;
writeFileSync(ziel, kopf + code);
console.log(`${path.relative(process.cwd(), ziel)}: ${(code.length / 1024).toFixed(0)} KB, Regeln ${regeln}`);
