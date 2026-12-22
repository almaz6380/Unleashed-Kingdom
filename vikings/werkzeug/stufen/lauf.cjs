const { chromium } = require('playwright'), fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1600, height: 1200 } });
  p.on('pageerror', e => console.log('FEHLER', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text()));
  await p.goto('http://localhost:8790/szene.html'); await p.waitForFunction('window.fertig', null, { timeout: 30000 });
  const auf = async (n, f) => fs.writeFileSync(`bilder/${n}.webp`, Buffer.from((await f).split(',')[1], 'base64'));
  const arten = (process.argv[2] || 'langhaus').split(','), st = (process.argv[3] || '1,2,3,4,5,6,7,8,9,10').split(',').map(Number);
  for (const a of arten) for (const n of st) await auf(a === 'alle' ? `alle-${n}` : `${a}-${n}`, p.evaluate(([a, n]) => a === 'alle' ? alle(n) : einzeln(a, n), [a, n]));
  await b.close(); })();
