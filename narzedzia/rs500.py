# Z PDF-a „500 najlepszych utworów wszech czasów według Rolling Stone (2021) w podziale na dekady”
# (zrodla/rolling_stone_500.pdf) robi src/data/rs500.js: RS500 = [{m, t, a, y, g, d}], RS_INTRO, RS_DEKADY (wstępy dekad).
# Tabela jest czytana po pozycjach słów (kolumny wg nagłówka), bo wiersze przechodzą między stronami.
import json, os, re, sys
import pymupdf
sys.stdout.reconfigure(encoding='utf-8')
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
doc = pymupdf.open(os.path.join(D, 'zrodla', 'rolling_stone_500.pdf'))
HEAD = ('Miejsce', 'Utwór', 'Wykonawca', 'Rok', 'Gatunek', 'Dlaczego')

cut, rows, stop = None, [], False
for p in doc:
    W = sorted([w for w in p.get_text('words') if w[1] < p.rect.height - 40], key=lambda w: (round(w[1] / 2), w[0]))
    # każda tabela (dekada) ma własne szerokości kolumn: granice bierzemy z najbliższego nagłówka powyżej
    hdr = {}
    for w in W:
        if w[4] in HEAD: hdr.setdefault(round(w[1] / 2), {})[w[4]] = w[0]
    hdr = sorted((y, sorted(h.values())) for y, h in hdr.items() if len(h) == 6)
    cur = None
    for w in W:
        y = round(w[1] / 2)
        for hy, xs in hdr:
            if hy <= y: cut = [x - 4 for x in xs[1:]]
        if cut is None: continue
        if w[4] == 'Źródła': stop = True
        if stop: break
        col = sum(w[0] >= c for c in cut)
        if w[4] in HEAD + ('na', 'liście') and cur is None: continue
        if col == 0:
            if re.fullmatch(r'\d{1,3}', w[4]) and (cur is None or abs(w[1] - cur[6]) > 2):
                cur = [w[4], [], [], [], [], [], w[1]]; rows.append(cur)
            else: cur = None
            continue
        if cur is not None:
            if col == 3 and not re.fullmatch(r'\d{4}', w[4]): col = 2  # długa nazwa wykonawcy wchodzi w kolumnę roku
            if col == 5 and w[4] == '/': col = 4  # ukośnik na końcu wiersza gatunku
            cur[col].append((round(w[1] / 2), w[0], w[4]))
    if stop: break

def j(l):
    s = ' '.join(x[2] for x in sorted(l))
    return re.sub(r'(\w)- (\w)', r'\1-\2', s)  # łączniki przeniesione do nowej linii (hip-hop, doo-wop…)
out = []
for r in rows:
    o = {'m': int(r[0]), 't': j(r[1]), 'a': j(r[2]), 'y': int(j(r[3])), 'g': j(r[4]).replace(' / ', '/').replace('/', ' / '), 'd': j(r[5])}
    out.append(o)
assert sorted(o['m'] for o in out) == list(range(1, 501)), 'brakuje pozycji'

# wstęp i krótkie zapowiedzi dekad (zdanie „Najwyżej z tej dekady…”)
text = ''.join(p.get_text() for p in doc)
flat = re.sub(r'\s+', ' ', text)
intro = re.search(r'O rankingu (.*?) Dekada Liczba', flat).group(1)
dek = {}
for m in re.finditer(r'(Lata [^()]{2,12}?) \((\d+) utwor[yów]*\) (.*?) Miejsce Utwór', flat):
    dek[m.group(1).strip()] = re.sub(r' \d+ / \d+$', '', m.group(3).strip())
uwagi = re.search(r'Źródła i uwagi (.*?)$', flat).group(1).strip()
js = ('// Ranking „500 Greatest Songs of All Time” magazynu Rolling Stone (2021), z PDF-a z opracowaniem w podziale na dekady.\n'
      '// m: miejsce, t: tytuł, a: wykonawca, y: rok, g: gatunek (klasyfikacja autora opracowania), d: dlaczego na liście (streszczenie).\n'
      '// Generuje narzedzia/rs500.py\n'
      'var RS_INTRO = ' + json.dumps(intro, ensure_ascii=False) + ';\n'
      'var RS_DEKADY = ' + json.dumps(dek, ensure_ascii=False) + ';\n'
      'var RS_UWAGI = ' + json.dumps(uwagi, ensure_ascii=False) + ';\n'
      'var RS500 = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')).replace('},{', '},\n{') + ';\n')
open(os.path.join(D, 'src', 'data', 'rs500.js'), 'w', encoding='utf-8').write(js)
print(len(out), 'utworów; dekady:', list(dek))
