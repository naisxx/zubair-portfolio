// Link crawl against `npm run preview` (BASE=http://127.0.0.1:4321).
// Starts at "/", follows every internal link, and FAILS when:
//   - an internal target does not return 200 (redirect pages must be linked at their final URL),
//   - an in-page or cross-page #anchor points at an id that does not exist,
//   - a bare href="#" is used without data-placeholder="<known key>" (documented external profiles, see PLACEHOLDERS.md).
// Known bare-"#" placeholders are counted and listed, never silently accepted.
const base = (process.env.BASE || 'http://127.0.0.1:4321').replace(/\/$/, '');
const KNOWN = new Set(['github', 'clutch', 'linkedin', 'voice-call', 'email', 'oss-repo', 'oss-writeup']);
const queue = ['/', '/free-read/thanks/']; const seen = new Map(); const html = new Map();
const problems = []; const placeholders = {};
while (queue.length) {
  const p = queue.shift();
  if (seen.has(p)) continue;
  const res = await fetch(base + p, { redirect: 'manual' });
  seen.set(p, res.status);
  if (res.status !== 200) { problems.push(`${p} -> ${res.status}`); continue; }
  const body = await res.text(); html.set(p, body);
  for (const m of body.matchAll(/<a\s[^>]*?href="([^"]*)"[^>]*>/g)) {
    const tag = m[0]; const h = m[1].replace(/&amp;/g, '&');
    if (h === '#') {
      const k = (tag.match(/data-placeholder="([^"]+)"/) || [])[1];
      if (k && KNOWN.has(k)) placeholders[k] = (placeholders[k] || 0) + 1;
      else problems.push(`${p}: bare "#" link without a known data-placeholder: ${tag.slice(0, 120)}`);
      continue;
    }
    if (/^(https?:|mailto:|tel:)/.test(h)) continue;
    const [path0, frag] = h.split('#'); const path = path0 || p;
    if (path0.startsWith('/') || !path0) { if (!seen.has(path)) queue.push(path); }
    else problems.push(`${p}: relative link ${h}`);
    if (frag) (html.__frags ||= []).push([p, path, frag]);
  }
}
for (const [from, path, frag] of html.__frags || []) {
  const body = html.get(path);
  if (body && !new RegExp(`\\sid="${frag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`).test(body)) problems.push(`${from}: #${frag} not found on ${path}`);
}
console.log('pages crawled:', seen.size); console.log([...seen.keys()].sort().join('\n'));
console.log('placeholder links (documented, href="#"):', JSON.stringify(placeholders));
if (problems.length) { console.log('FAIL\n' + [...new Set(problems)].join('\n')); process.exit(1); }
console.log('OK: every internal link returns 200, every anchor resolves, no undocumented "#" links');
