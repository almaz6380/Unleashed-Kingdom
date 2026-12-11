#!/usr/bin/env python3
"""Vorstellungsgrafik fuer Google Play (1024 x 500) aus dem Dorf-Bild und dem Symbol.

    python3 werkzeug/vorstellungsgrafik.py
Ergebnis: store-assets/play/feature.png
"""
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HIER = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B, H = 1024, 500
grund = Image.open(os.path.join(HIER, 'store-assets/play/de/1-dorf.jpg')).convert('RGB')
# Ausschnitt ohne Knoepfe und Schrift des Spiels (oben links, rechts, unten), 1024:500
k = grund.width / 1920
bild = grund.crop((round(150 * k), round(165 * k), round(1780 * k), round(961 * k))).resize((B, H), Image.LANCZOS)
# links dunkler Verlauf, damit die Schrift lesbar ist
schatten = Image.new('L', (B, H))
for x in range(B):
    w = min(1, max(0, 1.25 - x / (B * 0.6)))
    schatten.paste(int(215 * w), (x, 0, x + 1, H))
bild = Image.composite(Image.new('RGB', (B, H), (12, 9, 6)), bild, schatten)
symbol = Image.open(os.path.join(HIER, 'store-assets/icon/icon-512.png')).convert('RGBA').resize((150, 150), Image.LANCZOS)
maske = Image.new('L', (150, 150), 0)
ImageDraw.Draw(maske).rounded_rectangle((0, 0, 149, 149), 30, fill=255)
bild.paste(symbol, (48, 60), maske)
z = ImageDraw.Draw(bild)
fett = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'
z.text((48, 240), 'VIKINGS', font=ImageFont.truetype(fett, 74), fill=(240, 214, 150),
       stroke_width=3, stroke_fill=(30, 20, 10))
z.text((52, 328), 'Unleashed Kingdom', font=ImageFont.truetype(fett, 40), fill=(245, 240, 228),
       stroke_width=2, stroke_fill=(30, 20, 10))
z.text((52, 392), 'Dorf bauen · Raubzüge · Feldschlachten', font=ImageFont.truetype(fett, 24),
       fill=(225, 215, 195), stroke_width=1, stroke_fill=(30, 20, 10))
ziel = os.path.join(HIER, 'store-assets/play/feature.png')
bild.save(ziel, optimize=True)
print(ziel, bild.size, os.path.getsize(ziel) // 1024, 'KB')
