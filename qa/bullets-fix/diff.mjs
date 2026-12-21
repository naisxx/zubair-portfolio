import { PNG } from 'pngjs'; import pixelmatch from 'pixelmatch'; import { readdirSync, readFileSync } from 'node:fs';
for (const f of readdirSync('qa/bullets-fix').filter((x) => x.startsWith('other-') && x.endsWith('-before.png'))) {
  const a = PNG.sync.read(readFileSync('qa/bullets-fix/' + f)), b = PNG.sync.read(readFileSync('qa/bullets-fix/' + f.replace('-before', '-after')));
  if (a.width !== b.width || a.height !== b.height) { console.log(f, 'SIZE DIFF', a.width, a.height, b.width, b.height); continue; }
  console.log(f, 'differing pixels:', pixelmatch(a.data, b.data, null, a.width, a.height, { threshold: 0.05 }));
}
