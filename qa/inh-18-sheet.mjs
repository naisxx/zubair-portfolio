import sharp from 'sharp';
const [prefix, outName] = process.argv.slice(2);
const ts = ['0000','0150','0300','0450','0600','0800','2500'];
const ims = await Promise.all(ts.map(async (t) => { const b = await sharp(`${prefix}-t${t}.png`).resize({ width: 300 }).png().toBuffer(); const m = await sharp(b).metadata(); return { b, w: m.width, h: m.height }; }));
const cols = 2; const rows = Math.ceil(ims.length / cols); const cw = 306; const ch = Math.max(...ims.map((i) => i.h)) + 6;
await sharp({ create: { width: cw * cols, height: ch * rows, channels: 3, background: '#888' } }).composite(ims.map((i, k) => ({ input: i.b, left: (k % cols) * cw, top: Math.floor(k / cols) * ch }))).png().toFile(outName);
