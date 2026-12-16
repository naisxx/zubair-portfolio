import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await p.goto('http://localhost:4518/', { waitUntil: 'networkidle' });
console.log(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('.pen-note')].map((e) => [e.style.getPropertyValue('--pk'), getComputedStyle(e).animationDelay, e.style.getPropertyValue('--pd'), e.style.getPropertyValue('--tot'), e.style.getPropertyValue('--st')]))));
await b.close();
