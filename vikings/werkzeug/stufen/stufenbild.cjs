// node stufenbild.cjs <zielordner> front|reihe <art …>   (Server im Repo-Ordner auf Port 8791)
const { chromium } = require('playwright'), fs = require('fs');
const [ziel, was, ...arten] = process.argv.slice(2);
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); fs.mkdirSync(ziel, { recursive: true });
  const p = await b.newPage(); p.on('pageerror', e => console.log(e.message)); await p.goto('http://localhost:8791/vikings/werkzeug/stufen/stufenbild.html'); await p.waitForFunction('window.fertig');
  for (const a of arten) for (const [n, f] of was === 'front' ? [4, 7].map(s => [a + '-' + s, `front('${a}', ${s})`]) : [[a, `reihe('${a}', [1,2,3,4,5])`], [a + '-b', `reihe('${a}', [6,7,8,9,10])`]])
    fs.writeFileSync(`${ziel}/${was}-${n}.webp`, Buffer.from((await p.evaluate(f)).split(',')[1], 'base64'));
  await b.close(); })();
