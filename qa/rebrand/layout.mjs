// Layout sweep: every page x widths 360/390/768/1440 x light/dark; header + footer wordmark, overflow, phone menu.
import { chromium } from 'playwright';
import { readdirSync, statSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const base='http://127.0.0.1:4321';
const walk=d=>readdirSync(d).flatMap(n=>{const p=join(d,n);return statSync(p).isDirectory()?walk(p):n==='index.html'?[p]:[]});
const pages=walk('dist').map(p=>'/'+p.replace(/\\/g,'/').replace(/^dist\//,'').replace(/index\.html$/,'')).filter(p=>p!=='/case-studies/leisure-booking/').sort();
mkdirSync('qa/rebrand/shots',{recursive:true});
const b=await chromium.launch(); const res=[]; const fails=[];
for(const w of [360,390,768,1440]) for(const th of ['light','dark']){
  const ctx=await b.newContext({viewport:{width:w,height:844},colorScheme:th,reducedMotion:'reduce'}); const p=await ctx.newPage();
  for(const path of pages){
    await p.goto(base+path,{waitUntil:'networkidle'}); await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(150);
    const r=await p.evaluate(()=>{const de=document.documentElement;
      const wm=[...document.querySelectorAll('.in-wordmark')].map(e=>{const rc=e.getBoundingClientRect();const cs=getComputedStyle(e);const lines=Math.round(rc.height/parseFloat(cs.lineHeight));return {txt:e.textContent.trim(),w:rc.width,h:rc.height,l:rc.left,r:rc.right,vis:rc.width>0&&cs.visibility!=='hidden'&&e.offsetParent!==null,trunc:e.scrollWidth>e.clientWidth+1,lines,ov:cs.textOverflow}});
      const menu=document.querySelector('#in-menu-btn');const mr=menu&&menu.offsetParent?menu.getBoundingClientRect():null;
      const hw=document.querySelector('.in-header .in-wordmark')?.getBoundingClientRect();
      return {sw:de.scrollWidth,cw:de.clientWidth,wm,menu:mr&&{l:mr.left,r:mr.right},hw:hw&&{l:hw.left,r:hw.right}}});
    const issues=[];
    if(r.sw>r.cw) issues.push(`overflow sw=${r.sw}>${r.cw}`);
    for(const m of r.wm){ if(m.txt!=='Zubair Noor') issues.push('wordmark text '+m.txt); if(m.vis&&(m.trunc||m.lines>1)) issues.push(`wordmark trunc/wrap lines=${m.lines} trunc=${m.trunc}`); if(m.vis&&(m.l<0||m.r>w)) issues.push('wordmark offscreen')}
    if(r.menu&&r.hw&&r.hw.r>r.menu.l-4) issues.push(`wordmark collides with menu btn (${r.hw.r.toFixed(0)} vs ${r.menu.l.toFixed(0)})`);
    res.push({w,th,path,issues}); if(issues.length) fails.push(`${w} ${th} ${path}: ${issues.join('; ')}`);
    if(w<=390||path==='/'||path==='/about/') {} 
  }
  // screenshots: top (header) of every page, plus full-page for home/about at a few sizes
  for(const path of pages){ if(th==='light'&&w!==768||th==='dark'&&w===1440||true){
    const slug=(path==='/'?'home':path.replace(/^\/|\/$/g,'').replace(/\//g,'_'));
    await p.goto(base+path,{waitUntil:'networkidle'}); await p.waitForTimeout(100);
    await p.screenshot({path:`qa/rebrand/shots/top-${slug}-${w}-${th}.png`});
    if(path==='/'||path==='/about/') await p.screenshot({path:`qa/rebrand/shots/full-${slug}-${w}-${th}.png`,fullPage:true});
  }}
  // footer shot on one page
  await p.goto(base+'/',{waitUntil:'networkidle'}); await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight)); await p.waitForTimeout(300);
  await p.screenshot({path:`qa/rebrand/shots/footer-${w}-${th}.png`});
  await ctx.close();
}
await b.close();
writeFileSync('qa/rebrand/logs/layout.json',JSON.stringify(res));
console.log(`pages=${pages.length} combos=${res.length}`); console.log(fails.length?fails.join('\n'):'NO LAYOUT ISSUES');
