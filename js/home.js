/* The front page: what to do next, the map, the path, and the start check. */
(function () {
  var NS = 'http://www.w3.org/2000/svg', W = 66, H = 27, sel = null, tall = false, at = {};
  var svg, grad, panel, by = Store.byId, CORE = Store.core, BEYOND = Store.beyond;
  function stoneAt(id) { return document.querySelector('#v-map .stone[data-id="' + id + '"]'); }

  /* ---- drawing by hand ---- */
  function rnd(seed) { var h = 2166136261; for (var i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619); return function () { h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13; return ((h >>> 0) % 1000) / 1000; }; }
  function pebble(id, w, h) {
    var r = rnd(id), pts = [], n = 14;
    for (var i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = .5;
      var j = 1 + (r() - .5) * .055;
      pts.push([Math.sign(c) * Math.pow(Math.abs(c), k) * w * j, Math.sign(s) * Math.pow(Math.abs(s), k + .16) * h * j]);
    }
    var d = '';
    for (i = 0; i < n; i++) {
      var p = pts[i], q = pts[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      d += (i ? ' Q' : 'M' + ((pts[n - 1][0] + p[0]) / 2).toFixed(1) + ' ' + ((pts[n - 1][1] + p[1]) / 2).toFixed(1) + ' Q') + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ' ' + m[0].toFixed(1) + ' ' + m[1].toFixed(1);
    }
    return d + 'Z';
  }
  /* Where every stone sits: the wide map runs left to right, the tall one top to bottom. */
  function place() {
    BEYOND.forEach(function (s) { at[s.id] = tall ? { id: s.id, x: s.v[1] === 6 ? 230 : 122 + s.v[0] * 216, y: 108 + s.v[1] * 158 } : { id: s.id, x: s.x, y: s.y }; });
    CORE.forEach(function (s) { at[s.id] = tall ? { id: s.id, x: 80 + s.v[0] * 150, y: 112 + s.v[1] * 96 + (s.level - 1) * 62 } : { id: s.id, x: s.x, y: s.y }; });
  }
  /* u runs the way the map runs, v across it */
  function line(a, b) {
    var U = tall ? 'y' : 'x', V = tall ? 'x' : 'y', hu = tall ? H : W, hv = tall ? W : H;
    function P(u, v) { return (tall ? v + ' ' + u : u + ' ' + v); }
    var r = rnd(a.id + b.id), du = b[U] - a[U], dv = b[V] - a[V], w = (r() - .5) * 14;
    if (Math.abs(du) < 40) {
      var s = dv > 0 ? 1 : -1;
      return 'M' + P(a[U], a[V] + s * hv) + ' Q' + P(a[U] + w, a[V] + dv / 2) + ' ' + P(b[U], b[V] - s * hv);
    }
    /* a long line goes through the gaps between stones, never behind one */
    var pts = [[a[U] + hu, a[V]]], rows = {}, edge = tall ? 74 : 46, room = tall ? 140 : 78, by = tall ? hu + 3 : hu - 8, v = a[V];
    CORE.forEach(function (o) { o = at[o.id]; if (o[U] > a[U] + 40 && o[U] < b[U] - 40) (rows[o[U]] = rows[o[U]] || []).push(o[V]); });
    Object.keys(rows).map(Number).sort(function (p, q) { return p - q; }).forEach(function (u) {
      var vs = rows[u].sort(function (p, q) { return p - q; }), want = a[V] + dv * (u - a[U]) / du, gaps = [vs[0] - edge, vs[vs.length - 1] + edge];
      for (var i = 1; i < vs.length; i++) if (vs[i] - vs[i - 1] > room) gaps.push(vs[i] - vs[i - 1] > 2 * edge + 20 ? Math.max(vs[i - 1] + edge, Math.min(vs[i] - edge, want)) : (vs[i] + vs[i - 1]) / 2);
      if (want < gaps[0] || want > gaps[1]) gaps.push(want);
      v = gaps.sort(function (p, q) { return Math.abs(p - want) - Math.abs(q - want); })[0] + (tall ? 0 : w / 5);
      pts.push([u - by, v], [u + by, v]);
    });
    pts.push([b[U] - hu, b[V]]);
    var d = 'M' + P(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) {
      var p = pts[i - 1], q = pts[i], m = (p[0] + q[0]) / 2, k = pts.length === 2 ? (tall ? w / 3 : w) : 0;
      d += ' C' + P(m + k, p[1] + k / 3) + ' ' + P(m - k, q[1]) + ' ' + P(q[0], q[1]);
    }
    return d;
  }
  function node(tag, at, parent) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; }
  function wrap(name) {
    var words = name.split(' '); if (name.length < 14) return [name];
    var best = null;
    for (var i = 1; i < words.length; i++) { var a = words.slice(0, i).join(' '), b = words.slice(i).join(' '), m = Math.max(a.length, b.length); if (!best || m < best.m) best = { m: m, l: [a, b] }; }
    return best ? best.l : [name];
  }
  /* A stone with a question in the fire burns from below: tall flames behind it, small ones licking its lower edge. */
  function blaze(id, front, g) {
    var r = rnd(id + front), n = front ? 9 : 10, out = '';
    for (var i = 0; i < n; i++) {
      var t = i / (n - 1) * 2 - 1, x = t * (front ? W - 8 : W - 1), y = H + 7 - Math.pow(Math.abs(t), 6) * (front ? 9 : 6), h = front ? 15 + r() * 9 : 66 + r() * 24;
      out += '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + (front ? .72 : 1.5) + ' ' + (h / 42).toFixed(2) + ')">' + UI.lick(r() * 2) + '</g>';
    }
    node('g', { 'class': 'blaze' + (front ? ' front' : '') }, g).innerHTML = out;
  }
  function fireline(id) { var n = Store.fires(id).length; return n ? UI.plural(n, 'question') + ' in the fire' : ''; }
  function state(id) { return Store.learned(id) ? 'got' : Store.known(id) ? 'known' : Store.started(id) ? 'started' : Store.ready(id) ? 'ready' : 'later'; }
  var SAY = { got: 'learned', known: 'skipped, you know this', started: 'started', ready: 'ready to start', later: 'something else comes first' };

  function drawMap() {
    svg.innerHTML = grad.innerHTML = '';
    var goal = Store.route().goal, nxt = Store.next(), onway = {};
    if (goal && by[goal]) Store.path(goal).forEach(function (i) { onway[i] = 1; });
    place();
    svg.setAttribute('viewBox', tall ? '0 0 460 1920' : '0 0 1320 845');
    grad.setAttribute('viewBox', tall ? '0 0 460 1108' : '0 0 1320 500');
    svg.setAttribute('class', tall ? 'map tall' : 'map'); grad.setAttribute('class', tall ? 'map tall' : 'map');
    (tall ? ['M4 569 Q230 563 456 570', 'M4 1111 Q230 1117 456 1110'] : ['M486 8 Q480 420 487 840', 'M817 8 Q823 420 816 840']).forEach(function (d) { node('path', { d: d, 'class': 'fold' }, svg); });
    var trail = node('g', {}, svg), edges = node('g', {}, svg);
    CORE.forEach(function (s) {
      s.needs.forEach(function (n) {
        var d = line(at[n], at[s.id]), far = tall ? s.v[1] - by[n].v[1] > 3 : s.x - by[n].x > 200 || (by[n].x === 90 && s.x > 300);
        /* skip a line when another road on the way already leads through the same stone */
        var twice = s.needs.some(function (o) { return o !== n && Store.below(o)[n]; });
        if (onway[s.id] && onway[n] && !twice) node('path', { d: d, 'class': 'trail' + (far ? ' far' : '') }, trail);
        node('path', { d: d, 'class': 'edge lv' + s.level + (far ? ' far' : ''), 'data-a': n, 'data-b': s.id }, edges);
      });
    });
    (tall ? [[8, 26], [8, 599], [8, 1141]] : [[245, 20], [652, 20], [1065, 20]]).forEach(function (p, i) {
      node('text', { x: p[0], y: p[1], 'class': 'band lv' + (i + 1) }, svg).textContent = LEVELS[i + 1].name;
    });
    BEYOND.forEach(function (s) {
      var p = at[s.id], up = at[s.needs[0]], words = s.needs.map(function (n) { return by[n].name; }), g = node('g', { 'class': 'from lv4', 'data-b': s.id }, grad);
      if (by[s.needs[0]].level === 4) {
        /* the one road that runs inside the fold: the stone before it sits right above */
        var d = 'M' + up.x + ' ' + (up.y + H) + ' Q' + (p.x + 6) + ' ' + (up.y + p.y) / 2 + ' ' + p.x + ' ' + (p.y - H);
        if (onway[s.id]) node('path', { d: d, 'class': 'trail' }, g);
        node('path', { d: d, 'class': 'edge lv4', 'data-a': s.needs[0], 'data-b': s.id }, g);
        return;
      }
      /* the other roads begin on the map above, so only their last few steps are drawn, with names on */
      if (onway[s.id]) node('path', { d: 'M' + p.x + ' ' + (p.y - 48) + ' V' + (p.y - H), 'class': 'trail' }, g);
      node('path', { d: 'M' + p.x + ' ' + (p.y - 58) + ' V' + (p.y - H), 'class': 'edge far lv4', 'data-a': s.needs[0], 'data-b': s.id }, g);
      words.forEach(function (w, i) { node('text', { x: p.x, y: p.y - 65 - (words.length - 1 - i) * 18 }, g).textContent = (i ? '+ ' : '') + w; });
    });
    STONES.forEach(function (s) {
      var st = state(s.id), hot = fireline(s.id), g = node('g', { 'class': 'stone lv' + s.level + ' ' + st, transform: 'translate(' + at[s.id].x + ' ' + at[s.id].y + ')', tabindex: 0, role: 'button', 'data-id': s.id, 'aria-label': s.name + ', ' + SAY[st] + (hot && ', ' + hot) + (s.level === 4 ? ', after ' + s.needs.map(function (n) { return by[n].name; }).join(' and ') : '') }, s.level === 4 ? grad : svg);
      var d = pebble(s.id, W, H);
      if (onway[s.id] || s.id === nxt) node('path', { d: pebble(s.id + 'h', W + (tall ? 7 : 10), H + 9), 'class': 'halo' + (s.id === nxt ? ' pulse' : '') }, g);
      if (hot) blaze(s.id, '', g);
      node('path', { d: d, 'class': 'edge-line' }, g);
      if (st === 'started') {
        var part = Store.stepsDone(s.id) / STEPS[s.id].steps.length, cid = 'c-' + s.id;
        var cp = node('clipPath', { id: cid }, g); node('path', { d: d }, cp);
        node('rect', { x: -W, y: -H, width: W * 2 * part, height: H * 2, 'class': 'fill', 'clip-path': 'url(#' + cid + ')' }, g);
        node('path', { d: d, 'class': 'edge-line', style: 'fill:none' }, g);
      }
      if (hot) blaze(s.id, 'f', g);
      var lines = wrap(s.name);
      lines.forEach(function (t, i) { node('text', { y: lines.length === 1 ? 5 : -4 + i * 17.5 }, g).textContent = t; });
      if (st === 'got') node('path', { d: 'M' + (W - 13) + ' ' + (-H + 1) + ' l6 8 l13 -17', 'class': 'tick' }, g);
      if (s.id === goal) node('path', { d: 'M' + (-W + 10) + ' ' + (-H + 4) + ' v-30 l24 8 l-24 9', 'class': 'flag' }, g);
    });
    MapGami.place({ svg: svg, grad: grad, tall: tall, at: at, W: W, H: H, next: nxt });
    if (sel) light(sel);
  }
  function light(id) {
    MapGami.look(id);
    document.querySelectorAll('#v-map .edge').forEach(function (e) { e.classList.toggle('on', !!id && (e.dataset.a === id || e.dataset.b === id)); });
    document.querySelectorAll('#v-map .stone').forEach(function (g) { g.classList.toggle('sel', g.dataset.id === id); });
  }

  /* ---- the panel for one stone ---- */
  function names(ids) { return ids.map(function (n) { return '<li class="' + (Store.done(n) ? 'y ' : '') + 'lv' + by[n].level + '"><a href="#" data-to="' + n + '">' + UI.esc(by[n].name) + '</a></li>'; }).join(''); }
  function open(id) {
    if (by[id].level === 4 && !document.getElementById('grad').open) unfold(true);
    sel = id; light(id);
    var s = by[id], st = state(id), after = Store.shown().filter(function (o) { return o.needs.indexOf(id) >= 0; }).map(function (o) { return o.id; });
    var goal = Store.route().goal, step = Store.nextStep(id), n = STEPS[id].steps.length, did = Store.stepsDone(id);
    panel.className = 'lv' + s.level;
    panel.innerHTML =
      '<button type="button" class="quiet x">Close</button>' +
      '<div class="level">' + LEVELS[s.level].name + '</div><h2>' + UI.esc(s.name) + '</h2>' +
      '<p class="idea">' + UI.esc(s.idea) + '</p>' +
      '<p class="small">' + (did ? did + ' of ' + n + ' steps done' : n + ' steps') + (st === 'got' ? '. You learned this.' : '') + '</p>' +
      (fireline(id) ? '<p class="hot"><a href="' + UI.topicUrl(id, Store.fires(id)[0].s) + '">' + fireline(id) + '</a></p>' : '') +
      '<div class="acts"><a class="btn go" href="' + UI.topicUrl(id, did && step >= 0 ? step : null) + '">' + (st === 'got' ? 'Look at it again' : did ? 'Continue' : st === 'later' ? 'Look inside anyway' : 'Start') + '</a>' +
      (st === 'got' ? '' : '<button type="button" class="btn" data-act="goal" aria-pressed="' + (goal === id) + '">' + (goal === id ? 'Stop heading for this' : 'Make this my destination') + '</button>' +
      '<button type="button" class="btn" data-act="known" aria-pressed="' + (st === 'known') + '">' + (st === 'known' ? 'I don’t know this after all' : 'I already know this') + '</button>') + '</div>' +
      (s.needs.length ? '<h3>What it needs</h3><ul class="plain ticks">' + names(s.needs) + '</ul>' : '<h3>What it needs</h3><p>Nothing. Everyone starts here.</p>') +
      (after.length ? '<h3>What it opens</h3><ul class="plain ticks">' + names(after) + '</ul>' : '') +
      '<h3>The steps</h3><ol class="plain ticks">' + STEPS[id].steps.map(function (t, i) { return '<li class="' + (Store.stepDone(id, i) ? 'y' : '') + '"><a href="' + UI.topicUrl(id, i) + '">' + UI.esc(t.t) + '</a></li>'; }).join('') + '</ol>';
    panel.hidden = false; panel.scrollTop = 0;
    var top = innerWidth <= 700 && stoneAt(id);
    if (top && top.getClientRects().length) { var box = top.getBoundingClientRect(), free = panel.getBoundingClientRect().top; if (box.bottom > free - 12 || box.top < 0) scrollBy({ top: (box.top + box.bottom - free) / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
    panel.querySelector('.x').onclick = shut;
    panel.onclick = function (e) {
      var to = e.target.closest('[data-to]'), act = (e.target.closest('[data-act]') || { dataset: {} }).dataset.act;
      if (to) { e.preventDefault(); open(to.dataset.to); }
      if (act === 'goal') { Store.setGoal(goal === id ? null : id); refresh(); open(id); }
      if (act === 'known') { Store.setKnown([id], st !== 'known'); refresh(); open(id); }
    };
  }
  function shut(stay) {                                  /* stay: leave the focus where the click put it */
    var id = sel; sel = null; panel.hidden = true; light(null);
    var g = stay !== true && id && stoneAt(id); if (g && g.getClientRects().length) g.focus({ preventScroll: true });
  }

  /* ---- the path, as a list ---- */
  function drawPath() {
    var goal = Store.route().goal, only = goal && by[goal] && !Store.done(goal) ? Store.path(goal) : null, nxt = Store.next();
    var html = only ? '<p class="small" style="margin:1rem 0 0">The way to ' + UI.esc(by[goal].name) + '. <button type="button" class="linkish" id="all">Show every topic instead</button></p>' : '';
    [1, 2, 3, 4].forEach(function (l) {
      var list = STONES.filter(function (s) { return s.level === l && (!only || only.indexOf(s.id) >= 0); });
      if (!list.length) return;
      var folds = l === 4 && !only;
      if (folds) html += '<details class="fold-grad" id="grad-list"' + (Store.gradOpen() ? ' open' : '') + '>' + FOLD;
      html += '<div class="level-block lv' + l + '">' + (folds ? '' : '<h2>' + LEVELS[l].name + '</h2>') + (only ? '' : '<p>' + LEVELS[l].line + '</p>') + '<ol class="pathlist">' + list.map(function (s) {
        var st = state(s.id), miss = s.needs.filter(function (n) { return !Store.done(n); });
        return '<li class="' + st + (s.id === nxt ? ' here' : '') + '" style="--p:' + Math.round(Store.stepsDone(s.id) / STEPS[s.id].steps.length * 100) + '%"><i class="dot"></i><a href="' + UI.topicUrl(s.id) + '"><b>' + UI.esc(s.name) + '</b><span>' + UI.esc(s.idea) + '</span>' +
          (st === 'later' ? '<span>First: ' + miss.map(function (n) { return UI.esc(by[n].name); }).join(', ') + '</span>' : st === 'started' ? '<span>' + Store.stepsDone(s.id) + ' of ' + STEPS[s.id].steps.length + ' steps done</span>' : '') + (fireline(s.id) ? '<span class="hot">' + fireline(s.id) + '</span>' : '') + '</a></li>';
      }).join('') + '</ol></div>' + (folds ? '</details>' : '');
    });
    var box = document.getElementById('path'); box.innerHTML = html;
    var all = document.getElementById('all'); if (all) all.onclick = function () { Store.setGoal(null); refresh(); };
    watch(document.getElementById('grad-list'));
  }

  /* ---- the part that stays folded ---- */
  var FOLD = '<summary><b>' + LEVELS[4].name + '</b> <span>A little more map, for anyone who wants it.</span></summary>';
  /* The map and the list share one fold, and it stays the way it was left. */
  function watch(d) {
    if (d) d.addEventListener('toggle', function () { if (d.open !== Store.gradOpen()) { if (!d.open && sel && by[sel].level === 4) shut(); unfold(d.open); } });
  }
  function unfold(on) {
    Store.setGrad(on);
    ['grad', 'grad-list'].forEach(function (i) { var d = document.getElementById(i); if (d) d.open = on; });
    drawNow(); drawMap();
  }

  /* ---- what now ---- */
  function drawNow() {
    var box = document.getElementById('now'), id = Store.next(), due = Store.due(), goal = Store.route().goal, h, p, btn;
    if (Store.isNew()) {
      h = 'Hello. I’m Gami, and this is all of it, up to the point where you won’t need me.';
      p = 'Forty-four topics, from counting to the edge of a degree. Everything is free, and nobody asks who you are. Tell me where to start you off.';
      btn = '<button type="button" class="btn go" id="check">Find my starting point</button><a href="' + UI.topicUrl('arith') + '">Start from the very beginning</a><button type="button" class="linkish" id="alone">I’ll find my own way</button>';
    } else if (!id) {
      h = 'That is every stone.'; p = 'You don’t need a map any more. I wrote you something for the road.';
      btn = '<a class="btn go" href="' + SITE + 'room.html">Go and see Gami</a>' + (Store.gradShown() ? '' : '<button type="button" class="linkish" id="more">There is a little more, if you want it</button>');
    } else {
      var s = by[id], step = Store.nextStep(id), t = STEPS[id].steps[step], first = !Store.stepsDone(id);
      h = first ? 'Next: ' + UI.esc(s.name) : UI.esc(t.t); p = first ? UI.esc(s.idea) : UI.esc(s.name) + ', step ' + (step + 1) + ' of ' + STEPS[id].steps.length + '. ' + UI.esc(t.q);
      btn = '<a class="btn go" href="' + UI.topicUrl(id, first ? null : step) + '">' + (first ? 'Start' : 'Continue') + '</a>' +
        (due.length ? '<a href="' + SITE + 'you.html#again">' + UI.plural(due.length, 'old step') + ' to try again</a>' : '') +
        (Store.fires().length ? '<a class="hot" href="' + SITE + 'you.html#fire">' + fireline() + '</a>' : '') +
        '<button type="button" class="linkish" id="check">' + (goal ? 'Change where I’m going' : 'Choose a destination') + '</button>';
    }
    box.innerHTML = '<img class="gami-img" src="' + SITE + 'assets/thumb.webp" alt="Gami, giving a thumbs up" width="474" height="290"><div><h1>' + h + '</h1><p>' + p + '</p><div class="row">' + btn + '</div></div>';
    UI.math(box);
    var c = document.getElementById('check'); if (c) c.onclick = function () { Store.isNew() ? check(0, []) : goals(); };
    var a = document.getElementById('alone'); if (a) a.onclick = function () { Store.begin(); refresh(); var n = document.querySelector('#now a'); if (n) n.focus({ preventScroll: true }); };
    var m = document.getElementById('more'); if (m) m.onclick = function () { view('map'); unfold(true); document.getElementById('grad').scrollIntoView({ block: 'nearest' }); };
    function count(list) { return list.filter(function (s) { return Store.learned(s.id); }).length; }
    var got = count(CORE), extra = count(BEYOND);
    document.getElementById('tally').textContent = got + ' of ' + CORE.length + ' learned' + (extra ? ', and ' + extra + ' beyond' : '');
  }

  /* ---- where should I start? ---- */
  var sheet;
  function show(html) { sheet.hidden = false; sheet.innerHTML = html; UI.math(sheet); sheet.scrollIntoView({ block: 'nearest' }); var b = sheet.querySelector('h2'); if (b) { b.tabIndex = -1; b.focus({ preventScroll: true }); b.style.outline = 'none'; } }
  function check(i, known) {
    if (i >= CHECKS.length) return finish(known);
    var c = CHECKS[i];
    show('<h2>Could you do this on paper?</h2><p class="count">Question ' + (i + 1) + ' of at most ' + CHECKS.length + '. Nobody is marking it. Stop at the first one you can’t do.</p><div class="q">' + c.q + '</div><div class="a" hidden>' + c.a + '</div>' +
      '<div class="row"><button type="button" class="btn go" data-y>Yes, I could</button><button type="button" class="btn" data-n>Not yet</button><button type="button" class="linkish" data-s>Show the answer</button></div>');
    sheet.querySelector('[data-y]').onclick = function () { check(i + 1, known.concat(c.knows)); };
    sheet.querySelector('[data-n]').onclick = function () { finish(known); };
    sheet.querySelector('[data-s]').onclick = function () { sheet.querySelector('.a').hidden = false; this.remove(); };
  }
  function finish(known) {
    Store.begin();
    var all = {}; known.forEach(function (k) { all[k] = 1; Object.keys(Store.below(k)).forEach(function (b) { all[b] = 1; }); });
    Store.setKnown(Object.keys(all), true); refresh(); goals(true);
  }
  function goals(fresh) {
    show('<h2>Is there somewhere you want to end up?</h2><p>I’ll mark the way there. You can change your mind whenever you like, or pick any stone on the map.</p><div class="goals">' +
      GOALS.filter(function (g) { return !Store.done(g.id); }).map(function (g) { return '<button type="button" class="quiet" data-g="' + g.id + '">' + g.say + '</button>'; }).join('') +
      '</div><div class="row"><button type="button" class="btn" data-g="">All of it, in order</button>' + (fresh ? '' : '<button type="button" class="linkish" data-c>Find my starting point</button><button type="button" class="linkish" data-x>Never mind</button>') + '</div>');
    sheet.onclick = function (e) {
      var g = e.target.closest('[data-g]');
      if (e.target.closest('[data-c]')) { sheet.onclick = null; check(0, []); return; }
      if (e.target.closest('[data-x]')) { sheet.hidden = true; sheet.onclick = null; return; }
      if (!g) return;
      Store.setGoal(g.dataset.g || null); sheet.hidden = true; sheet.onclick = null; refresh(); scrollTo(0, 0);
    };
  }

  function view(v) {
    ['map', 'path'].forEach(function (k) {
      document.getElementById('v-' + k).hidden = k !== v;
      document.getElementById('t-' + k).setAttribute('aria-selected', k === v);
    });
  }
  /* the wide map needs about 880px before its writing gets too small to read */
  function fits() { return document.querySelector('main').clientWidth - 32 >= 860; }
  function refresh() { tall = !fits(); document.getElementById('grad').open = Store.gradOpen(); drawNow(); drawMap(); drawPath(); }
  window.addEventListener('resize', function () { if (tall === fits()) { tall = !tall; drawMap(); } });
  window.applyProgressVisuals = refresh;

  document.addEventListener('DOMContentLoaded', function () {
    svg = document.getElementById('map'); grad = document.getElementById('gradmap');
    var fold = document.getElementById('grad'); fold.insertAdjacentHTML('afterbegin', FOLD); fold.open = Store.gradOpen(); watch(fold);
    panel = document.getElementById('panel'); sheet = document.getElementById('sheet');
    view('map');
    document.getElementById('t-map').onclick = function () { view('map'); };
    document.getElementById('t-path').onclick = function () { view('path'); };
    [svg, grad].forEach(function (svg) {
    svg.addEventListener('click', function (e) { var g = e.target.closest('.stone'); if (g) open(g.dataset.id); });
    svg.addEventListener('keydown', function (e) { var g = e.target.closest('.stone'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(g.dataset.id); panel.querySelector('.go').focus(); } });
    svg.addEventListener('mouseover', function (e) { var g = e.target.closest('.stone'); if (!sel) light(g ? g.dataset.id : null); });
    });
    /* a click anywhere outside the panel closes it. A stone opens its own instead, and dragging out of the panel to select text is not a click outside. */
    var inside = false;
    document.addEventListener('mousedown', function (e) { inside = panel.contains(e.target); }, true);
    document.addEventListener('click', function (e) {
      var from = inside; inside = false;
      if (!panel.hidden && !from && !panel.contains(e.target) && !(e.target.closest && e.target.closest('.stone'))) shut(true);
    }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) shut(); });
    refresh();
    /* links from the old site look like #calculus, #something/calculus or #gami */
    var h = decodeURIComponent(location.hash.slice(1)).split('/');
    if (h[0] === 'gami') { location.replace(SITE + 'room.html'); return; }
    h = h.filter(function (p) { return by[p]; })[0]; if (h) open(h);
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) refresh(); });
})();
