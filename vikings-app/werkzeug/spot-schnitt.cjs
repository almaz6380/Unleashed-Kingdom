// Schnitt des Werbespots (siehe spot.cjs): Szenen hart aneinander, deutsche Texte darüber, Endkarte, Ton aus vikings/ton.
// Endkarte: die letzten Sekunden eines früheren Spots, ENDKARTE_QUER / ENDKARTE_HOCHKANT (Vorgabe: SPOT_ORDNER/endkarte-<format>.mp4).
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ENDE = 2.5, MUSIK = { datei: 'kampf', ab: 24, laut: 0.5 };
const ff = a => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a], { stdio: ['ignore', 'inherit', 'inherit'] });
const dauerVon = d => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', d]).toString();

// Text als durchsichtiges Bild: Versalien mit Serifen, erster Teil hell, zweiter golden, dunkler Rand (wie im bisherigen Spot)
async function textBild(browser, text, format, vp, datei) {
  const hoch = format === 'hochkant', p = await browser.newPage({ viewport: vp, deviceScaleFactor: 2 }), gr = hoch ? 56 : 58;
  await p.setContent(`<style>html, body { margin: 0; background: transparent; } .t { position: absolute; left: 0; right: 0; top: ${hoch ? 69 : 76}%; text-align: center; line-height: 1.08;
    font: 700 ${gr}px 'Cinzel', 'Liberation Serif', 'DejaVu Serif', Georgia, serif; font-variant: small-caps; letter-spacing: 1px; -webkit-text-stroke: 5px #1c0f06; paint-order: stroke fill;
    text-shadow: 0 4px 0 #1c0f06, 0 6px 14px rgba(0, 0, 0, .75); } .a { color: #fff1cf; } .b { color: #ffb52e; }</style>
    <div class="t"><span class="a">${text[0]}</span>${hoch ? '<br>' : ' '}<span class="b">${text[1]}</span></div>`);
  await p.screenshot({ path: datei, omitBackground: true }); await p.close();
}

module.exports = async function schnitt() {
  const { SZENEN, ORDNER, ZIEL, BPS, FORMATE } = require('./spot.cjs'), TON = path.join(__dirname, '..', '..', 'vikings', 'ton');
  const browser = await chromium.launch(); fs.mkdirSync(ZIEL, { recursive: true }); const teil = path.join(ORDNER, 'schnitt'); fs.mkdirSync(teil, { recursive: true });
  for (const format of Object.keys(FORMATE).filter(f => !process.env.FORMAT || f === process.env.FORMAT)) {
    const vp = FORMATE[format], W = vp.width * 2, H = vp.height * 2;
    // Abschnitte: aufeinanderfolgende Szenen mit demselben Text
    const abschnitte = []; for (const s of SZENEN) { if (s.text || !abschnitte.length) abschnitte.push({ text: s.text, szenen: [] }); abschnitte[abschnitte.length - 1].szenen.push(s); }
    const clips = [], toene = []; let t = 0;
    for (const [i, a] of abschnitte.entries()) {
      const ein = [], n = a.szenen.length; let d = 0;
      for (const s of a.szenen) { const ordner = path.join(ORDNER, 'bilder', format, s.name), bilder = fs.readdirSync(ordner).length; if (bilder < Math.round(s.dauer * BPS)) throw new Error(`${format} ${s.name}: nur ${bilder} Bilder`);
        ein.push('-framerate', String(BPS), '-i', path.join(ordner, '%04d.jpg')); for (const [name, ab, laut] of s.ton ?? []) toene.push({ name, t: t + d + ab, laut }); d += s.dauer; }
      const clip = path.join(teil, `${format}-${i}.mp4`), bild = path.join(teil, `${format}-text-${i}.png`);
      let filter = a.szenen.map((s, k) => `[${k}:v]scale=${W}:${H},setsar=1,fps=${BPS}[s${k}]`).join(';') + ';' + a.szenen.map((_, k) => `[s${k}]`).join('') + `concat=n=${n}:v=1:a=0[v]`;
      if (a.text) { await textBild(browser, a.text, format, vp, bild); ein.push('-loop', '1', '-framerate', String(BPS), '-t', String(d), '-i', bild);
        filter += `;[${n}:v]format=rgba,fade=t=in:st=0:d=0.18:alpha=1,fade=t=out:st=${(d - 0.18).toFixed(2)}:d=0.18:alpha=1[t];[v][t]overlay=0:0:shortest=1[aus]`; }
      ff([...ein, '-filter_complex', filter, '-map', a.text ? '[aus]' : '[v]', '-t', String(d), '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-pix_fmt', 'yuv420p', clip]); clips.push(clip); t += d;
    }
    // Endkarte aus dem bisherigen Spot
    const alt = process.env['ENDKARTE_' + format.toUpperCase()] || path.join(ORDNER, `endkarte-${format}.mp4`), ende = path.join(teil, `${format}-ende.mp4`);
    ff(['-ss', String(dauerVon(alt) - ENDE), '-i', alt, '-t', String(ENDE), '-an', '-vf', `scale=${W}:${H},setsar=1,fps=${BPS}`, '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', ende]); clips.push(ende);
    toene.push({ name: 'horn', t: t + 0.05, laut: 0.8 }); const gesamt = t + ENDE;
    // Bild zusammenhängen, Ton mischen: Musik leise darunter, Geräusche zu den Schnitten
    const liste = path.join(teil, `${format}.txt`); fs.writeFileSync(liste, clips.map(c => `file '${c}'`).join('\n'));
    const ein = ['-f', 'concat', '-safe', '0', '-i', liste, '-ss', String(MUSIK.ab), '-t', String(gesamt), '-i', path.join(TON, MUSIK.datei + '.mp3')]; for (const x of toene) ein.push('-i', path.join(TON, x.name + '.mp3'));
    const mix = `[1:a]volume=${MUSIK.laut},afade=t=in:st=0:d=0.3,afade=t=out:st=${(gesamt - 1.2).toFixed(2)}:d=1.2[m];` + toene.map((x, k) => `[${k + 2}:a]volume=${x.laut},adelay=${Math.round(x.t * 1000)}:all=1[g${k}]`).join(';') +
      `;[m]${toene.map((_, k) => `[g${k}]`).join('')}amix=inputs=${toene.length + 1}:normalize=0:duration=first,alimiter=limit=0.95[a]`;
    const aus = path.join(ZIEL, `vikings-spot-${format}.mp4`);
    ff([...ein, '-filter_complex', mix, '-map', '0:v', '-map', '[a]', '-t', String(gesamt), '-c:v', 'libx264', '-preset', 'slow', '-b:v', '9M', '-maxrate', '11M', '-bufsize', '18M', '-pix_fmt', 'yuv420p', '-r', String(BPS), '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', aus]);
    console.log(format, aus, gesamt.toFixed(1) + ' s', Math.round(fs.statSync(aus).size / 1e6) + ' MB');
  }
  await browser.close();
};
