// QA INH-2: axe (light/dark, 1440/390), console errors, no-JS, chips, theme, currency, JS weight, links. BASE=http://localhost:4330
import { chromium } from 'playwright';
import fs from 'node:fs';
const base = process.env.BASE || 'http://localhost:4330';
const axeSrc = fs.readFileSync(process.env.AXE, 'utf8');
const pages = ['/', '/case-studies/', '/case-studies/leisure-membership-modernisation/', '/case-studies/attractions-venue-takeover/', '/case-studies/legal-software-handover/', '/case-studies/public-sector-erp-longevity/'];
const b = await chromium.launch();
const errs = [];
for (const w of [1440, 390]) for (const theme of ['light', 'dark']) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: theme, reducedMotion: 'reduce' });
  await ctx.addInitScript((t) => { try { localStorage.setItem('theme', t); localStorage.setItem('inherit-theme', t); } catch {} }, theme);
  const p = await ctx.newPage();
  p.on('console', (m) => m.type() === 'error' && errs.push(`${w}/${theme} ${m.text()}`));
  p.on('pageerror', (e) => errs.push(`${w}/${theme} ${e}`));
  for (const u of pages) {
    await p.goto(base + u, { waitUntil: 'networkidle' });
    await p.addStyleTag({ content: '[data-reveal]{opacity:1!important;transform:none!important}' });
    await p.waitForTimeout(500);
    await p.evaluate((s) => (0, eval)(s), axeSrc);
    const r = await p.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] }));
    const dt = await p.evaluate(() => document.documentElement.dataset.theme);
    const heads = await p.evaluate(() => [...document.querySelectorAll('h1,h2,h3,h4')].map((h) => +h.tagName[1]));
    let skip = false; for (let i = 1; i < heads.length; i++) if (heads[i] - heads[i - 1] > 1) skip = true;
    console.log(`${w} ${theme}(data-theme=${dt}) ${u} violations=${r.violations.length} headingSkip=${skip} h1=${heads.filter((x) => x === 1).length}`);
    for (const v of r.violations) console.log('   ', v.id, v.impact, v.nodes.length, v.nodes[0].target.join(' '), (v.nodes[0].any[0]?.message || '').slice(0, 120));
  }
  await ctx.close();
}
console.log('console errors:', errs.length ? errs : 'none');
await b.close();
