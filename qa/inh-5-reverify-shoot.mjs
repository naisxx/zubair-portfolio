import { chromium } from 'playwright';
const base = process.env.BASE; const pages = { thanks: '/free-read/thanks/?n=Ada', 'free-read': '/free-read/' };
const b = await chromium.launch();
for (const [w, h] of [[1440, 900], [390, 844]]) for (const theme of ['light', 'dark']) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', colorScheme: theme });
  await ctx.addInitScript((t) => localStorage.setItem('inherit-theme', t), theme);
  const pg = await ctx.newPage();
  for (const [n, p] of Object.entries(pages)) {
    await pg.goto(base + p); await pg.waitForTimeout(250);
    await pg.addStyleTag({ content: '[data-reveal]{opacity:1!important;transform:none!important}' });
    await pg.screenshot({ path: `qa/inh-5/rv-${n}-${w}-${theme}.png`, fullPage: true });
    const over = await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    const th = await pg.evaluate(() => document.documentElement.dataset.theme);
    console.log(n, w, theme, 'overflow', over, 'theme', th);
  }
  await ctx.close();
}
await b.close();
