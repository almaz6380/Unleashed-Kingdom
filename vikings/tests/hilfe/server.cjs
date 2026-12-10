// Nachgespielte Edge Function „dorf“ für die Browser-Prüfungen (seit 10.12.). Macht dasselbe wie
// supabase/functions/dorf/index.ts, nur im Speicher: Stand laden, Umzug alter Dörfer, Aktion mit js/dorfserver.js
// anwenden, mit Versionsnummer speichern. Überfälle und Siege gegen Computer-Dörfer meldet sie über Haken des Tests.
//
// const dorfFunktion = require('./hilfe/server.cjs');
// const fn = dorfFunktion(dienst, { gegner, ueberfall, botSieg, schutz, nachSpeichern });
// in der Route:  if (u.pathname === '/functions/v1/dorf') { const [status, daten] = await fn(ich, body); return json(status, daten); }
// dienst.staende: Map Nutzer-ID → { daten, version }
let regeln = null;
const lade = async () => regeln ??= await import('../../js/dorfserver.js');

module.exports = function dorfFunktion(dienst, haken = {}) {
  dienst.staende ??= new Map(); dienst.aktionen ??= [];
  const { gegner = () => null, ueberfall = () => null, botSieg = () => null, schutz = () => 0, nachSpeichern = () => {} } = haken;
  const kopie = x => JSON.parse(JSON.stringify(x));
  return async function (ich, b) {
    const R = await lade();
    if (!b || typeof b.aktion !== 'string') return [400, { message: 'Aktion fehlt' }];
    dienst.aktionen.push(b.aktion);
    const daten = b.daten ?? {}, jetzt = Date.now(), z = dienst.staende.get(ich);
    const roh = z ? kopie(z.daten) : null;
    const erster = (x, alt) => x && x.server ? x : x ? R.bereinige(x, jetzt) ?? R.neuesDorf(jetzt)   // wie erster() in der Funktion
      : alt && jetzt < R.UMZUG_BIS ? R.bereinige(kopie(alt), jetzt) ?? R.neuesDorf(jetzt) : R.neuesDorf(jetzt);
    let stand = erster(roh, b.alt);
    const speichere = s => { const v = (z?.version ?? 0) + 1; dienst.staende.set(ich, { daten: kopie(s), version: v }); nachSpeichern(ich, s, R); return v; };
    let g = null;
    if (b.aktion === 'kampfStart' && daten.art === 'spieler') { g = gegner(ich, daten.opfer); if (!g) return [200, { ok: false, fehler: 'Dieser Gegner ist nicht mehr frei. Such einen neuen.' }]; }
    const umgebung = { jetzt, wurf: Math.random, gegner: g, schutzOnline: schutz(ich) };
    let e = R.fuehreAus(stand, { name: b.aktion, daten }, umgebung);
    if (!e.ok) { if (!z || stand !== roh) speichere(stand); return [200, { ok: false, fehler: e.fehler, stand, regeln: R.REGELN }]; }
    let extra = {};
    const u = e.antwort?.ueberfall;
    if (u) {   // Überfall: melden, Beute beim Opfer abziehen, dann mit der erlaubten Beute neu rechnen
      const m = ueberfall(ich, u) ?? { beute: {}, runen: 0 };
      const o = dienst.staende.get(u.opfer);
      if (o) { const os = erster(kopie(o.daten), null); R.zieheAb(os, m.beute, jetzt); dienst.staende.set(u.opfer, { daten: os, version: o.version + 1 }); nachSpeichern(u.opfer, os, R); }
      e = R.fuehreAus(stand, { name: b.aktion, daten }, { ...umgebung, erlaubt: m.beute });
      extra = { gemeldet: true, ruhm: 10 * (m.runen ?? 0) };
    }
    if (e.antwort?.art === 'bot' && e.antwort.runen > 0) extra = { ruhmNeu: botSieg(ich, e.antwort.bot, e.antwort.runen) ?? null };
    const v = speichere(e.stand);
    return [200, { ok: true, stand: e.stand, antwort: { ...e.antwort, ...extra, ueberfall: undefined }, version: v, regeln: R.REGELN }];
  };
};
