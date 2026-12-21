import { chromium } from 'playwright';
import fs from 'fs';
const tag=process.argv[2]||'before';
const base='http://localhost:4391';
const pages=['/'];
const walk=(d,p='')=>{for(const f of fs.readdirSync('dist'+d)){const fp='dist'+d+f;if(fs.statSync(fp).isDirectory())walk(d+f+'/');else if(f==='index.html'&&d!=='/')pages.push(d);}};
walk('/');
const b=await chromium.launch();
const hits=[];
for(const w of [320,344,360,375,390,414]){
 const c=await b.newContext({viewport:{width:w,height:800},reducedMotion:'reduce'});const p=await c.newPage();
 for(const u of pages){
  await p.goto(base+u,{waitUntil:'networkidle'});
  await p.waitForTimeout(150);await p.addStyleTag({content:'[data-reveal]{opacity:1!important;transform:none!important}'});
  const r=await p.evaluate(()=>{
   const out=[];
   const els=[...document.querySelectorAll('.in-btn, main a, footer a, .in-band a')];
   const seen=new Set();
   for(const el of els){ if(seen.has(el))continue; seen.add(el);
    const cs0=getComputedStyle(el); if(cs0.display==='none'||el.closest('[hidden]'))continue;
    const rects=[...el.getClientRects()].filter(r=>r.width>0);
    if(!rects.length)continue;
    let a=el.parentElement;
    while(a&&a!==document.documentElement){
     const cs=getComputedStyle(a);
     const bg=cs.backgroundColor; const panel=(bg!=='rgba(0, 0, 0, 0)'&&a!==document.body)||parseFloat(cs.borderLeftWidth)>0||cs.overflowX!=='visible';
     if(panel){
      const ar=a.getBoundingClientRect();
      const bl=parseFloat(cs.borderLeftWidth),br=parseFloat(cs.borderRightWidth),pl=parseFloat(cs.paddingLeft),pr=parseFloat(cs.paddingRight);
      const cL=ar.left+bl+pl,cR=ar.right-br-pr,pL=ar.left+bl,pR=ar.right-br;
      for(const r of rects){
       if(r.right>pR+0.5||r.left<pL-0.5) {out.push({el:(el.className||el.tagName)+' "'+el.textContent.trim().slice(0,30)+'"',panel:a.tagName+'.'+a.className.toString().slice(0,40),level:'HARD(padding box)',over:Math.round(Math.max(r.right-pR,pL-r.left))});break;}
       if(r.right>cR+0.5||r.left<cL-0.5) {out.push({el:(el.className||el.tagName)+' "'+el.textContent.trim().slice(0,30)+'"',panel:a.tagName+'.'+a.className.toString().slice(0,40),level:'soft(content box)',over:Math.round(Math.max(r.right-cR,cL-r.left))});break;}
      }
      break; // nearest panel only
     }
     a=a.parentElement;
    }
    const vr=rects.some(r=>r.right>innerWidth+0.5||r.left<-0.5);
    if(vr)out.push({el:(el.className||el.tagName)+' "'+el.textContent.trim().slice(0,30)+'"',panel:'viewport',level:'HARD',over:0});
   }
   return out;});
  for(const h of r)hits.push({w,u,...h});
 }
 await c.close();
}
await b.close();
fs.writeFileSync(`qa/cta-clip-fix/audit-${tag}.json`,JSON.stringify(hits,null,1));
const g={};for(const h of hits){const k=`${h.level} | ${h.el} | in ${h.panel}`;(g[k]??={ws:new Set(),us:new Set(),max:0});g[k].ws.add(h.w);g[k].us.add(h.u);g[k].max=Math.max(g[k].max,h.over);}
for(const[k,v]of Object.entries(g))console.log(k,'| widths',[...v.ws].join(','),'| pages',v.us.size,[...v.us].slice(0,4).join(' '),'| max over',v.max);
console.log('total hits',hits.length,'pages',pages.length);
