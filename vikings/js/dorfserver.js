// Das Dorf auf dem Server (seit 10.12., Wunsch des Users: „Dann machen wir halt alles auf den Server, damit es klappt!“).
// Reine Rechnung wie sim.js und wirtschaft.js: kein Math.random, kein Date, kein document. Zeit (jetzt) und Zufall
// (wurf) kommen von außen. Dieselbe Datei läuft
// - auf dem Server (Supabase Edge Function `supabase/functions/dorf`, lädt sie samt Regeln von GitHub Pages): dort ist
//   sie die einzige Wahrheit über Rohstoffe, Gebäude, Lage, Aufgaben, Kämpfe und Beute;
// - auf dem Handy (js/server.js), damit ein Tipp sofort wirkt; die Antwort des Servers ersetzt danach alles;
// - in den Tests (Node) und im nachgespielten Server der Browser-Tests.
// Das Handy schickt nur noch Wünsche (Aktionen). Was nicht erlaubt ist, weist fuehreAus ab und ändert nichts.
import { DORF_GEBAEUDE, ROHSTOFFE, MAX_STUFE, neuerSpielstand, ergaenze, aktualisiere, sammle, kannVerbessern, verbessere, mauerPreis, kannMauer, verbessereMauer, sofort, bezahle,
  holeLohn, holeAufgabe, holeWochenAufgabe, stelleAuf, bonus, dorfwache, bereiteTruppe, verbrauche, kannAusbauen, baueKriegerAus, fehlende, bildeAus, goldFuerKrieger, sofortKrieger, raubzugFrei, dorfFrei, schlachtFrei, mehrBeute,
  verbucheBeute, meldeRaubzug, schlachtLohn, meldeSchlacht, kampfkraft, lagerGrenze, kaufeArbeiter2, raeume, machScharf, loeseAus, ausgeloestIn, ausgeloeste, stelleWacheAuf, schreibeGut, SHOP, preisFuer, fuellPreis, fuelleAuf } from './wirtschaft.js';
import { BAUARTEN, landFuer, hindernisse, passt, rasterOrt, anzahl, hoechstens, neueId, stueckStufe, kleinsteMauer } from './dorfplan.js';
import { Raubzug, Feldschlacht, DOERFER, SCHLACHTEN, BEUTE, dorfNr, staerkerDorf, staerkereSchlacht } from './sim.js';
import { alsZiel } from './ziel.js';
import { alsGegner, botAngriffFaellig, planeBotAngriff, botUeberfall, SCHUTZ_STUNDEN } from './bots.js';
import { eingabenGueltig, truppeErlaubt } from './pruefung.js';
import { holeTageslohn, lassTreiben, birgTreibgut, handle, schonzeit, ersterRaubzug, ERSTER_STAERKE, zauberVon, pruefeSaison, verstaerkt, nimmVerstaerkung, spende, holeTruhe } from './mehr.js';

// Fassung der Regeln: bei JEDER Änderung an Regeln, die der Server rechnet (sim.js, wirtschaft.js, dorfplan.js, bots.js,
// ziel.js, pruefung.js, diese Datei), um 1 erhöhen. Ist das Handy älter als der Server, lädt es neu; ist der Server
// älter, rechnet er mit seinen Regeln (seine Antwort gilt) und das Handy zeigt einen Hinweis.
export const REGELN = 13;   // 13: Reiter (ab Kaserne 4); 12: Fähigkeiten und Zauber im Kampf, Tageslohn, Treibgut, Händler, Schonzeit, erster Raubzug sofort, Ligen, Verstärkung und Truhe im Clan (js/mehr.js); 11: Katapult, Speerschleuder, Pechkessel, Fallgruben (26.12.); 10: Krieger ausbauen und ausbilden (25.12.); 9: Bauzeit ab Stufe 4 doppelt so lang (26.12., Wunsch des Users); 8: Land nach Langhaus-Stufe, Wildwuchs, eigene Dorfwache (26.12.); 6: bis zu 80 Mauerstücke (24.12.); 5: Gold beim ersten Bau, Auffüllen, Schmuck für Gold (22.12.); 2: Vorratshaus-Platz 8 m (11.12.); 3: Bauarbeiter und Shop (15.12.); 4: Stufe 4–10, Gegner wachsen mit (22.12.)
export const KAMPF_MINUTEN = 10;          // ein Kampf ohne Ende nach so vielen Minuten zählt als verloren
export const UMZUG_BIS = Date.UTC(2027, 0, 1);   // bis dahin wird ein Dorf, das nur auf dem Handy lag, einmal übernommen
const H = 3600e3;

const kopie = x => JSON.parse(JSON.stringify(x));
const zahl = (x, min, max) => Math.max(min, Math.min(max, Number.isFinite(+x) ? +x : min));
const nein = fehler => ({ ok: false, fehler });
const blockListe = l => Array.isArray(l) ? l.filter(b => b && typeof b.id === 'string').map(b => ({ id: b.id.slice(0, 40), name: String(b.name ?? '').slice(0, 16) })).slice(-100) : [];

// Neues Dorf auf dem Server
export const neuesDorf = jetzt => { const s = neuerSpielstand(jetzt); s.server = REGELN; return s; };

// Ein Dorf, das bisher nur auf dem Handy lag, einmal übernehmen (Umzug): Form prüfen, Zahlen begrenzen, Unsinn weg.
// Ehrlich: Was darin steht, kann der Server nicht nachprüfen; deshalb nur bis UMZUG_BIS und nur einmal je Konto.
export function bereinige(roh, jetzt) {
  if (!roh || typeof roh !== 'object' || !roh.stufe || typeof roh.stufe !== 'object' || !roh.roh) return null;
  let s; try { s = ergaenze(kopie(roh)); } catch (_) { return null; }
  const neu = neuerSpielstand(jetzt), d = { ...neu, v: 3, server: REGELN, zeit: Math.min(jetzt, zahl(s.zeit, 0, jetzt)) };
  for (const k of Object.keys(DORF_GEBAEUDE)) d.stufe[k] = Math.floor(zahl(s.stufe[k], k === 'langhaus' || k === 'palisade' ? 1 : 0, MAX_STUFE));
  for (const k of Object.keys(DORF_GEBAEUDE)) if (k !== 'langhaus' && d.stufe[k] > d.stufe.langhaus + 1) d.stufe[k] = d.stufe.langhaus + 1;
  for (const r of ROHSTOFFE) d.roh[r] = Math.floor(zahl(s.roh[r], 0, lagerGrenze(d, r)));
  for (const g of Object.keys(d.voll)) d.voll[g] = zahl(s.voll?.[g], 0, 1e6);
  d.landMin = s.landMin === 0 ? 0 : 80;
  // Orte: nur bekannte Arten, nicht mehr als erlaubt, jeder muss passen; Gebäude ohne Stufe fallen weg
  d.orte = [];
  for (const o of Array.isArray(s.orte) ? s.orte : []) {
    const b = BAUARTEN[o?.art]; if (!b || typeof o.id !== 'string' || o.id.length > 40 || d.orte.some(q => q.id === o.id)) continue;
    if (anzahl(d.orte, o.art) >= hoechstens(o.art, d.stufe) || (b.geb && d.stufe[b.geb] === 0 && !(s.bau?.geb === b.geb))) continue;
    const ort = rasterOrt({ id: o.id, art: o.art, x: zahl(o.x, -100, 100), z: zahl(o.z, -100, 100), r: zahl(o.r, 0, 270) });
    if (o.art === 'palisade') ort.s = Math.floor(zahl(o.s, 1, Math.min(MAX_STUFE, d.stufe.langhaus + 1)));
    if (passt(d.orte, ort, landFuer(d)).ok) d.orte.push(ort);
  }
  if (!d.orte.some(o => o.art === 'langhaus')) d.orte.unshift(...neu.orte.filter(o => passt(d.orte, o).ok));
  if (s.bau && DORF_GEBAEUDE[s.bau.geb] && d.orte.some(o => BAUARTEN[o.art].geb === s.bau.geb)) { const st = d.stufe[s.bau.geb] + 1;
    if (st <= MAX_STUFE) d.bau = { geb: s.bau.geb, stufe: st, bis: Math.min(zahl(s.bau.bis, 0, jetzt + 48 * H), jetzt + DORF_GEBAEUDE[s.bau.geb].zeit[st] * 60e3) }; }
  d.raubzuege = Math.floor(zahl(s.raubzuege, 0, 1e6));
  d.schritte = Object.fromEntries(Object.keys(neu.schritte).map(k => [k, s.schritte ? !!s.schritte[k] : d.stufe[k] >= 1]));   // ganz alte Dörfer: Gebautes gilt als abgeholt
  d.karte = { runen: {}, schlachten: {} };
  for (const [n, v] of Object.entries(s.karte?.runen ?? {})) if (n === 'spieler' || DOERFER[+n - 1]) d.karte.runen[n] = Math.floor(zahl(v, 0, 3));
  for (const [n, v] of Object.entries(s.karte?.schlachten ?? {})) if (SCHLACHTEN[+n - 1]) d.karte.schlachten[n] = Math.floor(zahl(v, 0, 3));
  if (s.aufstellung) stelleAuf(d, s.aufstellung.truppe);
  if (s.wache) stelleWacheAuf(d, s.wache);
  delete d.wild; ergaenze(d);   // Wildwuchs fängt neu an
  for (const k of ['kapitel2Gesehen', 'kapitel3Gesehen']) if (s[k]) d[k] = true;
  if (Array.isArray(s.berichte)) d.berichte = s.berichte.filter(x => typeof x === 'string' || Number.isInteger(x)).slice(-50);
  if (Array.isArray(s.blockiert)) d.blockiert = blockListe(s.blockiert);
  return d;
}

// Beute aus dem Dorf eines überfallenen Spielers abziehen (höchstens, was da ist). Gibt zurück, was wirklich fehlt.
// fallen: ausgelöste Fallgruben (seit 26.12.)
export function zieheAb(stand, beute, jetzt, fallen = []) {
  aktualisiere(stand, jetzt); loeseAus(stand, fallen); delete stand.verstaerkung; const weg = {};   // die Verstärkung aus dem Clan hat gekämpft und zieht ab
  for (const r of ROHSTOFFE) { const n = Math.max(0, Math.min(Math.floor(stand.roh[r] ?? 0), Math.floor(+beute?.[r] || 0))); stand.roh[r] -= n; if (n) weg[r] = n; }
  return weg;
}

// Dorf und Lager, wie andere Spieler es sehen (spieler.dorf, spieler.lager)
export const abbild = s => ({ orte: s.orte, stufe: s.stufe, v: s.v, ...(dorfwache(s) ? { wache: dorfwache(s) } : null),   // nur wer fertig ausgebildet ist
  ...(Object.keys(s.krieger?.stufen ?? {}).length ? { krieger: { stufen: s.krieger.stufen } } : null), ...(verstaerkt(s) ? { verst: s.verstaerkung } : null) });
export const lagerVon = s => Object.fromEntries(ROHSTOFFE.map(k => [k, Math.floor(s.roh[k] ?? 0)]));

// ---------- Kämpfe ----------
// kampfStart legt fest, wogegen gekämpft wird, mit welcher Truppe und welcher Startzahl (vom Server, damit niemand eine
// günstige ausprobieren kann). kampfEnde rechnet den Kampf aus den Eingaben nach und verbucht.
function feindVon(l) {
  if (l.art === 'dorf') return staerkerDorf(dorfNr(l.nr, !!l.wehr), l.kraft);   // ohne kraft: Kampf von vor dem 22.12. oder App 1.0
  if (l.art === 'schlacht') return staerkereSchlacht(SCHLACHTEN[l.nr - 1], l.kraft);
  return alsZiel({ ...l.ziel.dorf, roh: l.ziel.lager ?? {} }, l.name);
}
const kampfKlasse = l => l.art === 'schlacht' ? Feldschlacht : Raubzug;

// App-Fassungen vor Regeln 4 kennen nur Stufe 1–3: für sie zählen Gegner-Dörfer höchstens als Stufe 3 und wachsen nicht
const nurBis3 = dorf => ({ ...dorf, stufe: Object.fromEntries(Object.entries(dorf.stufe ?? {}).map(([k, n]) => [k, Math.min(3, n)])) });
// Ältere Apps kennen den Schmuck für Gold nicht und würden daran abstürzen: für sie bleibt er unsichtbar (im Dorf steht er weiter)
// Apps vor Regeln 7 kennen nur eine Stufe für die ganze Mauer: Sie sehen die des schwächsten Stücks (auch als Gegner, sonst rechnen Handy und Server verschieden)
export function fuerAlte(stand, regeln) {
  if (regeln >= 13 || !stand?.orte) return stand;
  stand = ohneReiter(stand); if (regeln >= 12) return stand;   // vor Regeln 13: kein Reiter (im Dorf bleibt er)
  if (stand.verst) { const { verst, ...rest } = stand; stand = rest; }   // vor Regeln 12: keine Verstärkung aus dem Clan
  if (regeln >= 11) return stand;
  stand = ohneWehr(stand); if (regeln >= 10) return stand;   // vor Regeln 11: die neuen Verteidigungen bleiben unsichtbar (im Dorf stehen sie weiter)
  { const { krieger, ...rest } = stand; stand = rest; }   // vor Regeln 10: kein Ausbau, keine Ausbildung
  if (regeln >= 8) return stand;
  const { wache, wild, ...rest } = stand; stand = rest;   // vor Regeln 8: weder eigene Dorfwache noch Wildwuchs
  if (regeln >= 7) return stand;
  const orte = stand.orte.filter(o => regeln >= 5 || !BAUARTEN[o.art]?.gold).map(({ s, ...o }) => o);
  return { ...stand, orte, stufe: { ...stand.stufe, ...(stand.stufe ? { palisade: orte.some(o => o.art === 'palisade') ? kleinsteMauer(stand) : stand.stufe.palisade } : null) } };
}
// Ein Stand oder das Abbild eines Dorfs ohne den Reiter: Apps vor Regeln 13 kennen ihn nicht
const ohne = t => { if (!t || !('reiter' in t)) return t; const { reiter, ...rest } = t; return rest; };
export function ohneReiter(stand) {
  const k = stand.krieger, hat = t => !!t && 'reiter' in t;
  if (!['wache', 'verst', 'verstaerkung'].some(f => hat(stand[f])) && !hat(stand.aufstellung?.truppe) && !hat(stand.laufend?.truppe)
    && !['fertig', 'wache', 'stufen'].some(f => hat(k?.[f])) && !k?.reihe?.some(r => r.typ === 'reiter') && k?.bau?.typ !== 'reiter') return stand;   // nichts zu tun: derselbe Stand
  const neu = { ...stand };
  for (const f of ['wache', 'verst', 'verstaerkung']) if (neu[f]) neu[f] = ohne(neu[f]);
  if (neu.aufstellung?.truppe) neu.aufstellung = { ...neu.aufstellung, truppe: ohne(neu.aufstellung.truppe) };
  if (neu.laufend?.truppe) neu.laufend = { ...neu.laufend, truppe: ohne(neu.laufend.truppe) };
  if (k) { const n = { ...k };
    for (const f of ['fertig', 'wache', 'stufen']) if (n[f]) n[f] = ohne(n[f]);
    if (n.reihe) n.reihe = n.reihe.filter(r => r.typ !== 'reiter');
    if (n.bau?.typ === 'reiter') delete n.bau;
    neu.krieger = n; }
  return neu;
}
const istWehr = art => !!BAUARTEN[art]?.wehr;
function ohneWehr(stand) {
  const { bau, neben, ...s } = stand, L = [bau, ...(neben ?? [])].filter(b => b && !istWehr(b.geb));
  return { ...s, ...('bau' in stand ? { bau: L[0] ?? null } : null), ...(L.length > 1 ? { neben: L.slice(1) } : null), orte: s.orte.filter(o => !istWehr(o.art)),
    ...(s.stufe ? { stufe: Object.fromEntries(Object.entries(s.stufe).filter(([g]) => !istWehr(g))) } : null) };
}
export const UPDATE_NOETIG = 'Bitte aktualisiere die App. · Please update the app.';
export const zuAlt = (stand, regeln) => regeln < 4 && Object.values(stand?.stufe ?? {}).some(n => n > 3);

function kampfStart(s, d, { jetzt, wurf, gegner, regeln = REGELN }) {
  const erster = regeln >= 12 && d?.art === 'dorf' && d.nr === 1 && ersterRaubzug(s);   // der allererste Raubzug geht sofort, mit sicherem Sieg
  if (!raubzugFrei(s) && !erster) return nein('Zuerst ein Vorratshaus bauen');
  const art = d?.art, l = { art, start: jetzt };
  if (art === 'dorf') { const n = d.nr; if (!Number.isInteger(n) || !DOERFER[n - 1]) return nein('Dieses Dorf gibt es nicht');
    if (!dorfFrei(s, n)) return nein('Dieses Dorf ist noch gesperrt'); l.nr = n; }
  else if (art === 'schlacht') { const n = d.nr; if (!Number.isInteger(n) || !SCHLACHTEN[n - 1]) return nein('Diese Schlacht gibt es nicht');
    if (!schlachtFrei(s, n)) return nein('Diese Schlacht ist noch gesperrt'); l.nr = n; }
  else if (art === 'bot') { const n = d.bot; if (!Number.isInteger(n) || n < 0 || n >= 400) return nein('Diesen Gegner gibt es nicht');
    if ((s.botSchutz?.['bot-' + n] ?? 0) > jetzt) return nein('Dieses Dorf ist gerade geschützt');
    const g = alsGegner(n, jetzt); Object.assign(l, { bot: n, name: g.name, ziel: { dorf: g.dorf, lager: g.lager } }); }
  else if (art === 'spieler') { if (!gegner?.dorf?.orte) return nein('Dieser Gegner ist nicht mehr frei');   // der Server hat ihn geladen und geprüft
    Object.assign(l, { opfer: gegner.id, name: gegner.name, ziel: { dorf: gegner.dorf, lager: gegner.lager ?? {} } }); }
  else return nein('Unbekannter Kampf');
  l.seed = 1 + Math.floor(wurf() * 0x3fffffff);
  if (s.laufend) rechneAb(s);   // ein Kampf, der nie zu Ende gemeldet wurde: seine Krieger sind weg
  // Vor Regeln 10 zieht immer die volle Truppe ohne Ausbau los, und niemand geht verloren
  const alt = regeln < 10; let wer = alt ? { ...s, krieger: undefined } : s; if (alt) l.alt = true;
  if (regeln < 13) wer = { ...wer, server: 12 };   // Apps vor Regeln 13 ziehen ohne Reiter los (js/wirtschaft.js kenntReiter)
  l.truppe = bereiteTruppe(wer); l.bonus = bonus(wer); if (alt) l.bonus.altWeg = true;   // altWeg: ihre Krieger kennen den Weg durch eine Mauerlücke nicht
  if (regeln >= 12) { l.bonus.kraft = true; const z = zauberVon(wer); if (Object.keys(z).length) l.bonus.zauber = z; if (schonzeit(s)) l.schon = true;
    if (erster) { l.erster = true; l.bonus.schaden *= ERSTER_STAERKE; l.bonus.leben *= ERSTER_STAERKE; } }
  if (regeln >= 11 && art === 'dorf') l.wehr = true;
  if (regeln < 13 && l.ziel?.dorf) l.ziel = { ...l.ziel, dorf: ohneReiter(l.ziel.dorf) };   // als Dorfwache oder Verstärkung des Gegners
  if (regeln < 11 && l.ziel) l.ziel = { ...l.ziel, dorf: fuerAlte(l.ziel.dorf, regeln) };   // sonst rechnet die alte App mit einem anderen Feld als der Server
  if (regeln < 6 && l.ziel) l.ziel = { ...l.ziel, dorf: { ...l.ziel.dorf, altMauer: true } };   // die ältere App rechnet mit voller Mauer, der Server dann auch
  if (regeln < 4) { if (l.ziel) l.ziel = { ...l.ziel, dorf: nurBis3(l.ziel.dorf) }; } else if (art === 'dorf' || art === 'schlacht') l.kraft = kampfkraft(wer);
  s.laufend = l;
  return { ok: true, antwort: { seed: l.seed, truppe: l.truppe, bonus: l.bonus, kraft: l.kraft, wehr: l.wehr, schon: l.schon, erster: l.erster, art, nr: l.nr, bot: l.bot, name: l.name, ziel: l.ziel } };
}

// Krieger eines beendeten Kampfs abziehen: `uebrig` sind die nicht abgesetzten; ohne Angabe gilt die ganze Truppe als eingesetzt
function rechneAb(s, uebrig = {}) {
  const l = s.laufend; delete s.laufend; if (!l || l.alt || l.schon || !l.truppe) return {};   // schon: Schonzeit, alle kommen zurück
  const weg = {}; for (const [k, n] of Object.entries(l.truppe)) if (k !== 'anfuehrer' && n - (uebrig[k] ?? 0) > 0) weg[k] = n - (uebrig[k] ?? 0);
  verbrauche(s, weg); return weg;
}

function kampfEnde(s, d, { jetzt, erlaubt }) {
  const l = s.laufend; if (!l || (d?.seed !== undefined && d.seed !== l.seed)) return nein('Kein Kampf begonnen');   // seed: nachgemeldeter Kampf (js/server.js meldeNach)
  const eingaben = d?.eingaben ?? [], lesbar = d?.eingaben && eingabenGueltig(eingaben);
  const zuSpaet = jetzt - l.start > KAMPF_MINUTEN * 60e3;
  if (!zuSpaet && !eingabenGueltig(eingaben)) { const weg = rechneAb(s); return { ok: true, antwort: { art: l.art, runen: 0, beute: {}, da: {}, weg, fehler: 'Eingaben ungültig' } }; }
  if (!truppeErlaubt({ stufe: s.stufe }, l.truppe)) { delete s.laufend; return nein('Truppe passt nicht'); }
  const r = kampfKlasse(l).wiederhole(l.seed, feindVon(l), l.truppe, zuSpaet && !lesbar ? [] : eingaben, l.bonus);   // zu spät: nur noch, um zu sehen, wer abgesetzt wurde
  const weg = rechneAb(s, zuSpaet && !lesbar ? {} : r.vorrat);
  const runen = zuSpaet ? 0 : r.runen(), tuerme = r.bauten.filter(x => x.typ === 'turm' && x.zerstoert).length, schreie = r.schrei.frei ? 0 : 1;
  const a = { art: l.art, nr: l.nr, runen, prozent: zuSpaet ? 0 : r.prozent(), zuSpaet, weg };
  if (l.art === 'schlacht') {
    a.erst = runen > 0 && (s.karte?.schlachten?.[l.nr] ?? 0) === 0;
    a.beute = schlachtLohn(s, feindVon(l).beute, l.nr, runen); a.da = verbucheBeute(s, a.beute);
    meldeSchlacht(s, jetzt, { nr: l.nr, runen, schreie, holz: a.beute.holz });
    a.feindeUebrig = r.feindeUebrig?.();
  } else if (l.art === 'dorf') {
    a.erst = runen > 0 && !(s.karte?.runen?.[l.nr] > 0);
    a.beute = zuSpaet ? {} : mehrBeute(s, r.beute, feindVon(l).faktor ?? 1); a.da = verbucheBeute(s, a.beute);
    meldeRaubzug(s, jetzt, { dorf: l.nr, runen, tuerme, schreie, holz: a.beute.holz ?? 0 });
  } else {
    const roh = Object.fromEntries(BEUTE.map(k => [k, zuSpaet ? 0 : Math.floor(r.beute[k] ?? 0)]));
    if (l.art === 'spieler' && erlaubt) for (const k of BEUTE) roh[k] = Math.min(roh[k], Math.max(0, Math.floor(+erlaubt[k] || 0)));   // was die Datenbank wirklich abzog
    a.beute = mehrBeute(s, roh, 1); a.da = verbucheBeute(s, a.beute);
    meldeRaubzug(s, jetzt, { dorf: 'spieler', runen, tuerme, schreie, holz: a.beute.holz });
    if (l.art === 'bot') { s.botSchutz = Object.fromEntries(Object.entries(s.botSchutz ?? {}).filter(([, bis]) => bis > jetzt));
      if (runen > 0) s.botSchutz['bot-' + l.bot] = jetzt + SCHUTZ_STUNDEN * H; a.bot = l.bot; a.name = l.name; }
    else { a.opfer = l.opfer; a.name = l.name; a.geraubt = roh;   // geraubt: was dem Opfer fehlt (ohne Methalle des Angreifers)
      a.ueberfall = { opfer: l.opfer, seed: l.seed, eingaben, runen, beute: roh, fallen: ausgeloestIn(r), kampf: { ziel: l.ziel, truppe: l.truppe, bonus: l.bonus } }; }   // kampf: damit das Opfer den Überfall ansehen kann
  }
  return { ok: true, antwort: a };
}

// Was beim Setzen im Weg steht. Ältere Apps sehen den Wildwuchs nicht: was unter dem neuen Ort läge, verschwindet dort ohne Lohn.
function imWeg(s, regeln, ort) {
  if (regeln < 8 && s.wild) s.wild.liste = s.wild.liste.filter(w => passt([w], ort).ok);
  return hindernisse(s);
}

// Ältere Apps sehen die Verteidigungen nicht: steht dort eine, sagt die Meldung, woran es liegt
const altUndWehr = (s, regeln, ort) => regeln < 11 && s.orte.some(o => istWehr(o.art) && o.id !== ort.id && !passt([o], ort).ok);

// ---------- alle Aktionen ----------
// stand: das Dorf (wird nicht verändert); aktion: { name, daten }; umgebung: { jetzt, wurf: () => 0…1, schutzOnline,
// gegner, erlaubt }. Ergebnis { ok: true, stand, antwort } oder { ok: false, fehler } (dann bleibt alles, wie es war).
export function fuehreAus(stand, aktion, { jetzt, wurf = () => 0.5, schutzOnline = 0, gegner = null, erlaubt = null, regeln = REGELN, ruhm = null, spenden = null } = {}) {
  if (!Number.isFinite(jetzt)) return nein('Zeit fehlt');
  const s = stand ? kopie(stand) : neuesDorf(jetzt), d = aktion?.daten ?? {};
  ergaenze(s); aktualisiere(s, jetzt); if (regeln < 5) s.ohneGold = true; else delete s.ohneGold;
  if (regeln < 8) s.landMin = 80;   // die ältere App kennt nur 80 Felder
  const hoechste = s.stufe.palisade; if (regeln < 7) s.stufe.palisade = kleinsteMauer(s);   // ältere App: rechnet mit dem schwächsten Stück, hebt immer die ganze Mauer
  const fertig = (ok, antwort = {}) => ok ? { ok: true, stand: s, antwort } : null;
  let e = null;
  switch (aktion?.name) {
    case 'laden': {   // dabei Angriffe von Computer-Wikingern (Zufall vom Server)
      if (s.laufend && jetzt - s.laufend.start > H) rechneAb(s);   // Kampf nie zu Ende gemeldet: seine Krieger sind weg
      let bericht = null;
      if (!s.botAngriff?.naechster) { if (raubzugFrei(s) && (s.raubzuege ?? 0) >= 1) planeBotAngriff(s, jetzt, wurf()); }
      else if (botAngriffFaellig(s, jetzt, schutzOnline)) bericht = botUeberfall(s, jetzt, wurf());
      let saison = null, verst = 0;
      if (regeln >= 12) { lassTreiben(s, jetzt); saison = pruefeSaison(s, jetzt, ruhm); verst = nimmVerstaerkung(s, spenden); }
      e = fertig(true, { bericht, ...(saison ? { saison } : null), ...(verst ? { verst } : null) }); break; }
    case 'setzen': {   // neues Gebäude, Mauerstück, Turm, Tor oder Schmuck
      const b = BAUARTEN[d.art]; if (!b || d.art === 'langhaus') return nein('Unbekannte Bauart');
      const max = hoechstens(d.art, s.stufe); if (anzahl(s.orte, d.art) >= max) return nein(max === 1 ? 'Steht schon' : `Alle ${max} gesetzt`);
      const ort = rasterOrt({ id: neueId(s.orte, d.art), art: d.art, x: +d.x, z: +d.z, r: +d.r || 0 });
      if (![ort.x, ort.z, ort.r].every(Number.isFinite)) return nein('Ort fehlt');
      const p = passt(imWeg(s, regeln, ort), ort, landFuer(s)); if (!p.ok) return nein(altUndWehr(s, regeln, ort) ? UPDATE_NOETIG : p.grund);
      if (b.geb && s.stufe[b.geb] === 0) { if (anzahl(s.orte, d.art) > 0) return nein('Wird schon gebaut'); const k = kannVerbessern(s, b.geb); if (!k.ok) return nein(k.grund); verbessere(s, b.geb, jetzt); }
      else if (b.stueck) { if (!bezahle(s, s.ohneGold ? { ...b.stueck, gold: 0 } : b.stueck)) return nein('Zu wenig Rohstoffe'); }
      else if (b.gold) { const hat = s.besitz?.[d.art] ?? 0;   // besonderer Schmuck: einmal bezahlt, danach frei
        if (anzahl(s.orte, d.art) >= hat) { if (!bezahle(s, { gold: b.gold })) return nein('Zu wenig Gold'); s.besitz = { ...s.besitz, [d.art]: hat + 1 }; } }
      else if (!b.schmuck) return nein('Steht schon');
      if (d.art === 'palisade') ort.s = regeln < 7 ? kleinsteMauer(s) : 1;   // neue Mauerstücke fangen klein an
      s.orte.push(ort); e = fertig(true, { id: ort.id, ort }); break; }
    case 'verschieben': {
      const o = s.orte.find(q => q.id === d.id); if (!o) return nein('Gebäude nicht gefunden');
      const ort = rasterOrt({ ...o, x: +d.x, z: +d.z, r: +d.r || 0 });
      if (![ort.x, ort.z, ort.r].every(Number.isFinite)) return nein('Ort fehlt');
      const p = passt(imWeg(s, regeln, ort).filter(q => q.id !== o.id), ort, landFuer(s)); if (!p.ok) return nein(altUndWehr(s, regeln, ort) ? UPDATE_NOETIG : p.grund);
      Object.assign(o, { x: ort.x, z: ort.z, r: ort.r }); e = fertig(true, { ort: o }); break; }
    case 'entfernen': {
      const o = s.orte.find(q => q.id === d.id); if (!o) return nein('Gebäude nicht gefunden');
      if (!BAUARTEN[o.art].schmuck && o.art !== 'palisade') return nein('Das lässt sich nicht wegräumen');
      s.orte = s.orte.filter(q => q.id !== o.id); e = fertig(true); break; }
    case 'verbessern': {
      if (d.id != null) {   // ein einzelnes Mauerstück
        const o = s.orte.find(q => q.id === d.id && q.art === 'palisade'); if (!o) return nein('Gebäude nicht gefunden');
        const k = kannMauer(s, o); if (!k.ok) return nein(k.grund); verbessereMauer(s, o); e = fertig(true, { ort: o }); break; }
      if (d.geb === 'palisade' && regeln >= 7) return nein('Gebäude nicht gefunden');
      const g = d.geb; if (!DORF_GEBAEUDE[g] || s.stufe[g] === 0 || !s.orte.some(o => BAUARTEN[o.art].geb === g)) return nein('Gebäude nicht gefunden');
      const k = kannVerbessern(s, g); if (!k.ok) return nein(k.grund);
      verbessere(s, g, jetzt); e = fertig(true); break; }
    // Fehlende Rohstoffe für den nächsten Bau mit Gold auffüllen: { geb } = nächste Stufe, { art } = Turm, Mauerstück oder Tor
    case 'auffuellen': { const b = BAUARTEN[d.art], o = d.id != null && s.orte.find(q => q.id === d.id && q.art === 'palisade'), k = d.id != null ? o && mauerPreis(stueckStufe(s, o) + 1) : DORF_GEBAEUDE[d.geb] ? preisFuer(s, d.geb, s.stufe[d.geb] + 1) : b?.stueck;
      if (!k || !fuellPreis(s, k)) return nein('Es fehlt nichts'); const f = fuellPreis(s, k); if (!fuelleAuf(s, k)) return nein('Zu wenig Gold');
      e = fertig(true, f); break; }
    case 'sofort': if (d.geb != null && !DORF_GEBAEUDE[d.geb]) return nein('Gebäude nicht gefunden');
      if (!sofort(s, jetzt, d.geb ?? undefined)) return nein('Zu wenig Gold'); e = fertig(true); break;
    case 'arbeiter': if (s.arbeiter2) return nein('Schon da'); if (!kaufeArbeiter2(s)) return nein('Zu wenig Gold'); e = fertig(true); break;
    // Gutschrift eines Kaufs: nur wenn die Funktion den Beleg bei Apple bzw. Google geprüft hat (erlaubt.kauf), nie vom Handy
    case 'gutschrift': {
      const k = erlaubt?.kauf; if (!k || k.produkt !== d.produkt || k.transaktion !== d.transaktion) return nein('Kauf nicht geprüft');
      const t = String(k.transaktion).slice(0, 100); if (!SHOP[k.produkt]) return nein('Unbekanntes Produkt');
      if ((s.kaeufe ?? []).includes(t)) { e = fertig(true, { doppelt: true }); break; }   // schon gutgeschrieben: nichts tun, aber kein Fehler (Handy darf erneut melden)
      schreibeGut(s, k.produkt); s.kaeufe = [...(s.kaeufe ?? []), t].slice(-200);
      e = fertig(true, { produkt: k.produkt }); break; }
    case 'sammeln': { const g = d.geb; if (!DORF_GEBAEUDE[g]?.prod || !(g in s.voll) || s.stufe[g] === 0) return nein('Hier gibt es nichts zu sammeln');
      e = fertig(true, { menge: sammle(s, g) }); break; }
    case 'lohn': if (!holeLohn(s, d.geb)) return nein('Nichts abzuholen'); e = fertig(true); break;
    case 'aufgabe': if (!Number.isInteger(d.i) || !holeAufgabe(s, jetzt, d.i)) return nein('Nichts abzuholen'); e = fertig(true); break;
    case 'woche': if (!Number.isInteger(d.i) || !holeWochenAufgabe(s, jetzt, d.i)) return nein('Nichts abzuholen'); e = fertig(true); break;
    case 'aufstellung':
      if (d.truppe == null) delete s.aufstellung; else if (!stelleAuf(s, d.truppe)) return nein('Diese Truppe passt nicht');
      e = fertig(true); break;
    case 'dorfwache':   // wer das Dorf verteidigt (seit 26.12.); ohne truppe wieder die einfachen Wachen
      if (d.truppe == null) delete s.wache; else if (!stelleWacheAuf(s, d.truppe)) return nein('Diese Truppe passt nicht');
      if (regeln < 10) for (const [k, n] of Object.entries(s.wache ?? {})) s.krieger.wache[k] = Math.max(n, s.krieger.wache[k] ?? 0);   // ältere Apps kennen keine Ausbildung
      e = fertig(true); break;
    // Krieger (seit 25.12.): Art ausbauen, Fehlende ausbilden, mit Gold sofort fertig
    case 'kriegerAusbau': { const k = kannAusbauen(s, d.typ); if (!k.ok) return nein(k.grund); baueKriegerAus(s, d.typ, jetzt); e = fertig(true); break; }
    case 'ausbilden': { if (d.art !== 'truppe' && d.art !== 'wache') return nein('Krieger nicht gefunden'); if (!Object.keys(fehlende(s, d.art)).length) return nein('Alle Krieger sind bereit');
      const n = bildeAus(s, jetzt, d.art); if (!n) return nein('Zu wenig Rohstoffe'); e = fertig(true, { zahl: n }); break; }
    case 'kriegerSofort': if (!goldFuerKrieger(s, jetzt, d.was)) return nein('Nichts zu beschleunigen'); if (!sofortKrieger(s, jetzt, d.was)) return nein('Zu wenig Gold'); e = fertig(true); break;
    case 'raeumen': { const r = raeume(s, d.id); if (!r) return nein('Ist schon weg'); e = fertig(true, r); break; }   // Baum fällen, Felsen wegräumen
    case 'scharf': { if (!ausgeloeste(s).some(o => d.id == null || o.id === d.id)) return nein('Alle Fallgruben sind scharf'); const n = machScharf(s, d.id ?? null); if (!n) return nein('Zu wenig Rohstoffe'); e = fertig(true, { zahl: n }); break; }
    case 'gesehen':   // Hinweise, die nur einmal kommen (kein Einfluss auf das Spiel)
      if (d.kapitel === 2 || d.kapitel === 3) { s.kapitel2Gesehen = true; if (d.kapitel === 3) s.kapitel3Gesehen = true; }
      if (Array.isArray(d.berichte)) s.berichte = [...(s.berichte ?? []), ...d.berichte.filter(x => typeof x === 'string' || Number.isInteger(x)).slice(0, 50)].slice(-50);
      if (Array.isArray(d.blockiert)) s.blockiert = blockListe(d.blockiert);
      e = fertig(true); break;
    case 'kampfStart': { const a = kampfStart(s, d, { jetzt, wurf, gegner, regeln }); if (!a.ok) return a; e = fertig(true, a.antwort); break; }
    case 'kampfEnde': { const a = kampfEnde(s, d, { jetzt, erlaubt }); if (!a.ok) return a; e = fertig(true, a.antwort); break; }
    // Seit Regeln 12 (js/mehr.js)
    case 'tageslohn': { if (regeln < 12) return nein('Unbekannte Aktion'); const a = holeTageslohn(s, jetzt); if (!a) return nein('Heute schon abgeholt'); e = fertig(true, a); break; }
    case 'bergen': { if (regeln < 12) return nein('Unbekannte Aktion'); const a = birgTreibgut(s, jetzt); if (!a) return nein('Ist schon weg'); e = fertig(true, a); break; }
    case 'handel': { if (regeln < 12) return nein('Unbekannte Aktion'); const f = handle(s, jetzt, d.i); if (f) return nein(f); e = fertig(true); break; }
    case 'spenden': { if (regeln < 12) return nein('Unbekannte Aktion'); if (!erlaubt?.spende || erlaubt.spende !== d.an) return nein('Das geht nur im eigenen Clan');   // der Server hat geprüft: gleicher Clan, Platz frei
      const f = spende(s, jetzt, d.typ); if (f) return nein(f); e = fertig(true, { spende: { an: d.an, typ: d.typ } }); break; }
    case 'truhe': { if (regeln < 12) return nein('Unbekannte Aktion'); if (!erlaubt?.truhe) return nein('Das Ziel der Woche ist noch nicht erreicht');
      const a = holeTruhe(s, jetzt); if (!a) return nein('Diese Woche schon abgeholt'); e = fertig(true, a); break; }
    default: return nein('Unbekannte Aktion');
  }
  s.stufe.palisade = Math.max(hoechste, s.stufe.palisade); s.server = REGELN; delete s.ohneGold;
  return e;
}
