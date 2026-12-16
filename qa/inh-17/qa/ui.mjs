import { chromium } from 'playwright';
const B = process.argv[2]; const b = await chromium.launch();
let ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
let p = await ctx.newPage(); await p.goto(B + '/');
const band = p.locator('.loud'); await band.scrollIntoViewIfNeeded(); await p.waitForTimeout(3500);
await band.screenshot({ path: 'shots/phone-band.png' });
const sb = await p.evaluate(() => { const s = document.querySelector('.loud__stamp').getBoundingClientRect(); const pn = document.querySelector('.loud__panel').getBoundingClientRect(); return { stamp: [s.left, s.right, s.width].map(Math.round), panel: [pn.left, pn.right].map(Math.round), vw: innerWidth }; });
console.log('phone stamp', JSON.stringify(sb));
await ctx.close();
// desktop interactions
ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); p = await ctx.newPage();
const errs = []; p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
await p.goto(B + '/'); await p.waitForTimeout(500);
const th0 = await p.evaluate(() => document.documentElement.dataset.theme || document.documentElement.className);
await p.locator('[data-theme-toggle]:visible').first().click(); await p.waitForTimeout(900);
const th1 = await p.evaluate(() => document.documentElement.dataset.theme || document.documentElement.className);
await p.screenshot({ path: 'shots/dark-top.png' });
await p.locator('[data-motion-toggle]:visible').first().click(); await p.waitForTimeout(300);
const mo = await p.evaluate(() => document.documentElement.classList.contains('in-motion-off'));
console.log('theme', th0, '->', th1, 'motionOff', mo);
// navigate with VT to other pages
for (const href of ['/case-studies/', '/services/codebase-cleanup/']) { await p.goto(B + '/'); await p.locator(`header a[href="${href}"], a[href="${href}"]`).first().click().catch(() => {}); await p.waitForTimeout(600); console.log(href, '->', p.url()); }
// home internal links resolve
const links = await p.goto(B + '/').then(() => p.evaluate(() => [...new Set([...document.querySelectorAll('a[href^="/"]')].map((a) => a.getAttribute('href').split('#')[0]))]));
for (const l of links) { const r = await p.request.get(B + l); if (r.status() >= 400) console.log('BROKEN', l, r.status()); }
console.log('links', links.length, 'errors', JSON.stringify(errs));
// dark-mode pen color
const pen = await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--pen'));
console.log('dark --pen', pen);
// text checks
const txt = await p.evaluate(() => document.body.innerText);
console.log('Read before we touch', /Read before we touch/i.test(txt), 'Zubair', (txt.match(/Zubair/g) || []).length, 'Australia', /australia/i.test(txt), 'AUD', /\bAUD\b/.test(txt), '$', /\$\d/.test(txt), 'fp', /Founder first name/i.test(txt), 'photo', await p.locator('img').count());
console.log('Constellation/Jonas', /constellation|jonas/i.test(txt));
await b.close();
