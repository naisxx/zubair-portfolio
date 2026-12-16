import { chromium } from 'playwright';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
const dir = path.dirname(fileURLToPath(import.meta.url));
const b = await chromium.launch();
for (const theme of ['light','dark']) for (const w of [1440,1024,768,390]) {
  const p = await (await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: theme })).newPage();
  await p.goto(pathToFileURL(path.join(dir,'mock.html')).href + '?theme=' + theme); await p.waitForTimeout(500);
  const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  console.log(theme, w, 'horizontal overflow px:', over);
  await p.screenshot({ path: path.join(dir, `mock-${w}-${theme}.png`), fullPage: true });
}
await b.close();
