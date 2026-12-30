// Vikings – mehr Gründe, jeden Tag ins Dorf zu schauen (seit Regeln 12, Wunsch des Users: „mehr Spielbarkeit“).
// Reine Rechnung wie wirtschaft.js: kein Math.random, kein Date, kein document. Zeit und Zufall kommen von außen.
// Alle Werte sind ein Vorschlag. Nichts davon kennt eine ältere App: der Server führt die Aktionen nur für Regeln ab 12 aus.
import { ROHSTOFFE, lagerGrenze, tagNr, wocheNr } from './wirtschaft.js';
import { mulberry32 } from './sim.js';

const H = 3600e3;
// Gutschreiben wie bei den Aufgaben: bis zur Lagergrenze (wer schon darüber liegt, behält, was er hat)
export function schreibeLohn(stand, lohn) { const da = {};
  for (const r of ROHSTOFFE) { const n = lohn?.[r] ?? 0; if (!(n > 0)) continue; const neu = Math.min(Math.max(stand.roh[r], lagerGrenze(stand, r)), stand.roh[r] + n); da[r] = neu - stand.roh[r]; stand.roh[r] = neu; }
  return da; }

// ---------- Tageslohn ----------
// Jeden Tag einmal abholen. Wer keinen Tag auslässt, steigt von Tag 1 bis Tag 7 und beginnt dann wieder bei 1.
// stand.tag = { nr: Tagesnummer des letzten Abholens, reihe: 1…7 }
export const TAGESLOHN = [
  { gold: 10, holz: 100 }, { gold: 15, lehm: 150 }, { gold: 20, eisen: 100 }, { gold: 25, holz: 300 },
  { gold: 30, lehm: 300 }, { gold: 40, eisen: 250 }, { gold: 100, holz: 500, lehm: 500, eisen: 300 },
];
// Welcher Tag der Reihe heute dran ist (1…7) und ob er noch zu holen ist
export function tageslohn(stand, jetzt) {
  const heute = tagNr(jetzt), t = stand.tag, frei = t?.nr !== heute;
  const reihe = !t ? 1 : !frei ? t.reihe : t.nr === heute - 1 ? t.reihe % 7 + 1 : 1;
  return { frei, reihe, lohn: TAGESLOHN[reihe - 1] };
}
export function holeTageslohn(stand, jetzt) {
  const t = tageslohn(stand, jetzt); if (!t.frei) return null;
  stand.tag = { nr: tagNr(jetzt), reihe: t.reihe }; return { reihe: t.reihe, lohn: t.lohn, da: schreibeLohn(stand, t.lohn) };
}

// ---------- Treibgut am Strand ----------
// Alle TREIBGUT_STUNDEN Stunden spült das Meer eine Kiste an. Sie bleibt liegen, bis man sie birgt; erst dann läuft die Zeit
// für die nächste. stand.treibgut = { nr, naechstes, da: { nr, lohn } | null }
export const TREIBGUT_STUNDEN = 4, TREIBGUT_ERSTES = 3 * 60e3;
export function lassTreiben(stand, jetzt) {
  const t = stand.treibgut ??= { nr: 0, naechstes: jetzt + TREIBGUT_ERSTES, da: null };
  if (t.da || jetzt < t.naechstes) return;
  t.nr++; const rnd = mulberry32((Math.floor((stand.wild?.seed ?? 1)) + t.nr * 104729) | 0), st = Math.max(1, stand.stufe.langhaus), lohn = {};
  const art = ['holz', 'lehm', 'eisen'][Math.floor(rnd() * 3)]; lohn[art] = Math.round((art === 'eisen' ? 40 : 80) * st * (0.7 + rnd() * 0.6));
  if (rnd() < 0.3) lohn.gold = 5 + Math.floor(rnd() * 11);
  t.da = { nr: t.nr, lohn };
}
export function birgTreibgut(stand, jetzt) {
  const t = stand.treibgut; if (!t?.da) return null;
  const lohn = t.da.lohn, da = schreibeLohn(stand, lohn); t.da = null; t.naechstes = jetzt + TREIBGUT_STUNDEN * H; return { lohn, da };
}

// ---------- Händler-Schiff ----------
// Jeden Tag legt ein Händler an und bietet drei Tauschgeschäfte, jedes einmal. Die Angebote hängen am Tag und an der
// Langhaus-Stufe (alle Spieler mit gleicher Stufe sehen dieselben). stand.handel = { tag, weg: [Nummern] }
export function haendler(stand, jetzt) {
  const tag = tagNr(jetzt), st = Math.max(1, stand.stufe.langhaus), rnd = mulberry32(tag * 31337 + 5), weg = stand.handel?.tag === tag ? stand.handel.weg : [];
  const wert = { holz: 1, lehm: 1.1, eisen: 2 }, liste = [];
  for (let i = 0; i < 2; i++) { const arten = ['holz', 'lehm', 'eisen'], a = arten.splice(Math.floor(rnd() * 3), 1)[0], b = arten[Math.floor(rnd() * 2)];
    const gib = Math.round(100 * st * (1 + Math.floor(rnd() * 3)) / wert[a] / 10) * 10, nimm = Math.round(gib * wert[a] / wert[b] * (1.15 + rnd() * 0.25) / 10) * 10;
    liste.push({ gib: { [a]: gib }, nimm: { [b]: nimm } }); }
  { const a = ['holz', 'lehm', 'eisen'][Math.floor(rnd() * 3)], gold = 10 + 5 * Math.floor(rnd() * 3);   // Rohstoffe gegen etwas Gold
    liste.push({ gib: { [a]: Math.round(gold * 12 * st / wert[a] / 10) * 10 }, nimm: { gold } }); }
  return liste.map((a, i) => ({ ...a, weg: weg.includes(i) }));
}
export function handle(stand, jetzt, i) {
  const a = haendler(stand, jetzt)[i]; if (!a) return 'Dieses Angebot gibt es nicht'; if (a.weg) return 'Schon getauscht';
  for (const [r, n] of Object.entries(a.gib)) if ((stand.roh[r] ?? 0) < n) return 'Zu wenig Rohstoffe';
  for (const [r, n] of Object.entries(a.gib)) stand.roh[r] -= n;
  schreibeLohn(stand, a.nimm); const tag = tagNr(jetzt);
  stand.handel = { tag, weg: [...(stand.handel?.tag === tag ? stand.handel.weg : []), i] }; return '';
}

// ---------- Schonzeit und erster Raubzug ----------
export const SCHON_BIS = 3;   // solange das Langhaus kleiner ist, kommen alle Krieger vom Raubzug zurück
export const schonzeit = stand => (stand.stufe?.langhaus ?? 1) < SCHON_BIS;
export const ERSTER_STAERKE = 1.8;   // so viel stärker ist die Truppe beim allerersten Raubzug (sicherer Sieg, gemessen in tests/mehr.test.mjs)
// Der allererste Raubzug geht sofort los, auch ohne Vorratshaus: nur auf das erste Dorf
export const ersterRaubzug = stand => (stand.raubzuege ?? 0) === 0 && !(stand.karte?.runen?.[1] > 0);

// ---------- Zauber ----------
// Blitz ab Langhaus 3, Heilung ab Langhaus 5; die Stärke wächst mit dem Langhaus
export const ZAUBER_AB = { blitz: 3, heilung: 5 };
export function zauberVon(stand) { const st = stand.stufe?.langhaus ?? 1, z = {};
  for (const [k, ab] of Object.entries(ZAUBER_AB)) if (st >= ab) z[k] = st; return z; }

// ---------- Ligen und Saison ----------
// Die Liga hängt am Ruhm. Alle SAISON_WOCHEN Wochen endet eine Saison: Wer in dieser Zeit im Dorf war, bekommt beim nächsten
// Besuch den Lohn der besten Liga, die er in der Saison erreicht hat. stand.saison = { nr, best: Liga-Nummer }
export const LIGEN = [
  { name: 'Holz', ab: 0, lohn: { gold: 20 } }, { name: 'Bronze', ab: 100, lohn: { gold: 50, holz: 500 } },
  { name: 'Eisen', ab: 300, lohn: { gold: 90, holz: 1000, lehm: 800 } }, { name: 'Silber', ab: 700, lohn: { gold: 140, holz: 2000, lehm: 1500, eisen: 800 } },
  { name: 'Gold', ab: 1500, lohn: { gold: 200, holz: 4000, lehm: 3000, eisen: 1500 } }, { name: 'Runen', ab: 3000, lohn: { gold: 300, holz: 8000, lehm: 6000, eisen: 3000 } },
  { name: 'Drachen', ab: 6000, lohn: { gold: 450, holz: 15000, lehm: 12000, eisen: 6000 } },
];
export const ligaVon = ruhm => { let n = 0; for (let i = 0; i < LIGEN.length; i++) if ((ruhm ?? 0) >= LIGEN[i].ab) n = i; return n; };
export const SAISON_WOCHEN = 4;
export const saisonNr = jetzt => Math.floor(wocheNr(jetzt) / SAISON_WOCHEN);
export const saisonEnde = jetzt => ((saisonNr(jetzt) + 1) * SAISON_WOCHEN * 7 - 3) * 24 * H;   // Montag 0 Uhr (Weltzeit)
// Beim Laden: beste Liga merken; nach dem Ende einer Saison den Lohn gutschreiben. Gibt { liga, lohn, da } oder null zurück.
export function pruefeSaison(stand, jetzt, ruhm) {
  if (!Number.isFinite(ruhm)) return null;
  const nr = saisonNr(jetzt), liga = ligaVon(ruhm), s = stand.saison; let e = null;
  if (s && s.nr !== nr) { const l = Math.max(0, Math.min(LIGEN.length - 1, s.best)); e = { liga: l, lohn: LIGEN[l].lohn, da: schreibeLohn(stand, LIGEN[l].lohn) }; }
  stand.saison = { nr, best: s && s.nr === nr ? Math.max(s.best, liga) : liga };
  return e;
}

// ---------- Verstärkung aus dem Clan ----------
// Clan-Freunde schicken Krieger. Sie stehen zusätzlich zur Dorfwache im Dorf, bis es das nächste Mal überfallen wird.
// stand.verstaerkung = { typ: Anzahl }, höchstens VERST_MAX Krieger
export const VERST_MAX = 6, SPENDEN_AM_TAG = 5;
export const SPENDBAR = ['schild', 'axt', 'bogen', 'berserker', 'speer', 'schildmaid'];
export const verstaerkt = stand => Object.values(stand.verstaerkung ?? {}).reduce((a, n) => a + n, 0);
export function nimmVerstaerkung(stand, liste) { let n = 0;
  for (const typ of Array.isArray(liste) ? liste : []) { if (!SPENDBAR.includes(typ) || verstaerkt(stand) >= VERST_MAX) continue; stand.verstaerkung = { ...stand.verstaerkung, [typ]: (stand.verstaerkung?.[typ] ?? 0) + 1 }; n++; }
  return n; }
// Einen fertigen Krieger abgeben; '' oder der Grund. stand.spenden = { tag, zahl }
export function spende(stand, jetzt, typ) {
  if (!SPENDBAR.includes(typ) || !((stand.krieger?.fertig?.[typ] ?? 0) > 0)) return 'Diesen Krieger hast du gerade nicht';
  const tag = tagNr(jetzt), zahl = stand.spenden?.tag === tag ? stand.spenden.zahl : 0; if (zahl >= SPENDEN_AM_TAG) return 'Heute hast du schon genug Krieger geschickt';
  const f = stand.krieger.fertig; f[typ]--; if (!f[typ]) delete f[typ];
  stand.spenden = { tag, zahl: zahl + 1 }; schreibeLohn(stand, { gold: 2 }); return '';
}

// ---------- Clan-Wochenziel ----------
// Alle im Clan sammeln Runen aus Überfällen und Raubzügen. Ist das Ziel der Woche erreicht, holt jedes Mitglied einmal die Truhe.
export const clanZiel = mitglieder => 30 + 15 * Math.max(1, Math.min(30, mitglieder ?? 1));
export const CLAN_TRUHE = { gold: 60, holz: 1500, lehm: 1200, eisen: 600 };
export function holeTruhe(stand, jetzt) { const w = wocheNr(jetzt); if (stand.truhe === w) return null; stand.truhe = w; return { lohn: CLAN_TRUHE, da: schreibeLohn(stand, CLAN_TRUHE) }; }

// Hat der Server schon die Regeln 12? Der Stand trägt die Regel-Nummer des Servers, der ihn zuletzt geschrieben hat.
// Die Bildschirme zeigen Neues erst dann, damit nichts angeboten wird, das der Server noch nicht kennt.
export const neuerServer = stand => (stand?.server ?? 0) >= 12;
