// Prüft die Lage der Gebäude im eigenen Dorf ohne Browser.  Aufruf im Repo-Ordner: node vikings/tests/dorfplan.test.mjs
import fs from 'fs';
import { fileURLToPath } from 'url';
import { BAUARTEN, LAND, grundflaeche, laengsteSeite, passt, schnappe, enden, freierPlatz, startOrte, alteOrte, neueId, ecken } from '../js/dorfplan.js';

let fehler = 0; const ok = (b, t) => { console.log((b ? '  ✓ ' : '  ✗ ') + t); if (!b) fehler++; };
console.log('Reine Rechnung');
const code = fs.readFileSync(fileURLToPath(new URL('../js/dorfplan.js', import.meta.url)), 'utf8').replace(/\/\/.*$/gm, '');
for (const v of ['Math.random', 'Date', 'document', 'window', 'localStorage']) ok(!new RegExp('\\b' + v.replace('.', '\\.') + '\\b').test(code), `kein ${v} in dorfplan.js`);
ok(Object.values(BAUARTEN).every(b => b.stufen.every(st => fs.existsSync(fileURLToPath(new URL(`../modelle/dorf/${st.m}.glb`, import.meta.url))))), 'jede Stufe hat ihr Modell in modelle/dorf/');

console.log('Gleicher Platz in jeder Stufe');
// Platz = Vereinigung aller Stufen; keine Stufe ragt darüber hinaus
for (const art of ['langhaus', 'lehmgrube', 'wachturm', 'palisade']) {
  const [px, pz] = grundflaeche(art), b = BAUARTEN[art];
  const ragt = b.stufen.some((st, si) => { const quer = Math.abs(st.r % 180) === 90, [sx, sz] = quer ? [st.xz[1], st.xz[0]] : st.xz, f = laengsteSeite(art, si) / Math.max(sx, sz);
    return !b.flaeche && (sx * f > px + 1e-9 || sz * f > pz + 1e-9); });
  ok(!ragt, `${b.name}: alle ${b.stufen.length} Stufen passen in denselben Platz (${px.toFixed(1)} × ${pz.toFixed(1)} m)`);
}
ok(BAUARTEN.langhaus.stufen.every((_, si) => laengsteSeite('langhaus', si) === 16) && BAUARTEN.lehmgrube.stufen.every((_, si) => laengsteSeite('lehmgrube', si) === 9),
  'Langhaus in jeder Stufe 16 m lang, Lehmgrube 9 m (vorher 14/16/21 und 7/9/10)');

console.log('Platz frei?');
const L = startOrte(), lh = L[0];
ok(!passt(L, { id: 'x', art: 'holzfaeller', x: lh.x + 3, z: lh.z, r: 0 }).ok, 'auf dem Langhaus: abgelehnt');
const [lb] = grundflaeche('langhaus'), [hb] = grundflaeche('holzfaeller');
ok(passt(L, { id: 'x', art: 'holzfaeller', x: lh.x - lb / 2 - hb / 2 - 0.6, z: lh.z, r: 0 }).ok, 'direkt daneben (0,6 m Abstand): erlaubt');
ok(!passt(L, { id: 'x', art: 'holzfaeller', x: lh.x - lb / 2 - hb / 2 - 0.3, z: lh.z, r: 0 }).ok, 'weniger als 0,5 m Abstand: abgelehnt');
ok(!passt(L, { id: 'x', art: 'holzfaeller', x: lh.x - lb / 2 - hb / 2 - 0.6, z: lh.z, r: 45 }).ok, 'gedreht ragt es ins Langhaus: abgelehnt');
ok(!passt(L, { id: 'x', art: 'schmiede', x: LAND.x1 - 1, z: 0, r: 0 }).ok && !passt(L, { id: 'x', art: 'schmiede', x: 0, z: LAND.kueste + 3, r: 0 }).ok, 'am Hang oder am Strand: kein Bauland');
ok(!passt(L, { id: 'x', art: 'werft', x: 0, z: 0, r: 0 }).ok && passt(L, { id: 'x', art: 'werft', x: -14, z: 23, r: 0 }).ok, 'die Werft nur am Ufer');
ok(!passt(L, { id: 'x', art: 'werft', x: 4, z: 24, r: 0 }).ok, 'nicht auf das Langschiff');
ok(passt(L, { ...lh, x: lh.x + 5 }).ok, 'ein Gebäude stößt beim Verschieben nicht an sich selbst');
const m0 = { id: 'p0', art: 'palisade', x: 14, z: -25, r: 0 };
ok(passt([...L, m0], { id: 'w1', art: 'wachturm', x: 17.1, z: -25, r: 0 }).ok && passt([...L, m0], { id: 'p2', art: 'palisade', x: 20.2, z: -25, r: 0 }).ok, 'Mauer, Türme und Tor dürfen aneinander stoßen');
ok(!passt([...L, m0], { id: 'p2', art: 'palisade', x: 14.5, z: -25, r: 0 }).ok, 'zwei Mauerstücke nicht übereinander');
const m1 = { id: 'p1', art: 'palisade', x: 0, z: -27, r: 0 };

console.log('Mauer rastet bündig an');
let orte = [m1];
const gap = (a, b) => Math.min(...enden(a).flatMap(e => enden(b).map(f => Math.hypot(e[0] - f[0], e[1] - f[1]))));
for (let i = 1; i < 5; i++) { const roh = { id: 'p' + (i + 1), art: 'palisade', x: i * 6.2 + 0.9, z: -27 + (i % 2 ? 0.7 : -0.6), r: 0 }; orte.push(schnappe(orte, roh)); }
ok(orte.every((o, i) => i === 0 || gap(orte[i - 1], o) < 1e-6), `fünf Stücke grob nebeneinander gesetzt: ohne Lücke (${orte.map(o => o.x).join(', ')})`);
const ecke = schnappe(orte, { id: 'e', art: 'palisade', x: orte[4].x + 3.1 + 0.5, z: -27 + 3.6, r: 90 });
ok(gap(orte[4], ecke) < 1e-6, 'auch um die Ecke (Stück um 90° gedreht)');
ok(schnappe(orte, { id: 'w', art: 'palisade', x: 0, z: 0, r: 0 }).z === 0, 'weit weg rastet nichts ein');

console.log('Start und alte Spielstände');
ok(startOrte().length === 1, 'neues Dorf: nur das Langhaus');
const alt = alteOrte(); ok(alt.length === 41 && new Set(alt.map(o => o.id)).size === alt.length && alt.find(o => o.art === 'holzfaeller').x === -19, `alte Plätze: ${alt.length} Orte mit eigener Kennung, Holzfällerlager wie früher bei (−19, −16)`);
ok(neueId(alt, 'palisade') === 'palisade' + (alt.filter(o => o.art === 'palisade').length + 1), 'neue Kennung zählt weiter');
const f = freierPlatz(L, 'schmiede', lh.x, lh.z); ok(f && passt(L, f).ok, `freier Platz neben dem Langhaus gefunden (${f?.x}, ${f?.z})`);
ok(ecken({ art: 'palisade', x: 0, z: 0, r: 90 }).every(([x]) => Math.abs(x) <= 0.81), 'Drehung wie in three.js (90°: Mauerstück liegt längs z)');

console.log(fehler ? `\n${fehler} Prüfung(en) fehlgeschlagen` : '\nAlles grün'); process.exit(fehler ? 1 : 0);
