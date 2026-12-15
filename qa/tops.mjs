// Usage: node qa/tops.mjs <path> [base]  -> y position of every section.sec and .foot
import { chromium } from 'playwright';
const [path = '/', base = 'http://localhost:4322'] = process.argv.slice(2);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto(base + path, { waitUntil: 'networkidle' });
console.log(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('section.sec, .phead, .foot')].map((e) => Math.round(e.getBoundingClientRect().top + scrollY)))));
await b.close();
