// INH-19: Home -> case study -> back. Sections not yet seen must still be unplayed; the ones in view must be in.
import { chromium } from 'playwright';
const base = process.env.BASE || 'http://localhost:4321';
const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await c.newPage();
await p.goto(base + '/', { waitUntil: 'networkidle' });
await p.evaluate(() => scrollTo({ top: document.querySelector('#cases').getBoundingClientRect().top + scrollY - 100, behavior: 'instant' })); await p.waitForTimeout(3000);
await p.locator('#cases a.in-case').first().click(); await p.waitForURL(/case-studies/); await p.waitForTimeout(800);
await p.goBack(); await p.waitForURL(base + '/'); await p.waitForTimeout(6000);
console.log(JSON.stringify(await p.evaluate(() => ({ scrollY: Math.round(scrollY), pen: [...document.querySelectorAll('[data-reveal="pen"],[data-reveal="band"]')].map((e) => `${(e.className || e.tagName).split(' ')[0]}@${Math.round(e.getBoundingClientRect().top + scrollY)}:${e.hasAttribute('data-in') ? 'IN' : 'waiting'}`) })), null, 1));
await b.close();
