// INH-22: screenshot the Home Services section at 1440/1024/768/390, light and dark. Usage: node qa/inh-22-shoot.mjs <before|after>
import { chromium } from 'playwright';
const tag = process.argv[2] || 'after';
const base = process.env.BASE || 'http://localhost:4321';
const b = await chromium.launch();
for (const theme of ['light', 'dark']) for (const w of [1440, 1024, 768, 390]) {
  const c = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: theme }); const p = await c.newPage();
  await p.goto(base + '/', { waitUntil: 'networkidle' }); await p.waitForTimeout(800);
  await p.evaluate(async () => { const e = document.querySelector('#services'); const t = e.getBoundingClientRect().top + scrollY; for (let y = t - 600; y < t + e.offsetHeight; y += 150) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 120)); } });
  await p.waitForTimeout(5000);
  const ox = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  await p.locator('#services').screenshot({ path: new URL(`./inh-22/${tag}-${w}-${theme}.png`, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1') });
  console.log(tag, w, theme, 'overflow-x', ox);
  await c.close();
}
await b.close();
