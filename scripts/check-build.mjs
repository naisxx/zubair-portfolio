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

// ---- Case-study checks (always fatal) ----
// 1. No "[bracket]" placeholder text in any rendered case-study page, or in Home's #cases section.
// 2. No former/current employer names anywhere in the built output (names are withheld by rule, see CLAUDE.md section 1).
// 3. Draft studies are never built: no route, no output file, no link or mention anywhere.
const FORBIDDEN = [/gladstone/i, /centaman/i, /bec\s+legal/i, /aqm\s+solutions/i, /\baqm\b/i];
const DRAFTS = ['ai-agents-data-software']; // keep in step with `draft: true` in src/content/case-studies/*.md
const problems = [];
const strip = (h) => h.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');
const htmlFiles = [];
const collect = (d) => { for (const f of readdirSync(d)) { const p = `${d}/${f}`; if (statSync(p).isDirectory()) collect(p); else if (/\.(html|css|js|mjs)$/.test(f) && !p.includes('dist/server')) htmlFiles.push(p); } };
collect('dist/client');
for (const p of htmlFiles) {
  const html = readFileSync(p, 'utf8');
  if (!p.endsWith('.html')) { for (const re of FORBIDDEN) if (re.test(html)) problems.push(`${p}: forbidden name ${re}`); for (const slug of DRAFTS) if (html.includes(slug)) problems.push(`${p}: draft study "${slug}" referenced`); continue; }
  for (const re of FORBIDDEN) if (re.test(html)) problems.push(`${p}: forbidden name ${re}`);
  for (const slug of DRAFTS) if (html.includes(slug)) problems.push(`${p}: draft study "${slug}" referenced`);
  let scope = null;
  const main = (strip(html).match(/<main[\s\S]*?<\/main>/) || [''])[0]; // footer/site-wide placeholders are tracked in PLACEHOLDERS.md
  if (p.includes('/case-studies/')) scope = main;
  else if (p.endsWith('dist/client/index.html')) { const m = main.match(/<section class="sec" id="cases">[\s\S]*?<\/section>/); scope = m ? m[0] : ''; }
  if (scope) { const b = scope.match(/\[[^\]\n]{0,80}\]/g); if (b) problems.push(`${p}: bracket text ${JSON.stringify(b.slice(0, 3))}`); }
}
for (const slug of DRAFTS) { try { statSync(`dist/client/case-studies/${slug}`); problems.push(`draft output exists: dist/client/case-studies/${slug}`); } catch {} }
if (problems.length) { console.error('[check-build] case-study checks FAILED:\n  ' + problems.join('\n  ')); process.exit(1); }
else console.log('[check-build] case studies OK (no brackets, no forbidden names, drafts excluded)');
