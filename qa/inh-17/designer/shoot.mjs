import { chromium } from 'playwright';
const base='http://localhost:4401';
const out='C:/inherit-hq/projects/website/qa/inh-17/designer/raw/';
const b=await chromium.launch();
async function run(name,w,{theme,off}={}){
  const c=await b.newContext({viewport:{width:w,height:w>900?900:844},reducedMotion:'no-preference'});
  const p=await c.newPage();
  await p.addInitScript(([t,o])=>{ if(t) localStorage.setItem('inherit-theme',t); if(o) localStorage.setItem('inherit-motion','off');},[theme,off]);
  await p.goto(base+'/',{waitUntil:'networkidle'});
  const total=await p.evaluate(()=>document.documentElement.scrollHeight);
  for(let y=0;y<total;y+=300){await p.evaluate(v=>scrollTo(0,v),y);await p.waitForTimeout(100);}
  await p.waitForTimeout(6000); await p.evaluate(()=>scrollTo(0,0)); await p.waitForTimeout(500);
  await p.screenshot({path:out+name+'-full.png',fullPage:true});
  const secs=await p.evaluate(()=>[...document.querySelectorAll('main section, main > *, .loud, header, footer')].map(e=>{const r=e.getBoundingClientRect();return [e.tagName+'.'+(e.className||'').toString().split(' ')[0]+'#'+(e.id||''),Math.round(r.top+scrollY),Math.round(r.height)]}));
  console.log(name,w,total,JSON.stringify(secs));
  const ox=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);
  console.log('overflow',ox);
  await c.close();
}
await run('d1440',1440,{off:true});
await run('d390',390,{off:true});
await run('dark1440',1440,{theme:'dark',off:true});
await run('dark390',390,{theme:'dark',off:true});
await b.close();
