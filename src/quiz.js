// Generatory pytań. Pytanie: { kind:'choice'|'tf'|'order', title, prompt, audio:{id,from,len}, opts:[{l,ok}], utwor, explain }.
// Aplikacja sama sprawdza odpowiedź; 1 dobra odpowiedź = 1 XP.
var QZ_TYPES = [
  { id: 'utwor', n: 'Jaki to utwór?', d: 'Posłuchaj fragmentu i wybierz tytuł.', ic: 'headphones', audio: true },
  { id: 'kompozytor', n: 'Kto to skomponował?', d: 'Posłuchaj – kto jest autorem?', ic: 'note', audio: true },
  { id: 'epoka-sluch', n: 'Jaka epoka?', d: 'Rozpoznaj epokę lub gatunek po brzmieniu.', ic: 'timeline', audio: true },
  { id: 'tworca', n: 'Twórcy i epoki', d: 'Do jakiej epoki lub gatunku należy twórca?', ic: 'user' },
  { id: 'dzielo', n: 'Czyje to dzieło?', d: 'Tytuł → kompozytor lub wykonawca.', ic: 'book' },
  { id: 'pojecie', n: 'Pojęcia', d: 'Definicja → termin i odwrotnie.', ic: 'quote' },
  { id: 'cecha', n: 'Cechy epok', d: 'Do której epoki pasuje opisana cecha?', ic: 'eye' },
  { id: 'chrono', n: 'Oś czasu', d: 'Ułóż twórców od najdawniejszego.', ic: 'clock' },
  { id: 'wiedza', n: 'Wiedza ogólna', d: 'Pytania z podręcznika i Wikipedii.', ic: 'star' },
  { id: 'pf', n: 'Prawda czy fałsz', d: 'Szybkie twierdzenia o muzyce.', ic: 'check' },
  { id: 'polska', n: 'Muzyka polska', d: 'Tylko polscy twórcy, utwory i tańce.', ic: 'flag' },
  { id: 'mix', n: 'Mieszanka', d: 'Wszystkie typy pytań na zmianę.', ic: 'shuffle' }
];

function opts(right, wrong) { return shuffle([{ l: right, ok: true }].concat(wrong.map(function (l) { return { l: l, ok: false }; }))); }
// dystraktory: najpierw z tej samej grupy epok (trudniej), potem z całości
function others(x, pool, label, n, near) {
  var seen = {}; seen[norm(label(x))] = 1; var out = [];
  var a = near ? shuffle(pool.filter(function (y) { return y.e && x.e && Math.abs(y.e.i - x.e.i) <= 1; })).concat(shuffle(pool)) : shuffle(pool);
  for (var i = 0; i < a.length && out.length < n; i++) { var l = label(a[i]); if (!l) continue; var k = norm(l); if (seen[k]) continue; seen[k] = 1; out.push(l); }
  return out;
}
function utworLine(u) { return '<b>' + esc(u.t) + '</b> · ' + esc(u.autor) + ' · ' + esc(u.y) + ' · <i>' + esc(u.e.n) + '</i>'; }
function scope(pl) { return pl ? NAGRANE.filter(function (u) { return u.pl; }) : NAGRANE; }

var GEN = {
  utwor: function (pl) {
    var pool = scope(pl); var u = pick(pool);
    return { kind: 'choice', title: 'Jaki to utwór?', prompt: 'Posłuchaj fragmentu. Co to za utwór?', audio: { id: u.id, from: clipStart(u), len: 25 }, utwor: u,
      opts: opts(u.t, others(u, pl ? pool.concat(NAGRANE) : NAGRANE, function (x) { return x.t; }, 3, true)) };
  },
  kompozytor: function (pl) {
    var pool = scope(pl).filter(function (u) { return u.o; }); var u = pick(pool);
    var ppl = OSOBY.filter(function (o) { return o.id !== u.o.id; }).map(function (o) { return { e: o.e, n: o.n }; });
    return { kind: 'choice', title: 'Kto to skomponował?', prompt: 'Posłuchaj fragmentu. Kto jest autorem?', audio: { id: u.id, from: clipStart(u), len: 25 }, utwor: u,
      opts: opts(u.o.n, others({ e: u.e, n: u.o.n }, ppl, function (x) { return x.n; }, 3, true)) };
  },
  'epoka-sluch': function (pl) {
    var u = pick(scope(pl));
    return { kind: 'choice', title: 'Jaka epoka?', prompt: 'Posłuchaj fragmentu. Z jakiej epoki lub jakiego gatunku jest ten utwór?', audio: { id: u.id, from: clipStart(u), len: 25 }, utwor: u,
      opts: opts(u.e.n, others(u.e, ERAS.filter(function (e) { return e !== u.e && e.id !== 'ludowa'; }), function (x) { return x.n; }, 3, true)) };
  },
  tworca: function (pl) {
    var pool = OSOBY.filter(function (o) { return !pl || o.pl; }); var o = pick(pool);
    return { kind: 'choice', title: 'Twórcy i epoki', prompt: 'Do jakiej epoki lub gatunku należy <b>' + esc(o.n) + '</b> (' + esc(o.y) + ')?', img: o.img,
      opts: opts(o.e.n, others(o.e, ERAS.filter(function (e) { return e !== o.e; }), function (x) { return x.n; }, 3, true)), explain: '<b>' + esc(o.n) + '</b> – ' + esc(o.d), osoba: o };
  },
  dzielo: function (pl) {
    var pool = OSOBY.filter(function (o) { return o.w && o.w.length && (!pl || o.pl); }); var o = pick(pool); var w = pick(o.w);
    return { kind: 'choice', title: 'Czyje to dzieło?', prompt: 'Kto jest autorem: <b>„' + esc(w) + '”</b>?',
      opts: opts(o.n, others(o, OSOBY.filter(function (x) { return x !== o && x.w && x.w.length; }), function (x) { return x.n; }, 3, true)), explain: '<b>' + esc(o.n) + '</b> (' + esc(o.y) + ') – ' + esc(o.d), osoba: o };
  },
  pojecie: function () {
    var t = pick(TERMS);
    if (Math.random() < .55) return { kind: 'choice', title: 'Pojęcia', prompt: 'Jak nazywa się:<span class="def">' + esc(t.d) + '</span>', opts: opts(t.t, others(t, TERMS, function (x) { return x.t; }, 3, true)), explain: '<b>' + esc(t.t) + '</b> – ' + esc(t.d) + ' (' + esc(t.e.n) + ')', era: t.e };
    return { kind: 'choice', small: true, title: 'Pojęcia', prompt: 'Co oznacza <b>„' + esc(t.t) + '”</b>?', opts: opts(t.d, others(t, TERMS, function (x) { return x.d; }, 3, true)), explain: '<b>' + esc(t.t) + '</b> – ' + esc(t.d), era: t.e };
  },
  cecha: function () {
    var c = pick(CECHY);
    return { kind: 'choice', title: 'Cechy epok', prompt: 'Do której epoki lub gatunku pasuje cecha?<span class="def">' + esc(c.t) + '</span>',
      opts: opts(c.e.n, others(c.e, ERAS.filter(function (e) { return e !== c.e; }), function (x) { return x.n; }, 3, true)), explain: 'To cecha: <b>' + esc(c.e.n) + '</b> (' + esc(c.e.y) + ').', era: c.e };
  },
  chrono: function (pl) {
    var pool = shuffle(OSOBY.filter(function (o) { return o.rok && (!pl || o.pl); })), items = [];
    pool.forEach(function (o) { if (items.length < 4 && items.every(function (x) { return Math.abs(x.rok - o.rok) >= 15; })) items.push(o); });
    return { kind: 'order', title: 'Oś czasu', prompt: 'Dotknij twórców w kolejności od <b>najdawniejszego</b> (wg roku urodzenia lub początku działalności).', items: shuffle(items), answer: items.slice().sort(function (a, b) { return a.rok - b.rok; }) };
  },
  wiedza: function (pl) {
    var pool = PYTANIA; if (pl) pool = PYTANIA.filter(function (q) { return /Pol|polsk|Chopin|Moniuszk|Mazur|Kolberg|Niemen|Komed|Warszaw|Paderewsk|Elsner|Kamieńsk|Szymanowsk|Penderecki|krakowiak|polonez|oberek|studniów/i.test(q.q + q.a); });
    var q = pick(pool);
    return { kind: 'choice', small: q.a.length > 40, title: 'Wiedza ogólna', prompt: esc(q.q), opts: opts(q.a, shuffle(q.z).slice(0, 3)), era: ERA[q.era] || (q.era === 'podstawy' ? PODSTAWY : null) };
  },
  pf: function (pl) {
    if (!pl && Math.random() < .5) { var s = pick(PF); return { kind: 'tf', title: 'Prawda czy fałsz', prompt: esc(s.s), truth: s.v, explain: esc(s.e) }; }
    var pool = OSOBY.filter(function (o) { return !pl || o.pl; }), o = pick(pool), truth = Math.random() < .5;
    var e = truth ? o.e : pick(ERAS.filter(function (x) { return x !== o.e && Math.abs(x.i - o.e.i) <= 2; }));
    return { kind: 'tf', title: 'Prawda czy fałsz', prompt: '<b>' + esc(o.n) + '</b> to twórca z epoki lub nurtu: <b>' + esc(e.n) + '</b>.', truth: truth, img: o.img, explain: '<b>' + esc(o.n) + '</b> (' + esc(o.y) + ') – ' + esc(o.e.n) + '.', osoba: o };
  }
};

function makeQuestion(type) {
  var pl = type === 'polska';
  var t = type;
  if (type === 'mix') t = pick(['utwor', 'utwor', 'kompozytor', 'epoka-sluch', 'tworca', 'dzielo', 'pojecie', 'pojecie', 'cecha', 'chrono', 'wiedza', 'wiedza', 'pf']);
  if (pl) t = pick(['utwor', 'kompozytor', 'tworca', 'dzielo', 'chrono', 'wiedza', 'wiedza', 'pf']);
  var q = GEN[t](pl); q.type = t; return q;
}
