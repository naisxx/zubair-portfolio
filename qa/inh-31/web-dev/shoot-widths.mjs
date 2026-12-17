// Usage: node qa/inh-31/web-dev/shoot-widths.mjs <tag> <path> [REDUCED=1 env]. Screenshots at 1440/1024/768/390, both themes, JS on/off; reports horizontal overflow.
import { chromium } from 'playwright';
const [tag, path = ''] = process.argv.slice(2);
const out = new URL('./', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const b = await chromium.launch();
for (const js of [true, false]) for (const w of [1440, 1024, 768, 390]) for (const theme of ['light', 'dark']) {
  if (!js && !(w === 1440 || w === 390)) continue;
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: theme, javaScriptEnabled: js, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.goto('http://127.0.0.1:4321/' + path.replace(/^\/+/, ''), { waitUntil: 'networkidle' });
  const sw = await p.evaluate(() => document.documentElement.scrollWidth);
  console.log(tag, w, theme, js ? 'js' : 'nojs', sw > w ? 'OVERFLOW ' + sw : 'ok');
  await p.screenshot({ path: `${out}${tag}-${w}-${theme}${js ? '' : '-nojs'}.png`, fullPage: true });
  await ctx.close();
}
await b.close();
