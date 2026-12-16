import { chromium } from 'playwright';
const b = await chromium.launch();
for (const w of [390, 360]) for (const theme of ['light', 'dark']) {
  const c = await b.newContext({ viewport: { width: w, height: 800 }, colorScheme: theme }); const p = await c.newPage();
  await p.goto('http://localhost:4321/free-read/', { waitUntil: 'networkidle' });
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 300) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } });
  await p.waitForTimeout(2500);
  const r = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, minL: Math.min(...[...document.querySelectorAll('.in-stamp')].map((e) => Math.round(e.getBoundingClientRect().left - 7))), maxR: Math.max(...[...document.querySelectorAll('.in-stamp')].map((e) => Math.round(e.getBoundingClientRect().right + 11))), n: document.querySelectorAll('.in-stamp').length }));
  console.log(w, theme, JSON.stringify(r));
  await p.evaluate(() => document.querySelector('.docstack').scrollIntoView({ block: 'center' })); await p.waitForTimeout(400);
  await p.screenshot({ path: `qa/inh-19/stickers/B-freeread-docstack-${w}-${theme}.png` });
  await c.close();
}
await b.close();
