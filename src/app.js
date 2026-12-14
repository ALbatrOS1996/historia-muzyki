// Router i start aplikacji.
var NAV = [['#/', 'home', 'Start'], ['#/epoki', 'timeline', 'Epoki'], ['#/tworcy', 'user', 'Twórcy'], ['#/sluchaj', 'headphones', 'Słuchaj'], ['#/top500', 'star', 'Top 500'], ['#/quizy', 'quiz', 'Quizy']];
function route() {
  var p = location.hash.replace(/^#\/?/, '').split('/');
  var name = p[0] || 'start', arg = p.length > 1 ? decodeURIComponent(p.slice(1).join('/')) : null;
  if (!V[name]) name = 'start';
  stopAudio();
  document.documentElement.dataset.theme = S.theme;
  $('#app').innerHTML = V[name](arg);
  if (V[name].after) V[name].after(arg);
  var sect = { start: '#/', epoki: '#/epoki', epoka: '#/epoki', tworcy: '#/tworcy', tworca: '#/tworcy', sluchaj: '#/sluchaj', top500: '#/top500', quizy: '#/quizy', quiz: '#/quizy' }[name];
  $('#nav').innerHTML = NAV.map(function (n) { return '<a href="' + n[0] + '"' + (n[0] === sect ? ' class="on"' : '') + '>' + ic(n[1]) + n[2] + '</a>'; }).join('');
  var t = $('#theme'); if (t) t.onclick = function () { S.theme = S.theme === 'dark' ? 'light' : 'dark'; save(); route(); };
  updPlayers();
  window.scrollTo(0, 0);
}
// przyciski odtwarzania (poza głównym przyciskiem pytania): graj / pauza
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-play]'); if (!b || b.id === 'qplay') return;
  toggle(b.dataset.play);
});
window.addEventListener('hashchange', route);
route();
