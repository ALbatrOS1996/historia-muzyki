# Dla wybranych nagrań (nagrania_wybor.json: klucz -> początek nazwy pliku z nagrania_kandydaci.json)
# pobiera z Commons: adres odtwarzania (mp3, w razie potrzeby transkodowany), długość, autora i licencję.
# Wynik: src/data/nagrania.js  (var NAGR = {klucz: {f, u, s, au, lic}})  – nagrania odtwarzane z serwerów Wikimedia.
import json, os, re, sys, time, urllib.request, urllib.parse
sys.stdout.reconfigure(encoding='utf-8')
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
UA = {'User-Agent': 'MuzykaEduApp/1.0 (educational, non-commercial)'}
def api(**p):
    p.update(format='json', formatversion=2)
    u = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(p)
    for i in range(8):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60))
        except Exception as e: print('  retry', e, flush=True); time.sleep(15 + 15 * i)
K = json.load(open(os.path.join(D, 'narzedzia', 'nagrania_kandydaci.json'), encoding='utf-8'))
W = json.load(open(os.path.join(D, 'narzedzia', 'nagrania_wybor.json'), encoding='utf-8'))
files = {}
for k, pref in W.items():
    hit = [f for f in K.get(k, []) if f.startswith(pref)]
    if not hit: print('BRAK dopasowania', k, pref); continue
    files[k] = 'File:' + hit[0]
out = {}
keys = list(files)
for i in range(0, len(keys), 25):
    ch = keys[i:i + 25]
    r = api(action='query', titles='|'.join(files[k] for k in ch), prop='videoinfo', viprop='url|size|derivatives|extmetadata|mime')
    norm = {n['from']: n['to'] for n in r['query'].get('normalized', [])}
    pages = {p['title']: p for p in r['query']['pages']}
    for k in ch:
        p = pages.get(norm.get(files[k], files[k]), {})
        if 'videoinfo' not in p: print('BRAK info', k); continue
        v = p['videoinfo'][0]; m = v.get('extmetadata', {})
        url = v['url'] if v.get('mime') == 'audio/mpeg' else None
        if not url:
            mp3 = [d for d in v.get('derivatives', []) if 'mpeg' in d.get('type', '')]
            url = mp3[0]['src'] if mp3 else None
        if not url: print('BRAK mp3', k); continue
        au = re.sub('<[^>]+>', '', m.get('Artist', {}).get('value', '')).strip()[:90]
        out[k] = {'f': p['title'][5:], 'u': url, 's': round(v.get('duration') or 0), 'au': au, 'lic': m.get('LicenseShortName', {}).get('value', '')}
        print(k, out[k]['s'], 's', out[k]['lic'], '|', au[:40], flush=True)
    time.sleep(3)
open(os.path.join(D, 'src', 'data', 'nagrania.js'), 'w', encoding='utf-8').write('// Nagrania z Wikimedia Commons (odtwarzane z serwerów Wikimedia). Generuje narzedzia/nagrania.py\nvar NAGR = ' + json.dumps(out, ensure_ascii=False, sort_keys=True, indent=0) + ';\n')
print('razem', len(out))
