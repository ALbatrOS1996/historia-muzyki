# Szuka na Wikimedia Commons nagrań (pliki audio) dla haseł z nagrania_szukaj.json.
# Wynik: narzedzia/nagrania_kandydaci.json {klucz: [tytuły plików...]} – potem ręcznie wybieram w nagrania.json.
import json, os, sys, time, urllib.request, urllib.parse
sys.stdout.reconfigure(encoding='utf-8')
D = os.path.dirname(os.path.abspath(__file__))
UA = {'User-Agent': 'MuzykaEduApp/1.0 (educational, non-commercial)'}
def api(**p):
    p.update(format='json', formatversion=2)
    u = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(p)
    for i in range(8):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60))
        except Exception as e: print('  retry', e, flush=True); time.sleep(15 + 15 * i)
Q = json.load(open(os.path.join(D, 'nagrania_szukaj.json'), encoding='utf-8'))
outp = os.path.join(D, 'nagrania_kandydaci.json')
out = json.load(open(outp, encoding='utf-8')) if os.path.exists(outp) else {}
for k, q in Q.items():
    if k in out: continue
    r = api(action='query', list='search', srsearch=q + ' filetype:audio', srnamespace=6, srlimit=8)
    out[k] = [x['title'][5:] for x in r['query']['search']]
    print(k, '|', ' || '.join(out[k][:5]), flush=True)
    json.dump(out, open(outp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    time.sleep(2.5)
