# endblatt.py out titel art=Name … → je Zeile Stufe 3, 4, 7, 10
import sys
from PIL import Image,ImageDraw,ImageFont
F=lambda n:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n)
o,t,*Z=sys.argv[1:]; w,h=570,480
im=Image.new('RGB',(4*w,80+len(Z)*(h+50)),(28,30,33)); d=ImageDraw.Draw(im); d.text((20,18),t,font=F(38),fill=(240,225,190))
for j,z in enumerate(Z):
  a,n=z.split('='); y=80+j*(h+50)
  for i,s in enumerate((3,4,7,10)):
    d.text((i*w+16,y+10),f'{n} {s}'+(' (heute)' if s==3 else ' NEU'),font=F(24),fill=(200,200,200) if s==3 else (255,205,90))
    im.paste(Image.open(f'bilder/r-{a}-{i+2}.webp').convert('RGB').resize((w,h)),(i*w,y+50))
im.save(o,quality=86)
