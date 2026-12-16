import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await p.goto('http://localhost:4518/', { waitUntil: 'networkidle' });
const top = await p.evaluate(() => document.querySelector('.loud').getBoundingClientRect().top + scrollY);
for (let y = 0; y < top - 600; y += 500) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(60); }
await p.evaluate((t) => scrollTo(0, t - 150), top); await p.waitForTimeout(3500);
const el = await p.$('.loud__stamp');
for (const f of [0.0, 0.15, 0.4, 0.72, 1]) {
  await p.evaluate((f) => { const a = document.querySelector('.loud__stamp').getAnimations()[0]; a.pause(); a.currentTime = 2100 + 560 * f; }, f);
  await p.waitForTimeout(100);
  const box = await el.boundingBox();
  await p.screenshot({ path: `C:/inherit-hq/projects/website/qa/inh-18/qa/shots4/band-stick-${Math.round(f * 100)}.png`, clip: { x: box.x - 50, y: box.y - 60, width: box.width + 100, height: box.height + 120 } });
}
await b.close();
