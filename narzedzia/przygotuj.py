# Jednorazowe dopisanie: mapa tytułów Wikipedii (WIKI_TYTUL) do osoby.js i style odtwarzacza do style.css.
import json, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
o = json.load(open(os.path.join(D, 'narzedzia', 'osoby.json'), encoding='utf-8'))
w = json.load(open(os.path.join(D, 'narzedzia', 'wiki.json'), encoding='utf-8'))
m = {k: (w.get(t, {}).get('title') or t) for k, t in o.items()}
p = os.path.join(D, 'src', 'data', 'osoby.js'); s = open(p, encoding='utf-8').read()
if 'WIKI_TYTUL' not in s:
    open(p, 'a', encoding='utf-8').write('\n// Tytuły haseł polskiej Wikipedii dla twórców (link „Więcej”).\nvar WIKI_TYTUL = ' + json.dumps(m, ensure_ascii=False) + ';\n')
p = os.path.join(D, 'src', 'views.js'); s = open(p, encoding='utf-8').read()
s = s.replace("    $$('#rev [data-play]').forEach(function (b) { b.onclick = function () { toggle(b.dataset.play); }; });\n", "")
open(p, 'w', encoding='utf-8').write(s)
p = os.path.join(D, 'src', 'style.css'); s = open(p, encoding='utf-8').read()
s = s.replace("--accent: #c0612b; --accent-d: #9a4a1c; --accent-soft: #f6e3d4; --teal: #2f6b66; --teal-soft: #dcebe8;", "--accent: #8a2f3f; --accent-d: #6c2230; --accent-soft: #f3e1e2; --teal: #2d4f7c; --teal-soft: #e0e8f3;")
s = s.replace("--accent: #e08452; --accent-d: #f0a77c; --accent-soft: #3d281b; --teal: #7fbdb5; --teal-soft: #1f3331;", "--accent: #e0798a; --accent-d: #f0a3b0; --accent-soft: #3a2026; --teal: #8fb2e0; --teal-soft: #1c2738;")
if '/* odtwarzacz */' not in s:
    s += open(os.path.join(D, 'narzedzia', 'odtwarzacz.css'), encoding='utf-8').read()
open(p, 'w', encoding='utf-8').write(s)
print('ok')
