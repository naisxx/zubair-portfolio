import sys
from PIL import Image, ImageDraw
R='C:/inherit-hq/inherit-home-v2/inherit-home-v2/reference/screenshots/'
def crop_ours(src,y0,h,w=1440,x0=0,outw=916):
    im=Image.open(src).convert('RGB'); c=im.crop((x0,y0,x0+w,min(y0+h,im.height)))
    return c.resize((outw,int(c.height*outw/w)),Image.LANCZOS)
def sbs(ref,box,ours,out,la='REFERENCE',lb='OURS (1440, motion off)'):
    r=Image.open(R+ref).convert('RGB').crop(box)
    h=max(r.height,ours.height)
    can=Image.new('RGB',(r.width+ours.width+30,h+24),(120,120,120))
    can.paste(r,(0,24));can.paste(ours,(r.width+30,24))
    d=ImageDraw.Draw(can);d.text((4,6),la,fill='white');d.text((r.width+34,6),lb,fill='white')
    can.save(out)
if __name__=='__main__':
    pass
