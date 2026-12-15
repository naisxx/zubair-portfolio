import sharp from 'sharp';
const D='C:/inherit-hq/inherit-handoff/inherit-handoff/reference-screenshots/';
const W=916;
const jobs=[['home-1-2','home'],['home-3-4','home'],['offer-1-2','offer'],['offer-3-4','offer'],['case-study-1-2','case'],['case-study-3_free-read-1','case'],['case-study-3_free-read-1','free'],['free-read-2-3','free']];
async function gray(buf,w,h){return sharp(buf).resize(w,h,{fit:'fill'}).greyscale().raw().toBuffer()}
for(const [ref,pg] of jobs){
 const m=await sharp(D+ref+'.png').metadata();
 const half=Math.floor(m.width/2);const CROP=(t)=>({left:t*half+12,top:24,width:916,height:m.height-24-12});
 const tiles=ref.startsWith('case-study-3')?(pg==='case'?[0]:[1]):[0,1];
 const mine=sharp(`qa/verdict/${pg}-1440-light.png`);
 const mm=await mine.metadata();
 const sc=W/1440; const mh=Math.round(mm.height*sc);
 const mbuf=await mine.resize(W,mh).greyscale().raw().toBuffer();
 for(const t of tiles){
  const tile=await sharp(D+ref+'.png').extract(CROP(t)).resize(W).greyscale().raw().toBuffer();
  const th=tile.length/W;
  // search offset
  let best=[1e9,0];
  const use=Math.min(th,400); const rows=[...Array(use).keys()].filter(i=>i%3==0);
  for(let off=0;off+th<=mh+2&&off<mh;off+=1){
   let s=0,n=0;for(const r of rows){ if(off+r>=mh)break; for(let x=0;x<W;x+=8){s+=Math.abs(tile[r*W+x]-mbuf[(off+r)*W+x]);n++}}
   if(n&&s/n<best[0])best=[s/n,off];
  }
  const off=best[1];
  // full-tile diff at best offset
  let s=0,n=0;for(let r=0;r<th&&off+r<mh;r++){for(let x=0;x<W;x+=4){s+=Math.abs(tile[r*W+x]-mbuf[(off+r)*W+x]);n++}}
  console.log(ref,pg,'tile',t,'offset',off,'topMAD',best[0].toFixed(2),'fullMAD',(s/n).toFixed(2),'th',th);
  const out=`qa/verdict/cmp-${ref}-${pg}-t${t}.png`;
  const mineCrop=await sharp(`qa/verdict/${pg}-1440-light.png`).resize(W).extract({left:0,top:off,width:W,height:Math.min(th,mh-off)}).toBuffer();
  const refCrop=await sharp(D+ref+'.png').extract(CROP(t)).resize(W).toBuffer();
  await sharp({create:{width:W*2+10,height:th,channels:3,background:'#f0f'}}).composite([{input:refCrop,left:0,top:0},{input:mineCrop,left:W+10,top:0}]).png().toFile(out);
 }
}
