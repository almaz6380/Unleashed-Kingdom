// Vikings – das eigene Dorf als Kampfplatz für andere Spieler (seit 6.12., Wunsch des Users: „andere Spieler überfallen“).
// Reine Rechnung wie sim.js: kein Zufall, kein Date, kein document.
//
// alsZiel(stand) macht aus dem Spielstand (orte auf dem Raster, Stufen, Lager) ein Dorf für Raubzug():
// - alles auf halbe Größe (MASS 0,5): Im eigenen Dorf ist das Langhaus 16 m lang, im Kampf passen die Krieger zu
//   Häusern von 4 bis 8 m (wie in den festen Dörfern).
// - Langhaus → 'langhaus' (Hauptgebäude), Vorratshaus → 'vorrat', Wachturm → 'turm' (Pfeil wie im Dorf),
//   Mauerstück (6 m) → 2 Palisaden-Stücke, Tor → 2 stärkere Stücke, übrige Gebäude → 'haus'. Schmuck zählt nicht.
// - Leben steigt mit der Stufe, Beute: BEUTE_ANTEIL des Lagers (Holz, Lehm, Eisen im Vorratshaus, Gold im Langhaus).
// - Wachen je nach Langhaus-Stufe um das Langhaus.
// - Feld: Dorf in der Mitte, ringsum Wiese, vorn Strand; mauer = Rechteck um alle Gebäude (dort darf niemand absetzen).
import { BAUTEN, EINHEITEN, staerkeVon, K, MAUER_LEBEN, TURM_SCHADEN, WEHR_SCHADEN, STUECK } from './sim.js';
import { bonus, dorfwache } from './wirtschaft.js';
import { BAUARTEN, grundflaeche, modellStufe, stueckStufe } from './dorfplan.js';

export const MASS = 0.5;                 // Meter im Kampf je Meter im eigenen Dorf
export const BEUTE_ANTEIL = 0.2;         // so viel vom Lager kann man rauben (Vorschlag, der User kann ändern)
export const LEBEN_STUFE = [1, 1.3, 1.7, 1.9, 2.1, 2.35, 2.6, 2.85, 3.1, 3.4];   // Leben der Gebäude je Stufe (4–10 seit 22.12.)
const WACHEN = [3, 4, 5, 5, 6, 6, 7, 7, 8, 8];                // Wachen je Langhaus-Stufe
export const WACHE_TEIL = 0.65;          // Leben und Schaden der eigenen Dorfwache gegenüber denselben Kriegern im Raubzug (gemessen in tests/ziel.test.mjs)
const RAND = 9;                          // Wiese rings um das Dorf (Meter im Kampf)

const stufeVon = (stand, art) => { const g = BAUARTEN[art]?.geb ?? (art === 'tor' ? 'palisade' : null); return g ? Math.max(1, Math.min(LEBEN_STUFE.length, stand.stufe?.[g] ?? 1)) : 1; };

// Viele Mauerstücke (seit 24.12. bis zu 80): ab dem 41. wird jedes Stück etwas schwächer, bei 80 hat es noch 60 % Leben. Sonst wären zwei
// Ringe auf hoher Stufe unbesiegbar (gemessen 0,0 Runen, so etwa 1). stand.altMauer: Apps vor Regeln 6 kennen das nicht und rechnen ohne.
export const mauerTeil = n => n <= 40 ? 1 : Math.max(0.6, 1 - (n - 40) * 0.01);

export function alsZiel(stand, name = 'Fremdes Dorf') {
  const roh = stand.roh ?? {}, raub = k => Math.floor((roh[k] ?? 0) * BEUTE_ANTEIL);
  const hatVorrat = (stand.orte ?? []).some(o => o.art === 'vorratshaus');
  const bauten = [], deko = [], teil = stand.altMauer ? 1 : mauerTeil((stand.orte ?? []).filter(o => o.art === 'palisade').length);
  for (const o of stand.orte ?? []) {
    const b = BAUARTEN[o.art]; if (!b) continue;
    const x = o.x * MASS, z = o.z * MASS, st = o.art === 'palisade' ? stueckStufe(stand, o) : stufeVon(stand, o.art), si = modellStufe(o.art, st), r = (o.r ?? 0) * Math.PI / 180;
    if (b.schmuck) { deko.push({ art: o.art, x, z, r: o.r ?? 0 }); continue; }
    if (o.art === 'palisade' || o.art === 'tor') {
      // Stück entlang seiner langen Seite (6 m, nach der Drehung in x oder z): zwei Palisaden-Stücke
      const quer = Math.abs((o.r ?? 0) % 180) === 90, laenge = (o.art === 'tor' ? 6 : (b.flaeche?.[0] ?? 6)) * MASS, n = Math.max(1, Math.round(laenge / STUECK));
      for (let i = 0; i < n; i++) { const t = (i + 0.5) / n - 0.5;
        bauten.push({ typ: 'palisade', x: x + (quer ? 0 : t * laenge), z: z + (quer ? t * laenge : 0), r: quer ? Math.PI / 2 : 0,
          leben: Math.round(MAUER_LEBEN[st] * (o.art === 'tor' ? 1.5 : 1) * teil), art: o.art, si }); }
      continue;
    }
    const [w, d] = grundflaeche(o.art), rad = Math.max(0.9, Math.min(3.2, 0.42 * Math.sqrt(w * d) * MASS)), f = LEBEN_STUFE[st - 1];
    if (o.art === 'wachturm') { bauten.push({ typ: 'turm', x, z, r, leben: Math.round(BAUTEN.turm.leben * f), schaden: TURM_SCHADEN[st], art: o.art, si }); continue; }
    // Verteidigungen (seit 26.12.): Typ heißt wie die Bauart. Eine ausgelöste Fallgrube (aus) wirkt nicht, bis sie wieder scharf ist
    if (WEHR_SCHADEN[o.art]) { if (!o.aus) bauten.push({ typ: o.art, x, z, r, leben: Math.round(BAUTEN[o.art].leben * f), schaden: WEHR_SCHADEN[o.art][st], art: o.art, si, st, id: o.id }); continue; }
    if (o.art === 'langhaus') { bauten.push({ typ: 'langhaus', x, z, r, radius: rad, leben: Math.round(BAUTEN.langhaus.leben * f), art: o.art, si,
      beute: hatVorrat ? { gold: raub('gold') } : { holz: raub('holz'), lehm: raub('lehm'), eisen: raub('eisen'), gold: raub('gold') } }); continue; }
    if (o.art === 'vorratshaus') { bauten.push({ typ: 'vorrat', x, z, r, radius: rad, leben: Math.round(BAUTEN.vorrat.leben * f), art: o.art, si,
      beute: { holz: raub('holz'), lehm: raub('lehm'), eisen: raub('eisen') } }); continue; }
    bauten.push({ typ: 'haus', x, z, r, radius: rad, leben: Math.round(BAUTEN.haus.leben * f * Math.min(1.6, Math.max(0.7, w * d / 100))), art: o.art, si });
  }
  if (!bauten.some(b => b.typ === 'langhaus')) bauten.unshift({ typ: 'langhaus', x: 0, z: -6, r: 0, radius: 2, leben: BAUTEN.langhaus.leben, art: 'langhaus', si: 0, beute: {} });
  // Rechteck um alle Gebäude; das Dorf wird in die Mitte des Felds geschoben
  const rand = b => b.radius ?? BAUTEN[b.typ].radius;
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const b of bauten) { x0 = Math.min(x0, b.x - rand(b)); x1 = Math.max(x1, b.x + rand(b)); z0 = Math.min(z0, b.z - rand(b)); z1 = Math.max(z1, b.z + rand(b)); }
  const breite = Math.max(K.BREITE, Math.ceil(x1 - x0 + 2 * RAND)), tiefe = Math.max(K.TIEFE, Math.ceil(z1 - z0 + 2 * RAND + K.STRAND));
  // Dorf mittig in x; in z so, dass hinten RAND frei bleibt und vorn Wiese plus Strand
  const dx = -(x0 + x1) / 2, dz = -tiefe / 2 + RAND - z0 + Math.max(0, (tiefe - (z1 - z0 + 2 * RAND + K.STRAND)) / 2);
  for (const b of [...bauten, ...deko]) { b.x = +(b.x + dx).toFixed(3); b.z = +(b.z + dz).toFixed(3); }
  const mauer = { x0: x0 + dx, x1: x1 + dx, z0: z0 + dz, z1: z1 + dz };
  const lh = bauten.find(b => b.typ === 'langhaus'), n = WACHEN[stufeVon(stand, 'langhaus') - 1], wachen = [];
  for (let i = 0; i < n; i++) { const w = i / n * Math.PI * 2 + 0.4, a = (lh.radius ?? 2) + 1.4; wachen.push({ x: +(lh.x + Math.sin(w) * a).toFixed(3), z: +(lh.z + Math.cos(w) * a).toFixed(3) }); }
  // Eigene Dorfwache (seit 26.12.): Schwertkämpfer im inneren Ring, Schützen und Seherin dahinter; stark wie im eigenen Raubzug
  const eigene = dorfwache(stand);
  if (eigene) { wachen.length = 0; const b = bonus(stand), liste = Object.entries(eigene).flatMap(([typ, z]) => Array(z).fill(typ)), hinten = t => EINHEITEN[t].fern || EINHEITEN[t].heilt;
    for (const [gruppe, weit] of [[liste.filter(t => !hinten(t)), 2.6], [liste.filter(hinten), 1.2]]) gruppe.forEach((typ, i) => { const w = i / gruppe.length * Math.PI * 2 + 0.4, a = (lh.radius ?? 2) + weit, f = staerkeVon(typ, b);
      wachen.push({ typ, x: +(lh.x + Math.sin(w) * a).toFixed(3), z: +(lh.z + Math.cos(w) * a).toFixed(3), leben: f.leben * WACHE_TEIL, schaden: f.schaden * WACHE_TEIL }); }); }
  // Verstärkung aus dem Clan (seit Regeln 12): steht im äußeren Ring ums Langhaus, so stark wie eine Dorfwache ohne Ausbau
  { const liste = Object.entries(stand.verst ?? {}).flatMap(([typ, z]) => EINHEITEN[typ] && !EINHEITEN[typ].heilt ? Array(Math.max(0, Math.min(6, Math.floor(z) || 0))).fill(typ) : []).slice(0, 6);
    liste.forEach((typ, i) => { const w = i / liste.length * Math.PI * 2 + 1.1, a = (lh.radius ?? 2) + 3.8;
      wachen.push({ typ, x: +(lh.x + Math.sin(w) * a).toFixed(3), z: +(lh.z + Math.cos(w) * a).toFixed(3), leben: WACHE_TEIL, schaden: WACHE_TEIL }); }); }
  return { spieler: true, name, mauer, feld: { b: breite, t: tiefe }, bauten, wachen, deko,
    mauerStufe: stufeVon(stand, 'palisade'), turmStufe: stufeVon(stand, 'wachturm'), faktor: 1, plan: 'spieler' };
}

// Wo der kluge Computer-Spieler angreift: links neben dem Dorf auf halber Tiefe
export const angriffsOrt = ziel => ({ x: ziel.mauer.x0 - K.ABSTAND - 1, z: (ziel.mauer.z0 + ziel.mauer.z1) / 2 });
