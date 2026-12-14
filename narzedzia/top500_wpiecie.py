# Jednorazowe wpięcie działu Top 500: kafelek na starcie, karta w Epokach, pliki w build.py, style.
import os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def edit(f, old, new):
    p = os.path.join(D, f); s = open(p, encoding='utf-8').read()
    if new in s: return
    assert old in s, (f, old[:40]); open(p, 'w', encoding='utf-8').write(s.replace(old, new, 1))
edit('src/views.js', "tile('#/quizy', 'quiz', 'Quizy', QZ_TYPES.length + ' rodzajów pytań, w tym tylko o muzyce polskiej.') + '</div>' +",
     "tile('#/quizy', 'quiz', 'Quizy', QZ_TYPES.length + ' rodzajów pytań, w tym tylko o muzyce polskiej.') + tile('#/top500', 'star', 'Top 500 Rolling Stone', 'Najlepsze utwory wszech czasów według magazynu – w podziale na dekady.') + '</div>' +")
edit('src/views.js', "'<a class=\"acard wide\" href=\"#/epoka/podstawy\">",
     "'<a class=\"acard wide\" href=\"#/top500\"><div class=\"tx\"><h3>' + ic('star') + ' 500 najlepszych utworów według „Rolling Stone”</h3><p>Ranking z 2021 roku w podziale na dekady – od bluesa Roberta Johnsona po k-pop.</p></div></a>' + '<a class=\"acard wide\" href=\"#/epoka/podstawy\">")
edit('build.py', "'data/pytania.js', 'icons.js', 'core.js', 'quiz.js', 'views.js', 'app.js']",
     "'data/pytania.js', 'data/rs500.js', 'icons.js', 'core.js', 'quiz.js', 'views.js', 'top500.js', 'app.js']")
edit('src/style.css', "padding: 7px 12px 5px; border-radius: 16px; min-width: 62px; }", "padding: 7px 8px 5px; border-radius: 16px; min-width: 54px; }")
css = '''
/* Top 500 */
.rsbar { display: flex; align-items: center; gap: 8px; margin: -4px 0 10px; }
.rsbar .count { margin: 0; }
.pill small { opacity: .6; font-weight: 600; }
.rslist { display: grid; gap: 6px; }
.rs { background: var(--surface); border-radius: 14px; box-shadow: var(--shadow); overflow: hidden; }
.rs.heard { box-shadow: inset 4px 0 0 var(--good), var(--shadow); }
.rsh { display: flex; align-items: center; gap: 12px; width: 100%; text-align: left; padding: 9px 12px; }
.rk { width: 42px; height: 42px; border-radius: 12px; background: var(--accent-soft); color: var(--accent-d); display: grid; place-items: center; font-weight: 900; font-size: 15px; flex: none; }
.rt { flex: 1; min-width: 0; display: flex; flex-direction: column; line-height: 1.3; }
.rt small { color: var(--muted); font-size: 13.5px; }
.rg { font-size: 12.5px; color: var(--teal); font-weight: 700; text-align: right; max-width: 34%; line-height: 1.25; }
@media (max-width: 520px) { .rg { display: none; } }
.rsd { padding: 0 14px 14px 66px; }
.rsd p { margin: 0 0 8px; }
.btn.small { height: 40px; padding: 0 14px; font-size: 14.5px; border-radius: 12px; }
.btn.small .ic { width: 17px; height: 17px; }
'''
p = os.path.join(D, 'src', 'style.css'); s = open(p, encoding='utf-8').read()
if '/* Top 500 */' not in s: open(p, 'a', encoding='utf-8').write(css)
print('ok')
