import { chromium } from 'playwright';
const base='http://127.0.0.1:4321'; const b=await chromium.launch(); const log=[];
for(const w of [390,1440]) for(const th of ['light','dark']){
  // animated
  let ctx=await b.newContext({viewport:{width:w,height:w===390?844:900},colorScheme:th,reducedMotion:'no-preference'}); let p=await ctx.newPage();
  await p.goto(base+'/',{waitUntil:'domcontentloaded'});
  for(const [ms,tag] of [[900,'mid1'],[1700,'mid2'],[3200,'mid3']]){ await p.waitForTimeout(ms-(tag==='mid1'?0:{mid2:900,mid3:1700}[tag])); await p.screenshot({path:`qa/rebrand/shots/hero-${w}-${th}-${tag}.png`}); }
  await p.waitForTimeout(5000); await p.screenshot({path:`qa/rebrand/shots/hero-${w}-${th}-final.png`});
  const h1=await p.evaluate(()=>{const h=document.querySelector('h1');return {text:h.textContent.replace(/\s+/g,' ').trim(),srOnly:h.querySelector('.in-diffhead__sr')?.textContent,hiddenPart:h.querySelector('[aria-hidden=true]')?.textContent.replace(/\s+/g,' ').trim()}});
  const snap=await p.locator('h1').ariaSnapshot();
  if(th==='light'&&w===390) log.push('H1 aria snapshot: '+snap.replace(/\s+/g,' '), 'H1 dom: '+JSON.stringify(h1));
  await ctx.close();
  // reduced motion
  ctx=await b.newContext({viewport:{width:w,height:w===390?844:900},colorScheme:th,reducedMotion:'reduce'}); p=await ctx.newPage();
  await p.goto(base+'/',{waitUntil:'networkidle'}); await p.waitForTimeout(800); await p.screenshot({path:`qa/rebrand/shots/hero-${w}-${th}-reduced.png`}); await ctx.close();
  // motion toggle off
  ctx=await b.newContext({viewport:{width:w,height:w===390?844:900},colorScheme:th}); p=await ctx.newPage();
  await p.addInitScript(()=>{try{localStorage.setItem('inherit-motion','off')}catch{}});
  await p.goto(base+'/',{waitUntil:'networkidle'}); await p.waitForTimeout(800);
  log.push(`${w}/${th} motion-off class: ${await p.evaluate(()=>document.documentElement.classList.contains('in-motion-off'))}`);
  await p.screenshot({path:`qa/rebrand/shots/hero-${w}-${th}-motionoff.png`}); await ctx.close();
}
await b.close(); console.log(log.join('\n'));
