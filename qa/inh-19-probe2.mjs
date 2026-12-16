// INH-19 probe 2: where on screen is each pen/band trigger when it fires (data-in) during a normal slow scroll?
import { chromium } from 'playwright';
const base = process.env.BASE || 'http://localhost:4321';
const b = await chromium.launch();
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const c = await b.newContext({ viewport: { width: w, height: h } }); const p = await c.newPage();
  await p.goto(base + '/', { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
  await p.evaluate(() => { window.__fired = {}; const els = [...document.querySelectorAll('[data-reveal="pen"],[data-reveal="band"]')]; new MutationObserver((ms) => ms.forEach((m) => { const e = m.target; if (e.hasAttribute('data-in') && !(e.__id in window.__fired)) window.__fired[e.__id] = { top: Math.round(e.getBoundingClientRect().top), h: Math.round(e.getBoundingClientRect().height), vh: innerHeight, cls: e.className }; })).observe(document.body, { attributes: true, attributeFilter: ['data-in'], subtree: true }); els.forEach((e, i) => { e.__id = i; }); });
  const total = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += 120) { await p.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), y); await p.waitForTimeout(60); }
  console.log(w, JSON.stringify(await p.evaluate(() => Object.values(window.__fired).map((f) => `${f.cls.split(' ')[0]}: top ${f.top}px of ${f.vh} (${Math.round(f.top / f.vh * 100)}% from top), h ${f.h}`))));
  await c.close();
}
await b.close();
