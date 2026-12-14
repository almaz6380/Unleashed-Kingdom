// Prüft die Übersetzungen: jede Sprache hat jeden Text aus sprachen/texte.json, gleiche Platzhalter {0} und gleiche
// HTML-Tags, nichts leer; jedes T('…') im Code steht in texte.json (grob per Suchmuster, genau macht es werkzeug/texte.mjs).
// Dazu T und TF ohne Browser.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const HIER = join(dirname(fileURLToPath(import.meta.url)), '..');
let fehler = 0;
const pruefe = (ok, text) => { if (!ok) { fehler++; console.log('FEHLER', text); } };

const texte = JSON.parse(readFileSync(join(HIER, 'sprachen/texte.json'), 'utf8'));
const schluessel = Object.keys(texte);
const { SPRACHEN } = await import(pathToFileURL(join(HIER, 'js/sprache.js')));
console.log(schluessel.length, 'Texte,', Object.keys(SPRACHEN).length, 'Sprachen');

const platz = s => (s.match(/\{\d+\}/g) ?? []).sort().join();
const tags = s => (s.match(/<\/?([a-z]+)/gi) ?? []).map(t => t.toLowerCase()).sort().join();
for (const code of Object.keys(SPRACHEN).filter(c => c !== 'de')) {
  const datei = join(HIER, `sprachen/${code}.js`);
  if (!existsSync(datei)) { pruefe(false, `${code}: Datei fehlt`); continue; }
  const W = (await import(pathToFileURL(datei))).default;
  const fehlt = schluessel.filter(k => typeof W[k] !== 'string' || !W[k].trim());
  pruefe(!fehlt.length, `${code}: ${fehlt.length} Texte fehlen, z. B. ${JSON.stringify(fehlt.slice(0, 3))}`);
  for (const k of schluessel) {
    if (typeof W[k] !== 'string') continue;
    pruefe(platz(W[k]) === platz(k), `${code}: Platzhalter ${JSON.stringify(k)} → ${JSON.stringify(W[k])}`);
    pruefe(tags(W[k]) === tags(k), `${code}: Tags ${JSON.stringify(k)} → ${JSON.stringify(W[k])}`);
  }
  const zuviel = Object.keys(W).filter(k => !(k in texte));
  if (zuviel.length) console.log(`  ${code}: ${zuviel.length} alte Texte (schadet nicht)`);
}

// grobe Suche: T('…') und T`…` im Code
const REIN = ['sim.js', 'wirtschaft.js', 'dorfplan.js', 'dorfserver.js', 'ziel.js', 'bots.js', 'pruefung.js', 'sprache.js'];
for (const d of readdirSync(join(HIER, 'js')).filter(d => d.endsWith('.js') && !REIN.includes(d))) {
  const q = readFileSync(join(HIER, 'js', d), 'utf8');
  for (const m of q.matchAll(/\bT\('((?:[^'\\]|\\.)*)'\)/g)) {
    const k = m[1].replace(/\\'/g, "'").replace(/\\n/g, '\n').replace(/\s+/g, ' ').trim();
    if (!k.includes('\\')) pruefe(k in texte, `${d}: T('${k}') fehlt in texte.json (werkzeug/texte.mjs laufen lassen)`);
  }
}

// T und TF mit einem kleinen Wörterbuch
{
  const { T, TF, _pruefWoerterbuch } = await import(pathToFileURL(join(HIER, 'js/sprache.js')));
  _pruefWoerterbuch({ 'Stufe {0} von {1}': 'Level {0} of {1}', 'Holz': 'Wood', '{0} {1} je Stunde': '{0} {1} per hour',
    'Es fehlt: {0}': 'Missing: {0}', 'Hier steht schon ein {0}': 'There is already a {0} here', 'Langhaus': 'longhouse' });
  pruefe(T`Stufe ${2} von ${3}` === 'Level 2 of 3', 'T mit Werten');
  pruefe(T('Holz') === 'Wood' && T('Unbekannt') === 'Unbekannt', 'T fest');
  pruefe(TF('120 Holz je Stunde') === '120 Wood per hour', 'TF Muster mit übersetztem Teil: ' + TF('120 Holz je Stunde'));
  pruefe(TF('Hier steht schon ein Langhaus') === 'There is already a longhouse here', 'TF Muster');
  pruefe(TF('Ragnvald77') === 'Ragnvald77' && TF(' Holz ') === ' Wood ', 'TF unbekannt / Ränder');
}

console.log(fehler ? `${fehler} Fehler` : 'Sprachen in Ordnung');
process.exit(fehler ? 1 : 0);
