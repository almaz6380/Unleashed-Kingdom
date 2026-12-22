const { chromium } = require('playwright'), fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1400, height: 1200 } });
  p.on('pageerror', e => console.log('FEHLER', e.message)); p.on('console', m => /MASS/.test(m.text()) && console.log(m.text()));
  await p.goto('http://localhost:8790/szene.html'); await p.waitForFunction('window.fertig');
  for (const n of process.argv.slice(2)) (await p.evaluate(n => vier(n), n)).forEach((d, i) => fs.writeFileSync(`bilder/v-${n}-${i}.webp`, Buffer.from(d.split(',')[1], 'base64')));
  await b.close(); })();
