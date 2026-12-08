// Prüft die Computer-Dörfer (js/bots.js, seit 9.12.): Namen, Level, Dorf, Suche, Angriffe auf das eigene Dorf.
// Aufruf im Repo-Ordner:  node vikings/tests/bots.test.mjs
import fs from 'fs';
import { fileURLToPath } from 'url';
import { BOT_ZAHL, BOT_START, BOT_MAX_LEVEL, botName, botLevel, botStand, alsGegner, botGegner, botAngriffFaellig, planeBotAngriff, botUeberfall, SCHUTZ_STUNDEN, BOT_PAUSE } from '../js/bots.js';
import { neuerSpielstand, dorfLevel, ROHSTOFFE, lagerGrenze } from '../js/wirtschaft.js';
import { alteOrte, passt } from '../js/dorfplan.js';
import { alsZiel } from '../js/ziel.js';

let fehler = 0;
const ok = (bed, text) => { console.log((bed ? '  ✓ ' : '  ✗ ') + text); if (!bed) fehler++; };
const H = 3600e3, J = Date.UTC(2026, 11, 9, 12);

console.log('Reine Rechnung');
const code = fs.readFileSync(fileURLToPath(new URL('../js/bots.js', import.meta.url)), 'utf8').replace(/\/\/.*$/gm, '');
for (const v of ['Math.random', 'Date.now', 'new Date', 'document', 'window']) ok(!code.includes(v), `kein ${v} in bots.js`);

console.log('Namen');
const namen = Array.from({ length: BOT_ZAHL }, (_, n) => botName(n));
ok(new Set(namen.map(x => x.toLowerCase())).size === BOT_ZAHL, `${BOT_ZAHL} Bots, jeder mit eigenem Namen`);
ok(namen.every(x => /^[A-Za-zÄÖÜäöüß0-9 _.-]{3,16}$/.test(x)), 'Namen sehen aus wie Spieler-Namen (3 bis 16 Zeichen)');
ok(namen.every(x => !/bot|computer|ki\b|npc/i.test(x)), 'kein Name verrät einen Bot');
ok(botName(17) === botName(17) && namen[17] === botName(17), 'derselbe Bot hat immer denselben Namen');
console.log('    Beispiele: ' + namen.slice(0, 10).join(', '));

console.log('Level und Dorf');
ok(Array.from({ length: BOT_ZAHL }, (_, n) => botLevel(n, BOT_START)).every(l => l >= 1 && l <= 30), 'Start-Level zwischen 1 und 30');
ok(botLevel(3, J + 10 * 24 * H) > botLevel(3, J) && botLevel(3, J + 1000 * 24 * H) === BOT_MAX_LEVEL, 'Bots wachsen mit der Zeit, bis alles auf Stufe 3 ist');
let alleOk = true, regel = true, platz = true;
for (let n = 0; n < BOT_ZAHL; n += 7) { const st = botStand(n, J), l = botLevel(n, J);
  if (dorfLevel(st) !== l) alleOk = false;
  for (const [g, s] of Object.entries(st.stufe)) if (g !== 'langhaus' && s > st.stufe.langhaus + 1) regel = false;
  for (const o of st.orte) if (!passt(st.orte, o).ok) platz = false; }
ok(alleOk, 'die Gebäude-Stufen ergeben genau das Level des Bots');
ok(regel, 'wie beim Spieler: kein Gebäude mehr als eine Stufe über dem Langhaus');
ok(platz, 'alle Gebäude der Bot-Dörfer stehen auf Bauland und überlappen nicht');
const klein = botStand([...Array(BOT_ZAHL).keys()].find(n => botLevel(n, BOT_START) <= 3), BOT_START), gross = botStand([...Array(BOT_ZAHL).keys()].find(n => botLevel(n, J) >= 25), J);
ok(!klein.orte.some(o => o.art === 'palisade') && gross.orte.filter(o => o.art === 'palisade').length > 10 && gross.orte.filter(o => o.art === 'wachturm').length === 2, 'kleine Bots ohne Mauer, große mit Mauer rundum und zwei Türmen');
ok(ROHSTOFFE.every(k => gross.roh[k] > 0 && gross.roh[k] <= lagerGrenze(gross, k)), 'Lager gefüllt, aber nicht über der Grenze');
const z = alsZiel(gross, 'x'); ok(z.bauten.some(b => b.typ === 'langhaus') && z.bauten.some(b => b.typ === 'vorrat') && z.wachen.length >= 3, 'ein Bot-Dorf wird ein Kampfplatz wie ein Spieler-Dorf');
ok(JSON.stringify(botStand(42, J)) === JSON.stringify(botStand(42, J)), 'gleicher Bot, gleiche Zeit: gleiches Dorf');

console.log('Suche');
const g = botGegner(12, J, 0.3);
ok(g && g.id.startsWith('bot-') && Math.abs(g.level - 12) <= 2 && g.name === botName(g.bot) && g.dorf.orte.length > 0 && g.lager.holz > 0, `Gegner passend zu Level 12: ${g?.name}, Level ${g?.level}`);
const ids = new Set(); const aus = []; for (let i = 0; i < 5; i++) { const x = botGegner(12, J, 0.3, aus); ids.add(x.id); aus.push(x.id); }
ok(ids.size === 5, '„Nächster“ findet jedes Mal einen anderen');
ok(botGegner(12, J, 0.3, [], { [g.id]: J + H })?.id !== g.id, 'ein gerade überfallener Bot ist 8 Stunden geschützt');
ok(!!botGegner(1, J, 0.9) && !!botGegner(38, J, 0.1), 'für ganz neue und ganz große Dörfer gibt es Gegner');

console.log('Angriffe auf das eigene Dorf');
const neu = neuerSpielstand(J);
ok(!botAngriffFaellig(neu, J + 100 * H), 'ein neues Dorf wird nicht angegriffen (Erste Schritte)');
const st = neuerSpielstand(J); st.orte = alteOrte(); for (const k of Object.keys(st.stufe)) st.stufe[k] = 1; st.stufe.vorratshaus = 2; st.raubzuege = 2;
st.roh = { holz: 900, lehm: 900, eisen: 400, gold: 300 };
ok(!botAngriffFaellig(st, J), 'ohne geplanten Angriff passiert nichts');
planeBotAngriff(st, J, 0); ok(Math.abs(st.botAngriff.naechster - (J + BOT_PAUSE[0] * H)) < 1 && !botAngriffFaellig(st, J + 9 * H) && botAngriffFaellig(st, J + 10 * H), `nächster Angriff nach ${BOT_PAUSE[0]} bis ${BOT_PAUSE[1]} Stunden`);
ok(!botAngriffFaellig(st, J + 10 * H, J + 12 * H), 'nicht während des Schutzes aus dem Netz');
const vorher = { ...st.roh }, kopie = JSON.parse(JSON.stringify(st)), b = botUeberfall(st, J + 10 * H, 0.42), b2 = botUeberfall(kopie, J + 10 * H, 0.42);
ok(b.runen === b2.runen && JSON.stringify(b.beute) === JSON.stringify(b2.beute), 'gleicher Startwert, gleiches Ergebnis');
ok(ROHSTOFFE.every(k => vorher[k] - st.roh[k] === (b.beute[k] ?? 0) && (b.beute[k] ?? 0) <= Math.floor(vorher[k] * 0.2) + 1), `Verlust aus dem Lager, höchstens 20 % (${b.name}: ${b.runen} Runen, ${JSON.stringify(b.beute)})`);
ok(b.runen === 0 || st.botAngriff.schutz === J + 10 * H + SCHUTZ_STUNDEN * H, 'mit Rune: 8 Stunden Schutz');
ok(!botAngriffFaellig(st, J + 11 * H) && st.botAngriff.naechster >= J + 10 * H + BOT_PAUSE[0] * H, 'der nächste Angriff ist neu angesetzt');
ok(st.botBerichte.length === 1 && st.botBerichte[0].name === b.name, 'Bericht liegt im Spielstand');
// stärker ausgebautes Dorf verliert seltener
const zaehle = (stufe, mauer) => { let r = 0; for (let i = 0; i < 12; i++) { const s = neuerSpielstand(J); s.orte = alteOrte().filter(o => mauer || !['palisade', 'tor', 'wachturm'].includes(o.art));
  for (const k of Object.keys(s.stufe)) s.stufe[k] = stufe; s.raubzuege = 2; s.roh = { holz: 900, lehm: 900, eisen: 400, gold: 300 }; r += botUeberfall(s, J, (i + 0.5) / 12).runen; } return r / 12; };
const ohne = zaehle(1, false), mit = zaehle(1, true);
console.log(`    Runen der Angreifer: Stufe 1 ohne Mauer und Türme ${ohne.toFixed(1)}, mit ${mit.toFixed(1)}`);
ok(mit <= ohne, 'Mauer und Türme helfen gegen Bot-Angriffe');

console.log(fehler ? `\n${fehler} Prüfung(en) fehlgeschlagen` : '\nAlles grün');
process.exit(fehler ? 1 : 0);
