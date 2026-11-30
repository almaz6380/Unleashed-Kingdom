"""Macht aus einem Boden-Bild (Gemini) eine nahtlose Kachel für das Spiel.

Aufruf: python3 boden-kachel.py <bild> <ziel.webp> [--ausschnitt=x,y,breite] [--flach=0.8] [--groesse=1024]
         [--hell=1.0] [--weich=12]
- ausschnitt: quadratischer Teil des Bildes (z. B. ohne runde Ecken und Knöpfe eines Bildschirmfotos)
- flach: wie stark große Hell-Dunkel-Flecken ausgeglichen werden (0 = gar nicht, 1 = ganz). Gemini malt gern
  helle oder feuchte Flecken im Raster; die würden sich auf dem Boden als Muster wiederholen.
- weich: Größe der ausgeglichenen Flecken als Teil der Bildbreite (12 = große, 30 = auch kleine Flecken).
- Nahtlos: Die Ränder werden über einen breiten Streifen mit der gegenüberliegenden Seite überblendet.
- Am Ende eine Probe mit 3×3 Kacheln daneben (<ziel>-probe.png), damit man Kanten und Muster sieht.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

args = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--'))
quelle, ziel = args
img = Image.open(quelle).convert('RGB')
if 'ausschnitt' in opt:
    x, y, b = map(int, opt['ausschnitt'].split(','))
    img = img.crop((x, y, x + b, y + b))
else:
    b = min(img.size); img = img.crop((0, 0, b, b))
a = np.asarray(img).astype(np.float64)

# große Flecken ausgleichen: durch die stark verwischte Helligkeit teilen
flach = float(opt.get('flach', 0.8))
if flach > 0:
    r = a.shape[0] / float(opt.get('weich', 12))
    for k in range(3):                    # je Farbe: so verschwinden auch braune Kahlstellen im Gras
        kanal = a[..., k]
        weich = np.asarray(Image.fromarray(np.clip(kanal, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float64)
        a[..., k] = kanal * (kanal.mean() / np.maximum(weich, 1)) ** flach
a = a * float(opt.get('hell', 1.0))

# nahtlos: Streifen o breit am Anfang mit dem Stück hinter dem Ende überblenden
n = a.shape[0]; o = n // 7; t = n - o
def naht(a, achse):
    a = np.moveaxis(a, achse, 0)
    w = (np.arange(o) / (o - 1))[:, None, None]
    w = w * w * (3 - 2 * w)              # weicher Verlauf
    neu = a[:t].copy()
    neu[:o] = a[:o] * w + a[t:t + o] * (1 - w)
    return np.moveaxis(neu, 0, achse)
a = naht(naht(a, 0), 1)

g = int(opt.get('groesse', 1024))
k = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).resize((g, g), Image.LANCZOS)
k.save(ziel, quality=86, method=6)
probe = Image.new('RGB', (g * 3, g * 3))
for i in range(3):
    for j in range(3):
        probe.paste(k, (i * g, j * g))
probe.resize((900, 900), Image.LANCZOS).save(ziel.rsplit('.', 1)[0] + '-probe.png')
print(ziel, 'Kachel', g, 'aus', n, 'Bildpunkten, Überblendung', o)
