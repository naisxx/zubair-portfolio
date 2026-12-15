import sharp from 'sharp';
const D='C:/inherit-hq/inherit-handoff/inherit-handoff/reference-screenshots/';
const W=916;
const ref=await sharp(D+'case-study-3_free-read-1.png').extract({left:12,top:24,width:916,height:1060}).toBuffer();
const m=await sharp('qa/verdict/case-1440-light.png').resize(W).toBuffer({resolveWithObject:true});
const h=m.info.height;
const mine=await sharp(m.data).extract({left:0,top:h-1060,width:W,height:1060}).toBuffer();
await sharp({create:{width:W*2+10,height:1060,channels:3,background:'#f0f'}}).composite([{input:ref,left:0,top:0},{input:mine,left:W+10,top:0}]).png().toFile('qa/verdict/cmp-case-tail.png');
