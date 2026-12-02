# Portrety osób: zdjęcie główne artykułu pl.wikipedii (z wiki.json), a gdy brak – z en.wikipedii. Tylko pliki z Commons.
# Wynik: docs/img/p-<klucz>.jpg + src/data/licencje.js (LIC). Hurtem, z przerwami (Wikimedia ogranicza zapytania).
import json, os, sys, time, io, re, urllib.request, urllib.parse
from PIL import Image
sys.stdout.reconfigure(encoding='utf-8')
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
UA = {'User-Agent': 'MuzykaEduApp/1.0 (educational, non-commercial)'}
IMG = os.path.join(D, 'docs', 'img'); os.makedirs(IMG, exist_ok=True)
def get(url, js=True):
    for i in range(8):
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90).read()
            return json.loads(r) if js else r
        except Exception as e: print('  retry', e, flush=True); time.sleep(15 + 15 * i)
def api(host, **p):
    p.update(format='json', formatversion=2); return get('https://' + host + '/w/api.php?' + urllib.parse.urlencode(p))
O = json.load(open(os.path.join(D, 'narzedzia', 'osoby.json'), encoding='utf-8'))
W = json.load(open(os.path.join(D, 'narzedzia', 'wiki.json'), encoding='utf-8'))
licp = os.path.join(D, 'src', 'data', 'licencje.js')
LIC = json.loads(open(licp, encoding='utf-8').read().split('=', 1)[1].rstrip().rstrip(';')) if os.path.exists(licp) else {}
EX = json.load(open(os.path.join(D, 'narzedzia', 'dodatkowe.json'), encoding='utf-8')) if os.path.exists(os.path.join(D, 'narzedzia', 'dodatkowe.json')) else {}
files, brak = {}, []
for k, t in O.items():
    if 'p-' + k in LIC: continue
    im = W.get(t, {}).get('img')
    if im: files['p-' + k] = 'File:' + im
    else: brak.append(k)
if brak:  # en.wikipedia przez langlinks
    r = api('pl.wikipedia.org', action='query', titles='|'.join(O[k] for k in brak), prop='langlinks', lllang='en', lllimit='max', redirects=1)
    red = {x['from']: x['to'] for x in r['query'].get('redirects', []) + r['query'].get('normalized', [])}
    pg = {p['title']: p for p in r['query']['pages']}
    en = {k: pg.get(red.get(O[k], O[k]), {}).get('langlinks', [{}])[0].get('title') for k in brak}
    en = {k: v for k, v in en.items() if v}
    time.sleep(3)
    r = api('en.wikipedia.org', action='query', titles='|'.join(en.values()), prop='pageimages', piprop='name', pilimit=50, redirects=1)
    red = {x['from']: x['to'] for x in r['query'].get('redirects', []) + r['query'].get('normalized', [])}
    pg = {p['title']: p for p in r['query']['pages']}
    for k, t in en.items():
        im = pg.get(red.get(t, t), {}).get('pageimage')
        if im: files['p-' + k] = 'File:' + im
        else: print('bez portretu', k)
files.update({k: v for k, v in EX.items() if k not in LIC})
keys = list(files)
for i in range(0, len(keys), 40):
    ch = keys[i:i + 40]
    time.sleep(3)
    r = api('commons.wikimedia.org', action='query', titles='|'.join(files[k] for k in ch), prop='imageinfo', iiprop='url|extmetadata', iiurlwidth=500)
    norm = {n['from']: n['to'] for n in r['query'].get('normalized', [])}
    info = {p['title']: p for p in r['query']['pages']}
    for k in ch:
        p = info.get(norm.get(files[k], files[k]))
        if not p or 'imageinfo' not in p: print('nie na Commons', k, files[k]); continue
        ii = p['imageinfo'][0]; m = ii.get('extmetadata', {})
        raw = get(ii.get('thumburl') or ii['url'], js=False)
        if not raw: continue
        try: im = Image.open(io.BytesIO(raw)).convert('RGB')
        except Exception as e: print('zły plik', k, e); continue
        im.thumbnail((700, 700)); im.save(os.path.join(IMG, k + '.jpg'), quality=82)
        au = re.sub('<[^>]+>', '', m.get('Artist', {}).get('value', '')).strip()[:80]
        LIC[k] = {'f': p['title'][5:], 'au': au, 'lic': m.get('LicenseShortName', {}).get('value', ''), 'r': round(im.width / im.height, 3)}
        print('OK', k, LIC[k]['lic'], flush=True)
        time.sleep(2.5)
    open(licp, 'w', encoding='utf-8').write('// Ilustracje z Wikimedia Commons – autor i licencja (generuje narzedzia/portrety.py)\nvar LIC = ' + json.dumps(LIC, ensure_ascii=False, sort_keys=True) + ';\n')
print('razem', len(LIC))
