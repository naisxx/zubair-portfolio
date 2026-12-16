// Crawl internal links from every page; report non-200 targets and count of bare "#" links.
const base = process.env.BASE || 'http://localhost:4326';
const pages = ['/', '/services/codebase-cleanup/', '/case-studies/', '/case-studies/leisure-membership-modernisation/', '/case-studies/attractions-venue-takeover/', '/case-studies/legal-software-handover/', '/case-studies/public-sector-erp-longevity/', '/free-read/', '/free-read/thanks/'];
const seen = new Map(); let hashes = 0;
for (const p of pages) {
  const html = await (await fetch(base + p)).text();
  for (const m of html.matchAll(/<a [^>]*href="([^"]*)"/g)) {
    const h = m[1];
    if (h === '#') { hashes++; continue; }
    if (h.startsWith('http') || h.startsWith('mailto:')) continue;
    const path = h.split('#')[0] || p;
    if (!seen.has(path)) seen.set(path, (await fetch(base + path, { redirect: 'manual' })).status);
  }
}
console.log('internal targets:', Object.fromEntries(seen), '| bare # links:', hashes);
const bad = [...seen].filter(([, s]) => s !== 200); console.log(bad.length ? 'BROKEN: ' + JSON.stringify(bad) : 'no broken internal links');
