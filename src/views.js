// Widoki: start, epoki, epoka (czytanie), twórcy, twórca, słuchaj/zgadnij, quizy.
var V = {};
function topbar(title, back) {
  return '<header class="top">' + (back ? '<a class="sq" href="' + back + '" aria-label="Wstecz">' + ic('back') + '</a>' : '<a class="brand" href="#/">' + ic('note') + 'Opus</a>') +
    (title ? '<h1 style="flex:1;font-size:22px">' + title + '</h1>' : '<span style="flex:1"></span>') +
    '<button class="sq" id="theme" aria-label="Motyw">' + ic(S.theme === 'dark' ? 'sun' : 'moon') + '</button></header>';
}
function tile(h, i, t, d) { return '<a class="tile" href="' + h + '">' + ic(i) + '<h3>' + t + '</h3><p>' + d + '</p></a>'; }
function eraCard(e) {
  return '<a class="bcard" href="#/epoka/' + e.id + '"><div class="ph">' + img(e.img) + '</div><div class="tx"><h3>' + esc(e.n) + '</h3><div class="k">' + esc(e.y) + ' · ' + e.osoby.length + ' twórców · ' + e.utwory.filter(function (u) { return u.n; }).length + ' nagrań</div></div></a>';
}
function personCard(o) {
  return '<a class="bcard" href="#/tworca/' + o.id + '"><div class="ph">' + img(o.img) + (o.pl ? '<span class="plf" title="Polski twórca">PL</span>' : '') + '</div><div class="tx"><h3>' + esc(o.n) + '</h3><div class="k">' + esc(o.y) + ' · ' + esc(o.e.n) + '</div></div></a>';
}
function trackRow(u, showEra) {
  return '<div class="track">' + playBtn(u) + '<div class="tt"><b>' + esc(u.t) + '</b><span>' + esc(u.autor) + ' · ' + esc(u.y) + (showEra ? ' · ' + esc(u.e.n) : '') + (u.n ? ' · ' + fmt(u.n.s) : '') + '</span></div>' + (known(u.id) ? '<span class="kn" title="Rozpoznany">' + ic('check') + '</span>' : '') + '</div>';
}

// ---------- START ----------
V.start = function () {
  var u = pick(NAGRANE), pct = Math.min(100, Math.round(100 * xpToday() / GOAL));
  return topbar() +
    '<section class="hero">' + img('p-chopin') + '<span class="cap">Fryderyk Chopin</span><div class="in"><h2>Historia muzyki do słuchania</h2>' +
    '<p>Od chorału gregoriańskiego po hip-hop: ' + ERAS.length + ' epok i gatunków, ' + OSOBY.length + ' twórców i ' + NAGRANE.length + ' nagrań, które można odsłuchać i zgadywać.</p>' +
    '<a class="btn primary" href="#/sluchaj">' + ic('headphones') + 'Zgadnij utwór</a></div></section>' +
    '<div class="stats"><div class="stat"><b>' + xpToday() + '/' + GOAL + '</b><span>XP dzisiaj</span><div class="bar"><i style="width:' + pct + '%"></i></div></div>' +
    '<div class="stat"><b>' + knownCount() + '/' + NAGRANE.length + '</b><span>rozpoznane utwory</span><div class="bar"><i style="width:' + Math.round(100 * knownCount() / NAGRANE.length) + '%"></i></div></div>' +
    '<div class="stat"><b>' + streak() + '</b><span>' + (streak() === 1 ? 'dzień' : 'dni') + ' z rzędu</span></div></div>' +
    '<div class="tiles">' + tile('#/epoki', 'timeline', 'Epoki i gatunki', 'Czytanie: tło, cechy brzmienia, pojęcia, twórcy i nagrania.') + tile('#/tworcy', 'user', 'Twórcy', OSOBY.length + ' kompozytorów i wykonawców, także polskich.') +
    tile('#/sluchaj', 'headphones', 'Słuchaj i zgaduj', 'Fragment nagrania – odgadnij tytuł, autora lub epokę.') + tile('#/quizy', 'quiz', 'Quizy', QZ_TYPES.length + ' rodzajów pytań, w tym tylko o muzyce polskiej.') + tile('#/top500', 'star', 'Top 500 Rolling Stone', 'Najlepsze utwory wszech czasów według magazynu – w podziale na dekady.') + '</div>' +
    '<div class="fact">' + ic('note') + '<div><b>Utwór na dziś:</b> ' + esc(u.t) + ' – ' + esc(u.autor) + '<div class="muted" style="font-size:15px;margin:4px 0 8px">' + esc(u.c) + '</div>' + playBtn(u, 'Posłuchaj') + '</div></div>' +
    '<div class="sec-h"><h2>Epoki</h2><a href="#/epoki">Wszystkie →</a></div><div class="grid">' + ERAS.slice(0, 4).map(eraCard).join('') + '</div>' +
    '<p class="foot">Źródła: podręcznik „Understanding Music: Past and Present” (N.A. Clark i in., University of North Georgia Press, CC BY-SA 4.0) i polska Wikipedia. Nagrania i ilustracje: Wikimedia Commons – autorzy i licencje przy każdym pliku.</p>';
};

// ---------- EPOKI ----------
V.epoki = function () {
  var parts = [['dawna', 'Muzyka dawna'], ['klasyczna', 'Od baroku do romantyzmu'], ['xx', 'XX i XXI wiek'], ['popularna', 'Muzyka popularna'], ['polska', 'Polska tradycja']];
  return topbar('Epoki i gatunki') + '<p class="lead">Wybierz epokę lub gatunek: przeczytasz o nim, posłuchasz nagrań i sprawdzisz się w quizie.</p>' +
    '<a class="acard wide" href="#/top500"><div class="tx"><h3>' + ic('star') + ' 500 najlepszych utworów według „Rolling Stone”</h3><p>Ranking z 2021 roku w podziale na dekady – od bluesa Roberta Johnsona po k-pop.</p></div></a>' + '<a class="acard wide" href="#/epoka/podstawy"><div class="tx"><h3>' + ic('book') + ' ' + esc(PODSTAWY.n) + '</h3><p>' + esc(PODSTAWY.lead) + '</p></div></a>' +
    parts.map(function (p) { var l = ERAS.filter(function (e) { return e.g === p[0]; }); return l.length ? '<div class="sec-h"><h2>' + p[1] + '</h2></div><div class="grid">' + l.map(eraCard).join('') + '</div>' : ''; }).join('');
};
V.epoka = function (id) {
  var e = id === 'podstawy' ? PODSTAWY : ERA[id]; if (!e) return V.epoki();
  var body = '<article class="article">' + (e.img ? '<div class="cover">' + img(e.img) + '</div><div class="credit">' + credit(e.img) + '</div>' : '') +
    '<h1>' + esc(e.n) + '</h1>' + (e.y ? '<div class="en">' + esc(e.y) + '</div>' : '') + '<p class="lead">' + esc(e.lead) + '</p>';
  if (e.cechy) body += '<div class="box idea"><h3>' + ic('headphones') + 'Jak rozpoznać na słuch</h3><ul>' + e.cechy.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></div>';
  if (e.utwory && e.utwory.some(function (u) { return u.n; })) body += '<h2>Posłuchaj</h2><div class="tracks">' + e.utwory.filter(function (u) { return u.n; }).map(function (u) { return trackRow(u); }).join('') + '</div><div class="playbar"><i id="pbar"></i></div>';
  body += e.sek.map(function (s) {
    return '<h2>' + esc(s.h) + '</h2>' + (s.p || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + (s.li ? '<ul>' + s.li.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' : '') + (s.tip ? '<div class="tip"><b>Warto wiedzieć:</b> ' + esc(s.tip) + '</div>' : '');
  }).join('');
  if (e.terms) body += '<h2>Pojęcia</h2><dl class="terms">' + e.terms.map(function (t) { return '<div><dt>' + esc(t[0]) + '</dt><dd>' + esc(t[1]) + '</dd></div>'; }).join('') + '</dl>';
  if (e.osoby && e.osoby.length) body += '<h2>Twórcy</h2><div class="grid small">' + e.osoby.map(personCard).join('') + '</div>';
  body += '<div class="sources"><h3>Źródło</h3><span class="muted">' + esc(e.zr) + (e.zr.indexOf('Understanding') >= 0 ? ' – N.A. Clark, T. Heflin, J. Kluball, E. Kramer, University of North Georgia Press, CC BY-SA 4.0; opracowanie i tłumaczenie własne' : '') + '</span></div>' +
    '<div class="nav2 done"><button class="btn ' + (S.read[e.id] ? '' : 'primary') + '" id="rd">' + ic('check') + (S.read[e.id] ? 'Przeczytane' : 'Oznacz jako przeczytane') + '</button>' + (ERA[e.id] ? '<a class="btn" href="#/quiz/mix/' + e.id + '">' + ic('quiz') + 'Quiz z tej epoki</a>' : '') + '</div></article>';
  return topbar('', '#/epoki') + body;
};
V.epoka.after = function (id) {
  var b = $('#rd'); if (!b) return;
  b.onclick = function () { S.read[id] = !S.read[id]; save(); b.className = 'btn ' + (S.read[id] ? '' : 'primary'); b.innerHTML = ic('check') + (S.read[id] ? 'Przeczytane' : 'Oznacz jako przeczytane'); };
};

// ---------- TWÓRCY ----------
var tF = { g: 'all', q: '' };
V.tworcy = function () {
  return topbar('Twórcy') + '<p class="lead">Kompozytorzy, wykonawcy i zespoły – od Hildegardy z Bingen po Nirvanę.</p>' +
    '<div class="searchrow"><label class="search">' + ic('search') + '<input id="q" type="search" placeholder="Szukaj twórcy, kraju lub dzieła…" value="' + esc(tF.q) + '"></label></div>' +
    '<div class="pills">' + GRUPY.map(function (g) { return '<button class="pill' + (tF.g === g.id ? ' on' : '') + '" data-g="' + g.id + '">' + g.n + '</button>'; }).join('') + '</div>' +
    '<div class="count" id="cnt"></div><div class="grid" id="list"></div>';
};
V.tworcy.after = function () {
  function draw() {
    var q = norm(tF.q);
    var l = OSOBY.filter(function (o) { return inGroup(o, tF.g) && (!q || norm(o.n + ' ' + o.k + ' ' + o.e.n + ' ' + (o.w || []).join(' ')).indexOf(q) >= 0); }).sort(function (a, b) { return (a.rok || 9999) - (b.rok || 9999); });
    $('#list').innerHTML = l.map(personCard).join('') || '<p class="muted">Brak wyników.</p>';
    $('#cnt').textContent = l.length + ' ' + (l.length === 1 ? 'twórca' : l.length % 10 >= 2 && l.length % 10 <= 4 && (l.length % 100 < 10 || l.length % 100 > 20) ? 'twórców' : 'twórców') + ' · od najdawniejszych';
  }
  $('#q').oninput = function () { tF.q = this.value; draw(); };
  $$('.pill').forEach(function (b) { b.onclick = function () { tF.g = b.dataset.g; $$('.pill').forEach(function (x) { x.classList.toggle('on', x === b); }); draw(); }; });
  draw();
};
V.tworca = function (id) {
  var o = OSOBA[id]; if (!o) return V.tworcy();
  var tr = UTWORY.filter(function (u) { return u.a === o.id && u.n; });
  var wiki = (WIKI_TYTUL[o.id] || o.n);
  return topbar('', '#/tworcy') + '<div class="breed"><div class="gal"><div class="main">' + img(o.img) + '</div><div class="credit">' + credit(o.img) + '</div></div>' +
    '<div><h1>' + esc(o.n) + '</h1><div class="en">' + esc(o.y) + (o.pl ? ' · polski twórca' : '') + '</div>' +
    '<dl class="facts"><div><dt>Kraj</dt><dd>' + esc(o.k) + '</dd></div><div><dt>Epoka / nurt</dt><dd><a href="#/epoka/' + o.e.id + '">' + esc(o.e.n) + '</a></dd></div></dl>' +
    '<div class="box"><p>' + esc(o.d) + '</p></div>' +
    (o.w && o.w.length ? '<div class="box"><h3>' + ic('book') + 'Najważniejsze dzieła</h3><ul>' + o.w.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul></div>' : '') +
    (tr.length ? '<div class="box idea"><h3>' + ic('headphones') + 'Posłuchaj</h3><div class="tracks">' + tr.map(function (u) { return trackRow(u); }).join('') + '</div><div class="playbar"><i id="pbar"></i></div>' + tr.map(function (u) { return '<div class="credit">' + audioCredit(u) + '</div>'; }).join('') + '</div>' : '') +
    '<p>' + wikiLink(wiki, 'Więcej: Wikipedia – ' + esc(wiki)) + '</p></div></div>';
};

// ---------- PYTANIE (wspólne) ----------
function questionHTML(q) {
  var h = '<div class="qtitle">' + esc(q.title) + '</div><div class="qprompt">' + q.prompt + '</div>';
  if (q.audio) h += '<div class="listen"><button class="bigplay" id="qplay" data-play="' + q.audio.id + '"><span class="pi">' + ic('play') + '</span></button><div class="lt"><b>Fragment nagrania</b><span>około ' + q.audio.len + ' s · możesz odtworzyć kilka razy</span><div class="playbar"><i id="pbar"></i></div></div></div>';
  if (q.img) h += '<div class="qimg small">' + img(q.img) + '</div>';
  if (q.kind === 'choice') h += '<div class="opts' + (q.opts.every(function (o) { return o.l.length < 30; }) ? ' g2' : '') + (q.small ? ' small' : '') + '">' + q.opts.map(function (o, i) { return '<button class="opt" data-i="' + i + '"><span class="l">' + 'ABCD'[i] + '</span>' + esc(o.l) + '</button>'; }).join('') + '</div>';
  if (q.kind === 'tf') h += '<div class="tf"><button class="opt" data-v="1">Prawda</button><button class="opt" data-v="0">Fałsz</button></div>';
  if (q.kind === 'order') h += '<div class="order">' + q.items.map(function (o) { return '<button class="ord" data-o="' + o.id + '">' + img(o.img, 'oi') + '<span><b>' + esc(o.n) + '</b><small>' + esc(o.e.n) + '</small></span><i class="num"></i></button>'; }).join('') + '</div>';
  return h + '<div id="rev"></div>';
}
function revealHTML(q, good) {
  var u = q.utwor, h = '<div class="reveal ' + (good ? 'good' : 'bad') + '"><div class="verdict">' + ic(good ? 'check' : 'x') + (good ? pick(['Brawo!', 'Dobrze!', 'Świetnie!', 'Tak jest!']) : 'Niestety nie') + '</div>';
  if (u) {
    h += '<div style="margin-top:6px">' + utworLine(u) + '</div><div class="muted" style="margin-top:4px">' + esc(u.d) + '</div>';
    if (u.c) h += '<div class="ciek"><b>Ciekawostka:</b> ' + esc(u.c) + '</div>';
    h += '<div class="more">' + playBtn(u, 'Posłuchaj od początku') + (u.o ? '<a href="#/tworca/' + u.o.id + '">' + esc(u.o.n) + ' →</a>' : '') + '<a href="#/epoka/' + u.e.id + '">' + esc(u.e.n) + ' →</a></div><div class="credit">' + audioCredit(u) + '</div>';
  }
  if (q.explain) h += '<div style="margin-top:8px">' + q.explain + '</div>';
  if (q.osoba) h += '<div class="more"><a href="#/tworca/' + q.osoba.id + '">Karta twórcy →</a></div>';
  if (q.era) h += '<div class="more"><a href="#/epoka/' + q.era.id + '">Czytaj: ' + esc(q.era.n) + ' →</a></div>';
  return h + '</div>';
}
function bindQuestion(q, done) {
  var answered = false;
  function finish(good) {
    if (answered) return; answered = true;
    if (good) addXP(1);
    if (q.utwor) mark(q.utwor.id, good);
    $('#rev').innerHTML = revealHTML(q, good);
    updPlayers(); done(good);
  }
  if (q.audio) {
    $('#qplay').onclick = function () { if (P.id === q.audio.id && !P.a.paused) stopAudio(); else play(q.audio.id, q.audio.from, q.audio.len); };
    play(q.audio.id, q.audio.from, q.audio.len);
  }
  if (q.kind === 'choice') $$('.opt').forEach(function (b) {
    b.onclick = function () {
      var o = q.opts[+b.dataset.i];
      $$('.opt').forEach(function (x) { x.disabled = true; if (q.opts[+x.dataset.i].ok) x.classList.add('ok'); });
      if (!o.ok) b.classList.add('bad');
      finish(o.ok);
    };
  });
  if (q.kind === 'tf') $$('.opt').forEach(function (b) {
    b.onclick = function () {
      var good = (b.dataset.v === '1') === q.truth;
      $$('.opt').forEach(function (x) { x.disabled = true; if ((x.dataset.v === '1') === q.truth) x.classList.add('ok'); });
      if (!good) b.classList.add('bad'); finish(good);
    };
  });
  if (q.kind === 'order') {
    var seq = [];
    $$('.ord').forEach(function (b) {
      b.onclick = function () {
        if (answered || seq.indexOf(b.dataset.o) >= 0) return;
        seq.push(b.dataset.o); $('.num', b).textContent = seq.length; b.classList.add('sel');
        if (seq.length === q.items.length) {
          var good = seq.every(function (id, i) { return q.answer[i].id === id; });
          $$('.ord').forEach(function (x) { var pos = q.answer.map(function (o) { return o.id; }).indexOf(x.dataset.o); x.classList.add(seq[pos] === x.dataset.o ? 'okk' : 'badd'); });
          q.explain = 'Kolejność: ' + q.answer.map(function (o) { return '<b>' + esc(o.n) + '</b> (' + esc(o.y) + ')'; }).join(' → ');
          finish(good);
        }
      };
    });
  }
}

// ---------- SŁUCHAJ I ZGADUJ ----------
var gs = { run: 0, mode: 'utwor', pl: false };
V.sluchaj = function () {
  var modes = [['utwor', 'Tytuł'], ['kompozytor', 'Autor'], ['epoka-sluch', 'Epoka']];
  return topbar('Słuchaj i zgaduj') + '<div class="qwrap"><div class="pills">' + modes.map(function (m) { return '<button class="pill' + (gs.mode === m[0] ? ' on' : '') + '" data-m="' + m[0] + '">' + m[1] + '</button>'; }).join('') +
    '<button class="pill' + (gs.pl ? ' on' : '') + '" id="plonly">Tylko polskie</button></div>' +
    '<div class="qhead"><div class="streakbox">' + ic('flame') + 'Seria: <span id="run">' + gs.run + '</span></div><span style="flex:1"></span><span class="n">Rekord: <span id="best">' + (S.best || 0) + '</span></span></div><div id="q"></div>' +
    '<div class="sec-h" style="margin-top:34px"><h2>Biblioteka nagrań</h2></div><p class="muted">Wszystkie nagrania w kolejności epok – do odsłuchu na lekcji.</p><div class="tracks" id="lib">' +
    ERAS.map(function (e) { var l = e.utwory.filter(function (u) { return u.n; }); return l.length ? '<h3 class="libh">' + esc(e.n) + '</h3>' + l.map(function (u) { return trackRow(u); }).join('') : ''; }).join('') + '</div></div>';
};
V.sluchaj.after = function () {
  function one() {
    var q = GEN[gs.mode](gs.pl); q.type = gs.mode;
    $('#q').innerHTML = questionHTML(q);
    bindQuestion(q, function (good) {
      gs.run = good ? gs.run + 1 : 0;
      if (gs.run > (S.best || 0)) { S.best = gs.run; save(); }
      $('#run').textContent = gs.run; $('#best').textContent = S.best || 0;
      $('#rev').insertAdjacentHTML('beforeend', '<button class="btn primary wide next" id="nx">Następny utwór ' + ic('next') + '</button>');
      $('#nx').onclick = function () { stopAudio(); one(); $('#q').scrollIntoView({ block: 'start' }); };
    });
  }
  $$('.pill[data-m]').forEach(function (b) { b.onclick = function () { gs.mode = b.dataset.m; $$('.pill[data-m]').forEach(function (x) { x.classList.toggle('on', x === b); }); stopAudio(); one(); }; });
  $('#plonly').onclick = function () { gs.pl = !gs.pl; this.classList.toggle('on', gs.pl); stopAudio(); one(); };
  one();
};

// ---------- QUIZY ----------
V.quizy = function () {
  return topbar('Quizy') + '<p class="lead">Rundy po 10 pytań. Aplikacja sama sprawdza odpowiedzi – za każdą dobrą dostajesz 1 XP. Quizy ze słuchaniem wymagają internetu.</p>' +
    '<div class="tiles">' + QZ_TYPES.map(function (t) { return tile('#/quiz/' + t.id, t.ic, t.n, t.d); }).join('') + '</div>';
};
// quiz/typ[/epoka] – przy podanej epoce pytania dotyczą tylko jej
V.quiz = function (arg) {
  var p = String(arg || '').split('/'), t = QZ_TYPES.filter(function (x) { return x.id === p[0]; })[0]; if (!t) return V.quizy();
  var e = ERA[p[1]];
  return topbar(e ? 'Quiz: ' + esc(e.n) : t.n, e ? '#/epoka/' + e.id : '#/quizy') + '<div class="qwrap"><div class="qhead"><div class="bar"><i id="pr" style="width:0"></i></div><span class="n" id="qn"></span></div><div id="q"></div></div>';
};
function eraQuestion(e) {
  // pytania o jedną epokę: nagrania z niej, jej twórcy, pojęcia i cechy
  var tries = 0, q;
  do {
    var r = Math.random(), tr = e.utwory.filter(function (u) { return u.n && u.n.s >= 25; });
    if (r < .35 && tr.length) { var u = pick(tr); q = { kind: 'choice', title: 'Jaki to utwór?', prompt: 'Posłuchaj fragmentu. Co to za utwór?', audio: { id: u.id, from: clipStart(u), len: 25 }, utwor: u, opts: opts(u.t, others(u, NAGRANE, function (x) { return x.t; }, 3, true)) }; }
    else if (r < .6 && e.terms.length) { var t = pick(e.terms); q = { kind: 'choice', title: 'Pojęcia', prompt: 'Jak nazywa się:<span class="def">' + esc(t[1]) + '</span>', opts: opts(t[0], others({ t: t[0], e: e }, TERMS, function (x) { return x.t; }, 3, true)), explain: '<b>' + esc(t[0]) + '</b> – ' + esc(t[1]) }; }
    else if (r < .8 && e.osoby.length) { var o = pick(e.osoby.filter(function (x) { return x.w && x.w.length; })); if (o) { var w = pick(o.w); q = { kind: 'choice', title: 'Czyje to dzieło?', prompt: 'Kto jest autorem: <b>„' + esc(w) + '”</b>?', opts: opts(o.n, others(o, OSOBY.filter(function (x) { return x !== o; }), function (x) { return x.n; }, 3, true)), osoba: o }; } }
    else { var qs = PYTANIA.filter(function (x) { return x.era === e.id; }); if (qs.length) { var x = pick(qs); q = { kind: 'choice', small: x.a.length > 40, title: 'Wiedza', prompt: esc(x.q), opts: opts(x.a, shuffle(x.z).slice(0, 3)) }; } }
  } while (!q && ++tries < 10);
  return q || GEN.cecha();
}
V.quiz.after = function (arg) {
  var p = String(arg || '').split('/'), type = p[0], e = ERA[p[1]];
  var round = { i: 0, n: 10, good: 0 };
  function one() {
    if (round.i >= round.n) return end();
    stopAudio();
    var q = e ? eraQuestion(e) : makeQuestion(type);
    $('#qn').textContent = (round.i + 1) + '/' + round.n; $('#pr').style.width = (100 * round.i / round.n) + '%';
    $('#q').innerHTML = questionHTML(q);
    bindQuestion(q, function (good) {
      if (good) round.good++; round.i++;
      $('#pr').style.width = (100 * round.i / round.n) + '%';
      $('#rev').insertAdjacentHTML('beforeend', '<button class="btn primary wide next" id="nx">' + (round.i >= round.n ? 'Wynik' : 'Dalej') + ic('next') + '</button>');
      $('#nx').onclick = function () { one(); window.scrollTo(0, 0); };
    });
  }
  function end() {
    stopAudio();
    var r = round.good / round.n;
    $('#q').innerHTML = '<div class="result"><div class="big">' + round.good + '/' + round.n + '</div><h2 style="margin-top:10px">' +
      (r === 1 ? 'Komplet! Brawo, meloman!' : r >= .7 ? 'Bardzo dobrze!' : r >= .4 ? 'Nieźle – jeszcze jedna runda?' : 'Na początek wystarczy. Zajrzyj do epok i posłuchaj nagrań.') + '</h2>' +
      '<p>Dzisiaj: ' + xpToday() + ' XP (cel: ' + GOAL + ')</p><div class="btns"><button class="btn primary" id="again">' + ic('shuffle') + 'Jeszcze raz</button><a class="btn" href="#/quizy">Inne quizy</a></div></div>';
    $('#again').onclick = function () { V.quiz.after(arg); };
  }
  one();
};
