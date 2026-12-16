// regression: all pages 200, third-party requests, console errors, overflow at 390, theme switch, motion switch, View Transitions nav
import { chromium } from 'playwright';
import { readdirSync, statSync } from 'node:fs';
const base = 'http://localhost:4518';
const pages = ['/', '/services/', '/services/codebase-cleanup/', '/services/ai-integration/', '/services/codebase-takeover/', '/services/upkeep/', '/case-studies/', '/free-read/', '/writing/', '/privacy/', '/terms/', '/security/', '/legal/'];
const b = await chromium.launch();
const foreign = new Set();
let bad = 0;
for (const w of [1440, 390]) for (const path of pages) {
  const p = await (await b.newContext({ viewport: { width: w, height: 844 } })).newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('request', (r) => { const u = new URL(r.url()); if (u.origin !== base && !u.protocol.startsWith('data') && !u.protocol.startsWith('blob')) foreign.add(r.url()); });
  const r = await p.goto(base + path, { waitUntil: 'networkidle' });
  const info = await p.evaluate(() => ({ h1: document.querySelectorAll('h1').length, ox: document.documentElement.scrollWidth > innerWidth }));
  const ok = r.status() === 200 && info.h1 === 1 && !info.ox && !errs.length;
  if (!ok) bad++;
  console.log(ok ? 'ok  ' : 'FAIL', w, path, r.status(), JSON.stringify(info), errs.join(';').slice(0, 200));
  await p.close();
}
console.log('third-party requests:', foreign.size ? [...foreign].join(' ') : 'none');
// theme + motion switch + VT navigation
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const errs = [];
p.on('pageerror', (e) => errs.push(String(e)));
await p.goto(base + '/', { waitUntil: 'networkidle' });
const t0 = await p.evaluate(() => document.documentElement.getAttribute('data-theme'));
const tt = await p.$('[data-theme-toggle], .theme-toggle, button[aria-label*="theme" i], button[aria-label*="dark" i], button[aria-label*="light" i]');
if (tt) { await tt.click(); await p.waitForTimeout(300); }
const t1 = await p.evaluate(() => document.documentElement.getAttribute('data-theme'));
console.log('theme toggle found', !!tt, t0, '->', t1);
const sw = await p.$('.in-switch, [role=switch]');
if (sw) { const a0 = await sw.getAttribute('aria-checked'); await sw.click(); await p.waitForTimeout(300); console.log('motion switch', a0, '->', await sw.getAttribute('aria-checked'), 'in-motion-off', await p.evaluate(() => document.documentElement.classList.contains('in-motion-off'))); await sw.click(); }
// client navigation
await p.click('a[href="/case-studies/"]');
await p.waitForTimeout(1200);
console.log('nav ->', p.url(), 'errors', errs.length);
await p.goBack();
await p.waitForTimeout(1200);
console.log('back ->', p.url(), 'notes after VT back', await p.evaluate(() => document.querySelectorAll('.pen-note').length), 'errors', errs.length);
await b.close();
console.log('bad pages', bad);
