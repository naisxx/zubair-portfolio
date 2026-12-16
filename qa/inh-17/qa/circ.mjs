import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await p.goto(process.argv[2] + '/'); 
await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 300) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 80)); } });
await p.waitForTimeout(2500);
for (const [s, n] of [['.in-offer__price .mark, .in-offer .mark', 'price'], ['.step__h', 'process']]) { const e = p.locator(s).first(); await e.scrollIntoViewIfNeeded(); await p.waitForTimeout(1800); const bb = await e.boundingBox(); await p.screenshot({ path: `shots/circle-${n}.png`, clip: { x: Math.max(0, bb.x - 80), y: Math.max(0, bb.y - 40), width: bb.width + 260, height: bb.height + 80 } }); }
await b.close();
