# Zweiter Schritt zu krieger-bilder.cjs: Hintergrund, Größe, WebP. Aufruf: python3 vikings/werkzeug/krieger-bilder.py <ordner>
import sys, os, glob
from PIL import Image
MAX = dict(anfuehrer=10, schild=6, axt=6, bogen=6, berserker=5, speer=5, schildmaid=5, seherin=4)
ziel = os.path.join(os.path.dirname(__file__), '..', 'bilder', 'figuren', 'stufen'); os.makedirs(ziel, exist_ok=True)
def grund(w, h, mitte, rand):   # heller Schein hinter dem Kopf, zum Rand dunkel
    k = Image.new('RGB', (48, 60)); px = k.load()
    for y in range(60):
        for x in range(48):
            d = min(1, (((x - 24) / 30) ** 2 + ((y - 20) / 44) ** 2) ** .5); px[x, y] = tuple(round(a + (b - a) * d) for a, b in zip(mitte, rand))
    return k.resize((w, h), Image.BICUBIC)
for d in sorted(glob.glob(sys.argv[1] + '/*.png')):
    typ, stufe, art = os.path.basename(d)[:-4].split('-'); b = Image.open(d).convert('RGBA'); a = int(stufe) / MAX[typ]
    if art == 'ganz': b.resize((216, 280), Image.LANCZOS).save(f'{ziel}/{typ}-{stufe}-ganz.webp', quality=80, method=6); continue
    f = ((226, 176, 82), (96, 58, 14)) if a == 1 else ((150, 170, 186), (44, 58, 72)) if a > .5 else ((176, 132, 104), (74, 44, 32))
    g = grund(*b.size, *f); g.paste(b, (0, 0), b); g.resize((168, 210), Image.LANCZOS).save(f'{ziel}/{typ}-{stufe}.webp', quality=80, method=6)
