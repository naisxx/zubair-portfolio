import { chromium } from 'playwright';import fs from 'fs';
const pages=['/'];const walk=d=>{for(const f of fs.readdirSync('dist'+d)){const fp='dist'+d+f;if(fs.statSync(fp).isDirectory())walk(d+f+'/');else if(f==='index.html'&&d!=='/')pages.push(d);}};walk('/');
const b=await chromium.launch();let diff=0,n=0,wrapped=0;
const meas=async(p,port,u)=>{await p.goto(`http://localhost:${port}${u}`,{waitUntil:'networkidle'});await p.waitForTimeout(100);
 return p.evaluate(()=>[...document.querySelectorAll('.in-btn')].filter(b=>b.getBoundingClientRect().width).map(b=>{const l=(b.querySelector('.in-btn__label')||b).getBoundingClientRect();const a=(b.querySelector('.in-btn__arrow')||b).getBoundingClientRect();const r=b.getBoundingClientRect();return {t:b.textContent.trim().slice(0,25),w:+r.width.toFixed(1),h:+r.height.toFixed(1),aw:a.width,ah:a.height,oneline:(()=>{const rg=document.createRange();rg.selectNodeContents(b.querySelector('.in-btn__label')||b);return new Set([...rg.getClientRects()].map(r=>Math.round(r.top))).size<=1})()}}))};
for(const w of [320,360,390,414,768,1440]){const c=await b.newContext({viewport:{width:w,height:800}});const p=await c.newPage();
 for(const u of pages){const A=await meas(p,4393,u),B=await meas(p,4391,u);
  A.forEach((a,i)=>{const x=B[i];n++;if(!x){diff++;console.log('missing',w,u);return;}
   if(!x.oneline){wrapped++;return;}
   if(a.w!==x.w||a.h!==x.h||a.aw!==x.aw||a.ah!==x.ah){diff++;console.log(w,u,a.t,JSON.stringify(a),JSON.stringify(x));}});}
 await c.close();}
console.log('compared',n,'wrapped(skipped)',wrapped,'diffs',diff);await b.close();
