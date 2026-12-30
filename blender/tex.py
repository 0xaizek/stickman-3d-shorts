from PIL import Image,ImageDraw,ImageFont,ImageFilter
import random,math
F=''+__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../font.otf';f=lambda s:ImageFont.truetype(F,s)
random.seed(4)
def grain(im,a=10):
    n=Image.effect_noise(im.size,a*4).convert('RGB');return Image.blend(im,Image.composite(im,n,Image.new('L',im.size,210)),.5)
# kertas
W,H=1500,820;im=Image.new('RGB',(W,H),(246,240,224));d=ImageDraw.Draw(im)
d.text((W/2,185),'MINTA GAJI',font=f(118),fill=(35,30,30),anchor='mm');d.text((W/2,430),'Rp1.000.000.000',font=f(126),fill=(205,42,30),anchor='mm');d.text((W/2,670),'per tahun',font=f(92),fill=(35,30,30),anchor='mm')
d.line([(290,522),(1210,512)],fill=(205,42,30),width=14);grain(im,6).save('paper.png')
# kalender
W,H=800,1000;im=Image.new('RGB',(W,H),(240,233,214));d=ImageDraw.Draw(im);d.text((W/2,150),'GAJIAN',font=f(120),fill=(196,58,36),anchor='mm');d.text((W/2,265),'JANUARI',font=f(58),fill=(40,38,36),anchor='mm')
for i in range(31):
    x=95+(i+4)%7*102;y=390+(i+4)//7*112
    if i+1==25:d.ellipse((x-50,y-48,x+50,y+48),fill=(226,120,30))
    d.text((x,y),str(i+1),font=f(52),fill=(196,58,36) if (i+4)%7==0 else ((255,255,255) if i+1==25 else (45,42,40)),anchor='mm')
grain(im).save('cal.png')
# poster kecil & stiker
W=H=600;im=Image.new('RGB',(W,H),(42,120,128));d=ImageDraw.Draw(im);d.ellipse((130,90,470,430),fill=(244,190,70));
for x in(235,365):d.ellipse((x-24,205,x+24,275),fill=(40,30,25))
d.arc((215,230,385,370),20,160,fill=(40,30,25),width=20);d.text((300,515),'SEMANGAT',font=f(84),fill=(250,240,220),anchor='mm');grain(im).save('pos.png')
# mug: motif garis & wajah
W,H=1600,500;im=Image.new('RGB',(W,H),(238,230,212));d=ImageDraw.Draw(im)
for k in range(4):
    x=200+k*400;d.ellipse((x-120,120,x+120,360),fill=[(38,98,160),(222,92,48)][k%2]);d.text((x,240),['KOPI','LEMBUR'][k%2],font=f([84,56][k%2]),fill=(250,244,228),anchor='mm')
for k in range(60):x,y=random.randrange(W),random.randrange(H);r=random.randrange(1,5);d.ellipse((x-r,y-r,x+r,y+r),fill=(90,80,70))
im.save('mug.png')
# langit
W,H=1200,900;im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im)
for y in range(H):k=y/H;d.line([(0,y),(W,y)],fill=(int(20+110*k),int(130+75*k),int(215+25*k)))
c=Image.new('L',(W,H),0);e=ImageDraw.Draw(c)
for k in range(11):
    x,y=random.randrange(W),random.randrange(80,H)
    for q in range(16):r=random.randrange(20,62);a=x+random.gauss(0,95);b=y+random.gauss(0,18);e.ellipse((a-r,b-r*.55,a+r,b+r*.55),fill=225)
im.paste((255,252,244),mask=c.filter(ImageFilter.GaussianBlur(9)));im.save('sky.png')
