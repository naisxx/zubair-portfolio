# Usage: python qa/compare.py <iter>  -> qa/home/cmp-<iter>-<n>.png (reference left, ours right), 4 tiles
import sys
from PIL import Image
it=sys.argv[1]
R='C:/inherit-hq/inherit-handoff/inherit-handoff/reference-screenshots/'
ours=Image.open(f'qa/home/iter-{it}-1440-light.png').convert('RGB')
s=916/1440
refs={1:('home-1-2.png',(12,24,928,1151)),2:('home-1-2.png',(940,24,1856,1151)),3:('home-3-4.png',(12,24,928,1151)),4:('home-3-4.png',(940,24,1856,1151))}
# ref tile height in page px ~ 1127/s
th=int(1127/s)
offs=[int(a) for a in (sys.argv[2:] or [0,0,0,0])]
for n,(f,box) in refs.items():
    ref=Image.open(R+f).convert('RGB').crop(box)
    y0=offs[n-1] if offs[n-1] else (n-1)*th
    t=ours.crop((0,y0,1440,min(y0+th,ours.height))).resize((916,int(min(th,ours.height-y0)*s)))
    out=Image.new('RGB',(916*2+10,max(ref.height,t.height)),'red')
    out.paste(ref,(0,0)); out.paste(t,(926,0)); out.save(f'qa/home/cmp-{it}-{n}.png')
