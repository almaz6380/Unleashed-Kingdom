// Prüft das Nachrechnen von Überfällen (js/pruefung.js, seit 10.12.): ein ehrlich gespielter Überfall ergibt auf dem
// Server dieselben Runen und dieselbe Beute; gemogelte Angaben bringen nichts oder werden abgewiesen.
// Aufruf im Repo-Ordner:  node vikings/tests/pruefung.test.mjs
import fs from 'fs';
import { fileURLToPath } from 'url';
import { pruefeUeberfall, truppeErlaubt, stufenVon, MAX_EINGABEN } from '../js/pruefung.js';
import { Raubzug, botEingaben, TRUPPE } from '../js/sim.js';
import { bonus, aufstellung, neuerSpielstand } from '../js/wirtschaft.js';
import { botStand } from '../js/bots.js';
import { alsZiel, angriffsOrt } from '../js/ziel.js';

let fehler = 0;
const ok = (bed, text) => { console.log((bed ? '  ✓ ' : '  ✗ ') + text); if (!bed) fehler++; };
const J = Date.UTC(2026, 11, 10, 12);

console.log('Reine Rechnung');
const code = fs.readFileSync(fileURLToPath(new URL('../js/pruefung.js', import.meta.url)), 'utf8').replace(/\/\/.*$/gm, '');
for (const v of ['Math.random', 'Date.now', 'new Date', 'document', 'window']) ok(!code.includes(v), `kein ${v} in pruefung.js`);

// Angreifer: ein gut ausgebautes Dorf; Opfer: Computer-Dörfer verschiedener Größe (gleiche Form wie spieler.dorf)
const voll = { langhaus: 3, holzfaeller: 3, lehmgrube: 3, eisenmine: 3, vorratshaus: 3, schmiede: 3, trainingsplatz: 3, wachturm: 3, palisade: 3, werft: 3, methalle: 3, kaserne: 3 };
const angreifer = { ...neuerSpielstand(J), stufe: { ...neuerSpielstand(J).stufe, ...voll } };
const hochgeladen = { orte: angreifer.orte, stufe: angreifer.stufe, v: 3 };
const opfer = n => { const s = botStand(n, J); return { dorf: { orte: s.orte, stufe: s.stufe, v: 3 }, lager: s.roh }; };
// so spielt das Handy: Kampf live, am Ende r.runen(), r.beute, r.eingaben
function spiele(ziel, truppe, b, seed, plan) {
  const feind = alsZiel({ ...ziel.dorf, roh: ziel.lager }, 'X'), r = new Raubzug(seed, feind, truppe, b);
  const p = (plan ?? botEingaben('klug', truppe, angriffsOrt(feind))).sort((a, c) => a.tick - c.tick); let i = 0;
  while (!r.fertig) { while (i < p.length && p[i].tick <= r.tick) { const e = p[i++]; if (e.art === 'setze') r.setze(e.typ, e.x, e.z); else if (e.art === 'schrei') r.schreie(); }
    if (!r.fertig) r.step(); }
  return r;
}

console.log('Ehrlich gespielt: der Server kommt aufs Gleiche');
const truppe = aufstellung(angreifer), b = bonus(angreifer);
let gleich = 0, runenSumme = 0; const N = 8;
for (let n = 0; n < N; n++) {
  const z = opfer(n * 37 + 5), seed = 1000 + n, r = spiele(z, truppe, b, seed);
  const p = pruefeUeberfall({ angreifer: hochgeladen, ziel: z, name: 'X', seed, eingaben: JSON.parse(JSON.stringify(r.eingaben)), truppe });
  if (p.ok && p.runen === r.runen() && Object.keys(r.beute).every(k => p.beute[k] === Math.floor(r.beute[k]))) gleich++;
  runenSumme += r.runen();
}
ok(gleich === N, `${gleich} von ${N} Überfällen ergeben auf dem Server dieselben Runen und dieselbe Beute (im Mittel ${(runenSumme / N).toFixed(1)} Runen)`);
const z0 = opfer(5), r0 = spiele(z0, truppe, b, 7);
const t0 = Date.now(); pruefeUeberfall({ angreifer: hochgeladen, ziel: z0, seed: 7, eingaben: r0.eingaben, truppe });
console.log(`    Nachrechnen dauert ${Date.now() - t0} ms`);

console.log('Gemogelt');
const ohne = { ...z0 }; const leer = pruefeUeberfall({ angreifer: hochgeladen, ziel: ohne, seed: 7, eingaben: [], truppe });
ok(leer.ok && leer.runen === 0 && Object.values(leer.beute).every(v => v === 0), 'ohne abgesetzte Krieger: 0 Runen, keine Beute (egal, was das Handy meldet)');
const andereSeed = pruefeUeberfall({ angreifer: hochgeladen, ziel: z0, seed: 8, eingaben: r0.eingaben, truppe });
ok(andereSeed.ok, 'andere Startzahl wird einfach nachgerechnet (das Ergebnis gilt, nicht die Meldung)');
const neu = { orte: [], stufe: neuerSpielstand(J).stufe };
ok(!truppeErlaubt({ stufe: stufenVon(neu) }, { anfuehrer: 1, berserker: 5 }), 'Berserker ohne Kaserne: abgewiesen');
ok(!pruefeUeberfall({ angreifer: neu, ziel: z0, seed: 7, eingaben: r0.eingaben, truppe }).ok, 'volle Truppe mit kleinem Dorf (zu viele Plätze, Kaserne fehlt): abgewiesen');
ok(!truppeErlaubt({ stufe: stufenVon(hochgeladen) }, { ...truppe, anfuehrer: 2 }), 'zwei Anführer: abgewiesen');
ok(!truppeErlaubt({ stufe: stufenVon(hochgeladen) }, { ...truppe, wache: 3 }), 'feindliche Figuren in der eigenen Truppe: abgewiesen');
ok(!truppeErlaubt({ stufe: stufenVon(hochgeladen) }, { ...truppe, axt: (truppe.axt ?? 0) + 5 }), 'mehr Krieger als Plätze: abgewiesen');
ok(truppeErlaubt({ stufe: stufenVon({ stufe: neuerSpielstand(J).stufe }) }, aufstellung(neuerSpielstand(J))) && truppeErlaubt({ stufe: stufenVon(neu) }, TRUPPE), 'Standard-Truppe eines neuen Dorfs ist erlaubt');
ok(!pruefeUeberfall({ angreifer: hochgeladen, ziel: z0, seed: 7, eingaben: Array.from({ length: MAX_EINGABEN + 1 }, () => ({ tick: 1, art: 'schrei' })), truppe }).ok, `mehr als ${MAX_EINGABEN} Eingaben: abgewiesen`);
ok(!pruefeUeberfall({ angreifer: hochgeladen, ziel: z0, seed: 7, eingaben: [{ tick: 'x', art: 'setze' }], truppe }).ok, 'kaputte Eingaben: abgewiesen');
ok(!pruefeUeberfall({ angreifer: hochgeladen, ziel: z0, seed: 7.5, eingaben: [], truppe }).ok, 'kaputte Startzahl: abgewiesen');
// Stärke gemogelt: das Handy rechnet mit voller Schmiede, hochgeladen ist ein schwächeres Dorf → der Server rechnet schwächer
const schwach = { ...hochgeladen, stufe: { ...hochgeladen.stufe, schmiede: 0, trainingsplatz: 3, werft: 0 } };
let weniger = 0, mehr = 0;
for (let n = 0; n < 6; n++) { const z = opfer(n * 53 + 11), r = spiele(z, truppe, b, 50 + n), p = pruefeUeberfall({ angreifer: schwach, ziel: z, seed: 50 + n, eingaben: r.eingaben, truppe });
  if (p.ok && p.runen < r.runen()) weniger++; if (p.ok && p.runen > r.runen()) mehr++; }
ok(mehr === 0, `mit stärkerem Dorf gespielt als hochgeladen: der Server gibt nie mehr Runen (${weniger} von 6 weniger)`);

console.log(fehler ? `\n${fehler} Prüfung(en) fehlgeschlagen` : '\nAlles grün');
process.exit(fehler ? 1 : 0);
