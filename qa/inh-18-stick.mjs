// INH-18 fix 4: sticker entrance frames on the Home band (stamp animation starts 2100ms after the band enters view).
import { chromium } from 'playwright';
const base = process.env.BASE || 'http://localhost:4321';
const b = await chromium.launch();
for (const [w, theme] of [[1440, 'light'], [390, 'light'], [1440, 'dark']]) {
  const c = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: theme });
  const p = await c.newPage(); await p.goto(base + '/', { waitUntil: 'networkidle' });
  await p.evaluate(() => { const s = document.querySelector('.loud__stamp'); scrollTo({ top: s.getBoundingClientRect().top + scrollY - 400, behavior: 'instant' }); });
  await p.waitForFunction(() => document.querySelector('.loud').hasAttribute('data-in'));
  // pause the stamp animation and step it to fixed times with the Web Animations API (deterministic frames)
  const anim = await p.evaluateHandle(() => document.querySelector('.loud__stamp').getAnimations()[0]);
  await p.evaluate((a) => a.pause(), anim); await p.waitForTimeout(1600);
  for (const t of [2100, 2250, 2400, 2560, 2700]) {
    await p.evaluate(([a, t]) => { a.currentTime = t; }, [anim, t]);
    const box = { x: 800, y: 330, width: 330, height: 140 }; if (w < 900) { box.x = 0; box.width = 390; }
    await p.screenshot({ path: new URL(`./inh-18/fix-4/after-stick-${w}-${theme}-t${t - 2100}.png`, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'), clip: { x: Math.max(0, box.x - 50), y: Math.max(0, box.y - 50), width: Math.min(w, box.width + 100), height: box.height + 110 } });
  }
  await c.close();
}
await b.close();
