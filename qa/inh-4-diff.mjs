// Usage: node qa/inh-4-diff.mjs  -> qa/inh-4/diff.md (pixelmatch of qa/inh-4/before vs after)
import { readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
import { readFileSync } from 'node:fs';
mkdirSync('qa/inh-4/diff', { recursive: true });
const rows = [];
for (const f of readdirSync('qa/inh-4/before').filter((x) => x.endsWith('.png'))) {
  const a = PNG.sync.read(readFileSync(`qa/inh-4/before/${f}`)), b = PNG.sync.read(readFileSync(`qa/inh-4/after/${f}`));
  if (a.width !== b.width || a.height !== b.height) { rows.push(`| ${f} | size differs: ${a.width}x${a.height} vs ${b.width}x${b.height} | - |`); continue; }
  const d = new PNG({ width: a.width, height: a.height });
  const n = pixelmatch(a.data, b.data, d.data, a.width, a.height, { threshold: 0.1 });
  if (n) writeFileSync(`qa/inh-4/diff/${f}`, PNG.sync.write(d));
  rows.push(`| ${f} | ${a.width}x${a.height} | ${n} |`);
}
writeFileSync('qa/inh-4/diff.md', `# INH-4 pixel diff (before: Node adapter build, after: static build)\n\nSettings: pixelmatch threshold 0.1, reduced motion, full page. Diff images for non-zero rows are in qa/inh-4/diff/.\n\n| Screenshot | Size | Differing pixels |\n|---|---|---|\n${rows.join('\n')}\n`);
console.log(rows.join('\n'));
