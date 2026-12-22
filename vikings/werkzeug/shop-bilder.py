#!/usr/bin/env python3
"""Die 5 Shop-Bilder des Users (Muse, grüner Grund) freistellen: Tafel, Karten, Knöpfe, Gebäude, Schmuck, Pakete.

Aufruf: python3 werkzeug/shop-bilder.py <tafel> <bauteile> <gebaeude> <schmuck> <pakete>
Ergebnis: bilder/shop/*.webp mit durchsichtigem Grund. Tafel, Karten und Knöpfe
werden in dorf.html als dehnbare Rahmen (border-image) benutzt, die Schnittlinien stehen dort.
"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter

ZIEL = os.path.join(os.path.dirname(__file__), '..', 'bilder', 'shop')
os.makedirs(ZIEL, exist_ok=True)


def frei(pfad):
    bild = Image.open(pfad).convert('RGB')
    breite = 1800 if bild.width == bild.height else 2000   # alle Schnittlinien unten gelten für diese Breite
    bild = bild.resize((breite, round(bild.height * breite / bild.width)), Image.LANCZOS)
    a = np.asarray(bild).astype(int).copy()
    rest = np.maximum(a[..., 0], a[..., 2])
    gruen = a[..., 1] - rest
    deck = np.clip((95 - gruen) * 255 // 70, 0, 255).astype(np.uint8)
    a[..., 1] = np.minimum(a[..., 1], rest)   # grünen Saum entfärben
    aus = Image.fromarray(a.astype(np.uint8)).convert('RGB')
    aus.putalpha(Image.fromarray(deck).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8)))
    return aus


def enge(bild):
    m = bild.getchannel('A').filter(ImageFilter.MinFilter(5)).point(lambda v: 255 if v > 60 else 0)   # einzelne Krümel zählen nicht
    x0, y0, x1, y1 = m.getbbox()
    return bild.crop((max(0, x0 - 3), max(0, y0 - 3), min(bild.width, x1 + 3), min(bild.height, y1 + 3)))


def sichere(bild, name, q=86):
    ziel = os.path.join(ZIEL, name + '.webp')
    bild.save(ziel, 'WEBP', quality=q, method=6)
    print(name, bild.size, os.path.getsize(ziel), 'Bytes')


def klein(bild, name, breite):
    sichere(bild.resize((breite, round(bild.height * breite / bild.width)), Image.LANCZOS), name)


def ware(bild, name, kante=224):
    b = enge(bild); s = max(b.size); q = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    q.paste(b, ((s - b.width) // 2, s - b.height)); sichere(q.resize((kante, kante), Image.LANCZOS), name)


tafel, teile, haus, schmuck, paket = (frei(p) for p in sys.argv[1:6])

klein(tafel.crop((18, 2, 1982, 1108)), 'tafel', 982)
for name, k in {'karte': (115, 106, 617, 790), 'karte-gold': (711, 76, 1286, 815), 'karte-zu': (1381, 103, 1887, 792)}.items(): klein(teile.crop(k), name, 252)
klein(enge(teile.crop((30, 850, 780, 1260))), 'plakette', 420)
klein(enge(teile.crop((780, 850, 1475, 1270))), 'plakette-holz', 420)
klein(enge(teile.crop((1480, 840, 1930, 1300))), 'zu', 132)

for i, n in enumerate(['holzfaeller', 'lehmgrube', 'eisenmine', 'vorratshaus', 'schmiede', 'trainingsplatz', 'werft', 'methalle', 'kaserne']):
    s = haus.width / 3; ware(haus.crop((round(i % 3 * s), round(i // 3 * s), round((i % 3 + 1) * s), round((i // 3 + 1) * s))), n)
F = {'wachturm': (80, 0, 480, 562), 'palisade': (535, 40, 970, 562), 'tor': (980, 0, 1490, 562), 'huette': (1495, 118, 1990, 562),
     'fischerhuette': (30, 570, 580, 1010), 'feuerstelle': (580, 570, 1040, 1000), 'runenstein': (1060, 570, 1480, 1020), 'truhe': (1495, 600, 1960, 1010),
     'baumaterial': (30, 1060, 590, 1490), 'kiefer': (600, 1003, 1000, 1490), 'felsen': (1020, 1060, 1495, 1490), 'hammer': (1495, 1040, 1960, 1490)}
for n, k in F.items(): ware(schmuck.crop(k), n)
P = {'arbeiter2': (0, 40, 492, 510), 'arbeiter3': (492, 50, 965, 510), 'kiste1': (970, 40, 1450, 510), 'kiste2': (1470, 25, 1990, 510),
     'gold1': (60, 640, 470, 910), 'gold2': (510, 570, 900, 960), 'gold3': (930, 530, 1412, 990), 'gold4': (1414, 530, 2000, 990)}
for n, k in P.items(): ware(paket.crop(k), n)
