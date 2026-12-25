// Prüft die Lage der Gebäude im eigenen Dorf ohne Browser.  Aufruf im Repo-Ordner: node vikings/tests/dorfplan.test.mjs
import fs from 'fs';
import { fileURLToPath } from 'url';
import { BAUARTEN, LAND, RASTER, grundflaeche, laengsteSeite, passt, rasterOrt, ausmass, freierPlatz, startOrte, alteOrte, neueId } from '../js/dorfplan.js';

let fehler = 0; const ok = (b, t) => { console.log((b ? '  ✓ ' : '  ✗ ') + t); if (!b) fehler++; };
console.log('Reine Rechnung');
const code = fs.readFileSync(fileURLToPath(new URL('../js/dorfplan.js', import.meta.url)), 'utf8').replace(/\/\/.*$/gm, '');
for (const v of ['Math.random', 'Date', 'document', 'window', 'localStorage']) ok(!new RegExp('\\b' + v.replace('.', '\\.') + '\\b').test(code), `kein ${v} in dorfplan.js`);
ok(Object.values(BAUARTEN).every(b => b.stufen.every(st => fs.existsSync(fileURLToPath(new URL(`../modelle/dorf/${st.m}.glb`, import.meta.url))))), 'jede Stufe hat ihr Modell in modelle/dorf/');

console.log('Gleicher Platz in jeder Stufe');
// Platz = Vereinigung aller Stufen; keine Stufe ragt darüber hinaus
for (const art of Object.keys(BAUARTEN).filter(a => BAUARTEN[a].stufen.length > 1)) {
  const [px, pz] = grundflaeche(art), b = BAUARTEN[art];
  const ragt = b.stufen.some((st, si) => { const quer = Math.abs(st.r % 180) === 90, [sx, sz] = quer ? [st.xz[1], st.xz[0]] : st.xz, f = laengsteSeite(art, si) / Math.max(sx, sz);
    return !b.flaeche && (sx * f > px + 1e-9 || sz * f > pz + 1e-9); });
  ok(!ragt, `${b.name}: alle ${b.stufen.length} Stufen passen in denselben Platz (${px.toFixed(1)} × ${pz.toFixed(1)} m)`);
}
ok(BAUARTEN.langhaus.stufen.every((_, si) => laengsteSeite('langhaus', si) === 16) && BAUARTEN.lehmgrube.stufen.every((_, si) => laengsteSeite('lehmgrube', si) <= 9 && (si > 2 || laengsteSeite('lehmgrube', si) === 9)),
  'Langhaus in jeder Stufe 16 m lang, Lehmgrube höchstens 9 m (vorher 14/16/21 und 7/9/10)');

console.log('Felder (56 × 56, je 1 m)');
ok(RASTER.n === 120 && RASTER.feld === 1 && LAND.x1 - LAND.x0 === 120 && LAND.z1 - LAND.z0 === 120 && LAND.z1 === 25, 'Bauland: höchstens 120 × 120 Felder zu je 1 m');
ok(Object.keys(BAUARTEN).every(a => grundflaeche(a).every(v => Number.isInteger(v) && v >= 1)), `jede Grundfläche in ganzen Feldern (Langhaus ${grundflaeche('langhaus').join('×')}, Holzfäller ${grundflaeche('holzfaeller').join('×')}, Mauerstück ${grundflaeche('palisade').join('×')})`);
const aufFeld = o => { const [x0, , z0] = ausmass(o); return Math.abs((x0 - RASTER.x0) - Math.round(x0 - RASTER.x0)) < 1e-9 && Math.abs((z0 - RASTER.z0) - Math.round(z0 - RASTER.z0)) < 1e-9 && o.r % 90 === 0; };
const roh = [{ art: 'lehmgrube', x: 3.37, z: -7.81, r: 31 }, { art: 'langhaus', x: -2.2, z: 4.6, r: 133 }, { art: 'palisade', x: 10.4, z: 1.1, r: 260 }];
ok(roh.every(o => aufFeld(rasterOrt(o))) && rasterOrt(roh[0]).r === 0 && rasterOrt(roh[1]).r === 90 && rasterOrt(roh[2]).r === 270, 'grob gesetzt: rastet auf Feldgrenzen ein, Drehung auf Viertel (31° → 0°, 133° → 90°, 260° → 270°)');
ok(startOrte().every(aufFeld) && alteOrte().every(aufFeld), 'Start und alte Plätze liegen auf Feldern');

console.log('Platz frei?');
const L = startOrte(), lh = L[0], [lb] = grundflaeche('langhaus'), [hb] = grundflaeche('holzfaeller');
ok(!passt(L, rasterOrt({ id: 'x', art: 'holzfaeller', x: lh.x + 3, z: lh.z, r: 0 })).ok, 'auf dem Langhaus: abgelehnt');
ok(passt(L, rasterOrt({ id: 'x', art: 'holzfaeller', x: lh.x - lb / 2 - hb / 2, z: lh.z, r: 0 })).ok, 'direkt daneben, Feld an Feld: erlaubt');
ok(!passt(L, rasterOrt({ id: 'x', art: 'holzfaeller', x: lh.x - lb / 2 - hb / 2 + 1, z: lh.z, r: 0 })).ok, 'ein Feld überlappt: abgelehnt');
ok(!passt(L, rasterOrt({ id: 'x', art: 'schmiede', x: LAND.x1 - 1, z: 0, r: 0 })).ok && !passt(L, rasterOrt({ id: 'x', art: 'schmiede', x: 0, z: LAND.kueste + 3, r: 0 })).ok, 'über den Rand oder am Strand: kein Bauland');
ok(!passt(L, rasterOrt({ id: 'x', art: 'werft', x: 0, z: 0, r: 0 })).ok && passt(L, rasterOrt({ id: 'x', art: 'werft', x: -14, z: 23, r: 0 })).ok, 'die Werft nur am Ufer');
ok(!passt(L, rasterOrt({ id: 'x', art: 'werft', x: 4, z: 24, r: 0 })).ok, 'nicht auf das Langschiff');
ok(passt(L, rasterOrt({ ...lh, x: lh.x + 5 })).ok, 'ein Gebäude stößt beim Verschieben nicht an sich selbst');
const m0 = rasterOrt({ id: 'p0', art: 'palisade', x: 14, z: -25, r: 0 });
ok(passt([...L, m0], rasterOrt({ id: 'w1', art: 'wachturm', x: 17.5, z: -25, r: 0 })).ok, 'Mauer, Türme und Tor dürfen aneinander stoßen');
ok(!passt([...L, m0], rasterOrt({ id: 'p2', art: 'palisade', x: 14.4, z: -25, r: 0 })).ok, 'zwei Mauerstücke nicht übereinander');

console.log('Mauer auf den Feldern ohne Lücke');
let orte = []; for (let i = 0; i < 5; i++) orte.push(rasterOrt({ id: 'p' + i, art: 'palisade', x: -20 + i * 6 + (i % 2 ? 0.4 : -0.3), z: -27 + (i % 2 ? 0.3 : -0.4), r: 0 }));
ok(orte.every((o, i) => i === 0 || (Math.abs(ausmass(o)[0] - ausmass(orte[i - 1])[1]) < 1e-9 && o.z === orte[0].z)), `fünf Stücke grob nebeneinander: bündig (${orte.map(o => o.x).join(', ')})`);
const ecke = rasterOrt({ id: 'e', art: 'palisade', x: ausmass(orte[4])[1] - 1, z: orte[4].z + 2, r: 90 }), [ex0, ex1, ez0] = ausmass(ecke), [, ox1, oz0] = ausmass(orte[4]);
ok(Math.abs(ex1 - ox1) < 1e-9 && Math.abs(ez0 - oz0) < 1e-9, 'um die Ecke: das gedrehte Stück schließt außen bündig ab');

console.log('Start und alte Spielstände');
ok(startOrte().length === 1, 'neues Dorf: nur das Langhaus');
const alt = alteOrte(); ok(alt.length >= 40 && new Set(alt.map(o => o.id)).size === alt.length && alt.find(o => o.art === 'holzfaeller').x === -19, `alte Plätze: ${alt.length} Orte mit eigener Kennung, Holzfällerlager wie früher bei x = −19`);
ok(neueId(alt, 'palisade') === 'palisade' + (alt.filter(o => o.art === 'palisade').length + 1), 'neue Kennung zählt weiter');
const f = freierPlatz(L, 'schmiede', lh.x, lh.z); ok(f && passt(L, f).ok && aufFeld(f), `freier Platz neben dem Langhaus gefunden, auf Feldern (${f?.x}, ${f?.z})`);
ok((() => { const [a, b, c, d] = ausmass({ art: 'palisade', x: 0, z: 0, r: 90 }); return b - a === 2 && d - c === 6; })(), 'Drehung wie in three.js (90°: Mauerstück liegt längs z)');

console.log(fehler ? `\n${fehler} Prüfung(en) fehlgeschlagen` : '\nAlles grün'); process.exit(fehler ? 1 : 0);
