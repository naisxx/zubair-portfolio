import { chromium } from 'playwright';
const base = process.env.BASE || 'http://localhost:4330';
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
for (const u of ['/', '/case-studies/leisure-membership-modernisation/', '/case-studies/attractions-venue-takeover/', '/case-studies/legal-software-handover/', '/case-studies/public-sector-erp-longevity/']) {
  await p.goto(base + u, { waitUntil: 'networkidle' });
  const prices = () => p.$$eval('.cur-v', (e) => e.filter((x) => x.offsetParent).slice(0, 2).map((x) => x.innerText.trim()));
  const before = await prices();
  await p.evaluate(() => document.querySelector('[data-cur="AUD"]').click()); await p.waitForTimeout(300);
  const after = await prices(); await p.evaluate(() => document.querySelector('[data-cur="EUR"]').click());
  console.log(u, JSON.stringify(before), '->', JSON.stringify(after));
}
await b.close();
