import sharp from 'sharp';import fs from 'fs';
const d='C:/inherit-hq/inherit-handoff/inherit-handoff/reference-screenshots/';
for(const f of fs.readdirSync(d)){const m=await sharp(d+f).metadata();console.log(f,m.width,m.height)}
for(const f of fs.readdirSync('qa/verdict').filter(x=>x.endsWith('.png'))){const m=await sharp('qa/verdict/'+f).metadata();console.log(f,m.width,m.height)}
