import sys
from PIL import Image,ImageDraw
A=sys.argv[2:]; im=Image.new('RGB',(4*420,len(A)*368)); d=ImageDraw.Draw(im)
for j,a in enumerate(A):
  for i in range(4): im.paste(Image.open(f'bilder/v-{a}-{i}.webp').convert('RGB').resize((420,368)),(i*420,j*368)); 
  d.text((8,j*368+6),a+'  0/90/180/270',fill=(120,0,0))
im.save(sys.argv[1])
