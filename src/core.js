// Rdzeń: indeksy danych, stan (localStorage), odtwarzacz, pomocnicze.
var IMG_BASE = typeof IMG_BASE_OVERRIDE !== 'undefined' ? IMG_BASE_OVERRIDE : 'img/';
var GOAL = 30;
var GRUPY = [
  { id: 'all', n: 'Wszystkie' },
  { id: 'dawna', n: 'Muzyka dawna' },
  { id: 'klasyczna', n: 'Barok – romantyzm' },
  { id: 'xx', n: 'XX i XXI wiek' },
  { id: 'popularna', n: 'Muzyka popularna' },
  { id: 'pl', n: 'Polska' }
];

// --- indeksy ---
var ERA = {}; ERAS.forEach(function (e, i) { e.i = i; ERA[e.id] = e; e.osoby = []; e.utwory = []; });
var OSOBA = {}; OSOBY.forEach(function (o) {
  OSOBA[o.id] = o; o.e = ERA[o.era]; o.e.osoby.push(o);
  var m = String(o.y).match(/\d{4}/); o.rok = m ? +m[0] : null;
  o.img = LIC['p-' + o.id] ? 'p-' + o.id : null;
});
var UTWOR = {}; UTWORY.forEach(function (u) {
  UTWOR[u.id] = u; u.e = ERA[u.era]; u.e.utwory.push(u);
  u.o = u.a ? OSOBA[u.a] : null; u.autor = u.o ? u.o.n : u.au;
  u.n = NAGR[u.id] || null;
  u.pl = (u.o && u.o.pl) || ['bogurodzica', 'dabrowski'].indexOf(u.id) >= 0;
});
var NAGRANE = UTWORY.filter(function (u) { return u.n && u.n.s >= 25; });
var TERMS = []; ERAS.forEach(function (e) { e.terms.forEach(function (t) { TERMS.push({ t: t[0], d: t[1], e: e }); }); });
var CECHY = []; ERAS.forEach(function (e) { e.cechy.forEach(function (c) { CECHY.push({ t: c, e: e }); }); });
function inGroup(x, g) { var e = x.e || x; return g === 'all' || (g === 'pl' ? !!x.pl : e.g === g); }

// --- stan ---
var S = (function () {
  var d = { xp: {}, ok: {}, read: {}, theme: 'light', best: 0 };
  try { var s = JSON.parse(localStorage.getItem('opus_v1')); if (s) for (var k in s) d[k] = s[k]; } catch (e) {}
  return d;
})();
function save() { try { localStorage.setItem('opus_v1', JSON.stringify(S)); } catch (e) {} }
function dayKey(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function today() { return dayKey(new Date()); }
function xpToday() { return S.xp[today()] || 0; }
function addXP(n) { S.xp[today()] = xpToday() + n; save(); }
function streak() { var n = 0, d = new Date(); if (!S.xp[today()]) d.setDate(d.getDate() - 1); while (S.xp[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }
function mark(id, good) { if (!id) return; S.ok[id] = good ? Math.min(3, (S.ok[id] || 0) + 1) : 0; save(); }
function known(id) { return (S.ok[id] || 0) > 0; }
function knownCount() { return NAGRANE.filter(function (u) { return known(u.id); }).length; }

// --- pomocnicze ---
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l'); }
function src(k) { return IMG_BASE + k + '.jpg'; }
function img(k, cls, extra) { return k ? '<img class="' + (cls || '') + '" src="' + src(k) + '" alt="" loading="lazy"' + (extra || '') + '>' : '<div class="noimg ' + (cls || '') + '">' + ic('note') + '</div>'; }
function credit(k) {
  var m = LIC[k]; if (!m) return '';
  return 'Il. ' + esc(m.au || 'Wikimedia Commons') + ' · ' + esc(m.lic) + ' · <a href="https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(m.f.replace(/ /g, '_')) + '" target="_blank" rel="noopener">Wikimedia Commons</a>';
}
function audioCredit(u) {
  var n = u.n; if (!n) return '';
  return 'Nagranie: ' + esc(n.au || 'Wikimedia Commons') + ' · ' + esc(n.lic) + ' · <a href="https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(n.f.replace(/ /g, '_')) + '" target="_blank" rel="noopener">Wikimedia Commons</a>';
}
function wikiLink(t, label) { return '<a class="src" href="https://pl.wikipedia.org/wiki/' + encodeURIComponent(t.replace(/ /g, '_')) + '" target="_blank" rel="noopener">' + ic('book') + (label || 'Wikipedia: ' + esc(t)) + '</a>'; }
function toast(t) {
  var el = document.createElement('div'); el.className = 'toast'; el.textContent = t; document.body.appendChild(el);
  setTimeout(function () { el.classList.add('on'); }, 10);
  setTimeout(function () { el.classList.remove('on'); setTimeout(function () { el.remove(); }, 300); }, 1800);
}
function fmt(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }

// --- odtwarzacz (jeden na całą aplikację) ---
var P = { a: new Audio(), id: null, stopAt: null, onstate: null };
P.a.preload = 'none';
P.a.addEventListener('timeupdate', function () {
  if (P.stopAt && P.a.currentTime >= P.stopAt) { P.a.pause(); P.stopAt = null; }
  updPlayers();
});
['play', 'pause', 'ended', 'waiting', 'playing'].forEach(function (ev) { P.a.addEventListener(ev, updPlayers); });
P.a.addEventListener('error', function () { if (P.id) toast('Nie udało się wczytać nagrania – sprawdź internet.'); });
// zagraj utwór: od sekundy `from`, opcjonalnie tylko `len` sekund (fragment do zgadywania)
function play(id, from, len) {
  var u = UTWOR[id]; if (!u || !u.n) return;
  if (P.id !== id) { P.a.src = u.n.u; P.id = id; }
  var go = function () { try { if (from != null) P.a.currentTime = from; } catch (e) {} P.stopAt = len ? (from || 0) + len : null; P.a.play().catch(function () {}); };
  if (P.a.readyState >= 1) go(); else P.a.addEventListener('loadedmetadata', go, { once: true }), P.a.load();
  updPlayers();
}
function toggle(id) { if (P.id === id && !P.a.paused) { P.a.pause(); } else if (P.id === id) { P.stopAt = null; P.a.play().catch(function () {}); } else play(id, 0); }
function stopAudio() { P.a.pause(); P.stopAt = null; }
// fragment do zgadywania: losowo w środkowej części nagrania
function clipStart(u) { var d = u.n.s; if (d < 50) return 0; return Math.round(d * (0.08 + Math.random() * 0.5)); }
function updPlayers() {
  $$('[data-play]').forEach(function (b) {
    var on = b.dataset.play === P.id && !P.a.paused;
    b.classList.toggle('on', on);
    var i = b.querySelector('.pi'); if (i) i.innerHTML = ic(on ? 'pause' : 'play');
  });
  var bar = $('#pbar'); if (bar && P.id) { var d = P.a.duration || (UTWOR[P.id].n.s); bar.style.width = (100 * P.a.currentTime / d) + '%'; }
}
function playBtn(u, label) {
  if (!u.n) return '';
  return '<button class="pbtn' + (label ? '' : ' solo') + '" data-play="' + u.id + '" aria-label="Odtwórz"><span class="pi">' + ic('play') + '</span>' + (label ? '<span>' + label + '</span>' : '') + '</button>';
}
