import { chromium } from 'playwright';
const b = await chromium.launch();
for (const theme of ['light', 'dark']) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, colorScheme: theme });
  const p = await c.newPage(); await p.goto('http://localhost:4321/'); await p.waitForTimeout(400);
  await p.click('#in-menu-btn'); await p.waitForTimeout(900);
  await p.screenshot({ path: `qa/home/menu-390-${theme}.png` });
  await c.close();
}
await b.close();
