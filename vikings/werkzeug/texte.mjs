// Sammelt alle Texte, die übersetzt werden müssen, nach sprachen/texte.json ({ Schlüssel: Fundort }).
// Aufruf (Pakete acorn, acorn-walk, parse5 aus NODE_PATH, z. B. im Scratchpad installiert):
//   NODE_PATH=<ordner>/node_modules node vikings/werkzeug/texte.mjs
// Quellen:
//  1. Spiel-Code (js/*.js außer den reinen Regel-Dateien): T('…') und T`… ${x} …` → „… {0} …“
//  2. Reine Regel-Dateien (laufen auch auf dem Server, deshalb ohne T): alle Texte, die nach Sprache aussehen.
//     Angezeigt werden sie im Spiel mit TF(), das auch Muster mit {0} erkennt.
//  3. Ausgaben von wirkung() für alle Gebäude und Stufen, Zahlen ersetzt durch {0}, {1} …
//  4. Statisches HTML (index.html, dorf.html): Textstücke, placeholder/title/aria-label/alt, <title>, Elemente mit data-t.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const require = createRequire(join(process.env.NODE_PATH?.split(':')[0] ?? '.', 'x.js'));
const acorn = require('acorn'), walk = require('acorn-walk'), parse5 = require('parse5');

const HIER = join(dirname(fileURLToPath(import.meta.url)), '..');
export const REIN = ['sim.js', 'mehr.js', 'wirtschaft.js', 'dorfplan.js', 'dorfserver.js', 'ziel.js', 'bots.js', 'pruefung.js'];
const OHNE = ['sprache.js', 'konto-einstellung.js'];
const glatt = s => s.replace(/\s+/g, ' ').trim();
const texte = {};
const merke = (k, wo) => { k = glatt(k); if (k && !(k in texte)) texte[k] = wo; };

// sieht nach Sprache aus: nach Abzug von Platzhaltern, Tags und Zahlen mindestens 2 Buchstaben und
// (Leerzeichen, Umlaut oder großer Anfangsbuchstabe gefolgt von kleinen)
function sprachlich(s) {
  const rein = s.replace(/<[^>]*>/g, ' ').replace(/\{\d+\}/g, ' ').replace(/\d+/g, ' ');
  if ((rein.match(/\p{L}/gu) ?? []).length < 2) return false;
  if (/^[\w$.\-/:]*\.(js|glb|webp|png|jpg|mp3|html|json|css)$/i.test(s) || /https?:|^\.{0,2}\//.test(s)) return false;
  if (/^[a-z][a-zA-Z0-9_]*$/.test(s)) return false;               // Bezeichner
  if (/^[a-z0-9_-]+(\s+[a-z0-9_-]+)*$/.test(s) && !/[äöüß]/.test(s)) return /\s/.test(s) && /^[a-zäöüß]+( [a-zäöüß]+)+$/.test(s) && s.length > 12;
  return /\s/.test(rein.trim()) || /[äöüßÄÖÜ]/.test(rein) || /^[A-ZÄÖÜ][a-zäöüß]/.test(rein.trim());
}
const ausTemplate = q => q.quasis.map((t, i) => (i ? `{${i - 1}}` : '') + (t.value.cooked ?? t.value.raw)).join('');

function leseJs(datei) {
  const quelle = readFileSync(join(HIER, 'js', datei), 'utf8');
  const baum = acorn.parse(quelle, { ecmaVersion: 'latest', sourceType: 'module', allowAwaitOutsideFunction: true });
  const rein = REIN.includes(datei);
  const wo = n => `${datei}:${quelle.slice(0, n.start).split('\n').length}`;
  walk.full(baum, n => {
    if (!rein) {
      if (n.type === 'TaggedTemplateExpression' && n.tag.type === 'Identifier' && n.tag.name === 'T') merke(ausTemplate(n.quasi), wo(n));
      if (n.type === 'CallExpression' && n.callee.type === 'Identifier' && n.callee.name === 'T') {
        const a = n.arguments[0];
        if (a?.type === 'Literal' && typeof a.value === 'string') merke(a.value, wo(n));
        else if (a?.type === 'TemplateLiteral' && a.expressions.length === 0) merke(ausTemplate(a), wo(n));
        else console.warn('T() ohne festen Text:', wo(n));
      }
    } else {
      const nurMitLeer = datei === 'bots.js';            // Namen der Computer-Dörfer bleiben, wie sie sind
      const ok = k => sprachlich(k) && (!nurMitLeer || /\s/.test(k));
      if (n.type === 'Literal' && typeof n.value === 'string' && ok(n.value)) merke(n.value, wo(n));
      // 'Hier steht schon ein ' + name → „Hier steht schon ein {0}“
      if (n.type === 'BinaryExpression' && n.operator === '+') {
        const teile = [], flach = x => (x.type === 'BinaryExpression' && x.operator === '+' ? (flach(x.left), flach(x.right)) : teile.push(x));
        flach(n);
        if (teile.some(t => t.type === 'Literal' && typeof t.value === 'string')) {
          let i = 0; const k = teile.map(t => (t.type === 'Literal' && typeof t.value === 'string' ? t.value : t.type === 'TemplateLiteral' ? ausTemplate(t).replace(/\{\d+\}/g, () => `{${i++}}`) : `{${i++}}`)).join('');
          if (i && ok(k)) merke(k, wo(n));
        }
      }
      if (n.type === 'TemplateLiteral') { const k = ausTemplate(n); if (ok(k)) merke(k, wo(n)); }
    }
  });
}
for (const d of readdirSync(join(HIER, 'js')).filter(d => d.endsWith('.js') && !OHNE.includes(d)).sort()) leseJs(d);
// Meldungen der Kaufprüfung auf dem Server (supabase/functions/dorf/kauf.js und quelle.ts), das Handy zeigt sie mit TF
for (const k of ['Beleg kaputt', 'Nicht von Apple', 'Zertifikat abgelaufen', 'Signatur falsch', 'Falsche App', 'Kauf erstattet', 'Google-Prüfung nicht eingerichtet',
  'Kauf unbekannt', 'Google antwortet nicht', 'Kauf noch offen', 'Kauf abgebrochen', 'Falsches Produkt', 'Dieser Kauf gehört zu einem anderen Konto', 'Unbekannte Plattform'])
  merke(k, 'supabase/functions/dorf/kauf.js');

// Ausgaben von wirkung(): Zahlen → {n}
const w = await import(pathToFileURL(join(HIER, 'js/wirtschaft.js')));
const zahlenWeg = s => { let i = 0; return s.replace(/\d+(?:[.,]\d+)*/g, () => `{${i++}}`); };
for (const g of Object.keys(w.DORF_GEBAEUDE)) for (let s = 0; s <= w.MAX_STUFE; s++) {
  let t; try { t = w.wirkung(g, s); } catch (_) { continue; }
  if (t && sprachlich(t)) merke(/\d/.test(t) ? zahlenWeg(t) : t, `wirkung(${g}, ${s})`);
}

// HTML
function leseHtml(datei) {
  const doc = parse5.parse(readFileSync(join(HIER, datei), 'utf8'));
  const gehe = (n, inT) => {
    if (n.nodeName === 'script' || n.nodeName === 'style') return;
    if (n.nodeName === '#text') { if (!inT && /\p{L}/u.test(n.value)) merke(n.value, datei); return; }
    if (n.attrs) for (const a of n.attrs) if (['placeholder', 'title', 'aria-label', 'alt'].includes(a.name) && /\p{L}/u.test(a.value)) merke(a.value, datei);
    let t = inT;
    if (n.attrs?.some(a => a.name === 'data-t')) { merke(parse5.serialize(n.content ?? n), datei + ' (data-t)'); t = true; }
    for (const k of n.childNodes ?? []) gehe(k, t);
    if (n.content) for (const k of n.content.childNodes ?? []) gehe(k, t);
  };
  gehe(doc, false);
}
for (const d of ['index.html', 'dorf.html']) leseHtml(d);

mkdirSync(join(HIER, 'sprachen'), { recursive: true });
const sortiert = Object.fromEntries(Object.keys(texte).sort((a, b) => a.localeCompare(b, 'de')).map(k => [k, texte[k]]));
writeFileSync(join(HIER, 'sprachen/texte.json'), JSON.stringify(sortiert, null, 1) + '\n');
console.log(Object.keys(sortiert).length, 'Texte nach sprachen/texte.json');
