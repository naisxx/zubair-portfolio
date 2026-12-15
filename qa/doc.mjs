import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://127.0.0.1:4331/free-read/'); await p.waitForTimeout(1200);
await (await p.$('.docstack')).screenshot({ path: 'qa/free/docstack-after.png' });
const f = await p.$('.foot__h'); console.log(await f.evaluate(e => getComputedStyle(e).fontSize + ' ' + e.tagName));
await b.close();
