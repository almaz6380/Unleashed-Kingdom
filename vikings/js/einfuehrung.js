// Einführung für Neue (seit 11.12., Wunsch des Users: „Einführung für Neue“). Reine Rechnung wie wirtschaft.js:
// kein Date, kein Zufall, kein document. Welcher Tipp dran ist, ergibt sich nur aus dem Spielstand und dem Ort auf
// dem Bildschirm; das Handy merkt sich nur, welche Tipps weggetippt sind (localStorage vk_tipps). Der Server weiß davon
// nichts, deshalb muss die Funktion bei Änderungen hier NICHT neu eingefügt werden.
// Vorgabe: leicht halten (die Liste „Erste Schritte“ war ihm am 6.12. „zu penetrant“): eine kleine Blase, nichts sperrt.
import { ausgeloeste, DORF_GEBAEUDE, ERSTE_SCHRITTE, ersteSchritte, raubzugFrei, fehlende } from './wirtschaft.js';
import { T, TF } from './sprache.js';
import { neuerServer, ersterRaubzug } from './mehr.js';

// Orte: 'dorf' (nichts offen), 'liste' (Shop mit Gebäuden), 'setzen', 'fenster:<geb>' (Fenster eines Gebäudes), 'karte',
// 'raubzug-start' (Startfenster), 'raubzug' (Kampf läuft). Ziel: CSS-Auswahl, { geb } (Gebäude im Dorf) oder null.
// neu: bis zum ersten Raubzug; seit Regeln 12 kommt der erste Raubzug vor dem Bauen, deshalb gilt danach weiter als neu, wer noch kein Vorratshaus hat
const neu = s => (s.raubzuege ?? 0) === 0 || ((s.raubzuege ?? 0) <= 2 && !raubzugFrei(s));
const zuerstKampf = s => neuerServer(s) && ersterRaubzug(s) && !raubzugFrei(s);
const naechsterBau = s => ERSTE_SCHRITTE.map(e => e.geb).find(g => s.stufe[g] === 0 && !(s.orte ?? []).some(o => o.art === g) && s.bau?.geb !== g);
const name = g => TF(DORF_GEBAEUDE[g].name);
const MIN_SAMMELN = 10;   // ab so viel lohnt der Tipp „einsammeln“ (Holzfällerlager Stufe 1: nach 10 Minuten)
const sammelbar = s => ['holzfaeller', 'lehmgrube', 'eisenmine'].find(g => s.stufe[g] >= 1 && (s.voll?.[g] ?? 0) >= MIN_SAMMELN);

export const TIPPS = [
  { id: 'willkommen', fenster: true, wann: (s, o) => o === 'dorf' && (s.raubzuege ?? 0) === 0 && s.stufe.holzfaeller === 0 && !s.bau && !(s.orte ?? []).some(q => q.art === 'holzfaeller'),
    titel: T('Willkommen, Jarl!'), text: T('Das ist dein Dorf. Bau es aus, dann zieh mit deinen Kriegern auf Raubzug und hol Beute und Runen. Ich zeige dir die ersten Schritte.') },
  // Seit Regeln 12: zuerst ein Raubzug (Moosbucht, mit Odins Hilfe sicher zu gewinnen), erst danach das Bauen
  { id: 'ersterZug', merkt: ['mitgemacht'], wann: (s, o) => o === 'dorf' && zuerstKampf(s) && s.stufe.holzfaeller === 0 && !s.bau, ziel: '#raubzug',
    text: T('Deine Krieger warten schon am Schiff. Tippe auf <b>Raubzug</b>: Wir holen uns gleich die erste Beute!') },
  { id: 'ersterSieg', fenster: true, wann: (s, o, z, g) => o === 'dorf' && (s.raubzuege ?? 0) >= 1 && !raubzugFrei(s) && g.has('mitgemacht'),
    titel: T('Die erste Beute!'), text: T('So geht ein Raubzug. Jetzt bauen wir dein Dorf aus: Mit einem <b>Vorratshaus</b> hast du Platz für mehr Beute, dann geht es weiter zum nächsten Dorf.') },
  // Lohn für einen erledigten ersten Schritt
  { id: 'lohn', wann: (s, o) => o === 'dorf' && neu(s) && ersteSchritte(s).some(e => e.fertig && !e.abgeholt), ziel: '#schritte [data-lohn]',
    text: T('Geschafft! Oben links wartet deine Belohnung: tippe auf „abholen“.') },
  // Bauen: Shop, Eintrag in der Liste, Setzen
  { id: 'bauen', wann: (s, o) => o === 'dorf' && neu(s) && !s.bau && !!naechsterBau(s), ziel: '#shopKnopf',
    text: s => T`Bau als Nächstes: <b>${name(naechsterBau(s))}</b>. Öffne den Shop.` },
  { id: 'liste', wann: (s, o) => o === 'liste' && neu(s) && !s.bau && !!naechsterBau(s), ziel: s => `[data-bau="${naechsterBau(s)}"]`,
    text: s => T`Hier: <b>${name(naechsterBau(s))}</b>.` },
  { id: 'setzen', wann: (s, o) => o === 'setzen' && neu(s), ziel: '#setzOk',
    text: T('Tippe auf den Boden, wo es stehen soll. Grün heißt: passt. Dann „Hier bauen“.') },
  // Bauzeit (nur beim ersten Bau)
  { id: 'bauzeit', wann: (s, o) => o === 'dorf' && neu(s) && s.bau?.geb === 'holzfaeller' && s.stufe.holzfaeller === 0, ziel: '#baut',
    text: T('Das Bauen dauert ein paar Minuten. Ungeduldig? Tippe das Gebäude an: mit Gold geht es sofort.') },
  // Einsammeln
  { id: 'sammeln', wann: (s, o) => o === 'dorf' && neu(s) && !!sammelbar(s), ziel: s => ({ geb: sammelbar(s) }),
    text: s => T`Dein ${name(sammelbar(s))} hat etwas gesammelt. Tippe es an und sammle ein.` },
  { id: 'einsammeln', merkt: ['sammeln'], wann: (s, o) => o.startsWith('fenster:') && neu(s) && (s.voll?.[o.slice(8)] ?? 0) >= 1 && s.stufe[o.slice(8)] >= 1, ziel: '#fSammeln',
    text: T('Einsammeln, dann landet es oben in deinem Lager.') },
  // Erster Raubzug
  { id: 'raubzug', wann: (s, o) => o === 'dorf' && neu(s) && raubzugFrei(s), ziel: '#raubzug',
    text: T('Dein Vorratshaus steht, jetzt hast du Platz für Beute. Zeit für deinen ersten <b>Raubzug</b>!') },
  { id: 'karte', merkt: ['mitgemacht'], wann: (s, o) => o === 'karte' && neu(s), ziel: '[data-dorf="1"]',
    text: T('Fang mit Moosbucht an. Für jede Rune wird ein neues Dorf frei.') },
  // Im Raubzug (js/spiel.js)
  { id: 'start1', wann: (s, o) => o === 'raubzug-start' && zuerstKampf(s), ziel: '#los',
    text: T('Das ist Moosbucht. Tippe auf „Raubzug starten“, dann setz deine Krieger am Rand ab.') },
  { id: 'start', wann: (s, o) => o === 'raubzug-start' && neu(s) && !zuerstKampf(s), ziel: '#los',
    text: T('Hier stellst du später selbst auf, wer mitkommt. Fürs Erste passt es so: „Raubzug starten“.') },
  { id: 'schrei', wann: (s, o, z) => o === 'raubzug' && neu(s) && !!z?.schrei, ziel: '#schrei',
    text: T('Dein Anführer ist da: Sein <b>Kriegsschrei</b> macht alle in der Nähe schneller und stärker.') },
  { id: 'halten', wann: (s, o, z) => o === 'raubzug' && neu(s) && (z?.gesetzt ?? 0) >= 1 && (z?.gesetzt ?? 0) < 4, ziel: null,
    text: T('Gut! Halte den Finger auf dem Boden, dann kommen mehrere Krieger nacheinander.') },
  // Nach dem ersten Raubzug, einmal. Nur wer die Einführung mitgemacht hat (Tipp „karte“ gesehen, merkt „mitgemacht“), sonst sehen alte
  // Spieler auf einem neuen Handy plötzlich „Gut gemacht“.
  { id: 'geschafft', fenster: true, wann: (s, o, z, g) => o === 'dorf' && (s.raubzuege ?? 0) >= 1 && raubzugFrei(s) && g.has('mitgemacht'),
    titel: T('Gut gemacht!'), text: T('Mit der Beute baust du weiter: Die <b>Schmiede</b> macht deine Krieger stärker, der <b>Trainingsplatz</b> bringt mehr Plätze. Oben links stehen jeden Tag neue Aufgaben, und auf der Karte findest du unter „Gegner suchen“ andere Wikinger.') },
  // Krieger ausbilden und ausbauen (seit 26.12., Version 1.3): neue Spieler nach dem ersten Raubzug, wer schon länger spielt einmal als Fenster
  { id: 'auffuellen', merkt: ['kriegerNeu'], wann: (s, o, z, g) => o === 'dorf' && (s.raubzuege ?? 0) >= 1 && g.has('mitgemacht') && !!s.krieger && !s.krieger.reihe.length && Object.keys(fehlende(s)).length > 0, ziel: '#truppeKnopf',
    text: T('Wer im Raubzug abgesetzt wurde, muss neu ausgebildet werden. Tippe auf <b>Truppe</b> und dann auf „Truppe auffüllen“.') },
  { id: 'kriegerNeu', fenster: true, wann: (s, o, z, g) => o === 'dorf' && (s.raubzuege ?? 0) >= 1 && !!s.krieger && !g.has('mitgemacht'),
    titel: T('Neu: Krieger ausbauen'), text: T('Unter <b>Truppe</b> baust du jetzt jeden Krieger einzeln aus, er sieht dann auch stärker aus. Neu ist auch: Wer im Raubzug abgesetzt wird, muss danach neu ausgebildet werden. Das kostet etwas Zeit und Rohstoffe.') },
  // Verteidigungen (seit 26.12., Version 1.4)
  { id: 'scharf', wann: (s, o) => o === 'dorf' && ausgeloeste(s).length > 0, ziel: { geb: 'falle' },
    text: T('Eine Fallgrube wurde ausgelöst. Tippe sie an und mach alle wieder scharf.') },
  { id: 'fallen', wann: (s, o) => o === 'dorf' && (s.raubzuege ?? 0) >= 2 && s.stufe.langhaus >= 2 && s.stufe.falle === 0 && !(s.orte ?? []).some(q => q.art === 'falle'), ziel: '#shopKnopf',
    text: T('Neu im Shop unter <b>Verteidigung</b>: Fallgruben. Angreifer sehen sie nicht und laufen hinein.') },
];

// Nächster Tipp für diesen Ort oder null. Tipps verschwinden von selbst, wenn der Schritt erledigt ist, oder mit „×“
// (dann merkt sich das Handy die id). Fenster-Tipps merkt es beim Erscheinen; „merkt“ = ids, die beim Erscheinen als
// erledigt gelten (z. B. ist „sammeln“ vorbei, sobald das Fenster mit „Einsammeln“ offen ist). zusatz: Angaben aus dem Kampf ({ gesetzt, schrei }). gesehen: Set der ids.
export function naechsterTipp(stand, ort, gesehen = new Set(), zusatz = {}) {
  if (!stand?.stufe) return null;
  for (const t of TIPPS) {
    if (gesehen.has(t.id)) continue;
    if (!t.wann(stand, ort, zusatz, gesehen)) continue;
    const f = v => typeof v === 'function' ? v(stand) : v;
    return { id: t.id, fenster: !!t.fenster, merkt: t.merkt ?? [], titel: t.titel ?? '', text: f(t.text), ziel: f(t.ziel) ?? null };
  }
  return null;
}
