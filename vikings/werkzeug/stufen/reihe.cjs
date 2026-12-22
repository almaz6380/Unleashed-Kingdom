const { chromium } = require('playwright'), fs = require('fs');
const V = JSON.parse(fs.readFileSync('vorn.json')), A = Object.fromEntries(Object.entries(V).map(([a, r]) => [a, [4, 7, 10].map((n, i) => Array.isArray(r[i]) ? r[i] : [`${a}-s${n}`, r[i]])]));
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  await Promise.all(process.argv.slice(2).map(async a => { const p = await b.newPage(); p.on('pageerror', e => console.log(a, e.message)); await p.goto('http://localhost:8790/szene.html'); await p.waitForFunction('window.fertig');
    (await p.evaluate(([a, n]) => reihe(a, n), [a, A[a]])).forEach((d, i) => fs.writeFileSync(`bilder/r-${a}-${i}.webp`, Buffer.from(d.split(',')[1], 'base64'))); }));
  await b.close(); })();
