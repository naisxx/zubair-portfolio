// INH-18 fix 5: frame-by-frame circle drawing. Pauses the circle animations and steps them to fixed times.
// Usage: node qa/inh-18-circle.mjs <before|after>
import { chromium } from 'playwright';
const phase = process.argv[2] || 'before';
const base = process.env.BASE || 'http://localhost:4321';
const out = (n) => new URL(`./inh-18/fix-5/${phase}-${n}.png`, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const b = await chromium.launch();
const targets = [['hero', '.h2x__promise'], ['price', '.in-offer__price .mark'], ['process', '.step__h .mark']];
for (const theme of ['light', 'dark']) for (const w of [1440, 390]) {
  const c = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: theme, deviceScaleFactor: 2 });
  const p = await c.newPage(); await p.goto(base + '/', { waitUntil: 'networkidle' });
  for (const [name, sel] of targets) {
    const el = p.locator(sel).first();
    await el.evaluate((e) => scrollTo({ top: e.getBoundingClientRect().top + scrollY - 400, behavior: 'instant' }));
    await p.waitForFunction((s) => document.querySelector(s).closest('[data-reveal]').hasAttribute('data-in'), sel);
    await p.waitForTimeout(400);
    const times = [0, 150, 300, 450, 600, 800, 2500];
    // every circle animation under this mark: pause, then step by (delay-relative) time
    const total = await el.evaluate((e) => { const as = e.getAnimations({ subtree: true }); as.forEach((a) => a.pause()); return as.length; });
    for (const t of times) {
      await el.evaluate((e, t) => e.getAnimations({ subtree: true }).forEach((a) => { const d = a.effect.getTiming().delay || 0; a.currentTime = d + t; }), t);
      const r = await el.boundingBox();
      const pad = 24;
      await p.screenshot({ path: out(`${name}-${w}-${theme}-t${String(t).padStart(4, '0')}`), clip: { x: Math.max(0, r.x - pad), y: Math.max(0, r.y - pad), width: Math.min(w - Math.max(0, r.x - pad), r.width + pad * 2), height: r.height + pad * 2 } });
    }
    console.log(name, w, theme, 'animations', total);
  }
  await c.close();
}
await b.close();
