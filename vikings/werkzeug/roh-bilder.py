#!/usr/bin/env python3
"""Rohstoff-Bilder des Users (Gemini, grüner Grund) freistellen und verkleinern.

Aufruf: python3 werkzeug/roh-bilder.py holz=<bild> lehm=<bild> eisen=<bild> gold=<bild>
Ergebnis: bilder/roh/<name>-64/128/256.webp mit durchsichtigem Grund.
"""
import sys, os
from PIL import Image, ImageFilter

ZIEL = os.path.join(os.path.dirname(__file__), '..', 'bilder', 'roh')
GROESSEN = (64, 128, 256)


def freistellen(pfad):
    bild = Image.open(pfad).convert('RGB')
    w, h = bild.size
    px = bild.load()
    maske = Image.new('L', (w, h))
    m = maske.load()
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            gruen = g - max(r, b)   # wie stark der Punkt nach Grün aussieht
            # deutlich grün → weg, fast nicht grün → bleibt, dazwischen weich
            a = 255 if gruen < 40 else 0 if gruen > 110 else int(255 * (110 - gruen) / 70)
            m[x, y] = a
            if gruen > 0:   # grünen Saum entfärben
                px[x, y] = (r, max(r, b), b)
    maske = maske.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
    bild.putalpha(maske)
    # auf das Motiv zuschneiden, quadratisch mit kleinem Rand
    x0, y0, x1, y1 = maske.point(lambda a: 255 if a > 20 else 0).getbbox()
    seite = int(max(x1 - x0, y1 - y0) * 1.06)
    cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
    quad = Image.new('RGBA', (seite, seite), (0, 0, 0, 0))
    quad.paste(bild.crop((cx - seite // 2, cy - seite // 2, cx - seite // 2 + seite, cy - seite // 2 + seite)), (0, 0))
    return quad


def main():
    os.makedirs(ZIEL, exist_ok=True)
    for arg in sys.argv[1:]:
        name, pfad = arg.split('=', 1)
        quad = freistellen(pfad)
        for g in GROESSEN:
            ziel = os.path.join(ZIEL, f'{name}-{g}.webp')
            quad.resize((g, g), Image.LANCZOS).save(ziel, 'WEBP', quality=88, method=6)
            print(ziel, os.path.getsize(ziel), 'Bytes')


if __name__ == '__main__':
    main()
