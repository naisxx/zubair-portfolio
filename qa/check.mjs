import { chromium } from 'playwright';
import { gzipSync } from 'node:zlib';
import { readdirSync, readFileSync, statSync } from 'node:fs';
const b = await chromium.launch();
// 1. No-JS: content visible
let c = await b.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
let p = await c.newPage(); await p.goto((process.env.BASE || 'http://localhost:4326') + '/');
console.log('noJS visible h2 Symptoms:', await p.locator('.in-sechead__word').first().isVisible(), '| opacity of a reveal:', await p.evaluate(() => getComputedStyle(document.querySelector('.prob')).opacity), '| ins opacity ok');
await p.screenshot({ path: 'qa/home/nojs.png', fullPage: true }); await c.close();
// 2. Interactions
c = await b.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: 'Australia/Sydney' });
p = await c.newPage(); await p.goto((process.env.BASE || 'http://localhost:4326') + '/'); await p.waitForTimeout(500);
console.log('AU tz default currency:', await p.evaluate(() => document.documentElement.dataset.currency), '| price visible:', await p.locator('.in-offer__price:visible').first().innerText());
await p.click('.in-header [data-cur="EUR"]'); console.log('after EUR:', await p.locator('.in-offer__price:visible').first().innerText(), await p.evaluate(() => localStorage.getItem('inherit-currency')));
await p.click('.in-header [data-theme-toggle]'); await p.waitForTimeout(900);
console.log('theme:', await p.evaluate(() => [document.documentElement.dataset.theme, localStorage.getItem('inherit-theme')]));
await p.click('.in-header [data-motion-toggle]'); console.log('motion:', await p.evaluate(() => [document.documentElement.className, localStorage.getItem('inherit-motion')]));
await p.evaluate(() => window.scrollTo(0, 1500)); await p.waitForTimeout(300); await p.evaluate(() => window.scrollTo(0, 1200)); await p.waitForTimeout(300);
// marquee: second set starts exactly one set-width after the first
console.log('marquee set widths:', await p.evaluate(() => [...document.querySelectorAll('.in-marquee__set')].map((e) => Math.round(e.getBoundingClientRect().width))));
await c.close();
// 3. Phone menu + keyboard focus
c = await b.newContext({ viewport: { width: 390, height: 844 } }); p = await c.newPage(); await p.goto((process.env.BASE || 'http://localhost:4326') + '/');
await p.click('#in-menu-btn'); console.log('menu open visible:', await p.locator('#in-menu').isVisible());
await p.keyboard.press('Escape'); await p.waitForTimeout(700); console.log('menu closed:', !(await p.locator('#in-menu').isVisible()));
await c.close();
// 4. Focus ring
c = await b.newContext({ viewport: { width: 1440, height: 900 } }); p = await c.newPage(); await p.goto((process.env.BASE || 'http://localhost:4326') + '/');
await p.keyboard.press('Tab'); await p.keyboard.press('Tab');
console.log('focus outline:', await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle + ' ' + getComputedStyle(document.activeElement).outlineWidth));
await b.close();
// 5. JS size
let raw = 0, gz = 0;
const walk = (d) => { for (const f of readdirSync(d)) { const q = d + '/' + f; if (statSync(q).isDirectory()) walk(q); else if (q.endsWith('.js')) { const t = readFileSync(q); raw += t.length; gz += gzipSync(t).length; } } };
walk('dist');
const html = readFileSync('dist/index.html', 'utf8'); const inl = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('');
console.log('JS files raw/gz:', raw, gz, '| inline scripts raw/gz:', inl.length, gzipSync(inl).length);
