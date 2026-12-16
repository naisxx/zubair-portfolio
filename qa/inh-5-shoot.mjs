// Screenshots of the INH-5 pages (preview server must be running). Usage: BASE=http://127.0.0.1:4321 node qa/inh-5-shoot.mjs
import { chromium } from 'playwright';
const base = process.env.BASE || 'http://127.0.0.1:4321';
const pages = { takeover: '/services/codebase-takeover/', ai: '/services/ai-integration/', upkeep: '/services/upkeep/', writing: '/writing/', privacy: '/privacy/', terms: '/terms/', security: '/security/', legal: '/legal/' };
const b = await chromium.launch();
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  const pg = await ctx.newPage();
  for (const [n, p] of Object.entries(pages)) {
    await pg.goto(base + p); await pg.waitForTimeout(300);
    await pg.addStyleTag({ content: '[data-reveal]{opacity:1!important;transform:none!important}' });
    await pg.screenshot({ path: `qa/inh-5/${n}-${w}.png`, fullPage: true });
    const over = await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    if (over) console.log('HORIZONTAL OVERFLOW', n, w);
  }
  await ctx.close();
}
await b.close();
