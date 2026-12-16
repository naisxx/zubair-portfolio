import { chromium } from 'playwright';
const b = await chromium.launch();
for (const theme of ['light','dark']) {
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await p.addInitScript(t => localStorage.setItem('inherit-theme', t), theme);
  await p.goto('http://localhost:4518/', { waitUntil: 'networkidle' }); await p.evaluate(t => document.documentElement.setAttribute('data-theme', t), theme);
  await (await p.$('.in-code')).scrollIntoViewIfNeeded(); await p.waitForTimeout(2500);
  console.log(theme, JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('.in-code__ln')].map(r => { const i = r.querySelector('i'); const cs = getComputedStyle(i); return [r.className, cs.color, cs.opacity, getComputedStyle(r).backgroundColor, getComputedStyle(r).textDecorationLine, getComputedStyle(r.querySelector('span')).textDecorationLine]; }))));
}
await b.close();
