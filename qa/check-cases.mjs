// Case-study behaviour checks. Usage: BASE=http://localhost:4330 node qa/check-cases.mjs
import { chromium } from 'playwright';
const base = process.env.BASE || 'http://localhost:4330';
const b = await chromium.launch();
const errs = [];
const ctx = await b.newContext();
const p = await ctx.newPage();
p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
p.on('pageerror', (e) => errs.push(String(e)));
await p.goto(base + '/case-studies/', { waitUntil: 'networkidle' });
const count = () => p.evaluate(() => [...document.querySelectorAll('[data-case-card]')].filter((c) => !c.hidden).length);
console.log('all:', await count());
for (const f of ['takeover', 'cleanup', 'ai-integration', 'modernisation']) {
  await p.click(`[data-filter="${f}"]`);
  console.log(f, await count(), 'empty msg visible:', await p.evaluate(() => !document.querySelector('[data-empty]').hidden));
}
// no-JS: every card visible, chips hidden
const n = await (await b.newContext({ javaScriptEnabled: false })).newPage();
await n.goto(base + '/case-studies/');
console.log('noJS cards visible:', await n.locator('[data-case-card]').count(), '| chips visible:', await n.locator('.casefilter').isVisible());
// home cards
await p.goto(base + '/', { waitUntil: 'networkidle' });
console.log('home cards:', await p.locator('#cases [data-case-card]').count());
// view transition names unique per page
await p.goto(base + '/case-studies/', { waitUntil: 'networkidle' });
const names = await p.evaluate(() => [...document.querySelectorAll('.in-case')].map((a) => a.style.viewTransitionName));
console.log('vt names unique:', new Set(names).size === names.length, names);
console.log('console errors:', errs.length ? errs : 'none');
await b.close();
