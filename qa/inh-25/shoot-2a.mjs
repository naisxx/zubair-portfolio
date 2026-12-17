// INH-25 stage 2A: full-page screenshots + overflow check. Usage: node qa/inh-25/shoot-2a.mjs <path> <name> [light|dark] [widths]
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
const [path = '/services/', name = 'hub', themeArg = 'both', wArg = '1440,1024,768,390'] = process.argv.slice(2);
const base = process.env.BASE || 'http://127.0.0.1:4325';
const out = (f) => fileURLToPath(new URL(`./2a/${f}`, import.meta.url));
const b = await chromium.launch();
for (const theme of themeArg === 'both' ? ['light', 'dark'] : [themeArg]) for (const w of wArg.split(',').map(Number)) {
  const c = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: theme }); const p = await c.newPage();
  await p.goto(base + path, { waitUntil: 'networkidle' }); await p.waitForTimeout(600);
  await p.evaluate(async () => { const h = document.documentElement.scrollHeight; for (let y = 0; y < h; y += 300) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 140)); } });
  await p.waitForTimeout(4500); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300);
  const ox = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  await p.screenshot({ path: out(`${name}-${w}-${theme}.png`), fullPage: true });
  console.log(name, w, theme, 'overflow-x px:', ox);
  await c.close();
}
await b.close();
