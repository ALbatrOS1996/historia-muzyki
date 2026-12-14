// Dział „Top 500” – ranking Rolling Stone (2021) z PDF-a w podziale na dekady + quizy na jego podstawie.
// Nagrania są chronione prawem autorskim, więc zamiast odtwarzacza jest link do wyszukiwania w YouTube.
var RS_RODZ = [
  ['hip', 'Hip-hop', /hip-hop|rap|g-funk|crunk|trap|electro \/ hip/i],
  ['swiat', 'Reggae i latino', /reggae|dancehall|dub|ska|reggaeton|salsa|tejano|cumbia|latin|samba|mpb|k-pop/i],
  ['soul', 'Soul, R&B i funk', /soul|motown|funk|r&b|rhythm and blues|gospel|new jack|stax|quiet storm/i],
  ['disco', 'Disco i elektronika', /disco|elektron|electro|house|techno|synth|hi-nrg|krautrock/i],
  ['ciezki', 'Punk, metal i grunge', /punk|metal|grunge|hard rock|noise|industrial|riot/i],
  ['folk', 'Folk i country', /folk|country|bluegrass|americana|singer-songwriter|honky/i],
  ['jazz', 'Jazz i blues', /jazz|blues|spoken word/i],
  ['rock', 'Rock', /rock|new wave|britpop|indie|beat|mod|garage|grunge|emo/i],
  ['pop', 'Pop', /pop|girl group|boys band|ballada|dance/i]
];
RS500.forEach(function (s) {
  s.dek = s.y < 1950 ? 'Lata 30. i 40.' : s.y >= 2000 ? 'Lata ' + (Math.floor(s.y / 10) * 10) + '.' : 'Lata ' + (Math.floor(s.y / 10) % 10) + '0.';
  var r = RS_RODZ.filter(function (x) { return x[2].test(s.g); })[0]; s.rodz = r ? r[0] : 'pop';
});
var RS_DEK = Object.keys(RS_DEKADY);
var RS_BY = {}; RS500.forEach(function (s) { RS_BY[s.m] = s; });
function rsYT(s) { return 'https://www.youtube.com/results?search_query=' + encodeURIComponent(s.a.split(' feat.')[0] + ' ' + s.t); }
function rsName(id) { for (var i = 0; i < RS_RODZ.length; i++) if (RS_RODZ[i][0] === id) return RS_RODZ[i][1]; return ''; }
function rsHeard(m) { return (S.rs || {})[m]; }
function rsToggle(m) { S.rs = S.rs || {}; if (S.rs[m]) delete S.rs[m]; else S.rs[m] = 1; save(); }

// ---------- widok ----------
var rsF = { dek: 'all', rodz: 'all', q: '', sort: 'rok', open: null };
V.top500 = function () {
  var heard = Object.keys(S.rs || {}).length;
  return topbar('Top 500 Rolling Stone') +
    '<p class="lead">500 najlepszych utworów wszech czasów według magazynu „Rolling Stone” (2021) – w podziale na dekady, z gatunkiem i krótkim uzasadnieniem, dlaczego utwór trafił na listę.</p>' +
    '<div class="box"><p>' + esc(RS_INTRO) + '</p><div class="stats" style="margin:12px 0 0"><div class="stat"><b>' + heard + '/500</b><span>przesłuchane przez Ciebie</span><div class="bar"><i style="width:' + (heard / 5) + '%"></i></div></div>' +
    '<a class="stat" href="#/quiz/rs-mix" style="display:block"><b>' + ic('quiz') + '</b><span>Quiz z listy</span></a><a class="stat" href="#/quiz/rs-wyzej" style="display:block"><b>' + ic('chart') + '</b><span>Co wyżej w rankingu?</span></a></div></div>' +
    '<div class="searchrow"><label class="search">' + ic('search') + '<input id="q" type="search" placeholder="Szukaj utworu, wykonawcy, gatunku…" value="' + esc(rsF.q) + '"></label></div>' +
    '<div class="pills" id="pdek"><button class="pill' + (rsF.dek === 'all' ? ' on' : '') + '" data-d="all">Wszystkie dekady</button>' + RS_DEK.map(function (d) { return '<button class="pill' + (rsF.dek === d ? ' on' : '') + '" data-d="' + d + '">' + d.replace('Lata ', '') + ' <small>' + RS500.filter(function (s) { return s.dek === d; }).length + '</small></button>'; }).join('') + '</div>' +
    '<div class="pills" id="prodz"><button class="pill' + (rsF.rodz === 'all' ? ' on' : '') + '" data-r="all">Wszystkie gatunki</button>' + RS_RODZ.map(function (r) { return '<button class="pill' + (rsF.rodz === r[0] ? ' on' : '') + '" data-r="' + r[0] + '">' + r[1] + '</button>'; }).join('') + '</div>' +
    '<div class="rsbar"><span class="count" id="cnt"></span><span style="flex:1"></span><button class="pill' + (rsF.sort === 'rok' ? ' on' : '') + '" data-s="rok">wg roku</button><button class="pill' + (rsF.sort === 'm' ? ' on' : '') + '" data-s="m">wg miejsca</button></div>' +
    '<div id="dekintro"></div><div class="rslist" id="list"></div>' +
    '<p class="foot">Źródło: „500 Greatest Songs of All Time”, Rolling Stone, wrzesień 2021. Gatunki i uzasadnienia: opracowanie własne (streszczenia opisów redakcji). ' + esc(RS_UWAGI.split('Gatunki nie')[0]) + '</p>';
};
function rsRow(s) {
  var o = rsF.open === s.m;
  return '<div class="rs' + (o ? ' open' : '') + (rsHeard(s.m) ? ' heard' : '') + '" data-m="' + s.m + '"><button class="rsh"><span class="rk">' + s.m + '</span><span class="rt"><b>' + esc(s.t) + '</b><small>' + esc(s.a) + ' · ' + s.y + '</small></span><span class="rg">' + esc(s.g) + '</span></button>' +
    (o ? '<div class="rsd"><p>' + esc(s.d) + '</p><div class="more"><a class="btn small" href="' + rsYT(s) + '" target="_blank" rel="noopener">' + ic('play') + 'Posłuchaj w YouTube</a><button class="btn small" data-h="' + s.m + '">' + ic('check') + (rsHeard(s.m) ? 'Przesłuchane' : 'Oznacz jako przesłuchane') + '</button></div></div>' : '') + '</div>';
}
V.top500.after = function () {
  function draw() {
    var q = norm(rsF.q);
    var l = RS500.filter(function (s) { return (rsF.dek === 'all' || s.dek === rsF.dek) && (rsF.rodz === 'all' || s.rodz === rsF.rodz) && (!q || norm(s.t + ' ' + s.a + ' ' + s.g + ' ' + s.y).indexOf(q) >= 0); });
    l.sort(rsF.sort === 'm' ? function (a, b) { return a.m - b.m; } : function (a, b) { return a.y - b.y || a.m - b.m; });
    $('#cnt').textContent = l.length + ' utworów';
    $('#dekintro').innerHTML = rsF.dek !== 'all' && RS_DEKADY[rsF.dek] ? '<div class="fact">' + ic('star') + '<div><b>' + esc(rsF.dek) + ':</b> ' + esc(RS_DEKADY[rsF.dek]) + '</div></div>' : '';
    $('#list').innerHTML = l.map(rsRow).join('') || '<p class="muted">Brak wyników.</p>';
  }
  $('#q').oninput = function () { rsF.q = this.value; draw(); };
  $$('#pdek .pill').forEach(function (b) { b.onclick = function () { rsF.dek = b.dataset.d; $$('#pdek .pill').forEach(function (x) { x.classList.toggle('on', x === b); }); draw(); }; });
  $$('#prodz .pill').forEach(function (b) { b.onclick = function () { rsF.rodz = b.dataset.r; $$('#prodz .pill').forEach(function (x) { x.classList.toggle('on', x === b); }); draw(); }; });
  $$('.rsbar .pill').forEach(function (b) { b.onclick = function () { rsF.sort = b.dataset.s; $$('.rsbar .pill').forEach(function (x) { x.classList.toggle('on', x === b); }); draw(); }; });
  $('#list').onclick = function (e) {
    var h = e.target.closest('[data-h]'); if (h) { rsToggle(+h.dataset.h); draw(); return; }
    var r = e.target.closest('.rsh'); if (!r) return;
    var m = +r.parentNode.dataset.m; rsF.open = rsF.open === m ? null : m; draw();
  };
  draw();
};

// ---------- quizy ----------
function rsOthers(s, label, n, near) {
  var pool = shuffle(RS500.filter(function (x) { return x !== s && (!near || near(x)); })).concat(shuffle(RS500));
  var seen = {}; seen[norm(label(s))] = 1; var out = [];
  for (var i = 0; i < pool.length && out.length < n; i++) { var l = label(pool[i]), k = norm(l); if (!seen[k]) { seen[k] = 1; out.push(l); } }
  return out;
}
function rsExplain(s) { return '<b>' + s.m + '. „' + esc(s.t) + '”</b> – ' + esc(s.a) + ' (' + s.y + ', ' + esc(s.g) + ')<br>' + esc(s.d) + '<div class="more"><a href="' + rsYT(s) + '" target="_blank" rel="noopener">Posłuchaj w YouTube →</a></div>'; }
GEN['rs-kto'] = function () {
  var s = pick(RS500);
  return { kind: 'choice', title: 'Top 500: kto to wykonuje?', prompt: 'Kto wykonuje utwór <b>„' + esc(s.t) + '”</b> (' + s.y + ')?', opts: opts(s.a, rsOthers(s, function (x) { return x.a; }, 3, function (x) { return x.dek === s.dek; })), explain: rsExplain(s) };
};
GEN['rs-dekada'] = function () {
  var s = pick(RS500);
  return { kind: 'choice', title: 'Top 500: z której dekady?', prompt: 'Z której dekady pochodzi <b>„' + esc(s.t) + '”</b> – ' + esc(s.a) + '?', opts: opts(s.dek, shuffle(RS_DEK.filter(function (d) { return d !== s.dek; })).slice(0, 3)), explain: rsExplain(s) };
};
GEN['rs-opis'] = function () {
  var s = pick(RS500.filter(function (x) { return x.d.indexOf(x.t) < 0; }));
  return { kind: 'choice', small: true, title: 'Top 500: po opisie', prompt: 'Który utwór opisano?<span class="def">' + esc(s.d) + '</span>', opts: opts('„' + s.t + '” – ' + s.a, rsOthers(s, function (x) { return '„' + x.t + '” – ' + x.a; }, 3, function (x) { return x.rodz === s.rodz; })), explain: rsExplain(s) };
};
GEN['rs-wyzej'] = function () {
  var a = pick(RS500), b; do { b = pick(RS500); } while (Math.abs(a.m - b.m) < 20);
  var top = a.m < b.m ? a : b, la = '„' + a.t + '” – ' + a.a, lb = '„' + b.t + '” – ' + b.a;
  return { kind: 'choice', title: 'Top 500: co wyżej?', prompt: 'Który utwór zajął <b>wyższe</b> miejsce w rankingu Rolling Stone?', opts: shuffle([{ l: la, ok: top === a }, { l: lb, ok: top === b }]), explain: '<b>' + a.m + '.</b> ' + esc(la) + '<br><b>' + b.m + '.</b> ' + esc(lb) };
};
GEN['rs-gatunek'] = function () {
  var s = pick(RS500);
  return { kind: 'choice', title: 'Top 500: jaki gatunek?', prompt: 'Do jakiej grupy gatunków należy <b>„' + esc(s.t) + '”</b> – ' + esc(s.a) + ' (' + s.y + ')?', opts: opts(rsName(s.rodz), shuffle(RS_RODZ.filter(function (r) { return r[0] !== s.rodz; })).slice(0, 3).map(function (r) { return r[1]; })), explain: rsExplain(s) };
};
GEN['rs-mix'] = function () { var t = pick(['rs-kto', 'rs-kto', 'rs-dekada', 'rs-opis', 'rs-opis', 'rs-wyzej', 'rs-gatunek']); var q = GEN[t](); q.type = t; return q; };
QZ_TYPES.splice(QZ_TYPES.length - 1, 0,
  { id: 'rs-mix', n: 'Top 500 Rolling Stone', d: 'Kto wykonuje, z której dekady, po opisie, gatunek.', ic: 'star' },
  { id: 'rs-wyzej', n: 'Co wyżej w rankingu?', d: 'Dwa utwory z listy – który zajął wyższe miejsce?', ic: 'chart' });
