// Baut js/schmuck.js: wo an den Gebäuden der Stufen 5, 6 (auf dem Modell der Stufe 4) und 8, 9 (Stufe 7) Schmuck sitzt.
// [Teil, Höhe m, x, y, Tiefe]: y 'b' = steht vor dem Haus auf dem Boden (Tiefe: Abstand zur Wand), sonst hängt es an der
// Wand (y = Unterkante, wie tief die Wand liegt, wird mit einem Strahl von vorn gemessen; Tiefe: Höhe der Messung).
// Aufruf (Server im Repo-Ordner, Port 8791): node schmuck-bauen.cjs
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const F = 'fackel', FS = 'fellstange', FB = 'fellbuendel', T = 'stoffbahn', R = 'schild-rot', G = 'schild-gold', H = 'geweih', B = 'banner', b = 'b';
const GROESSER = { fackel: 1.35, fellstange: 1.5, fellbuendel: 1.5, stoffbahn: 1.3, 'schild-rot': 1.25, 'schild-gold': 1.3, geweih: 1.6, banner: 1.15 };   // Größen unten × diese Werte (22.12.: Schmuck war aus der Dorf-Ansicht zu klein)
const PLAN = {
  langhaus: { 4: [[[F, 2.8, -2.2, b, 1], [F, 2.8, 2.2, b, 1], [FS, 2, -6, b, 1.4]], [[T, 1.8, -4.4, 0.4], [T, 1.8, 1.4, 0.4], [T, 1.8, 6.1, 0.4], [R, 1.5, 4.4, b, 0.35]]],
    7: [[[F, 3, -7.2, b, 1], [F, 3, 7, b, 1.2], [H, 1.6, 0, 2.6, 3], [FB, 1.4, -3.4, b, 1]], [[B, 4.6, -5.6, b, 1.6], [B, 4.6, 5.6, b, 1.6], [G, 1, -2.9, 0.9], [G, 1, -0.75, 0.9], [G, 1, 1.5, 0.9], [G, 1, 3.7, 0.9]]] },
  holzfaeller: { 4: [[[F, 2.3, 1.35, b, 0.5], [F, 2.3, -3, b, 0.3], [FS, 1.6, -0.9, b, 0.8]], [[T, 1.5, -1.9, 1.8, 3.2], [T, 1.5, 0.2, 1.8, 3.2], [R, 1, -0.85, 2.4, 3.2]]],
    7: [[[F, 2.4, -3.7, b, 0.2], [F, 2.4, 3.7, b, 0.2], [H, 1.3, -0.15, 4.3], [FB, 1.1, 1.9, b, 0.6]], [[B, 3.4, -2.3, b, 0.7], [B, 3.4, 3, b, 0.9], [G, 0.9, -1.45, 2.9], [G, 0.9, 1.45, 2.9]]] },
  lehmgrube: { 4: [[[F, 2.2, -1.6, b, 0.4], [F, 2.2, 2, b, 0.4], [FS, 1.6, -3.2, b, 0.4]], [[T, 1.5, 0.3, 0.05], [T, 1.5, -2.3, 0.05], [T, 2, 0.8, 2.6], [R, 1, 1.4, 0.3], [R, 1, -0.75, 0.3]]],
    7: [[[F, 2.4, -3.9, b, 0.3], [F, 2.4, 3.3, b, 0.6], [H, 1.1, 0, 2.7], [FB, 1, 1.4, b, 0.5]], [[B, 3.3, -2.9, b, 0.7], [B, 3.3, 2.6, b, 0.9], [G, 0.9, -2.2, 3.7], [G, 0.9, 1.2, 3.7]]] },
  eisenmine: { 4: [[[F, 2, -0.9, b, 0.4], [F, 2, 1.4, b, 0.4], [FS, 1.5, -2.9, b, 0.3]], [[T, 1.6, -1.05, 2.5, 2.8], [R, 0.8, -0.9, 1.1], [R, 0.8, 1.2, 1.1], [T, 1.2, -2.9, 0.8]]],
    7: [[[F, 2.3, -1.4, b, 0.6], [F, 2.3, 1.4, b, 0.6], [H, 1, 0.2, 1.9], [FB, 1, -2.7, b, 0.4]], [[B, 3.2, -2.6, b, 0.9], [B, 3.2, 3, b, 0.8], [G, 0.8, -1.5, 1.6], [G, 0.8, 1.8, 1.6], [G, 0.8, 0.15, 5.2]]] },
  vorratshaus: { 4: [[[F, 1.9, -0.9, b, 0.5], [F, 1.9, 0.9, b, 0.5], [FS, 1.4, -2.9, b, -0.8]], [[T, 1.1, -0.85, 1.2, 1.4], [T, 1.1, 0.85, 1.2, 1.4], [R, 0.7, -1.4, 1], [R, 0.7, 1.4, 1]]],
    7: [[[F, 2.1, -1.1, b, 0.4], [F, 2.1, 1.1, b, 0.4], [H, 1, 0, 2, 2.2], [FB, 1, 2, b, 0.4]], [[B, 3, -3.1, b, 0.5], [B, 3, 3.2, b, 0.5], [G, 0.8, -1.6, 1.9, 2.3], [G, 0.8, 1.6, 1.9, 2.3], [G, 0.8, -2.7, 1.9, 2.3], [G, 0.8, 2.7, 1.9, 2.3]]] },
  schmiede: { 4: [[[F, 2, -1.8, b, 0.4], [F, 2, -0.35, b, 0.5], [FS, 1.5, 2.6, b, 0.3]], [[T, 1.2, -1.9, 0.8, 1.6], [T, 1.2, -0.25, 0.8, 1.6], [R, 0.8, -1.05, 1.6, 1.85], [R, 0.9, 1.2, 1.5]]],
    7: [[[F, 2.2, -2.3, b, 0.3], [F, 2.2, 0.3, b, 0.6], [H, 1.2, -0.2, 3.9], [FB, 1, 2, b, 0.4]], [[B, 3.2, -1.7, b, 0.9], [B, 3.2, 2.6, b, 0.7], [G, 0.8, -1.2, 2.5, 2.7], [G, 0.8, 1.2, 2.5, 2.7]]] },
  trainingsplatz: { 4: [[[F, 2.6, -1.4, b, 0.4], [F, 2.6, 1.4, b, 0.4], [FS, 1.8, -4.8, b, 0.3]], [[T, 1.2, -2.5, 0.05], [T, 1.2, 2.5, 0.05], [R, 1, -3.5, 0.2], [R, 1, 3.5, 0.2], [R, 1, 4.6, 0.2], [T, 1.2, 5.6, 0.05]]],
    7: [[[F, 2.7, -6.2, b, 0.3], [F, 2.7, 6.2, b, 0.3], [H, 1.2, 0, 1.5, 1.7], [FB, 1.2, -1.8, b, 0.6]], [[B, 4, -5, b, 0.6], [B, 4, 5.4, b, 0.6], [G, 1, -1.3, 0.4], [G, 1, 1.4, 0.4], [G, 1, 2.2, 0.4]]] },
  werft: { 4: [[[F, 2.6, -5, b, 0.4], [F, 2.6, 4.6, b, 0.4], [FS, 1.9, -2, b, 0.6]], [[T, 1.8, -3.8, 1.6], [T, 1.8, 3.4, 1.6], [R, 1, -2.4, 2.4], [R, 1, 0.2, 2.4], [R, 1, 1.9, 2.4]]],
    7: [[[F, 2.9, -6.1, b, 0.3], [F, 2.9, 6.1, b, 0.3], [H, 1.5, 0, 3.1, 3.8], [FB, 1.3, -4.6, b, 0.6]], [[B, 4, -5.2, b, 0.8], [B, 4, 5.4, b, 0.8], [G, 1, -1.8, 3.1, 3.7], [G, 1, 1.8, 3.1, 3.7], [G, 1, -3.4, 3.1, 3.7], [G, 1, 3.4, 3.1, 3.7]]] },
  methalle: { 4: [[[F, 2.3, -1.6, b, 0.6], [F, 2.3, 1.6, b, 0.6], [FS, 1.7, -3.8, b, -1]], [[T, 1.6, -1.6, 1.9, 3.4], [T, 1.6, 1.5, 1.9, 3.4], [R, 0.9, -0.7, 2.8, 3.4], [R, 0.9, 0.5, 2.8, 3.4]]],
    7: [[[F, 2.6, -1.3, b, 0.5], [F, 2.6, 1.4, b, 0.5], [H, 1.4, 0, 2.7, 3.4], [FB, 1.2, 4.4, b, 0.4]], [[B, 4, -5, b, 0.3], [B, 4, 5.1, b, 0.3], [G, 0.9, -1.5, 2.7, 3.4], [G, 0.9, 1.5, 2.7, 3.4], [G, 0.9, -3.2, 2.7, 3.4], [G, 0.9, 3.2, 2.7, 3.4]]] },
  kaserne: { 4: [[[F, 2.1, -1.5, b, 0.5], [F, 2.1, 0.3, b, 0.5], [FS, 1.6, 3, b, 0.5]], [[T, 1.5, -1.6, 2.8, 3.7], [T, 1.5, 1.1, 2.8, 3.7], [R, 0.8, -0.8, 3.1, 3.7], [R, 0.8, 0.3, 3.1, 3.7], [T, 1.6, 4, 0.5]]],
    7: [[[F, 2.3, -1.9, b, 0.6], [F, 2.3, -0.3, b, 0.6], [H, 1.1, -1.1, 2, 2.2], [FB, 1.1, 1.8, b, 0.5]], [[B, 3.6, -4.3, b, 0.7], [B, 3.6, 4.6, b, 0.7], [G, 0.8, 0.5, 2.6], [G, 0.8, 2.5, 2.6], [G, 0.8, 4.6, 2.6]]] },
  wachturm: { 4: [[[F, 2.1, -1.1, b, 0.4], [F, 2.1, 1.1, b, 0.4], [FS, 1.5, -2.6, b, -0.8]], [[T, 1.7, -0.9, 3.9], [T, 1.7, 0.9, 3.9], [R, 0.8, -1.2, 7.1, 7.2], [R, 0.8, 1.2, 7.1, 7.2], [R, 0.8, 0, 7.1, 7.2]]],
    7: [[[F, 2.2, -1.1, b, 0.5], [F, 2.2, 1.1, b, 0.5], [H, 1, 0, 2.1]], [[B, 3.4, -2.6, b, -0.5], [B, 3.4, 2.7, b, -0.5], [G, 0.8, 0, 7, 7.1], [G, 0.8, -1.2, 3.8], [G, 0.8, 1.2, 3.8]]] },
  // Verteidigungen (seit 26.12.): alles steht auf dem Boden, klein, damit der Platz reicht
  katapult: { 4: [[[F, 1.7, -2.4, b, 0.3], [FS, 1.3, 2.3, b, 0.2]], [[R, 0.9, -0.8, b, 0.15], [R, 0.9, 0.9, b, 0.15], [T, 1.2, 3, b, -1.5]]],
    7: [[[F, 1.8, -2.7, b, 0.1], [F, 1.8, 2.7, b, 0.1], [FB, 0.9, 1.2, b, 0.2]], [[B, 3, -3.1, b, -1.5], [B, 3, 3.1, b, -1.5], [G, 0.8, -0.8, b, 0.15], [G, 0.8, 0.4, b, 0.15]]] },
  speerschleuder: { 4: [[[F, 1.4, -2, b, 0], [FS, 1.1, 2, b, -0.2]], [[R, 0.7, -1.2, b, 0.1], [R, 0.7, 1.2, b, 0.1]]],
    7: [[[F, 1.5, -2.1, b, 0], [F, 1.5, 2.1, b, 0], [FB, 0.7, 1.4, b, 0.1]], [[B, 2.4, -2.2, b, -1.8], [B, 2.4, 2.2, b, -1.8], [G, 0.7, -1.2, b, 0.1]]] },
  pechkessel: { 4: [[[F, 1.3, -1.9, b, 0.1], [FB, 0.6, 1.7, b, 0]], [[R, 0.6, -1.1, b, 0.1], [R, 0.6, 1.1, b, 0.1]]],
    7: [[[F, 1.4, -1.9, b, 0], [F, 1.4, 1.9, b, 0]], [[B, 2.2, -1.9, b, -1.7], [B, 2.2, 1.9, b, -1.7]]] },
  falle: { 4: [[[F, 0.9, -1.3, b, 0.05]], [[R, 0.5, 0.9, b, 0.05]]], 7: [[[F, 0.9, -1.3, b, 0.05], [F, 0.9, 1.3, b, 0.05]], [[G, 0.45, -0.75, b, 0.05], [G, 0.45, 0.75, b, 0.05]]] },
  palisade: { 4: [[[F, 1.6, 0, 1.5, 1.6]], [[R, 0.9, -1.6, 1.2], [R, 0.9, 1.6, 1.2]]], 7: [[[F, 1.7, 0, 1, 1.2]], [[G, 0.9, -1.6, 0.9], [G, 0.9, 1.6, 0.9]]] },
};
(async () => { const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await br.newPage(); p.on('pageerror', e => console.log(e.message));
  await p.goto('http://localhost:8791/vikings/werkzeug/stufen/stufenbild.html'); await p.waitForFunction('window.fertig'); let aus = '';
  for (const [art, je] of Object.entries(PLAN)) { const z = {};
    for (const s of [4, 7]) { const liste = je[s].flatMap((l, i) => l.map(([m, h, x, y, t]) => { const f = art === 'palisade' ? 1.2 : GROESSER[m]; return [s + 1 + i, m, +(h * f).toFixed(2), x, y === 'b' ? y : +Math.max(0.05, y - h * (f - 1) / 2).toFixed(2), t]; }));
      // Boden: vorderste Stelle in Bodennähe rund um x; Wand: Treffer in der Mitte des Teils (oder bei der Mess-Höhe)
      const punkte = liste.map(([, , h, x, y, t]) => y === 'b' ? [-0.4, 0, 0.4].flatMap(d => [0.3, 0.8, 1.4].map(v => [x + d, v])) : [-0.25, 0, 0.25].map(d => [x + d, t ?? y + h / 2]));
      const treffer = await p.evaluate(([a, n, q]) => wand(a, n, q), [art, s, punkte.flat()]); let i = 0;
      const teile = liste.map(([ab, m, h, x, y, t], k) => { const tr = treffer.slice(i, i += punkte[k].length).filter(v => v !== null); if (!tr.length && y !== 'b') console.log('keine Wand:', art, s, m, x, y);
        const w = tr.length ? Math.max(...tr) : 0; return [ab, m, h, x, y === 'b' ? 0 : y, +(y === 'b' ? w + t : w + (m === 'fackel' ? 0.15 : 0.06)).toFixed(2)]; });
      z[s] = teile; }
    aus += `  ${art}: {${[4, 7].map(s => ` ${s}: ${JSON.stringify(z[s])}`).join(',\n    ')} },\n`; }
  await br.close();
  fs.writeFileSync(path.join(__dirname, '../../js/schmuck.js'), `// Schmuck an den Gebäuden der Stufen 5, 6, 8 und 9 (seit 22.12., Wunsch des Users: „zwischen den Leveln Unterschiede sehbar …
// Fell, Fackeln, rote Farbe“). NICHT VON HAND ÄNDERN: gebaut von werkzeug/stufen/schmuck-bauen.cjs.
// Je Modell-Stufe (4, 7): [ab Stufe, Teil, Höhe m, x, y, z], im Raum des Gebäudes (vorn = +z), Teile: modelle/dorf/teil-*.glb.
export const SCHMUCK = {\n${aus}};
export function schmuckTeile(art, stufe) {
  const basis = stufe >= 8 && stufe <= 9 ? 7 : stufe >= 5 && stufe <= 6 ? 4 : 0;
  return (SCHMUCK[art]?.[basis] ?? []).filter(t => t[0] <= stufe).map(([, m, h, x, y, z]) => ({ m: 'teil-' + m, h, x, y, z, r: 270, feuer: m === 'fackel' }));   // alle Teile schauen in ihrer Datei nach −x
}\n`); })();
