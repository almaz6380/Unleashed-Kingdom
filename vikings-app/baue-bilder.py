# Baut App-Symbole und Startbilder für Android und iOS aus quellbilder/symbol.png (quadratisch, am besten 1024)
# und quellbilder/symbol-maskable.png (Motiv im inneren Kreis, für Android-Symbole mit Form). Seit 9.12.2026.
# Aufruf: python3 baue-bilder.py
import glob, os
from PIL import Image, ImageDraw
H = os.path.dirname(os.path.abspath(__file__))
sym = Image.open(os.path.join(H, 'quellbilder/symbol.png')).convert('RGB')
mask = Image.open(os.path.join(H, 'quellbilder/symbol-maskable.png')).convert('RGB')
GRUND = (27, 38, 48)   # wie der Grund des Symbols
def gross(im, n): return im.resize((n, n), Image.LANCZOS)
# iOS: ein Symbol 1024 ohne Durchsichtigkeit
gross(sym, 1024).save(os.path.join(H, 'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png'))
# Android: normales und rundes Symbol, Vordergrund für Symbole mit Form (Hintergrund-Farbe in values/ic_launcher_background.xml)
for p in glob.glob(os.path.join(H, 'android/app/src/main/res/mipmap-*/ic_launcher*.png')):
    n = Image.open(p).size[0]
    if p.endswith('_foreground.png'): gross(mask, n).save(p)
    elif p.endswith('_round.png'):
        im = gross(sym, n).convert('RGBA'); m = Image.new('L', (n * 4, n * 4), 0); ImageDraw.Draw(m).ellipse((0, 0, n * 4 - 1, n * 4 - 1), fill=255)
        im.putalpha(m.resize((n, n), Image.LANCZOS)); im.save(p)
    else: gross(sym, n).save(p)
# Startbilder: dunkler Grund, Symbol mit runden Ecken in der Mitte
def start(w, h, p):
    im = Image.new('RGB', (w, h), GRUND); s = int(min(w, h) * 0.32); k = gross(sym, s).convert('RGBA')
    m = Image.new('L', (s * 4, s * 4), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, s * 4 - 1, s * 4 - 1), radius=s * 4 // 5, fill=255); k.putalpha(m.resize((s, s), Image.LANCZOS))
    im.paste(k, ((w - s) // 2, (h - s) // 2), k); im.save(p)
for p in glob.glob(os.path.join(H, 'android/app/src/main/res/drawable*/splash.png')) + glob.glob(os.path.join(H, 'ios/App/App/Assets.xcassets/Splash.imageset/*.png')):
    w, h = Image.open(p).size; start(w, h, p)
open(os.path.join(H, 'android/app/src/main/res/values/ic_launcher_background.xml'), 'w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#1B2630</color>\n</resources>\n')
print('fertig')
