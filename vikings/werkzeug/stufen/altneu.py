from PIL import Image,ImageDraw,ImageFont
F=lambda n:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n)
w,h=570,480; Z=[('werft','Werft',[(2,3),('x3',4),(3,4),(4,7)]),('methalle','Methalle',[(2,3),('x3',4),(3,4),(4,7)]),('kaserne','Kaserne',[(3,4),(4,7),('x5',10),(5,10)])]
im=Image.new('RGB',(4*w,80+3*(h+50)),(28,30,33)); d=ImageDraw.Draw(im); d.text((20,18),'Zweiter Versuch: alt und neu',font=F(38),fill=(240,225,190))
for j,(a,n,I) in enumerate(Z):
  y=80+j*(h+50); neu=(3 if a=='kaserne' else 2)
  for i,(k,s) in enumerate(I):
    alt=isinstance(k,str); f=f'alt/r-{a}-{k[1:]}.webp' if alt else f'bilder/r-{a}-{k}.webp'
    d.text((i*w+16,y+10),f'{n} {s}'+(' ALT' if alt else ' NEU' if i==neu else ''),font=F(26),fill=(255,110,90) if alt else (120,230,120) if i==neu else (200,200,200))
    im.paste(Image.open(f).convert('RGB').resize((w,h)),(i*w,y+50))
    if i==neu: d.rectangle((i*w+2,y+52,(i+1)*w-3,y+48+h),outline=(120,230,120),width=5)
im.save('altneu.jpg',quality=88)
