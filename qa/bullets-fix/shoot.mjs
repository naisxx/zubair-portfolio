// Usage: BASE=http://127.0.0.1:4399 node qa/bullets-fix/shoot.mjs before|after
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const BASE = process.env.BASE || 'http://127.0.0.1:4399';
const tag = process.argv[2];
const out = 'qa/bullets-fix';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
async function open(w, theme) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce', colorScheme: theme });
  await ctx.addInitScript((t) => { try { localStorage.setItem('theme', t); localStorage.setItem('in-theme', t); } catch {} }, theme);
  return ctx;
}
async function snap(page, sel, file) {
  const el = page.locator(sel).first();
  await el.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  // include the label column: screenshot the whole .split section
  const sec = page.locator(sel).first().locator('xpath=ancestor::section[1]');
  await sec.screenshot({ path: file });
}
for (const [w, theme] of [[360, 'light'], [768, 'light'], [1440, 'light'], [1800, 'light'], [1440, 'dark']]) {
  const ctx = await open(w, theme);
  const page = await ctx.newPage();
  await page.goto(BASE + '/services/upkeep/', { waitUntil: 'load' });
  if (theme === 'dark') await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  await snap(page, 'ul.bullets', `${out}/upkeep-${w}-${theme}-${tag}.png`);
  if (w === 1440 && theme === 'light' || w === 360) {
    for (const p of ['services', 'services/codebase-cleanup', 'services/codebase-takeover', 'services/ai-integration']) {
      await page.goto(`${BASE}/${p}/`, { waitUntil: 'load' });
      await snap(page, 'ul.bullets', `${out}/other-${p.replace('/', '-')}-${w}-${tag}.png`);
    }
  }
  await ctx.close();
}
await browser.close();
