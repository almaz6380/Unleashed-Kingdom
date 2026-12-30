// Vikings – Meldungen aufs Handy (seit Regeln 12, Wunsch des Users: „Bau fertig, Truppe bereit“). Nur in der App (Capacitor,
// Baustein @capacitor/local-notifications): Verlässt man das Spiel, plant das Handy selbst Meldungen für das, was bald fertig wird.
// Kommt man zurück, werden sie gestrichen. Im Browser geschieht nichts. Meldungen über Überfälle und Clan-Nachrichten bräuchten
// einen Versand vom Server und sind hier nicht dabei.
// Achtung: Der Baustein ist ein Proxy von Capacitor: nie aus einer async-Funktion zurückgeben oder awaiten (siehe js/kauf.js).
import { T, TF } from './sprache.js';
import { DORF_GEBAEUDE, tagNr } from './wirtschaft.js';
import { neuerServer, tageslohn, TREIBGUT_STUNDEN } from './mehr.js';

const NR = [7101, 7102, 7103, 7104];
const baustein = () => window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.LocalNotifications : null;

// Was wann gemeldet wird: reine Rechnung (auch für die Prüfung). Höchstens vier, nichts in der Vergangenheit, nachts (22 bis 8 Uhr) auf 8 Uhr verschoben.
export function meldungenFuer(stand, jetzt, stunde = t => new Date(t).getHours()) {
  if (!stand?.stufe) return [];
  const l = [], dazu = (id, bei, text) => { if (bei > jetzt + 60000) l.push({ id, bei, text }); };
  if (stand.bau?.bis) dazu(NR[0], stand.bau.bis, T`${TF(DORF_GEBAEUDE[stand.bau.geb]?.name ?? '')} ist fertig gebaut.`);
  const k = stand.krieger, bis = k?.reihe?.at(-1)?.bis; if (bis) dazu(NR[1], bis, T('Deine Truppe ist bereit für den nächsten Raubzug.'));
  if (neuerServer(stand)) {
    if (stand.treibgut && !stand.treibgut.da) dazu(NR[2], stand.treibgut.naechstes ?? jetzt + TREIBGUT_STUNDEN * 36e5, T('Am Strand ist Treibgut angespült worden.'));
    if (!tageslohn(stand, jetzt).frei) dazu(NR[3], (tagNr(jetzt) + 1) * 864e5 + 9 * 36e5, T('Dein Tageslohn wartet auf dich.'));
  }
  for (const m of l) { let n = 0; while ((stunde(m.bei) >= 22 || stunde(m.bei) < 8) && n++ < 12) m.bei += 36e5; }
  return l;
}

let gefragt = false;
// stand = null: alles streichen (man ist wieder im Spiel)
export function planeMeldungen(stand, jetzt) {
  const LN = baustein(); if (!LN) return;
  try {
    LN.cancel({ notifications: NR.map(id => ({ id })) }).catch(() => {});
    if (!stand) return;
    const l = meldungenFuer(stand, jetzt); if (!l.length) return;
    const plane = () => LN.schedule({ notifications: l.map(m => ({ id: m.id, title: 'Vikings', body: m.text, schedule: { at: new Date(m.bei), allowWhileIdle: true } })) }).catch(() => {});
    LN.checkPermissions().then(r => { if (r.display === 'granted') plane(); }).catch(() => {});
  } catch (_) {}
}
// Einmal fragen, ob Meldungen erlaubt sind: erst wenn es etwas zu melden gibt (nach dem ersten Bau), nicht beim ersten Öffnen
export function frageMeldungen() {
  const LN = baustein(); if (!LN || gefragt) return; gefragt = true;
  try { LN.checkPermissions().then(r => { if (r.display === 'prompt' || r.display === 'prompt-with-rationale') LN.requestPermissions().catch(() => {}); }).catch(() => {}); } catch (_) {}
}
