# Pobiera z polskiej Wikipedii wstępy artykułów (osoby z osoby.json + hasła ogólne z argumentów)
# oraz nazwę zdjęcia głównego. Wynik: narzedzia/wiki.json {tytuł: {text, img, url}}. Hurtem po 20 (limit API dla wstępów).
import json, os, sys, time, urllib.request, urllib.parse
sys.stdout.reconfigure(encoding='utf-8')
D = os.path.dirname(os.path.abspath(__file__))
UA = {'User-Agent': 'MuzykaEduApp/1.0 (educational, non-commercial)'}
def api(**p):
    p.update(format='json', formatversion=2)
    u = 'https://pl.wikipedia.org/w/api.php?' + urllib.parse.urlencode(p)
    for i in range(8):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60))
        except Exception as e: print('  retry', e, flush=True); time.sleep(15 + 15 * i)
O = json.load(open(os.path.join(D, 'osoby.json'), encoding='utf-8'))
titles = list(O.values()) + sys.argv[1:]
outp = os.path.join(D, 'wiki.json')
out = json.load(open(outp, encoding='utf-8')) if os.path.exists(outp) else {}
todo = [t for t in titles if t not in out]
for i in range(0, len(todo), 20):
    ch = todo[i:i + 20]
    r = api(action='query', titles='|'.join(ch), prop='extracts|pageimages|info', exintro=1, explaintext=1, exlimit=20, piprop='name', pilimit=20, inprop='url', redirects=1)
    red = {x['from']: x['to'] for x in r['query'].get('redirects', []) + r['query'].get('normalized', [])}
    pages = {p['title']: p for p in r['query']['pages']}
    for t in ch:
        p = pages.get(red.get(t, red.get(red.get(t, ''), t)), {})
        if not p or 'missing' in p: print('BRAK', t); continue
        out[t] = {'text': p.get('extract', ''), 'img': p.get('pageimage'), 'url': p.get('fullurl'), 'title': p['title']}
    json.dump(out, open(outp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    time.sleep(3)
print('razem', len(out), 'bez zdjęcia:', [t for t in titles if t in out and not out[t]['img']])
