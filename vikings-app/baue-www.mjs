// Baut den Ordner www/ für die App (Capacitor) aus dem Spiel in ../vikings (seit 9.12.2026).
// Aufbau wie im Netz, damit alle Pfade gleich bleiben: www/vikings/… und www/lib/ (three.js), dazu die zwei alten
// Platzhalter-Figuren aus ../modelle, die das Dorf noch lädt. Weggelassen wird, was nur zum Bauen und Prüfen dient
// (Tests, Vorlagen, Werkzeuge, Datenbank-Dateien, Notizen) und Feinheiten, die das Spiel ohne Schalter nicht lädt.
// Aufruf: node baue-www.mjs   (danach: npx cap sync)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HIER = path.dirname(fileURLToPath(import.meta.url)), WURZEL = path.join(HIER, '..'), ZIEL = path.join(HIER, 'www');
const OHNE_ORDNER = new Set(['tests', 'eingang', 'werkzeug', 'supabase', 'node_modules', '_probe']);
const OHNE_DATEI = [/\.md$/, /^package\.json$/, /^karte-(klein|quer)\.png$/, /^figur\.html$/,
  /-600k\.glb$/, /^(?!anfuehrer)[a-z-]+-250k\.glb$/, /-100k\.glb$/];   // Spiel lädt Anführer 250k, sonst 80k, Waffen 30k
let dateien = 0, bytes = 0;
function kopiere(von, nach, pruefe = true) {
  const st = fs.statSync(von);
  if (st.isDirectory()) { if (pruefe && OHNE_ORDNER.has(path.basename(von))) return;
    fs.mkdirSync(nach, { recursive: true }); for (const n of fs.readdirSync(von)) kopiere(path.join(von, n), path.join(nach, n), pruefe); return; }
  if (pruefe && OHNE_DATEI.some(r => r.test(path.basename(von)))) return;
  fs.copyFileSync(von, nach); dateien++; bytes += st.size;
}
fs.rmSync(ZIEL, { recursive: true, force: true }); fs.mkdirSync(ZIEL, { recursive: true });
kopiere(path.join(WURZEL, 'vikings'), path.join(ZIEL, 'vikings'));
kopiere(path.join(WURZEL, 'lib'), path.join(ZIEL, 'lib'), false);
fs.mkdirSync(path.join(ZIEL, 'modelle'), { recursive: true });
for (const f of ['krieger.glb', 'schurkin.glb']) kopiere(path.join(WURZEL, 'modelle', f), path.join(ZIEL, 'modelle', f), false);
// In der App liegen alle Dateien schon auf dem Gerät: kein Service Worker (er würde alte Modelle nach einem Update festhalten)
for (const s of ['dorf.html', 'index.html']) { const p = path.join(ZIEL, 'vikings', s);
  fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace("navigator.serviceWorker.register('sw.js')", 'navigator.serviceWorker.getRegistrations().then(r => r.forEach(x => x.unregister()))')); }
// Shop (seit 15.12.): die Capacitor-Brücke für Seiten ohne Bündel-Werkzeug; js/kauf.js lädt sie nur in der App
fs.copyFileSync(path.join(HIER, 'node_modules/@capacitor/core/dist/capacitor.js'), path.join(ZIEL, 'vikings/js/capacitor.js'));
fs.writeFileSync(path.join(ZIEL, 'index.html'), '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">'
  + '<style>html,body{margin:0;background:#1b2630}</style><script>location.replace("vikings/dorf.html")</script>\n');
// Prüfen: Verweise der Seiten auf Dateien, die fehlen
const fehlt = [];
for (const s of ['dorf.html', 'index.html']) { const t = fs.readFileSync(path.join(ZIEL, 'vikings', s), 'utf8');
  for (const m of t.matchAll(/(?:src|href)="([^"#?:]+)"/g)) if (!fs.existsSync(path.join(ZIEL, 'vikings', m[1]))) fehlt.push(s + ' → ' + m[1]); }
console.log(`www/: ${dateien} Dateien, ${(bytes / 1048576).toFixed(1)} MB` + (fehlt.length ? `\nFEHLT: ${fehlt.join(', ')}` : ''));
if (fehlt.length) process.exit(1);
