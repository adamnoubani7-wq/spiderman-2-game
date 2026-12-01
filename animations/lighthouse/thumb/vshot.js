const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.log('ERR', e.message));
  for (const v of [1, 2, 3]) { await p.goto('file://' + __dirname + '/v.html#' + v); await p.reload(); await p.waitForFunction(() => document.title === 'ready', null, { timeout: 15000 });
  await (await p.$('#c')).screenshot({ path: __dirname + `/v${v}.png` }); } await b.close(); })();
