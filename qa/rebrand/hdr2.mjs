import { chromium } from 'playwright';
const base='http://127.0.0.1:4321'; const b=await chromium.launch(); const out=[]; let bad=0;
const pages=['/','/about/','/services/','/services/codebase-cleanup/','/free-read/','/writing/','/case-studies/','/privacy/'];
for(const th of ['light','dark']) for(const w of [360,390,700,720,768,800,860,900,960,999,1000,1024,1100,1440]){
  const ctx=await b.newContext({viewport:{width:w,height:800},colorScheme:th,reducedMotion:'reduce'}); const p=await ctx.newPage();
  for(const path of pages){
    await p.goto(base+path,{waitUntil:'networkidle'});
    const r=await p.evaluate(()=>{const de=document.documentElement;const wm=document.querySelector('.in-header .in-wordmark').getBoundingClientRect();
      const els=[...document.querySelectorAll('.in-header a,.in-header button')].filter(e=>e.offsetParent&&e.getBoundingClientRect().width>0).map(e=>({t:e.textContent.trim().slice(0,20),r:e.getBoundingClientRect().right,l:e.getBoundingClientRect().left}));
      const menu=document.querySelector('#in-menu-btn');const mv=menu&&menu.offsetParent!==null;
      const nav=[...document.querySelectorAll('.in-header nav a')].filter(e=>e.offsetParent).length;
      return {wmH:wm.height,wmR:wm.right,maxR:Math.max(...els.map(e=>e.r)),cw:de.clientWidth,sw:de.scrollWidth,mv,nav}});
    const iss=[]; if(r.wmH>40) iss.push('wordmark wrapped'); if(r.maxR>r.cw+0.5) iss.push(`clipped ${r.maxR.toFixed(0)}>${r.cw}`); if(r.sw>r.cw) iss.push('overflow'); if(!r.mv&&r.nav===0) iss.push('no nav and no menu');
    if(iss.length){bad++;out.push(`FAIL ${th} ${w} ${path}: ${iss.join(', ')}`)}
  }
  if(path0(w)) await p.goto(base+'/',{waitUntil:'networkidle'}), await p.screenshot({path:`qa/rebrand/shots/hdr2-${w}-${th}.png`,clip:{x:0,y:0,width:w,height:90}});
  await ctx.close();
}
function path0(w){return [768,900,999,1100].includes(w)}
await b.close(); console.log(out.join('\n')); console.log(bad?`FAILURES ${bad}`:'HEADER SWEEP PASS (8 pages x 14 widths x 2 themes)');
