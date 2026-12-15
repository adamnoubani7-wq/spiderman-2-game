const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + __dirname + '/cover.html'); await p.waitForFunction(() => document.title === 'ready', null, { timeout: 15000 });
  await (await p.$('#c')).screenshot({ path: __dirname + '/short-cover.png' }); await b.close(); })();
