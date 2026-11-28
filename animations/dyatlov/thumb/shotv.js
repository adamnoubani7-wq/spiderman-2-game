const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 3240 } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + __dirname + '/variations.html'); await p.waitForFunction(() => document.title === 'ready', null, { timeout: 15000 });
  for (const id of ['v1', 'v2', 'v3']) await (await p.$('#' + id)).screenshot({ path: __dirname + '/opt-' + id + '.png' }); await b.close(); })();
