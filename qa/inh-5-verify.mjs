// INH-5 QA: price flow + toggle, no-JS, overflow, focus order, reduced motion, JS size, light/dark screenshots.
import { chromium } from 'playwright';
const base = process.env.BASE || 'http://127.0.0.1:4399';
const pages = { takeover: '/services/codebase-takeover/', ai: '/services/ai-integration/', upkeep: '/services/upkeep/', writing: '/writing/', privacy: '/privacy/', terms: '/terms/', security: '/security/', legal: '/legal/', 'case-ai': '/case-studies/ai-agents-data-software/', 'case-index': '/case-studies/' };
const b = await chromium.launch();
for (const [w, h] of [[1440, 900], [390, 844]]) for (const theme of ['light', 'dark']) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', colorScheme: theme });
  await ctx.addInitScript((t) => localStorage.setItem('inherit-theme', t), theme);
  const pg = await ctx.newPage();
  for (const [n, p] of Object.entries(pages)) {
    await pg.goto(base + p); await pg.waitForTimeout(250);
    await pg.addStyleTag({ content: '[data-reveal]{opacity:1!important;transform:none!important}' });
    const t = await pg.evaluate(() => document.documentElement.dataset.theme);
    await pg.screenshot({ path: `qa/inh-5/${n}-${w}-${theme}.png`, fullPage: true });
    const over = await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (over > 1 || t !== theme) console.log('ISSUE', n, w, theme, 'overflow', over, 'theme', t);
  }
  await ctx.close();
}
// prices + toggle + noJS + focus
const text = async (pg) => (await pg.locator('main').innerText());
for (const [n, p] of Object.entries(pages).slice(0, 3)) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, locale: 'en-GB', timezoneId: 'Europe/Berlin' });
  const pg = await ctx.newPage(); const errs = []; pg.on('console', (m) => m.type() === 'error' && errs.push(m.text())); pg.on('pageerror', (e) => errs.push(String(e)));
  await pg.goto(base + p); await pg.waitForTimeout(300);
  const eur = (await text(pg)).match(/€\s?[\d,]+(?:[–-][\d,]+)?/g);
  await pg.click('.in-header [data-currency="AUD"], .in-header button:has-text("AUD")'); await pg.waitForTimeout(300);
  const aud = (await text(pg)).match(/A\$\s?[\d,]+(?:[–-][\d,]+)?/g);
  console.log(n, 'EUR', JSON.stringify([...new Set(eur)]), 'AUD', JSON.stringify([...new Set(aud)]), 'errs', errs.length);
  // focus order
  await pg.goto(base + p); const order = [];
  for (let i = 0; i < 14; i++) { await pg.keyboard.press('Tab'); order.push(await pg.evaluate(() => { const e = document.activeElement; const s = getComputedStyle(e); return (e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 18) + (s.outlineStyle === 'none' && s.boxShadow === 'none' ? ' [NO-RING]' : ''); })); }
  console.log(n, 'tab:', order.join(' | '));
  await ctx.close();
}
const ctx = await b.newContext({ javaScriptEnabled: false }); const pg = await ctx.newPage();
for (const [n, p] of Object.entries(pages)) {
  await pg.goto(base + p);
  const vis = await pg.evaluate(() => { let hidden = 0; document.querySelectorAll('main h1,main h2,main p').forEach((e) => { const s = getComputedStyle(e); if (+s.opacity < 0.5 || s.visibility === 'hidden') hidden++; }); return hidden; });
  console.log('noJS', n, 'hidden text nodes', vis);
}
await b.close();
