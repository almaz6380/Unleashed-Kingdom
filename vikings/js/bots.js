// Vikings – Computer-Dörfer, damit das Spiel schon mit wenigen echten Spielern voll wirkt (seit 9.12., Wunsch des Users:
// „Bot-Dörfer in der Suche“ und „Angriffe auf dich“, „gib den Bots normale Namen, damit man nicht merkt, dass es Bots
// sind“). Reine Rechnung wie sim.js: kein Math.random, kein Date, kein document. Zeit und Würfel kommen von außen.
//
// - Es gibt BOT_ZAHL feste Bot-Wikinger. Jeder hat aus seiner Nummer einen festen Namen, eine feste Lage seines Dorfs
//   und ein Start-Level; sein Level wächst mit der Zeit (BOT_WACHSEN), so trifft man bekannte Namen wieder.
// - botGegner sucht einen Bot, dessen Level nahe am Spieler liegt. Er sieht aus wie ein Gegner aus supabase
//   (gegner_suchen): { id, name, ruhm, dorf, lager }, dazu bot: n.
// - botUeberfall rechnet aus, wie ein Bot das Dorf des Spielers überfällt (Raubzug mit dem klugen Computer-Spieler).
//   Verlust wie bei echten Überfällen: höchstens BEUTE_ANTEIL aus zerstörten Lagern, danach SCHUTZ_STUNDEN Schutz.
import { mulberry32, Raubzug, botEingaben } from './sim.js';
import { DORF_GEBAEUDE, MAX_STUFE, ROHSTOFFE, neuerSpielstand, dorfLevel, lagerGrenze, bonus, aufstellung, raubzugFrei, ersteSchritte, loeseAus, ausgeloestIn } from './wirtschaft.js';
import { alteOrte, freierPlatz, neueId, landVon, hoechstens } from './dorfplan.js';
import { alsZiel, angriffsOrt } from './ziel.js';

export const BOT_ZAHL = 400;
export const BOT_START = Date.UTC(2026, 11, 1);           // ab hier wachsen die Bots
export const BOT_WACHSEN = 2 * 24 * 3600e3;                // alle 2 Tage ein Level mehr …
export const BOT_MAX_LEVEL = 119;                          // alles auf Stufe 10 (12 Gebäude × 10 − 1)
// Seit 22.12. (Stufe 4–10): vier Gruppen, damit es immer schwache und starke Gegner gibt. Bis BOT_GRUPPEN wachsen alle
// gleich (höchstens Level 38, wie App 1.0 es rechnet), danach [Level je 2 Tage, höchstens]; Gruppe 0 bleibt auf ihrem Start-Level.
export const BOT_GRUPPEN = Date.UTC(2027, 0, 1);
const GRUPPE = [null, [1, 38], [2, 80], [4, BOT_MAX_LEVEL]];
export const SCHUTZ_STUNDEN = 8;
export const BOT_PAUSE = [10, 20];                         // Stunden bis zum nächsten Bot-Angriff (von … bis)
const H = 3600e3;

// ---------- Namen: wie echte Spieler sie wählen (Groß-/Kleinschreibung, Zahlen, Unterstrich, Punkt) ----------
const VOR = ['Ragnvald', 'Thora', 'Eirik', 'Bjorn', 'Sigrid', 'Halvar', 'Astrid', 'Gunnar', 'Ingrid', 'Leif', 'Solveig', 'Torvald', 'Ylva', 'Arne',
  'Hakon', 'Frida', 'Sven', 'Runa', 'Ulf', 'Gudrun', 'Knut', 'Helga', 'Orm', 'Dagny', 'Vidar', 'Tove', 'Asger', 'Liv', 'Trygve', 'Saga', 'Egil', 'Brynja',
  'Ketil', 'Hild', 'Njal', 'Alva', 'Stein', 'Ragna', 'Ivar', 'Embla', 'Jarl', 'Kari', 'Odd', 'Ase', 'Finn', 'Signe', 'Rolf', 'Tyra', 'Hjalmar', 'Inga',
  'Max', 'Lukas', 'Jonas', 'Leon', 'Paul', 'Mia', 'Lena', 'Tim', 'Ben', 'Nico', 'Jan', 'Lea', 'Tom', 'Kai', 'Emil', 'Noah', 'Ole', 'Finja', 'Jule', 'Luca'];
const NACH = ['Eisenfaust', 'DerKühne', 'Wolfsherz', 'Sturmbart', 'Rabe', 'Axt', 'Hammer', 'Blutaxt', 'Graubart', 'Langschiff', 'Nordwind', 'Bär', 'Fjord',
  'Frost', 'Donner', 'Schild', 'Klinge', 'Runen', 'Met', 'Krieger', 'Jarl', 'Wolf', 'Eis', 'Sturm', 'Drache'];
const TIER = ['wolf', 'bear', 'raven', 'viking', 'warrior', 'axe', 'storm', 'frost', 'odin', 'thor', 'fenrir', 'king', 'gamer', 'pro', 'xd'];
function rohName(n, versuch = 0) {
  const r = mulberry32(9001 + n * 7919 + versuch * 104723), w = a => a[Math.floor(r() * a.length)], z = () => Math.floor(r() * 100), j = 70 + Math.floor(r() * 40);
  const v = w(VOR), art = Math.floor(r() * 8);
  const name = [
    () => v + z(),                                  // Ragnvald77
    () => v.toLowerCase() + '_' + w(VOR)[0].toLowerCase(),   // thora_k
    () => v + w(NACH),                              // EirikDerKühne
    () => v.toLowerCase() + '.' + w(VOR).slice(0, 1).toLowerCase(),   // bjorn.h
    () => w(TIER) + '_' + v.toLowerCase(),          // raven_sigrid
    () => 'Der' + w(NACH).replace(/^Der/, ''),      // DerWolfsherz
    () => v + String(1900 + j).slice(2),            // Leif98
    () => v.toLowerCase() + w(TIER),                // gunnarwolf
  ][art]();
  return name.slice(0, 16);
}
// Jeder Bot hat einen eigenen Namen (doppelte werden neu gewürfelt)
let NAMEN = null;
export function botName(n) {
  if (!NAMEN) { NAMEN = []; const da = new Set();
    for (let i = 0; i < BOT_ZAHL; i++) { let v = 0, x = rohName(i); while (da.has(x.toLowerCase())) x = rohName(i, ++v); da.add(x.toLowerCase()); NAMEN.push(x); } }
  return NAMEN[n] ?? rohName(n);
}

// ---------- Level ----------
const startLevel = n => 1 + Math.floor(mulberry32(31 + n * 104729)() * 30);   // 1 … 30
export function botLevel(n, jetzt) {
  const g = GRUPPE[n % 4], bis = Math.min(jetzt, BOT_GRUPPEN), alt = Math.min(38, startLevel(n) + Math.max(0, Math.floor((bis - BOT_START) / BOT_WACHSEN)));
  if (jetzt < BOT_GRUPPEN) return alt; if (!g) return startLevel(n);
  return Math.min(g[1], alt + Math.floor((jetzt - BOT_GRUPPEN) / BOT_WACHSEN * g[0]));
}

// Stufen der Gebäude für ein Level (Summe der Stufen − 1 = Level, wie dorfLevel). Reihenfolge je Bot etwas anders.
// Regel wie beim Spieler: kein Gebäude mehr als eine Stufe über dem Langhaus.
function stufenFuer(level, r) {
  const stufe = Object.fromEntries(Object.keys(DORF_GEBAEUDE).map(k => [k, k === 'langhaus' || k === 'palisade' ? 1 : 0]));
  const zuerst = ['vorratshaus', 'holzfaeller', 'lehmgrube', 'eisenmine'], dann = ['schmiede', 'wachturm', 'trainingsplatz', 'werft', 'kaserne', 'methalle'];
  for (let i = dann.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [dann[i], dann[j]] = [dann[j], dann[i]]; }
  const ziel = Math.min(BOT_MAX_LEVEL, Math.max(1, level)) + 1, summe = () => Object.values(stufe).reduce((a, b) => a + b, 0);
  for (let s = 1; s <= MAX_STUFE && summe() < ziel; s++) {
    if (s >= 2 && stufe.langhaus < s && summe() < ziel) stufe.langhaus = s;
    for (const g of [...zuerst, ...dann, 'palisade']) { if (summe() >= ziel) break; if (stufe[g] < s && s <= stufe.langhaus + 1) stufe[g] = s; }
  }
  return stufe;
}

// ---------- Ein Bot-Dorf ----------
// Lage: das Dorf von früher (alteOrte, vollständig), je Bot gespiegelt oder nicht; was noch nicht gebaut ist, fehlt.
// Mauer ab Level 6 nur vorn, ab Level 12 rundum; Türme: einer, ab Level 10 zwei.
export function botStand(n, jetzt) {
  const level = botLevel(n, jetzt), r = mulberry32(5 + n * 2654435761 % 1e9), stufe = stufenFuer(level, r), spiegeln = r() < 0.5;
  const st = neuerSpielstand(0); st.stufe = stufe;
  let orte = alteOrte().map(o => spiegeln ? { ...o, x: -o.x, r: (360 - (o.r ?? 0)) % 360 } : o);
  const gebaut = a => { const g = { holzfaeller: 'holzfaeller', lehmgrube: 'lehmgrube', eisenmine: 'eisenmine', vorratshaus: 'vorratshaus', schmiede: 'schmiede',
    trainingsplatz: 'trainingsplatz', werft: 'werft', wachturm: 'wachturm' }[a]; return !g || stufe[g] > 0; };
  orte = orte.filter(o => gebaut(o.art));
  const tuerme = orte.filter(o => o.art === 'wachturm'); if (level < 10 && tuerme.length > 1) orte = orte.filter(o => o !== tuerme[r() < 0.5 ? 0 : 1]);
  if (level < 6) orte = orte.filter(o => o.art !== 'palisade' && o.art !== 'tor');
  else if (level < 12) orte = orte.filter(o => o.art !== 'palisade' || o.z < -27);   // nur die hintere Reihe samt Tor
  orte = orte.filter(o => !['kiefer', 'felsen', 'truhe', 'baumaterial', 'runenstein'].includes(o.art) || r() < 0.6);
  for (const art of ['kaserne', 'methalle']) if (stufe[art] > 0) orte.push({ id: art + '1', art, x: (r() - 0.5) * 30, z: -4 + r() * 10, r: r() < 0.5 ? 0 : 90 });
  // jedes Gebäude nach denselben Regeln wie beim Spieler setzen (Bauland, keine Überlappung); wichtige zuerst
  const reihe = o => o.art === 'langhaus' ? 0 : ['palisade', 'tor', 'wachturm'].includes(o.art) ? 1 : ['kiefer', 'felsen', 'truhe', 'baumaterial', 'runenstein', 'huette', 'fischerhuette', 'feuerstelle'].includes(o.art) ? 3 : 2;
  const gesetzt = [];
  for (const o of [...orte].sort((a, b) => reihe(a) - reihe(b))) { const p = freierPlatz(gesetzt, o.art, o.x, o.z, o.r ?? 0, landVon(80));   // 80 Felder wie bis 25.12.: die Computer-Dörfer bleiben gleich
    if (p && (reihe(o) !== 1 || Math.hypot(p.x - o.x, p.z - o.z) < 0.5)) gesetzt.push({ ...p, id: neueId(gesetzt, o.art) }); }
  st.orte = gesetzt; stelleWehrAuf(st, level, mulberry32(4711 + n * 15485863 % 1e9));   // eigener Zufall: alles andere bleibt gleich
  // Lager: zwischen 30 und 90 % der Grenze, jeden halben Tag neu gefüllt
  const lr = mulberry32(77 + n * 31 + Math.floor(jetzt / (12 * H)) * 7);
  st.roh = Object.fromEntries(ROHSTOFFE.map(k => [k, Math.round(lagerGrenze(st, k) * (0.3 + 0.6 * lr()))]));
  st.schritte = Object.fromEntries(Object.keys(st.schritte ?? {}).map(k => [k, true]));
  return st;
}
// Verteidigungen eines Bots (seit 26.12.): je nach Langhaus, nicht jeder hat alles. Ihre Stufen zählen nicht zum Level.
function stelleWehrAuf(st, level, r) {
  const lh = st.stufe.langhaus, land = landVon(80);
  for (const [art, wo] of [['falle', [[-12, -22], [12, -22], [-22, 0], [22, 0], [0, 14], [-8, -24], [8, -24], [0, -22]]], ['speerschleuder', [[-10, -22], [10, -22]]], ['katapult', [[8, -4], [-8, -4]]], ['pechkessel', [[-22, -12], [22, -12], [0, -24]]]]) {
    const da = r() < 0.75, g = DORF_GEBAEUDE[art]; if (lh < g.ab || !da) continue;
    st.stufe[art] = Math.max(1, Math.min(MAX_STUFE, lh - 1));
    for (const [x, z] of wo.slice(0, hoechstens(art, st.stufe))) { const p = freierPlatz(st.orte, art, x + Math.round((r() - 0.5) * 4), z, 0, land);
      if (p && Math.hypot(p.x - x, p.z - z) < 14) st.orte.push({ ...p, id: neueId(st.orte, art) }); } }
}
const botRuhm = (n, level) => Math.max(0, Math.round(level * 18 + (mulberry32(13 + n)() - 0.5) * 60));

// Als Gegner wie aus supabase (gegner_suchen): { id, name, ruhm, dorf, lager, bot }
export function alsGegner(n, jetzt) {
  const st = botStand(n, jetzt), level = botLevel(n, jetzt);
  return { id: 'bot-' + n, bot: n, name: botName(n), ruhm: botRuhm(n, level), level, dorf: { orte: st.orte, stufe: st.stufe }, lager: st.roh };
}

// Einen Bot nahe am Level des Spielers wählen. wurf: Zahl 0…1 von außen; ausser: schon übersprungene ids;
// geschuetzt: { 'bot-n': bis } (nach einem Überfall SCHUTZ_STUNDEN Ruhe, wie bei echten Spielern)
export function botGegner(spielerLevel, jetzt, wurf = 0.5, ausser = [], geschuetzt = {}) {
  const passend = [];
  for (let spanne = 2; spanne <= BOT_MAX_LEVEL && passend.length < 8; spanne += 2) {
    passend.length = 0;
    for (let n = 0; n < BOT_ZAHL; n++) { const id = 'bot-' + n; if (ausser.includes(id) || (geschuetzt[id] ?? 0) > jetzt) continue;
      if (Math.abs(botLevel(n, jetzt) - spielerLevel) <= spanne) passend.push(n); }
  }
  if (!passend.length) return null;
  return alsGegner(passend[Math.min(passend.length - 1, Math.floor(wurf * passend.length))], jetzt);
}

// ---------- Bots greifen an ----------
// Ist ein Bot-Angriff fällig? Erst nach den Ersten Schritten und dem ersten eigenen Raubzug, nicht im Schutz.
// stand.botAngriff = { naechster, schutz } (Zeitpunkte). schutzOnline: Schutz aus dem Netz (echte Überfälle), 0 ohne Konto.
export function botAngriffFaellig(stand, jetzt, schutzOnline = 0) {
  if (!raubzugFrei(stand) || ersteSchritte(stand).some(s => !s.fertig) || (stand.raubzuege ?? 0) < 1) return false;
  const a = stand.botAngriff; if (!a?.naechster) return false;
  return jetzt >= a.naechster && jetzt >= (a.schutz ?? 0) && jetzt >= schutzOnline;
}
// Nächsten Angriff ansetzen (wurf 0…1 von außen)
export function planeBotAngriff(stand, jetzt, wurf = 0.5) {
  stand.botAngriff ??= {}; stand.botAngriff.naechster = Math.max(jetzt, stand.botAngriff.schutz ?? 0) + (BOT_PAUSE[0] + wurf * (BOT_PAUSE[1] - BOT_PAUSE[0])) * H;
}
// Truppe eines Bots: wie der Spieler sie hätte (Aufstellung samt Trainingsplatz, Bonus von Schmiede usw.)
export function botTruppe(n, jetzt) { const st = botStand(n, jetzt); return { truppe: aufstellung(st), bonus: bonus(st) }; }

// Der Überfall selbst: wiederholbar (gleicher Startwert, gleiches Ergebnis). Zieht die Beute vom Lager ab, setzt
// Schutz und den nächsten Angriff, legt einen Bericht in stand.botBerichte. Gibt den Bericht zurück.
export function botUeberfall(stand, jetzt, wurf = 0.5) {
  const level = dorfLevel(stand), n = botGegner(Math.max(1, level - 1), jetzt, wurf, [], stand.botSchutz ?? {})?.bot ?? 0;
  const { truppe, bonus: b } = botTruppe(n, jetzt), ziel = alsZiel(stand, 'Dein Dorf'), seed = 1 + Math.floor(wurf * 1e6);
  const kampf = Raubzug.wiederhole(seed, ziel, truppe, botEingaben('klug', truppe, angriffsOrt(ziel)), b);
  const runen = kampf.runen(), weg = {};
  for (const k of ROHSTOFFE) { const v = Math.max(0, Math.min(stand.roh[k] ?? 0, kampf.beute[k] ?? 0)); stand.roh[k] = (stand.roh[k] ?? 0) - v; if (v) weg[k] = v; }
  stand.botAngriff ??= {};
  const fallen = loeseAus(stand, ausgeloestIn(kampf));
  if (runen >= 1) stand.botAngriff.schutz = jetzt + SCHUTZ_STUNDEN * H;
  planeBotAngriff(stand, jetzt, (wurf * 7.31) % 1);
  const bericht = { id: 'b' + jetzt, zeit: jetzt, bot: n, name: botName(n), runen, prozent: kampf.prozent(), beute: weg, seed, ...(fallen ? { fallen } : null) };
  stand.botBerichte = [...(stand.botBerichte ?? []), bericht].slice(-20);
  return bericht;
}
