#!/usr/bin/env python3
"""Die 6 gemalten Symbole des Users (Muse, ein Bild mit grünem Grund, 3 × 2) freistellen und verkleinern.

Aufruf: python3 werkzeug/zeichen-bilder.py <bild>
Ergebnis: bilder/zeichen/<name>.webp mit durchsichtigem Grund.
"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter

ZIEL = os.path.join(os.path.dirname(__file__), '..', 'bilder', 'zeichen')
NAMEN = [('zahnrad', 144), ('schild', 144), ('beutel', 144), ('level', 96), ('ruhm', 96), ('rolle', 96)]   # Kante in Punkten

bild = Image.open(sys.argv[1]).convert('RGB')
b, h = bild.width // 3, bild.height // 2
os.makedirs(ZIEL, exist_ok=True)
for i, (name, kante) in enumerate(NAMEN):
    x, y = i % 3 * b, i // 3 * h
    a = np.asarray(bild.crop((x, y, x + b, y + h))).astype(int).copy()
    rest = np.maximum(a[..., 0], a[..., 2])
    gruen = a[..., 1] - rest
    deck = np.clip((110 - gruen) * 255 // 70, 0, 255).astype(np.uint8)
    a[..., 1] = np.minimum(a[..., 1], rest)   # grünen Saum entfärben
    maske = Image.fromarray(deck).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1))
    motiv = Image.fromarray(a.astype(np.uint8)).convert('RGB')
    motiv.putalpha(maske)
    x0, y0, x1, y1 = maske.point(lambda v: 255 if v > 20 else 0).getbbox()
    seite = int(max(x1 - x0, y1 - y0) * 1.03)
    quad = Image.new('RGBA', (seite, seite), (0, 0, 0, 0))
    quad.paste(motiv.crop((x0, y0, x1, y1)), ((seite - x1 + x0) // 2, (seite - y1 + y0) // 2))
    ziel = os.path.join(ZIEL, name + '.webp')
    quad.resize((kante, kante), Image.LANCZOS).save(ziel, 'WEBP', quality=88, method=6)
    print(name, kante, os.path.getsize(ziel), 'Bytes')
