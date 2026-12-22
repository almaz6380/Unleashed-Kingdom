from PIL import Image,ImageDraw,ImageFont
F=lambda n:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n)
def blatt(out,titel,Z,sp,w=760,h=640):
  n=len(Z); r=-(-n//sp); im=Image.new('RGB',(sp*w,90+r*(h+60)),(28,30,33)); d=ImageDraw.Draw(im); d.text((24,20),titel,font=F(42),fill=(240,225,190))
  for i,(f,t,neu) in enumerate(Z):
    x,y=(i%sp)*w,90+(i//sp)*(h+60); im.paste(Image.open('bilder/'+f).convert('RGB').resize((w,h)),(x,y+60)); d.text((x+20,y+12),t,font=F(30),fill=(255,205,90) if neu else (200,200,200))
  im.save(out,quality=88)
blatt('langhaus-vergleich.jpg','Langhaus: heute und neu (gleicher Maßstab)',[(f'r-langhaus-{i}.webp',t,i>2) for i,t in enumerate(['Stufe 1 (heute)','Stufe 2 (heute)','Stufe 3 (heute)','Stufe 4 NEU','Stufe 7 NEU','Stufe 10 NEU'])],3)
Z=[]
for a,n in(('holzfaeller','Holzfäller'),('schmiede','Schmiede'),('wachturm','Wachturm')): Z+=[(f'r-{a}-{i}.webp',f'{n} {t}',i>2) for i,t in((1,'2 (heute)'),(2,'3 (heute)'),(3,'4 NEU'))]
blatt('andere-vergleich.jpg','Holzfäller, Schmiede, Wachturm: Stufe 4 neu',Z,3)
