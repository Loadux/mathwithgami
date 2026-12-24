/* Gami's weird library: bookcases with four dimensions. The books are in data/library.js.
   A book stands on a shelf with its spine out. A touch takes it out and shows its cover; only the button on that card
   leads to where the book really lives. A book can be carried to any shelf, shelves can be renamed, and some start empty.
   mwg_library remembers { book: { k: 1 if a favorite, f: place among the favorites, s: shelf, o: place in the row, t: when }, '#shelf': { n: its new name, d: its new description, t: when } }. */
(function () {
  var esc = UI.esc, $ = function (id) { return document.getElementById(id); }, still = matchMedia('(prefers-reduced-motion: reduce)'), touchy = matchMedia('(hover: none)');
  var cases = $('cases'), drawer = $('drawer'), asks = $('seek'), card = $('card'), hand = $('hand');
  var all = [], by = {}, shelf = {}, saved = Store.read('mwg_library');

  /* always the same crooked numbers for the same name */
  function dice(word) {
    var h = 2166136261; for (var i = 0; i < word.length; i++) h = Math.imul(h ^ word.charCodeAt(i), 16777619);
    h = (h >>> 0) % 2147483646 + 1; return function (a, b) { h = h * 16807 % 2147483647; return a + (b - a) * (h % 100000) / 100000; };
  }
  function n1(x) { return x.toFixed(1); }
  function line(p, shut) { return 'M' + p.map(function (q) { return n1(q[0]) + ' ' + n1(q[1]); }).join('L') + (shut ? 'Z' : ''); }
  function curve(f, a, b, n, shut) { var p = []; for (var i = 0; i <= n; i++) p.push(f(a + (b - a) * i / n)); return line(p, shut); }
  function ring(x, y, r) { return 'M' + n1(x - r) + ' ' + n1(y) + 'a' + n1(r) + ' ' + n1(r) + ' 0 1 0 ' + n1(2 * r) + ' 0a' + n1(r) + ' ' + n1(r) + ' 0 1 0 ' + n1(-2 * r) + ' 0'; }

  /* ---- a figure for every subject: about 80 wide, drawn round 0 0 ---- */
  var cos = Math.cos, sin = Math.sin, PI = Math.PI;
  var FIGURES = {
    spiral: function (r) { var k = r(2.2, 3.4); return curve(function (t) { return [t * k * cos(t), t * k * sin(t)]; }, 0, 38 / k, 90); },
    knot: function () { return curve(function (t) { return [11 * (sin(t) + 2 * sin(2 * t)), 11 * (cos(t) - 2 * cos(2 * t))]; }, 0, 2 * PI, 80, true); },
    solid: function (r) { var a = r(0, 1), o = [], i = [], s = ''; for (var k = 0; k < 6; k++) { o.push([36 * cos(a + k * PI / 3), 36 * sin(a + k * PI / 3)]); if (k % 2) i.push([20 * cos(a + k * PI / 3), 20 * sin(a + k * PI / 3)]); } s = line(o, true) + line(i, true); o.forEach(function (p, k) { (k % 2 ? [(k - 1) / 2] : [k / 2 % 3, (k / 2 + 2) % 3]).forEach(function (j) { s += line([p, i[j]]); }); }); return s; },
    dots: function (r) { var s = '', n = 5; for (var y = 0; y < n; y++) for (var x = 0; x <= y; x++) s += ring((x - y / 2) * 16, y * 14 - 30, r(3, 5.4)); return s; },
    primes: function () { var s = '', x = 0, y = 0, dx = 1, dy = 0, run = 1, step = 0, turn = 0, d; for (var n = 1; n < 170; n++) { for (d = 2; d * d <= n && n % d; d++); if (n > 1 && d * d > n) s += ring(x * 6, y * 6, 1.6); x += dx; y += dy; if (++step === run) { step = 0; d = dx; dx = dy; dy = -d; if (++turn % 2 === 0) run++; } } return s; },
    nest: function (r) { var s = '', a = r(-.3, .3); for (var k = 0; k < 7; k++) { var q = 38 * Math.pow(.76, k), b = a + k * .27, p = []; for (var i = 0; i < 4; i++) p.push([q * cos(b + i * PI / 2), q * sin(b + i * PI / 2)]); s += line(p, true); } return s; },
    net: function () { var s = '', c = [3, 4, 4, 2], P = c.map(function (n, i) { var q = []; for (var k = 0; k < n; k++) q.push([i * 24 - 36, (k - (n - 1) / 2) * 17]); return q; }); P.forEach(function (q, i) { q.forEach(function (p) { s += ring(p[0], p[1], 3.4); (P[i + 1] || []).forEach(function (o) { s += line([p, o]); }); }); }); return s; },
    bits: function (r) { var s = ''; for (var y = 0; y < 5; y++) for (var x = 0; x < 6; x++) { var a = x * 14 - 35, b = y * 16 - 32; s += r(0, 1) > .5 ? 'M' + a + ' ' + (b - 5) + 'v10' : ring(a, b, 4); } return s; },
    walk: function (r) { var p = [[0, 0]], x = 0, y = 0; for (var i = 0; i < 120; i++) { x = Math.max(-40, Math.min(40, x + r(-11, 11))); y = Math.max(-38, Math.min(38, y + r(-11, 11))); p.push([x, y]); } return line(p); },
    waves: function (r) { var s = '', f = r(.08, .13); for (var k = 0; k < 7; k++) (function (k) { s += curve(function (x) { return [x, (k - 3) * 11 + 5 * sin(x * f + k * .8)]; }, -40, 40, 26); })(k); return s; },
    dice: function (r) { var v = 1 + Math.floor(r(0, 5.99)), P = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[v]; return 'M-24 -30H24Q30 -30 30 -24V24Q30 30 24 30H-24Q-30 30 -30 24V-24Q-30 -30 -24 -30Z' + P.map(function (i) { return ring((i % 3 - 1) * 16, (Math.floor(i / 3) - 1) * 16, 4); }).join(''); },
    arrows: function () { var s = ''; [[-32, -26, 32, -26], [-32, 26, 32, 26], [-32, -26, -32, 26], [32, -26, 32, 26], [-32, -26, 32, 26]].forEach(function (e) { var d = Math.hypot(e[2] - e[0], e[3] - e[1]), u = (e[2] - e[0]) / d, v = (e[3] - e[1]) / d, x = e[2] - 8 * u, y = e[3] - 8 * v; s += line([[e[0] + 8 * u, e[1] + 8 * v], [x, y]]) + line([[x - 7 * u - 4 * v, y - 7 * v + 4 * u], [x, y], [x - 7 * u + 4 * v, y - 7 * v - 4 * u]]); }); return s + [[-32, -26], [32, -26], [-32, 26], [32, 26]].map(function (p) { return ring(p[0], p[1], 2.4); }).join(''); },
    torus: function (r) { var s = '', a = r(.3, .5); function at(u, v) { var R = 27 + 12 * cos(v); return [R * cos(u), R * sin(u) * a * 1.6 + 12 * sin(v) * .8]; } for (var k = 0; k < 14; k++) (function (u) { s += curve(function (v) { return at(u, v); }, 0, 2 * PI, 16, true); })(k * PI / 7); for (k = 0; k < 4; k++) (function (v) { s += curve(function (u) { return at(u, v); }, 0, 2 * PI, 40, true); })(k * PI / 2); return s; },
    fourier: function (r) { var a = r(5, 9), s = ''; [-22, 0, 22].forEach(function (y, k) { s += curve(function (x) { var q = 0; for (var j = 1; j <= 1 + k * 4; j += 2) q += sin(j * x * .13) / j; return [x, y + a * q]; }, -40, 40, 80); }); return s; }
  };

  /* a subject shows its own figure; the rest show the one of the place they are in */
  var SUBJECT = { 'Calculus': 'fourier', 'Discrete mathematics': 'dots', 'Proofs': 'nest', 'Linear algebra': 'arrows', 'Abstract algebra': 'solid', 'Logic': 'nest', 'Statistics': 'walk', 'A story': 'solid', 'Puzzles': 'dice', 'Music': 'fourier', 'Number theory': 'primes', 'Category theory': 'arrows',
    'Topology': 'torus', 'Knot theory': 'knot', 'Fractals': 'nest', 'Geometry': 'solid', 'Probability': 'walk', 'Set theory': 'nest', 'Computer proofs': 'arrows', 'Networks': 'net', 'Computer vision': 'solid', 'Randomness': 'walk', 'Quantum computing': 'waves', 'Quantum information': 'waves', 'Computation': 'bits', 'Complexity': 'nest', 'Algorithms': 'dots', 'Simulation': 'walk',
    'Chaos': 'spiral', 'Fluids': 'spiral', 'Biology': 'net', 'Control': 'fourier', 'Finance': 'walk', 'Economics': 'walk', 'Voting': 'dots', 'Optimization': 'spiral', 'Group theory': 'solid', 'Drawing mathematics': 'solid', 'Combinatorics': 'dots', 'Numerical mathematics': 'solid', 'Most of mathematics': 'knot', 'Data': 'net', 'Foundations': 'torus' };

  /* ---- a book: its cloth, its size and its spine ---- */
  var CLOTH = [['#5c1d1d', '#fde6d3'], ['#1f4d4a', '#d6f0e6'], ['#7a2740', '#ffe1e4'], ['#28406f', '#dde9ff'], ['#b98a2f', '#2a1c05'], ['#e6dcc6', '#33291b'], ['#9a4a2a', '#ffe7d6'], ['#26292d', '#ecdfc2'], ['#4f6b35', '#f0f7da'], ['#d57a35', '#2b1204'], ['#6f9fa8', '#0d2529'], ['#c97b84', '#2e0d13']];
  var LETTER = ['var(--hand)', 'Lora, Georgia, serif', '"Fira Sans", "Segoe UI", sans-serif'];
  function spine(b) {
    var name = SPINES[b.key] || b.title.split(':')[0]; b.w = Math.round(b.r(32, 41)); b.h = Math.round(b.r(108, 130));   /* how thick a book looks has nothing to do with how long its title is */
    return '<span class="block"><span class="name">' + esc(name) + '</span><svg viewBox="-46 -46 92 92" aria-hidden="true"><path d="' + b.art + '"/></svg></span>';
  }
  function cover(b) {
    return '<span class="cover"><span class="t">' + esc(b.title) + '</span><svg viewBox="-46 -46 92 92" aria-hidden="true"><path d="' + b.art + '"/></svg><span class="a">' + esc(b.author) + '</span></span>';
  }
  function dress(el, b) { el.style.setProperty('--cloth', b.cloth[0]); el.style.setProperty('--foil', b.cloth[1]); el.style.setProperty('--type', b.letter); }

  LIBRARY.forEach(function (p) { shelf[p.id] = p; });
  LIBRARY.forEach(function (p) {
    (p.books || []).forEach(function (a, i) {
      var r = dice(a[0]), b = { key: a[0], title: a[1], author: a[2], subject: a[3], level: a[4], url: a[5], says: a[6], home: p.id, at: i, r: r };
      b.cloth = CLOTH[Math.floor(r(0, CLOTH.length - .01))]; if (all.length && all[all.length - 1].cloth === b.cloth) b.cloth = CLOTH[(CLOTH.indexOf(b.cloth) + 5) % CLOTH.length];
      b.letter = LETTER[Math.floor(r(0, 2.99))]; b.art = FIGURES[SUBJECT[b.subject] || p.figure](r); all.push(b); by[b.key] = b;
      b.el = document.createElement('button'); b.el.type = 'button'; b.el.className = 'book'; b.el.id = 'b-' + b.key; b.el.dataset.key = b.key; b.el.innerHTML = spine(b); dress(b.el, b);
      b.el.style.width = b.w + 'px'; b.el.style.setProperty('--tall', b.h + 'px'); b.el.setAttribute('aria-label', b.title + ', ' + b.author); b.el.title = b.title;
    });
  });
  LIBRARY.forEach(function (p) {
    p.el = UI.el('<section class="case" data-shelf="' + p.id + '" aria-labelledby="n-' + p.id + '"><header><h2 id="n-' + p.id + '"></h2><button type="button" class="pen" aria-label="Change the name and description" title="Change the name and description"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 17l1-4L14 3l3 3L7 16z"/></svg></button><p></p></header><div class="frame" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="inside"><div class="boxes" aria-hidden="true"></div><div class="stand"><button type="button" class="here">Here</button></div></div></section>');
    p.el.style.setProperty('--w', Math.round(32 + LIBRARY.indexOf(p) * 360 / LIBRARY.length) % 360);   /* the first ones are nearly here and look like wood. From there it goes once round the wheel */
    p.stand = p.el.querySelector('.stand'); p.boxes = p.el.querySelector('.boxes'); p.here = p.el.querySelector('.here'); cases.appendChild(p.el);
  });

  /* Every row is a box with a smaller box at its back, corner joined to corner, which is what a tesseract looks like from
     here. On the floor of that one stand smaller books, and behind them it goes on. Drawn once, shown on every shelf, and it never moves. */
  (function () {
    var r = dice('deep'), box = [[0, 0, 340, 126], [84, 26, 172, 72], [127, 44, 86, 40], [149, 54, 42, 21]], s = '';
    function four(q) { return [[q[0], q[1]], [q[0] + q[2], q[1]], [q[0] + q[2], q[1] + q[3]], [q[0], q[1] + q[3]]]; }
    for (var k = 0; k < 3; k++) {                          /* the way in goes through w, and colour says how far: every step in is a step round the wheel */
      var a = box[k], b = box[k + 1], lines = '';
      for (var z = 0; z < 4; z++) {
        var A = four(a.map(function (v, m) { return v + (b[m] - v) * z / 4; })), B = four(a.map(function (v, m) { return v + (b[m] - v) * (z + 1) / 4; }));
        ['roof', 'side', 'floor', 'side'].forEach(function (c, i) { var n = (i + 1) % 4; s += '<path class="' + c + '" style="--d:' + (k * 4 + z) + '" d="' + line([A[i], A[n], B[n], B[i]], true) + '"/>'; });
      }
      A = four(a); B = four(b); A.forEach(function (p, i) { lines += line([p, B[i]]); });
      s += '<path class="back" style="--d:' + (k * 4 + 4) + '" d="' + line(B, true) + '"/><path class="ribs" style="--d:' + (k * 4 + 3) + '" d="' + lines + line(B, true) + '"/>';
    }
    for (k = 1; k >= 0; k--) {
      b = box[k + 1]; a = box[k + 2]; var h = b[3], w, x = b[0] + 1;
      while (x < b[0] + b[2] - h * .12) {
        w = h * r(.09, .15); var t = h * r(.5, .68); if (x + w > a[0] && x < a[0] + a[2]) { x = a[0] + a[2] + .5; continue; }
        if (r(0, 1) > .1) s += '<path class="tiny" d="M' + n1(x) + ' ' + n1(b[1] + h - 1) + 'v' + n1(-t) + 'h' + n1(w) + 'v' + n1(t) + 'z" fill="' + CLOTH[Math.floor(r(0, CLOTH.length - .01))][0] + '"/>'; x += w + .6;
      }
    }
    document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="deep" viewBox="0 0 340 126" preserveAspectRatio="none">' + s + '</symbol></svg>');
  })();

  /* ---- what is remembered ---- */
  function note(key, what) { saved = Store.read('mwg_library'); var e = saved[key] || {}, k; for (k in what) e[k] = what[k]; delete e.x; delete e.y; e.t = Date.now(); saved[key] = e; Store.write('mwg_library', saved); }
  function kept(b) { return !!(saved[b.key] || {}).k; }
  function moved(b) { var e = saved[b.key] || {}; return !!(e.s && shelf[e.s]); }
  function spot(b) { var e = saved[b.key] || {}; return e.k ? ['fav', e.f || 0] : moved(b) ? [e.s, e.o || 0] : [b.home, b.at]; }
  function named(p) { return (saved['#' + p.id] || {}).n || p.name; }
  function told(p) { var d = (saved['#' + p.id] || {}).d; return typeof d === 'string' ? d : p.line; }
  function on(p) { return all.filter(function (b) { return spot(b)[0] === p.id; }).sort(function (a, b) { return spot(a)[1] - spot(b)[1] || a.at - b.at; }); }
  function fill() {
    saved = Store.read('mwg_library');
    LIBRARY.forEach(function (p) {
      p.el.querySelector('h2').textContent = named(p); p.el.querySelector('header p').textContent = told(p);
      on(p).forEach(function (b) { p.stand.insertBefore(b.el, p.here); b.el.classList.toggle('kept', kept(b)); });
    });
    frames();
  }
  window.applyProgressVisuals = fill;                      /* another device had something newer */
  /* one deep box for every row of books, and always some room left */
  var ROW = 152;
  function frames(now) {
    LIBRARY.forEach(function (p) {
      var last = null; p.stand.querySelectorAll('.book').forEach(function (e) { last = e; });
      var rows = Math.max(p.id !== 'fav' && (p.books || innerWidth > 700) ? 2 : 1, last ? Math.round(last.offsetTop / ROW) + 1 : 1), wide = p.stand.clientWidth, right = last ? last.offsetLeft + last.offsetWidth : 0;
      if (last && wide - right < 84 && Math.round(last.offsetTop / ROW) + 1 === rows) rows++;
      if (p.rows !== rows) { p.rows = rows; p.boxes.innerHTML = new Array(rows + 1).join('<i><svg><use href="#deep"/></svg></i>'); p.stand.style.minHeight = rows * ROW + 'px'; }
    });
    if (kin) kin.forEach(function (k) { settle(k, now === true); });
  }

  /* a title that does not fit gets a taller book, then smaller letters, and never a thicker book */
  function fit() {
    var m = document.createRange(), bad = all, go = 0;
    all.forEach(function (b) { b.n = b.el.querySelector('.name'); b.type = 12; });
    while (bad.length && go++ < 12) {
      bad = bad.filter(function (b) { m.selectNodeContents(b.n); var q = m.getBoundingClientRect(), z = b.n.getBoundingClientRect(); return q.height > z.height + .5 || q.width > z.width - 3; });
      bad.forEach(function (b) { if (b.h < 134) b.h = Math.min(134, b.h + 6); else if (b.w < 36) b.w = 36; else if (b.type > 10) b.type -= .5; b.n.style.fontSize = b.type + 'px'; b.el.style.width = b.w + 'px'; b.el.style.setProperty('--tall', b.h + 'px'); });
    }
    frames(true);
  }

  /* ---- taking a book out ---- */
  var out = null;
  function take(b) {
    out = b; var e = b.el; dress(card, b);
    $('card-book').innerHTML = '<span class="soul">' + cover(b) + '</span><span class="solid">' + cover(b) + '<span class="pages"></span></span>';
    $('card-says').textContent = b.says; $('card-title').textContent = b.title; $('card-what').textContent = b.author + '. ' + b.subject + ', ' + LEVELS[b.level].name.toLowerCase() + '.';
    $('card-go').href = b.url; $('card-home').hidden = !moved(b) || kept(b); heart(); e.classList.add('out'); if (!card.open) card.showModal();
  }
  function heart() { var k = kept(out), h = $('card-keep'); h.setAttribute('aria-pressed', k); h.textContent = k ? 'In favorites' : 'Add to favorites'; }
  function keep(b) { note(b.key, kept(b) ? { k: 0 } : { k: 1, f: before(shelf.fav, null, b) }); fill(); }
  card.addEventListener('close', function () { all.forEach(function (b) { b.el.classList.remove('out'); }); });
  card.addEventListener('click', function (e) { if (e.target === card) card.close(); });
  $('card-x').onclick = function () { card.close(); };
  $('card-keep').onclick = function () { keep(out); heart(); };
  $('card-move').onclick = function () { card.close(); hold(out); };
  $('card-home').onclick = function () { var b = out; card.close(); put(b, b.home, b.at, true); };

  /* ---- putting it somewhere ---- */
  var undo = null, timer;
  function put(b, s, o, home) {
    var e = saved[b.key] || {}, was = { k: e.k || 0, f: e.f || 0, s: e.s || null, o: e.o || null };
    note(b.key, home ? { k: 0, s: null, o: null } : s === 'fav' ? { k: 1, f: o } : { k: 0, s: s, o: o }); fill(); undo = [b, was]; show(b, true);
    bar('<span><b>' + esc(b.title.split(':')[0]) + '</b> now stands on “' + esc(named(shelf[s])) + '”.</span><button type="button" class="linkish" data-undo>Undo</button>', 6000);
  }
  function before(p, next, b) {                             /* a number between the two neighbours */
    var list = on(p).filter(function (q) { return q !== b; }), i = next ? list.indexOf(next) : list.length; if (i < 0) i = list.length;
    var lo = i ? spot(list[i - 1])[1] : null, hi = i < list.length ? spot(list[i])[1] : null; return lo === null ? (hi === null ? 0 : hi - 1) : hi === null ? lo + 1 : (lo + hi) / 2;
  }
  function bar(html, ms) { clearTimeout(timer); hand.innerHTML = html; hand.hidden = false; if (ms) timer = setTimeout(function () { hand.hidden = true; }, ms); }
  function show(b, soft) {
    var r = b.el.getBoundingClientRect(); if (!soft || r.top < 90 || r.bottom > innerHeight - 70) b.el.scrollIntoView({ block: 'center', behavior: still.matches ? 'instant' : 'smooth' });
    b.el.classList.remove('look'); void b.el.offsetWidth; b.el.classList.add('look'); b.el.focus({ preventScroll: true });
  }
  /* in the hand: walk anywhere, then touch the place */
  var holding = null;
  function hold(b) { holding = b; document.body.classList.add('holding'); b.el.classList.add('lifted'); frames(); bar('<span>You’re holding <b>' + esc(b.title.split(':')[0]) + '</b>. Scroll anywhere and touch the spot.</span><button type="button" class="quiet" data-drop>Never mind</button>'); }
  function let_go() { if (!holding) return; holding.el.classList.remove('lifted'); holding = null; document.body.classList.remove('holding'); hand.hidden = true; frames(); }
  hand.addEventListener('click', function (e) {
    if (e.target.closest('[data-drop]')) { var b = holding; let_go(); show(b); }
    if (e.target.closest('[data-undo]') && undo) { note(undo[0].key, undo[1]); fill(); show(undo[0]); hand.hidden = true; undo = null; }
  });

  /* which book the place under this point comes before */
  function spotAt(x, y, b) {
    var hit = document.elementFromPoint(x, y), box = hit && hit.closest('.case'); if (!box) return null;
    var p = shelf[box.dataset.shelf], top = p.stand.getBoundingClientRect().top, row = Math.max(0, Math.floor((y - top) / ROW)), next = null;
    [].some.call(p.stand.querySelectorAll('.book'), function (e) {
      if (b && e === b.el) return false; var q = e.getBoundingClientRect(), r = Math.round(e.offsetTop / ROW); if (r > row || r === row && x < q.left + q.width / 2) { next = by[e.dataset.key]; return true; } return false;
    });
    return { p: p, next: next };
  }

  /* ---- dragging: a mouse simply pulls, a finger holds for a moment first ---- */
  var press = null, drag = null, hush = 0;
  function lift() {
    var b = press.b, r = b.el.getBoundingClientRect(), g = b.el.cloneNode(true); g.removeAttribute('id'); g.className = 'book ghost'; g.setAttribute('aria-hidden', 'true'); document.body.appendChild(g);
    drag = { b: b, g: g, dx: r.left - press.x, dy: r.top - press.y, x: press.x, y: press.y }; press = null; b.el.classList.add('lifted'); document.body.classList.add('dragging'); hand.hidden = true; if (navigator.vibrate && touchy.matches) navigator.vibrate(12); tick();
  }
  function tick() { if (drag) { carry(); requestAnimationFrame(tick); } }
  function carry() {
    var z = 80, v = drag.y < z ? drag.y - z : drag.y > innerHeight - z ? drag.y - innerHeight + z : 0; if (v) scrollBy({ top: v * .22, behavior: 'instant' });
    drag.g.style.transform = 'translate(' + (drag.x + drag.dx) + 'px,' + (drag.y + drag.dy - (touchy.matches ? 34 : 8)) + 'px) rotate(-3deg)';
    var s = spotAt(drag.x, drag.y, drag.b); if (s) { drag.to = s; var ref = s.next ? s.next.el : s.p.here; if (drag.b.el.nextElementSibling !== ref || drag.b.el.parentNode !== s.p.stand) { s.p.stand.insertBefore(drag.b.el, ref); frames(); } }
  }
  function drop(yes) {
    if (yes && drag) carry();                              /* where it is let go, not where it was last drawn */
    if (press) { clearTimeout(press.wait); press = null; } if (!drag) return; var d = drag; drag = null; hush = Date.now() + 350; d.g.remove(); d.b.el.classList.remove('lifted'); document.body.classList.remove('dragging');
    var at = spot(d.b), home = on(shelf[at[0]]), nx = home[home.indexOf(d.b) + 1] || null;
    if (yes && d.to && !(d.to.p.id === at[0] && d.to.next === nx)) put(d.b, d.to.p.id, before(d.to.p, d.to.next, d.b)); else fill();
  }
  cases.addEventListener('pointerdown', function (e) {
    var a = e.target.closest('.book'); if (!a || !e.isPrimary || e.button || holding) return; var finger = e.pointerType === 'touch';
    press = { b: by[a.dataset.key], x: e.clientX, y: e.clientY, finger: finger }; if (finger) press.wait = setTimeout(function () { if (press) lift(); }, 260);
  });
  addEventListener('pointermove', function (e) {
    eye = [e.clientX, e.clientY]; if (drag) { drag.x = e.clientX; drag.y = e.clientY; return; }
    if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > (press.finger ? 9 : 6)) { if (press.finger) { clearTimeout(press.wait); press = null; } else { lift(); drag.x = e.clientX; drag.y = e.clientY; } }
  }, { passive: true });
  addEventListener('pointerup', function (e) { if (drag) { drag.x = e.clientX; drag.y = e.clientY; } drop(true); }); addEventListener('pointercancel', function () { drop(false); });
  document.addEventListener('touchmove', function (e) { if (drag) e.preventDefault(); }, { passive: false });
  cases.addEventListener('contextmenu', function (e) { if (touchy.matches && e.target.closest('.book')) e.preventDefault(); });
  cases.addEventListener('dragstart', function (e) { e.preventDefault(); });
  cases.addEventListener('click', function (e) {
    if (Date.now() < hush) return; var a = e.target.closest('.book'), box = e.target.closest('.case'), pen = e.target.closest('.pen');
    if (pen) return rename(shelf[box.dataset.shelf]);
    if (holding && box && !e.target.closest('header')) {
      var b = holding, p = shelf[box.dataset.shelf], s = e.target.closest('.here') ? { p: p, next: null } : e.detail === 0 && a ? { p: p, next: by[a.dataset.key] } : spotAt(e.clientX, e.clientY, b) || { p: p, next: null };
      let_go(); if (s.next === b) return; return put(b, s.p.id, before(s.p, s.next, b));
    }
    if (a) take(by[a.dataset.key]);
  });
  document.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; if (drag) drop(false); else if (holding) { var b = holding; let_go(); show(b); } else if (!drawer.hidden) { shut(); asks.focus(); } });

  /* the name and the line under it. No name means Gami's own; no line means none */
  function rename(p) {
    var head = p.el.querySelector('header'); if (head.classList.contains('writing')) return;
    var f = UI.el('<form class="write"><label>Name<input class="rename" maxlength="40" autocomplete="off"></label><label>Description<input class="retell" maxlength="120" autocomplete="off"></label><div class="row"><button class="quiet">Save</button><button type="button" class="linkish" data-no>Cancel</button></div></form>');
    var n = f.querySelector('.rename'), d = f.querySelector('.retell'), done = false; n.value = named(p); n.placeholder = p.name; d.value = told(p); d.placeholder = 'Anything, or nothing';
    head.classList.add('writing'); head.appendChild(f); n.focus(); n.select(); frames();
    function end(yes, back) {
      if (done) return; done = true; var v = n.value.trim(), w = d.value.trim(); f.remove(); head.classList.remove('writing');
      if (yes && ((v || p.name) !== named(p) || w !== told(p))) note('#' + p.id, { n: v && v !== p.name ? v : null, d: w !== p.line ? w : null });
      fill(); if (back) head.querySelector('.pen').focus();
    }
    f.addEventListener('submit', function (e) { e.preventDefault(); end(true, true); }); f.querySelector('[data-no]').onclick = function () { end(false, true); };
    f.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); end(false, true); } });
    f.querySelector('.row').addEventListener('mousedown', function (e) { e.preventDefault(); });      /* some phones say the box was left before they say what was pressed */
    f.addEventListener('focusout', function (e) { if (document.hasFocus() && !f.contains(e.relatedTarget)) end(true); });
  }

  /* ---- finding one ---- */
  var mode = null;
  function plainly(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘]/g, "'"); }
  function list() {
    var q = plainly(asks.value).split(/\s+/).filter(Boolean), n = 0;
    var html = LIBRARY.map(function (p) {
      var some = on(p).filter(function (b) { var w = plainly([b.title, b.author, b.subject, LEVELS[b.level].name, named(p)].join(' ')); return q.every(function (x) { return w.indexOf(x) >= 0; }); }); if (!some.length) return ''; n += some.length;
      return '<h3>' + esc(named(p)) + '</h3><ul>' + some.map(function (b) { return '<li><button type="button" data-show="' + b.key + '"><i style="background:' + b.cloth[0] + '"></i><span><b>' + esc(b.title) + '</b>' + esc(b.author) + '. ' + esc(b.subject) + ', ' + LEVELS[b.level].name.toLowerCase() + '</span></button></li>'; }).join('') + '</ul>';
    }).join('');
    drawer.querySelector('h2').textContent = q.length ? (n ? UI.plural(n, 'book') : 'Nothing answers to that') : 'Every book in here';
    drawer.querySelector('.rows').innerHTML = html || '<p>' + 'Try a shorter word, or a subject such as logic, physics or topology.' + '</p>';
    if (!q.length && mode === 'all' && Object.keys(saved).some(function (k) { return saved[k].s || saved[k].n || typeof saved[k].d === 'string'; })) drawer.querySelector('.rows').insertAdjacentHTML('beforeend', '<p><button type="button" class="linkish" data-home>Put every book and label back where Gami had it</button></p>');
  }
  function open(m) { mode = m; drawer.hidden = false; list(); buttons(); }
  function shut() { drawer.hidden = true; mode = null; asks.value = ''; buttons(); }
  function buttons() { $('b-all').setAttribute('aria-expanded', !drawer.hidden && mode === 'all'); }
  asks.addEventListener('input', function () { if (asks.value.trim()) open(mode || 'all'); else if (mode === 'all') shut(); else if (!drawer.hidden) list(); });
  asks.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var f = drawer.querySelector('[data-show]'); if (!drawer.hidden && f) f.click(); } });
  $('b-all').onclick = function () { if (mode === 'all') shut(); else { asks.value = ''; open('all'); } };
  drawer.addEventListener('click', function (e) {
    var s = e.target.closest('[data-show]'); if (e.target.closest('.x')) { shut(); asks.focus(); } if (s) { var b = by[s.dataset.show]; shut(); show(b); take(b); }
    if (e.target.closest('[data-home]') && confirm('Put every book and label back where Gami had it? Your favorites stay where they are.')) { Object.keys(saved).forEach(function (k) { if (saved[k].s || saved[k].n || typeof saved[k].d === 'string') note(k, k[0] === '#' ? { n: null, d: null } : { s: null, o: null }); }); fill(); shut(); }
  });

  /* ---- Dimo's relatives. Every one is a real shape in four dimensions, turned and brought down the way he is (gami.js) ---- */
  function loop(f, n) { var V = [], E = []; for (var i = 0; i < n; i++) { V.push(f(2 * PI * i / n)); E.push([i, (i + 1) % n]); } return [V, E]; }
  function near(V, d) { var E = []; V.forEach(function (a, i) { V.forEach(function (b, j) { if (j > i && Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]) - d) < .01) E.push([i, j]); }); }); return [V, E]; }
  function duo(m, n) { var V = [], E = [], q = 1.4; for (var i = 0; i < m; i++) for (var j = 0; j < n; j++) { V.push([q * cos(2 * PI * i / m), q * cos(2 * PI * j / n), q * sin(2 * PI * j / n), q * sin(2 * PI * i / m)]); E.push([i * n + j, i * n + (j + 1) % n], [i * n + j, (i + 1) % m * n + j]); } return [V, E]; }
  function sheet(f, m, n, join) { var V = [], E = []; for (var i = 0; i < m; i++) for (var j = 0; j < n; j++) { V.push(f(2 * PI * i / m, j / n)); if (join || j < n - 1) E.push([i * n + j, i * n + (j + 1) % n]); } for (i = 0; i < m; i++) for (j = 0; j < n; j++) E.push([i * n + j, i < m - 1 ? (i + 1) * n + j : join ? (n - j) % n : n - 1 - j]); return [V, E]; }
  function five() { var k = 1 / Math.sqrt(5), s = 1.85; return near([[1, 1, 1, -k], [1, -1, -1, -k], [-1, 1, -1, -k], [-1, -1, 1, -k], [0, 0, 0, 4 * k]].map(function (v) { return v.map(function (x) { return x * s / 1.789; }); }), 2 * Math.SQRT2 * s / 1.789); }
  function axes() { var V = []; for (var i = 0; i < 4; i++) [1.9, -1.9].forEach(function (s) { var v = [0, 0, 0, 0]; v[i] = s; V.push(v); }); return near(V, 1.9 * Math.SQRT2); }
  function twentyfour() { var V = [], q = 1.35; for (var a = 0; a < 4; a++) for (var b = a + 1; b < 4; b++) [[q, q], [q, -q], [-q, q], [-q, -q]].forEach(function (s) { var v = [0, 0, 0, 0]; v[a] = s[0]; v[b] = s[1]; V.push(v); }); return near(V, q * Math.SQRT2); }
  function two(A, B) { return [A[0].concat(B[0]), A[1].concat(B[1].map(function (e) { return [e[0] + A[0].length, e[1] + A[0].length]; }))]; }
  var KIN = [
    ['Fimo', five(), 1.15, 'Five corners, and every one of them touches all the others. He has no secrets.'],
    ['Nodo', loop(function (t) { return [1.4 * cos(2 * t), 1.4 * sin(2 * t), 1.4 * cos(3 * t), 1.4 * sin(3 * t)]; }, 66), 1.15, 'A knot. Out there he could untie himself any time. He prefers it like this.', 1],
    ['Cromo', axes(), 1.15, 'Dimo turned inside out. Where Dimo has a corner, he has a wall.'],
    ['Kimo', sheet(function (u, v) { v *= 2 * PI; var r = 1.25 + .62 * cos(v); return [r * cos(u), r * sin(u), .7 * sin(v) * cos(u / 2), .7 * sin(v) * sin(u / 2)]; }, 14, 8, true), 1.2, 'She has no inside and no outside. Don’t ask her to hold your tea.'],
    ['Trimo', duo(3, 3), 1.2, 'A triangle times a triangle. In your room, that isn’t allowed.'],
    ['Lino', two(loop(function (t) { return [1.75 * cos(t), 1.75 * sin(t), 0, .3]; }, 34), loop(function (t) { return [.9 + .2 * cos(t), 0, 1.55 * cos(t), 1.55 * sin(t)]; }, 34)), 1.1, 'Two rings, one creature. They have never been apart.', 1],
    ['Vito', twentyfour(), 1.5, 'The eldest. Twenty-four corners. Nothing like him exists in any other dimension, and he knows it.'],
    ['Mobo', sheet(function (u, v) { v = (v - .39) * 1.7; return [(1.3 + v * cos(u / 2)) * cos(u), (1.3 + v * cos(u / 2)) * sin(u), v * sin(u / 2) * 1.2, .5 * sin(u)]; }, 22, 4, false), 1.2, 'One side, one edge, endless opinions.'],
    ['Pemo', duo(5, 5), 1.2, 'Five times five. He counts himself every evening.'],
    ['Bimo', duo(3, 6), 1.2, 'Half of him is a triangle and the other half is a honeycomb. They take turns.'],
    ['Spilo', loop(function (t) { return [1.75 * cos(t) * cos(.5), 1.75 * sin(t) * cos(.5), 1.4 * cos(7 * t), 1.4 * sin(7 * t)]; }, 126), 1.15, 'She is one single line. It took her a long time.', 1],
    ['Tomo', duo(9, 9), 1.3, 'A doughnut that lies perfectly flat. You’d need a fourth dimension to bake one.'],
    ['Quino', loop(function (t) { return [1.4 * cos(2 * t), 1.4 * sin(2 * t), 1.4 * cos(5 * t), 1.4 * sin(5 * t)]; }, 90), 1.15, 'Nodo’s cousin. Tied twice as badly.', 1],
    ['Hemo', duo(4, 7), 1.25, 'Nearly a Dimo. Somebody miscounted.']
  ];
  var kin = KIN.map(function (k, i) {
    var box = document.createElement('div'), r = dice(k[0]); box.className = 'one' + (k[4] ? ' thread' : ''); box.setAttribute('aria-hidden', 'true'); box.style.setProperty('--h', n1((i * 137 + r(0, 30)) % 360));
    box.innerHTML = '<svg viewBox="-40 -40 80 80">' + Gami.DIMO.replace(' id="gami-dimo"', '').replace(/<title>.*?<\/title>/, '') + '</svg>'; cases.appendChild(box);
    var d = Gami.newDimo(box.querySelector('.dimo')); d.V = k[1][0]; d.E = k[1][1]; d.size = k[2]; d.x = d.y = 0; d.a = r(0, 6); d.b = r(0, 6); d.c = r(0, 6); var me = { d: d, box: box, name: k[0], says: k[3], home: i + 1, wait: r(.2, 2.5), x: 0, y: 0, k: 1, sq: 0, dir: 0, thick: r(.85, 1.1) };
    box.addEventListener('click', function (e) { e.stopPropagation(); if (d.hide || d.fold < 1) return; d.roll = 1e-4; d.at = 0; bar('<span><b>' + me.name + '.</b> ' + esc(me.says) + '</span>', 6000); if (!still.matches && !me.go) hop(me, me.s); }); return me;
  });
  /* They live here, so they go where they like: along the floor of a shelf, up on the books, on top of a case, over to
     the next one. A place is { p: case, b: book } or { p, row, x } or { p, x } for the top. Where there is little room
     they go a bit further into w, and look smaller from here. */
  function spotOf(s) {
    var p = s.p, left = p.el.offsetLeft, top = p.el.offsetTop, e, inn = p.stand.parentNode, x = left + inn.offsetLeft + inn.clientLeft + p.stand.offsetLeft, y = top + inn.offsetTop + inn.clientTop + p.stand.offsetTop;
    if (s.b) { e = s.b.el; return [x + e.offsetLeft + e.offsetWidth / 2, y + e.offsetTop + ROW - 9 - s.b.h, Math.max(.62, Math.min(1, (ROW - 3 - s.b.h) / 46))]; }
    return s.row === undefined ? [left + s.x, top + 1, .85] : [x + s.x, y + s.row * ROW + ROW - 8, 1];
  }
  function places(p) {
    var list = [], ends = [], wide = p.stand.clientWidth, x; for (x = 0; x < p.rows; x++) ends.push(4);
    on(p).forEach(function (b) { var e = b.el, row = Math.round(e.offsetTop / ROW); ends[row] = Math.max(ends[row] || 0, e.offsetLeft + e.offsetWidth); if (b.h < 129 && !b.el.classList.contains('out')) list.push({ p: p, b: b }); });
    ends.forEach(function (end, row) { for (x = end + 32; x < wide - 30; x += 46) list.push({ p: p, row: row, x: x }); });
    for (x = p.el.offsetWidth * .55; x < p.el.offsetWidth - 40; x += 60) list.push({ p: p, x: x }); return list;
  }
  function free(k, s) { var q = spotOf(s); return !kin || kin.every(function (o) { if (o === k || !o.s) return true; var z = o.go ? o.go.to : [o.x, o.y]; return Math.hypot(z[0] - q[0], z[1] - q[1]) > 56; }); }
  function pick(k) {
    var far = Math.random() < .3, i = LIBRARY.indexOf(k.s ? k.s.p : LIBRARY[k.home]), n = i, list;
    if (far) { n = Math.max(1, Math.min(LIBRARY.length - 1, i + (Math.random() < .5 ? -1 : 1))); if (Math.abs(n - k.home) > 3) n = i; }
    list = places(LIBRARY[n]).filter(function (s) { if (n === i && k.s) { var q = spotOf(s), d = Math.hypot(q[0] - k.x, q[1] - k.y); if (d < 20 || d > 210) return false; } return free(k, s); });
    return list.length ? list[Math.floor(Math.random() * list.length)] : null;
  }
  function hop(k, s) { var q = spotOf(s), d = Math.hypot(q[0] - k.x, q[1] - k.y); k.s = s; k.go = { from: [k.x, k.y, k.k], to: q, t: 0, long: .42 + d / 620, up: 26 + Math.min(70, d * .22) }; k.dir = Math.max(-1, Math.min(1, (q[0] - k.x) / 60)); }
  function still_there(s) { if (s.b) return spot(s.b)[0] === s.p.id; if (s.row === undefined) return s.x < s.p.el.offsetWidth - 20; if (s.row >= s.p.rows || s.x > s.p.stand.clientWidth - 24) return false; return on(s.p).every(function (b) { return Math.round(b.el.offsetTop / ROW) !== s.row || b.el.offsetLeft + b.el.offsetWidth < s.x - 18; }); }
  /* the shelves have changed under it */
  function settle(k, now) {
    var s = k.s, l;
    if (!s || !still_there(s)) { l = places(LIBRARY[k.s ? LIBRARY.indexOf(k.s.p) : k.home]).filter(function (q) { return free(k, q); }); var f = l.filter(function (q) { return q.row !== undefined; }); s = f[Math.floor(Math.random() * f.length)] || l[0] || { p: LIBRARY[k.home], x: 200 }; }
    if (now || !k.s || still.matches) { var q = spotOf(s); k.s = s; k.go = null; k.x = q[0]; k.y = q[1]; k.k = q[2]; put_kin(k); }
    else { q = spotOf(s); if (Math.hypot(q[0] - k.x, q[1] - k.y) > 3 || k.go) hop(k, s); }
  }
  function put_kin(k) { var w = 1 + k.sq * .28, h = 1 - k.sq * .3; k.box.style.transform = 'translate(' + n1(k.x) + 'px,' + n1(k.y) + 'px) scale(' + (k.k * w).toFixed(3) + ',' + (k.k * h).toFixed(3) + ')'; }
  function live(k, dt) {
    var g = k.go, s;
    if (g) {
      g.t = Math.min(1, g.t + dt / g.long); var u = g.t; k.x = g.from[0] + (g.to[0] - g.from[0]) * u; k.k = g.from[2] + (g.to[2] - g.from[2]) * u; k.y = g.from[1] + (g.to[1] - g.from[1]) * u - g.up * 4 * u * (1 - u); k.sq = -.35 * Math.abs(1 - 2 * u);
      if (u === 1) { k.go = null; k.sq = .8; k.dir = 0; k.wait = Math.random() < .55 ? .2 + Math.random() * .4 : 1 + Math.random() * 2.6; }
    } else { k.sq += ((k.wait < .16 ? .6 : 0) - k.sq) * (1 - Math.exp(-dt * 14)); if ((k.wait -= dt) < 0) { s = pick(k); if (s) hop(k, s); else k.wait = 1; } }
    put_kin(k);
  }

  /* Gami himself, at the door, in his own drawing. Dimo is home for a visit. */
  var stage = $('gami-here'), me = { x: 0, by: 0, tilt: 0, ex: 0, ey: 0, blink: 3 }, ARMS = Gami.arms(), t = 0, eye = null, rig, dimo;
  stage.innerHTML = Gami.RIG + Gami.DIMO; rig = Gami.pieces(stage); dimo = Gami.newDimo(stage.querySelector('.dimo')); dimo.x = 118; dimo.y = -12; dimo.size = 1.05;
  var IDLE = ['The books aren’t really here. I could only carry their souls. Take one out and I’ll tell you where it lives.', 'Move them around. Rename the shelves. I sorted them half asleep.', 'Don’t follow the shelves into the back. They go on, and not always in the same direction.', 'Dimo is from here. Those are his relatives. Be polite.', 'The colours? That’s how far away something is in the fourth direction. Your eyes had to use something.', 'Nobody counts what you read in this place.', 'Some shelves are empty on purpose. I’m told that’s where the best books go.'], idle = 0;
  $('says').textContent = IDLE[0]; stage.addEventListener('click', function () { $('says').textContent = IDLE[++idle % IDLE.length]; });
  function toward(box) { if (!eye) return [0, .3]; var r = box.getBoundingClientRect(), x = eye[0] - r.left - r.width / 2, y = eye[1] - r.top - r.height / 2, n = Math.max(60, Math.hypot(x, y)); return [x / n, y / n]; }
  function seen(el) { var r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }
  function gami(dt) {
    if (dt && !seen(stage)) return; var e = 1 - Math.exp(-dt * 6), s = toward(stage); me.ex += (s[0] * 13 - me.ex) * e; me.ey += (s[1] * 20 - me.ey) * e; me.x += (s[0] * 12 - me.x) * e; me.tilt += (s[0] * .08 - me.tilt) * e; me.by = 4 + 4 * sin(t * 1.9);
    if ((me.blink -= dt) < 0) me.blink = 2 + Math.random() * 4; Gami.draw(rig, me, ARMS, 'scale(.24)'); Gami.turn(dimo, dt, 1); Gami.dimo(dimo, 6 + 2 * sin(t * 1.7), 118 + s[0] * 300, s[1] * 300, true);
  }
  function family(dt) {
    var c = cases.getBoundingClientRect();
    kin.forEach(function (k) {
      var y = c.top + k.y; if (!k.go && (y < -20 || y > innerHeight + 70)) return; live(k, dt); if (y < -60 || y > innerHeight + 130) return;
      var x = 0, z = .3, n; if (k.go) { x = k.dir; z = k.go.t < .5 ? -.5 : .6; } else if (eye) { x = eye[0] - c.left - k.x; z = eye[1] - y + 26; n = Math.max(60, Math.hypot(x, z)); x /= n; z /= n; }
      Gami.turn(k.d, dt, k.go ? 2.4 : 1); Gami.dimo(k.d, 0, x * 200, z * 200, true);
    });
  }
  var lastT = 0;                                           /* thirty times a second is plenty, and only for whoever is on the screen */
  function frame(now) { requestAnimationFrame(frame); if (now - lastT < 31) return; var dt = Math.min(.08, (now - lastT) / 1000); lastT = now; if (document.hidden || card.open) return; t += dt; gami(dt); family(dt); }

  fill(); gami(0); kin.forEach(function (k) { k.box.firstChild && Gami.dimo(k.d, 0, 0, 30, true); });
  var wasWide = innerWidth; addEventListener('resize', function () { if (innerWidth !== wasWide) { wasWide = innerWidth; frames(true); } }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit); fit();
  if (!still.matches) requestAnimationFrame(function (n) { lastT = n; frame(n); });
  window.Library = { tick: function (dt) { t += dt; gami(dt); family(dt); }, all: all, by: by, spot: spot, take: take, kin: kin };
})();
