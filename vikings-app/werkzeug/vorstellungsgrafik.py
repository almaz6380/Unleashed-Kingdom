#!/usr/bin/env python3
"""Vorstellungsgrafik fuer Google Play (1024 x 500) aus dem Dorf-Bild und dem Symbol.

    python3 werkzeug/vorstellungsgrafik.py [sprache]     (Vorgabe de; alle: python3 werkzeug/vorstellungsgrafik.py alle)
Ergebnis: store-assets/play/<sprache>/feature.png (Hintergrund aus store-assets/play/<sprache>/1-dorf.jpg)
"""
import os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HIER = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B, H = 1024, 500
# Zeile unter dem Namen je Sprache
# Arabisch, Hindi und Thai: die Schriften haben keinen Mittelpunkt, deshalb andere Trenner
ZEILE = {
    'de': 'Dorf bauen · Raubzüge · Feldschlachten', 'en': 'Build a village · Raids · Field battles',
    'es': 'Construye tu aldea · Saqueos · Batallas', 'fr': 'Bâtis ton village · Raids · Batailles',
    'it': 'Costruisci il villaggio · Razzie · Battaglie', 'pt': 'Construa sua vila · Saques · Batalhas',
    'nl': 'Bouw je dorp · Plundertochten · Veldslagen', 'pl': 'Buduj wioskę · Najazdy · Bitwy',
    'sv': 'Bygg din by · Plundringar · Fältslag', 'tr': 'Köyünü kur · Yağmalar · Meydan savaşları',
    'ru': 'Строй деревню · Набеги · Сражения', 'uk': 'Будуй село · Набіги · Битви',
    'ar': 'ابنِ قريتك ، غارات ، معارك', 'hi': 'गाँव बनाओ | छापे | युद्ध', 'id': 'Bangun desa · Penyerbuan · Pertempuran',
    'vi': 'Xây làng · Đột kích · Trận chiến', 'th': 'สร้างหมู่บ้าน   บุกปล้น   สนามรบ', 'ja': '村づくり · 略奪 · 野戦',
    'ko': '마을 건설 · 약탈 · 전투', 'zh-Hans': '建设村庄 · 劫掠 · 野战', 'zh-Hant': '建設村莊 · 劫掠 · 野戰',
}
NOTO = '/usr/share/fonts/truetype/noto/'
SCHRIFT = {'ja': ('/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc', 2), 'zh-Hans': ('/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc', 0),
           'zh-Hant': ('/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc', 1), 'ko': ('/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc', 4),
           'th': (NOTO + 'NotoSansThai-Bold.ttf', 0), 'hi': (NOTO + 'NotoSansDevanagari-Bold.ttf', 0), 'ar': (NOTO + 'NotoNaskhArabic-Bold.ttf', 0)}


def mache(sprache):
  grund = Image.open(os.path.join(HIER, f'store-assets/play/{sprache}/1-dorf.jpg')).convert('RGB')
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
  z.text((52, 392), ZEILE[sprache], font=ImageFont.truetype(SCHRIFT.get(sprache, (fett, 0))[0], 24, index=SCHRIFT.get(sprache, (fett, 0))[1]),
         fill=(225, 215, 195), stroke_width=1, stroke_fill=(30, 20, 10))
  ziel = os.path.join(HIER, f'store-assets/play/{sprache}/feature.png')
  bild.save(ziel, optimize=True)
  print(ziel, bild.size, os.path.getsize(ziel) // 1024, 'KB')


for sp in (ZEILE if sys.argv[1:] == ['alle'] else sys.argv[1:] or ['de']):
    if os.path.exists(os.path.join(HIER, f'store-assets/play/{sp}/1-dorf.jpg')):
        mache(sp)
