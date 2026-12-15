import { chromium } from 'playwright';
const B='http://127.0.0.1:4400';
const pages={home:'/',offer:'/services/codebase-cleanup/',case:'/case-studies/leisure-booking/',free:'/free-read/'};
const br=await chromium.launch();
const out={};
for(const [k,p] of Object.entries(pages)){
 const ctx=await br.newContext({viewport:{width:1440,height:900},colorScheme:'light'});
 const pg=await ctx.newPage();
 await pg.goto(B+p,{waitUntil:'networkidle'});
 const h=await pg.evaluate(()=>document.documentElement.scrollHeight);
 for(let y=0;y<h;y+=400){await pg.evaluate(y=>scrollTo(0,y),y);await pg.waitForTimeout(120);}
 await pg.evaluate(()=>scrollTo(0,0));await pg.waitForTimeout(800);
 await pg.screenshot({path:`qa/verdict/${k}-1440-light.png`,fullPage:true});
 out[k]=h;await ctx.close();
}
console.log(out);await br.close();
