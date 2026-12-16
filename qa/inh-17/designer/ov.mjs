import { chromium } from 'playwright';
const b=await chromium.launch();
for (const w of [390,360,1440]) {
const c=await b.newContext({viewport:{width:w,height:844}});
const p=await c.newPage();
await p.addInitScript(()=>localStorage.setItem('inherit-motion','off'));
await p.goto('http://localhost:4401/',{waitUntil:'networkidle'});
const r=await p.evaluate(()=>{const W=innerWidth;const out=[];
 document.querySelectorAll('main *, .loud *').forEach(e=>{ if(e.closest('.in-marquee')||e.closest('.sr-only')) return; const r=e.getBoundingClientRect(); if(r.width===0||r.height===0) return; const cs=getComputedStyle(e); if(cs.position==='absolute'&&e.closest('svg'))return; if(r.right>W+1||r.left<-1){out.push([e.tagName,(e.className.baseVal??e.className).toString().slice(0,30),Math.round(r.left),Math.round(r.right)])}});
 // text clipped by overflow hidden/ellipsis
 const clip=[];document.querySelectorAll('main *').forEach(e=>{const cs=getComputedStyle(e); if(['hidden','clip'].includes(cs.overflowX)&&e.scrollWidth>e.clientWidth+1&&e.children.length+e.childNodes.length>0&&!e.closest('.in-marquee'))clip.push([e.tagName,e.className.toString().slice(0,30),e.scrollWidth,e.clientWidth])});
 // touch targets <44 (links/buttons)
 const small=[];document.querySelectorAll('a,button').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.height&&(r.height<24||r.width<24)) small.push([e.tagName,e.textContent.trim().slice(0,25),Math.round(r.width),Math.round(r.height)])});
 return {out:out.slice(0,25),clip:clip.slice(0,15),small:small.slice(0,15)}});
console.log(w,JSON.stringify(r));
await c.close();}
await b.close();
