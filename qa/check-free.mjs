import { chromium } from 'playwright';
const base = process.env.BASE || 'http://localhost:4325'; const url = base + '/free-read/';
const b = await chromium.launch();
const fill = async (p, o = {}) => {
  const d = { name: 'Ada Lovelace', email: 'ada@acme.io', company: 'Acme', website: 'acme.io', role: 'CTO', country: 'Germany', what: 'A booking platform.', ...o };
  for (const k of ['name', 'email', 'company', 'website']) await p.fill(`[name=${k}]`, d[k]);
  await p.selectOption('[name=role]', d.role); await p.selectOption('[name=country]', d.country);
  await p.check('input[name=need][value="Cleanup"]', { force: true }); await p.fill('[name=what]', d.what); await p.check('[name=consent]');
};
// JS path
let c = await b.newContext({ viewport: { width: 1440, height: 900 } }); let p = await c.newPage(); await p.goto(url);
await p.click('[data-submit]'); console.log('JS empty submit summary:', await p.locator('[data-summary-text]').innerText(), '| name err:', await p.locator('#h-name').innerText());
await fill(p, { email: 'ada@gmail.com' }); await p.click('[data-submit]'); console.log('free-mail:', await p.locator('#h-email').innerText());
await p.fill('[name=email]', 'ada@acme.io'); await p.fill('[name=why]', 'x'.repeat(40)); console.log('counter:', await p.locator('[data-count=why]').innerText());
await p.selectOption('[name=country]', 'Australia'); console.log('AU -> currency attr:', await p.evaluate(() => document.documentElement.dataset.currency), '| note:', await p.locator('[data-cur-note]').innerText());
const reqP = p.waitForResponse((r) => r.url().includes('/api/free-read'));
await p.click('[data-submit]'); await p.waitForTimeout(100); console.log('sending state label:', await p.locator('[data-submit-label]').innerText().catch(() => '?'));
const r = await reqP; console.log('API status:', r.status(), await r.text());
await p.waitForTimeout(500); console.log('thanks visible:', await p.locator('[data-thanks]').isVisible(), '| heading:', (await p.locator('[data-thanks] h2').innerText()), '| form hidden:', !(await p.locator('[data-form-pane]').isVisible()));
await p.screenshot({ path: 'qa/free/thanks-js.png' }); await c.close();
// no-JS path
c = await b.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } }); p = await c.newPage(); await p.goto(url);
await p.fill('[name=name]', 'Grace'); await p.fill('[name=email]', 'grace@gmail.com');
await Promise.all([p.waitForNavigation(), p.click('[data-submit]')]);
console.log('noJS invalid -> url:', p.url().replace(base, ''), '| summary:', await p.locator('[data-summary-text]').innerText(), '| email err:', await p.locator('#h-email').innerText(), '| kept name:', await p.inputValue('[name=name]'));
await p.fill('[name=email]', 'grace@acme.io'); await p.fill('[name=company]', 'Acme'); await p.fill('[name=website]', 'acme.io');
await p.selectOption('[name=role]', 'CEO'); await p.selectOption('[name=country]', 'France'); await p.locator('label.chip', { hasText: 'Takeover' }).click(); await p.fill('[name=what]', 'Things'); await p.check('[name=consent]');
await Promise.all([p.waitForNavigation(), p.click('[data-submit]')]);
console.log('noJS valid -> url:', p.url().replace(base, ''), '| h1:', await p.locator('h1').innerText());
await p.screenshot({ path: 'qa/free/thanks-nojs.png' });
const res = await c.request.post(url.replace('/free-read/', '/api/free-read'), { form: { name: 'x' }, maxRedirects: 0 }); console.log('raw POST ->', res.status(), res.headers()['location']);
// Assertions (exit code 1 on failure). Uses a fresh context; mind the 6/min API rate limit (this script posts ~5 times in total).
{
  const fails = []; const ok = (cond, msg) => { if (!cond) fails.push(msg); console.log(cond ? 'PASS' : 'FAIL', msg); };
  const c2 = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p2 = await c2.newPage(); await p2.goto(url);
  await fill(p2, { name: '100% Ada' });
  const resP = p2.waitForResponse((r) => r.url().includes('/api/free-read'));
  await p2.click('[data-submit]'); const rr = await resP;
  ok(rr.status() === 200, 'same-origin JS submit -> API 200 (got ' + rr.status() + ')');
  await p2.locator('[data-thanks]').waitFor({ state: 'visible', timeout: 5000 }).then(() => ok(true, 'JS submit reaches thank-you state'), () => ok(false, 'JS submit reaches thank-you state'));
  await c2.close();
  const c3 = await b.newContext(); await c3.addCookies([{ name: 'fr_name', value: '100%', url: base }]);
  const t = await c3.request.get(base + '/free-read/thanks/');
  ok(t.status() === 200, 'thanks with "%" first name -> 200 (got ' + t.status() + ')');
  ok((t.headers()['cache-control'] || '').includes('no-store'), 'thanks has Cache-Control no-store');
  const inj = await c3.request.post(base + '/api/free-read', { data: { name: 'A\r\nBcc: x@evil.io', email: 'a@acme.io', company: 'C\r\nX: y', website: 'acme.io', role: 'CTO', country: 'Germany', need: 'Cleanup', what: 'ok\r\nline', consent: 'yes' }, headers: { origin: new URL(base).origin } });
  const ij = await inj.json(); ok(inj.status() === 200 && !/[\r\n]/.test(ij.firstName), 'CR/LF stripped from name (firstName=' + JSON.stringify(ij.firstName) + ')');
  await b.close(); if (fails.length) process.exit(1);
}
