"""Shop-Pakete für App Store und Google Play (seit 15.12.).

Die Pakete stehen im Spiel in vikings/js/wirtschaft.js (SHOP). Namen und Beschreibungen kommen aus den
Übersetzungen des Spiels (vikings/sprachen/<code>.js), die Store-Sprachcodes aus store-assets/texte/<code>.json.
Apple erlaubt beim Kauf 30 Zeichen Name und 45 Zeichen Beschreibung, Google 55 und 200.
"""
import glob
import json
import os
import re
import subprocess

WURZEL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPIEL = os.path.join(os.path.dirname(WURZEL), 'vikings')


def shop():
    """{Produkt-ID: {art, inhalt, preis, dauerhaft}} aus wirtschaft.js (über Node, damit es nur eine Liste gibt)."""
    url = 'file://' + os.path.join(SPIEL, 'js', 'wirtschaft.js')
    aus = subprocess.run(['node', '--input-type=module', '-e', f'import {{ SHOP }} from {json.dumps(url)}; console.log(JSON.stringify(SHOP))'],
                         capture_output=True, text=True, check=True).stdout
    return json.loads(aus)


def woerterbuch(code):
    if code == 'de':
        return {}
    w = {}
    with open(os.path.join(SPIEL, 'sprachen', f'{code}.js'), encoding='utf-8') as f:
        for z in f:
            m = re.match(r'^(".*?(?<!\\)"):\s*(".*")\s*,\s*$', z.strip())
            if m:
                w[json.loads(m.group(1))] = json.loads(m.group(2))
    return w


def texte(code, s=None):
    """{Produkt-ID: (Name, Beschreibung)} für eine Sprache des Spiels; Name ≤ 30, Beschreibung ≤ 45 Zeichen."""
    s = s or shop()
    w = woerterbuch(code)
    T = lambda k: w.get(k, k)
    roh = {'gold': T('Gold'), 'holz': T('Holz'), 'lehm': T('Lehm'), 'eisen': T('Eisen')}
    aus = {}
    for pid, p in s.items():
        if p['art'] == 'gold':
            n = p['inhalt']['gold']
            name, text = f'{n} {roh["gold"]}', f'{T("Gold-Säcke")}: {n} {roh["gold"]}'
        elif p['art'] == 'kiste':
            summe = sum(p['inhalt'].values())
            name = f'{T("Rohstoff-Kisten")}: {summe}'
            text = ', '.join(f'{v} {roh[k]}' for k, v in p['inhalt'].items())
            if len(text) > 45:
                text = name
        else:
            name, text = T('3. Bauarbeiter'), T('Jeder Bauarbeiter baut ein Gebäude zur selben Zeit.')
            if len(text) > 45:
                text = T('3. Bauarbeiter, für immer')
        aus[pid] = (name[:30], text if len(text) <= 45 else text[:44].rstrip() + '…')
    return aus


def je_store(store):
    """{Store-Sprachcode: {Produkt-ID: (Name, Beschreibung)}}; store = 'appstore' oder 'play'."""
    s, aus = shop(), {}
    for pfad in sorted(glob.glob(os.path.join(WURZEL, 'store-assets', 'texte', '*.json'))):
        code = os.path.basename(pfad)[:-5]
        with open(pfad, encoding='utf-8') as f:
            codes = json.load(f)['storeCodes'][store]
        t = texte(code, s)
        for lc in codes:
            aus[lc] = t
    return aus


if __name__ == '__main__':
    for code in ('de', 'en', 'ja', 'ar', 'th'):
        print(code, texte(code))
