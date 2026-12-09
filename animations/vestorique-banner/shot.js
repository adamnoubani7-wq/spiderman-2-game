const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 2560, height: 1440 } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + __dirname + '/banner.html'); await p.waitForFunction(() => document.title === 'ready', null, { timeout: 15000 });
  await (await p.$('#c')).screenshot({ path: __dirname + '/banner.png' }); await b.close(); })();
