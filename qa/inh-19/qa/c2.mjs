import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await p.goto('http://localhost:4519/', { waitUntil: 'networkidle' });
await p.$eval('.loud__stamp', (e) => e.scrollIntoView({ block: 'center' }));
await p.waitForTimeout(7000);
console.log(await p.$eval('.loud__stamp', (e) => [getComputedStyle(e, '::before').width, getComputedStyle(e).opacity, getComputedStyle(e).filter.slice(0, 40), getComputedStyle(e).boxShadow]));
await b.close();
