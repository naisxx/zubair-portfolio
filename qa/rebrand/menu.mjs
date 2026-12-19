import { chromium } from 'playwright';
const base='http://127.0.0.1:4321'; const b=await chromium.launch(); const log=[];
for(const w of [360,390]) for(const th of ['light','dark']){
  const ctx=await b.newContext({viewport:{width:w,height:780},colorScheme:th}); const p=await ctx.newPage();
  await p.goto(base+'/about/',{waitUntil:'networkidle'});
  const open=async()=>{await p.click('#in-menu-btn');await p.waitForTimeout(700)};
  await open();
  const st=await p.evaluate(()=>{const m=document.querySelector('#in-menu');const wm=m.querySelector('.in-wordmark');const cl=m.querySelector('[data-menu-close]');const a=wm.getBoundingClientRect(),c=cl.getBoundingClientRect();
    return {inert:m.hasAttribute('inert'),expanded:document.querySelector('#in-menu-btn').getAttribute('aria-expanded'),wm:wm.textContent.trim(),wmW:a.width,wmH:a.height,wmR:a.right,closeL:c.left,vis:getComputedStyle(m).visibility}});
  const ok=st.wm==='Zubair Noor'&&st.wmH<40&&st.wmR<st.closeL-4&&!st.inert;
  log.push(`${w}/${th} open: ${JSON.stringify(st)} => ${ok?'PASS':'FAIL'}`);
  await p.screenshot({path:`qa/rebrand/shots/menu-open-${w}-${th}.png`});
  await p.click('[data-menu-close]'); await p.waitForTimeout(700);
  const c1=await p.evaluate(()=>({inert:document.querySelector('#in-menu').hasAttribute('inert'),expanded:document.querySelector('#in-menu-btn').getAttribute('aria-expanded')}));
  log.push(`${w}/${th} close button: ${JSON.stringify(c1)} => ${c1.inert&&c1.expanded==='false'?'PASS':'FAIL'}`);
  await open(); await p.keyboard.press('Escape'); await p.waitForTimeout(700);
  const c2=await p.evaluate(()=>({inert:document.querySelector('#in-menu').hasAttribute('inert'),expanded:document.querySelector('#in-menu-btn').getAttribute('aria-expanded'),focus:document.activeElement.id}));
  log.push(`${w}/${th} Escape: ${JSON.stringify(c2)} => ${c2.inert&&c2.expanded==='false'?'PASS':'FAIL'}`);
  await ctx.close();
}
await b.close(); console.log(log.join('\n'));
