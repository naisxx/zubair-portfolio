import { chromium } from 'playwright';
import fs from 'node:fs'; import zlib from 'node:zlib';
const base = process.env.BASE || 'http://localhost:4330';
const b = await chromium.launch();
const errs = [];
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(String(e)));
const js = new Map();
p.on('response', async (r) => { if ((r.headers()['content-type'] || '').includes('javascript')) { try { js.set(r.url(), (await r.body())); } catch {} } });
await p.goto(base + '/case-studies/', { waitUntil: 'networkidle' });
console.log('h1:', await p.textContent('h1'), '| sub:', (await p.textContent('.phead__sub')).trim());
console.log('chips:', await p.$$eval('[data-filter]', (e) => e.map((x) => x.textContent)));
const vis = () => p.$$eval('[data-case-card]', (c) => c.filter((x) => !x.hidden).map((x) => x.dataset.caseCard));
console.log('all:', await vis());
// keyboard
await p.focus('[data-filter="all"]'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); // -> cleanup
const foc = await p.evaluate(() => document.activeElement.textContent + '|' + getComputedStyle(document.activeElement).outlineStyle + ' ' + getComputedStyle(document.activeElement).outlineWidth);
console.log('focus after 2 tabs:', foc);
await p.keyboard.press('Enter');
console.log('cleanup via keyboard:', await vis(), 'empty visible:', await p.$eval('[data-empty]', (e) => !e.hidden), '| status:', await p.textContent('[data-filter-status]'), '| pressed:', await p.$$eval('[data-filter]', (e) => e.filter((x) => x.getAttribute('aria-pressed') === 'true').map((x) => x.textContent)));
await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Space');
console.log('takeover via Space:', await vis(), await p.textContent('[data-filter-status]'));
for (const f of ['ai-integration', 'modernisation', 'all']) { await p.click(`[data-filter="${f}"]`); console.log(f, await vis(), '|', await p.textContent('[data-filter-status]')); }
// Home
await p.goto(base + '/', { waitUntil: 'networkidle' });
console.log('home cards:', await p.$$eval('#cases [data-case-card]', (c) => c.map((x) => x.dataset.caseCard)));
console.log('home cases link:', await p.$$eval('#cases a', (a) => a.map((x) => x.getAttribute('href'))));
// theme toggle
const t0 = await p.evaluate(() => document.documentElement.dataset.theme);
await p.click('[data-theme-toggle] >> visible=true').catch(async () => p.click('.foot__theme'));
await p.waitForTimeout(800);
console.log('theme', t0, '->', await p.evaluate(() => document.documentElement.dataset.theme));
// currency
for (const u of ['/', '/services/codebase-cleanup/', '/case-studies/leisure-membership-modernisation/']) {
  await p.goto(base + u, { waitUntil: 'networkidle' });
  const sel = await p.$('[data-currency], [data-cur]');
  const info = await p.evaluate(() => ({ price: [...document.querySelectorAll('[data-price]')].slice(0, 2).map((e) => e.textContent.trim()), btns: [...document.querySelectorAll('[data-currency],[data-cur],[data-set-currency]')].map((e) => e.outerHTML.slice(0, 90)).slice(0, 4) }));
  console.log(u, JSON.stringify(info));
}
// no-JS
const nj = await (await b.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } })).newPage();
await nj.goto(base + '/case-studies/');
console.log('noJS index cards:', await nj.locator('[data-case-card]').count(), 'chips visible:', await nj.locator('.casefilter').isVisible(), 'empty visible:', await nj.locator('[data-empty]').isVisible(), 'h1', await nj.textContent('h1'));
console.log('noJS reveal opacity:', await nj.$eval('[data-case-card]', (e) => getComputedStyle(e).opacity));
await nj.goto(base + '/case-studies/legal-software-handover/'); console.log('noJS case h1 opacity', await nj.$eval('h1', (e) => getComputedStyle(e).opacity), await nj.$eval('.metrics .in-metric', (e) => getComputedStyle(e).opacity), await nj.$eval('.prose', (e) => getComputedStyle(e).opacity));
await nj.goto(base + '/'); console.log('noJS home cards visible:', await nj.$$eval('#cases [data-case-card]', (c) => c.map((e) => getComputedStyle(e).opacity)));
// VT
const v = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await v.addInitScript(() => addEventListener('pagereveal', (e) => sessionStorage.setItem('vt', String(!!e.viewTransition))));
for (const [from, sel, to] of [['/', '#cases a.in-case', '/case-studies/leisure-membership-modernisation/'], ['/case-studies/', 'a.in-case[href*="attractions"]', '/case-studies/attractions-venue-takeover/']]) {
  await v.goto(base + from, { waitUntil: 'networkidle' }); await v.evaluate((s) => document.querySelector(s).scrollIntoView(), sel); await v.waitForTimeout(1000);
  await v.click(sel); await v.waitForURL('**' + to); await v.waitForTimeout(500);
  console.log('VT', from, '->', to, await v.evaluate(() => sessionStorage.getItem('vt')), 'named:', await v.$eval('.casehead', (e) => getComputedStyle(e).viewTransitionName));
}
// JS weight
let raw = 0, gz = 0; for (const [u, bd] of js) { raw += bd.length; gz += zlib.gzipSync(bd).length; }
console.log('JS files on index/home/case:', [...js.keys()].map((u) => u.split('/').pop()), 'raw KB', (raw / 1024).toFixed(1), 'gzip KB', (gz / 1024).toFixed(1));
let tot = 0; const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const q = d + '/' + f.name; if (f.isDirectory()) walk(q); else if (f.name.endsWith('.js')) tot += fs.statSync(q).size; } }; walk('dist/client'); console.log('dist/client total .js raw KB', (tot / 1024).toFixed(1));
console.log('console errors:', errs.length ? errs : 'none');
await b.close();
