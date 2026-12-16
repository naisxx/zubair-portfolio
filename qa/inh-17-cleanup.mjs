// INH-17 step 4: cleanup section at progress 0, 0.5, 1 (desktop), plus phone and no-JS / motion-off finals.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const step = process.argv[2] || '4';
const base = process.env.BASE || 'http://localhost:4321';
const dir = new URL(`./inh-17/step-${step}/`, import.meta.url); mkdirSync(dir, { recursive: true });
const f = (n) => new URL(n, dir).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const b = await chromium.launch();
const state = (p) => p.evaluate(() => ({ count: document.querySelector('[data-cl=count]').textContent, day: document.querySelector('[data-cl=day]').textContent, removed: document.querySelector('[data-cl=removed]').textContent, bar: document.querySelector('[data-cl=bar]').style.width, visible: [...document.querySelectorAll('.cl__ln')].filter((e) => parseFloat(e.style.height || '23') > 1).length, nums: [...document.querySelectorAll('.cl__n')].map((e) => e.textContent).filter(Boolean).slice(-1)[0] }));
async function desk(label, opts = {}, fracs = [0, 0.25, 0.5, 0.75, 1]) {
  const c = await b.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: opts.js !== false, reducedMotion: opts.reduced ? 'reduce' : 'no-preference' });
  const p = await c.newPage();
  if (opts.motionOff) await p.addInitScript(() => localStorage.setItem('inherit-motion', 'off'));
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  const top = await p.evaluate(() => { const s = document.querySelector('.cl'); return s.getBoundingClientRect().top + scrollY; });
  const H = await p.evaluate(() => document.querySelector('.cl').offsetHeight);
  for (const fr of fracs) {
    const y = top - 64 + fr * (H - 780);
    await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(500);
    const st = opts.js === false ? 'nojs' : JSON.stringify(await state(p));
    console.log(label, fr, st);
    await p.screenshot({ path: f(`cleanup-${label}-${Math.round(fr * 100)}.png`) });
  }
  await c.close();
}
await desk('desktop');
await desk('motionoff', { motionOff: true }, [0, 1]);
await desk('reduced', { reduced: true }, [0, 1]);
await desk('nojs', { js: false }, [0.5]);
// phone
const c = await b.newContext({ viewport: { width: 390, height: 844 } });
const p = await c.newPage(); await p.goto(base + '/', { waitUntil: 'networkidle' });
const sec = p.locator('.cl'); await sec.scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
console.log('phone', JSON.stringify(await state(p)), 'pos', await p.evaluate(() => getComputedStyle(document.querySelector('.cl__stage')).position), 'overflow-x', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth));
await sec.screenshot({ path: f('cleanup-phone-390.png') });
await b.close();
