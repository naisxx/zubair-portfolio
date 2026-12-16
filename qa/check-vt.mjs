import { chromium } from 'playwright';
const base = process.env.BASE || 'http://localhost:4322';
const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1440, height: 900 } });
const p = await c.newPage();
await p.addInitScript(() => {
  addEventListener('pagereveal', (e) => { sessionStorage.setItem('vt', JSON.stringify({ vt: !!e.viewTransition, url: location.pathname })); });
});
await p.goto(base + '/'); await p.evaluate(() => document.querySelector('#cases').scrollIntoView()); await p.waitForTimeout(1200);
await p.click('a.in-case[style*="case-leisure-membership-modernisation"]'); await p.waitForURL('**/case-studies/leisure-membership-modernisation/'); await p.waitForTimeout(800);
console.log('home -> case:', await p.evaluate(() => sessionStorage.getItem('vt')), '| title:', await p.title());
console.log('case page has named element:', await p.evaluate(() => getComputedStyle(document.querySelector('.casehead')).viewTransitionName));
await p.goBack(); await p.waitForTimeout(600); console.log('back:', await p.evaluate(() => location.pathname + ' ' + sessionStorage.getItem('vt')));
await b.close();
