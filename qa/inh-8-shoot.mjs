// INH-8: founder name screenshots at 1440 light.
import { chromium } from 'playwright';
const base = process.env.BASE || 'http://127.0.0.1:4321';
const out = new URL('./inh-8/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const b = await chromium.launch();
const c = await b.newContext({ viewport:{width:1440,height:900}, colorScheme:'light' });
const pg = await c.newPage();
const css='[data-reveal]{opacity:1!important;transform:none!important;clip-path:none!important}';
await pg.goto(base+'/',{waitUntil:'networkidle'}); await pg.addStyleTag({content:css});
await pg.locator('#founder').scrollIntoViewIfNeeded(); await pg.waitForTimeout(400);
await pg.locator('section.sec').filter({has:pg.locator('#founder')}).first().screenshot({path:out+'home-founder-1440-light.png'});
await pg.goto(base+'/free-read/',{waitUntil:'networkidle'}); await pg.addStyleTag({content:css});
const sig=pg.locator('.doc__sig'); await sig.scrollIntoViewIfNeeded(); await pg.waitForTimeout(400);
await pg.locator('.doc').first().screenshot({path:out+'free-read-sample-1440-light.png'});
await pg.goto(base+'/legal/',{waitUntil:'networkidle'}); await pg.addStyleTag({content:css});
await pg.screenshot({path:out+'legal-1440-light.png'});
await b.close();
