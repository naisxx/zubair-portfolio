// Post-build check. Fails the build when the production `site` is still the placeholder domain and STRICT=1
// (set STRICT=1 in the production build). Otherwise it only warns, so local builds keep working.
import { readdirSync, readFileSync, statSync } from 'node:fs';
const PLACEHOLDER = 'example.com';
let hits = [];
const walk = (d) => {
  for (const f of readdirSync(d)) {
    const p = `${d}/${f}`;
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(html|xml|txt|json)$/.test(f) && readFileSync(p, 'utf8').includes(PLACEHOLDER)) hits.push(p);
  }
};
walk('dist/client');
if (hits.length) {
  const msg = `[check-build] "${PLACEHOLDER}" (placeholder domain) found in ${hits.length} file(s). Set \`site\` in astro.config.mjs (or SITE_URL) before launch.`;
  if (process.env.STRICT === '1') { console.error(msg); process.exit(1); }
  console.warn(msg + ' (warning only; STRICT=1 makes this fatal)');
} else console.log('[check-build] site domain OK');
