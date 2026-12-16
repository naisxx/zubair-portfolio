// INH-19 probe: which pen/band triggers have data-in after load + 8s without scrolling?
import { chromium } from 'playwright';
const base = process.env.BASE || 'http://localhost:4321';
const b = await chromium.launch();
const c = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await c.newPage();
await p.goto(base + '/', { waitUntil: 'networkidle' }); await p.waitForTimeout(8000);
console.log(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('[data-reveal="pen"],[data-reveal="band"]')].map((e) => ({ tag: e.className || e.tagName, top: Math.round(e.getBoundingClientRect().top + scrollY), in: e.hasAttribute('data-in'), anims: e.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length, w: getComputedStyle(e).transform })).concat([{ vh: innerHeight, scrollY, html: document.documentElement.className }])), null, 1));
await b.close();
