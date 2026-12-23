/* Gami on the map. He stands on the stone that comes next. When that changes he goes there himself, and he
   only ever jumps, from stone to stone, following the lines from one to the next. Dimo comes along. home.js calls place() each time it draws the map, and look() when a stone is pointed at. */
(function () {
  var NS = 'http://www.w3.org/2000/svg', K = .125, still = matchMedia('(prefers-reduced-motion: reduce)');
  var M = null, el, rig, img, hit, dimo, ARMS = Gami.arms(), by = Store.byId;
  var me = { x: 0, by: 0, tilt: 0, ex: 0, ey: 0, blink: 3 }, px = 0, py = 0, home = null, spot = null, key = '';
  var legs = null, going = null, wait = 0, t = 0, last = 0, pointed = null, glance = 2, idly = null, timer, playing = false, land = 0, joy = 0, trip = null, away = 12, seen = false, look = 0;
  function between(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function ease(dt, k) { return 1 - Math.exp(-dt * k); }

  /* where he was left, and what was learned by then */
  function memory() { try { return JSON.parse(localStorage.getItem('mwg_gami')) || {}; } catch (e) { return {}; } }
  function learned() { return STONES.filter(function (s) { return Store.learned(s.id); }).map(function (s) { return s.id; }); }
  function remember(id) { try { localStorage.setItem('mwg_gami', JSON.stringify({ at: id, got: learned() })); } catch (e) {} }

  function sheet(id) { return by[id].level === 4 ? M.grad : M.svg; }
  function top(id) { return [M.at[id].x, M.at[id].y - M.H - 1]; }              /* where his hands go on a stone */
  function hot(id) { return Store.fires(id).length > 0; }
  /* He does not stand in the fire. If a stone is burning he waits on one that leads to it, and watches. */
  function perch(id) {
    if (!id || !hot(id)) return id;
    var near = by[id].needs.filter(function (n) { return !hot(n) && sheet(n) === sheet(id); }).sort(function (p, q) { return gap(p, id) - gap(q, id); }); return near[0] || id;
  }
  function gap(a, b) { return Math.hypot(M.at[a].x - M.at[b].x, M.at[a].y - M.at[b].y); }
  function layer() {
    el = document.createElementNS(NS, 'g'); el.setAttribute('id', 'map-gami'); el.setAttribute('aria-hidden', 'true');
    el.innerHTML = Gami.DIMO + '<g class="him"><image class="gami-svg"/>' + Gami.RIG + '<ellipse class="hit" cy="-15" rx="24" ry="15"/></g>';
    rig = Gami.pieces(el); img = el.querySelector('.him image'); img.style.display = 'none'; hit = el.querySelector('.him .hit');
    dimo = Gami.newDimo(el.querySelector('.dimo')); dimo.size = .62; dimo.x = dimo.y = 0;
    dimo.el.insertAdjacentHTML('beforeend', '<circle class="hit" cy="-6" r="12"/>');
    el.querySelector('.him').addEventListener('click', function (e) { e.stopPropagation(); touched(); });
    dimo.el.addEventListener('click', function (e) { e.stopPropagation(); if (!still.matches && !legs && !going && !trip) away = 0; });
  }
  function put(svg) { if (home !== svg) { home = svg; dimo.fold = 0; dimo.hide = false; trip = null; dimo.x = px + 44; dimo.y = py - 14; } (svg === over ? over.firstChild : svg).appendChild(el); }

  function place(o) {
    M = o; if (!el) layer();
    var mem = memory(), now = learned(), fresh = (mem.got || now).length ? now.filter(function (i) { return (mem.got || now).indexOf(i) < 0; }) : now;
    var to = perch(o.next || (by[mem.at] ? mem.at : null)), k = (o.tall ? 'tall ' : 'wide ') + to;
    if (!to) { el.remove(); home = null; return; }
    if (k === key && home) { put(home); return; }                            /* the map was only drawn again */
    key = k; legs = going = trip = null; dimo.hide = false; stop();
    /* he sets out from the stone that was just learned, if there is one, or else from where he was */
    var from = fresh.length === 1 ? perch(fresh[0]) : mem.at;
    if (still.matches || !by[from] || from === to) { stand(to); remember(to); }
    else { stand(from); going = to; wait = 1; }
    dimo.x = px + 44; dimo.y = py - 14; draw();
  }
  /* The two maps are two pictures with a heading in between. For a jump from one to the other he moves to a layer
     that lies over both, measured like the map he leaves, so the whole jump is seen. */
  var over = null;
  function aloft(svg) {
    var box = document.getElementById('v-map');
    if (!over) { over = document.createElementNS(NS, 'svg'); over.setAttribute('id', 'between'); over.setAttribute('aria-hidden', 'true'); over.appendChild(document.createElementNS(NS, 'g')); }
    box.appendChild(over); over.k = (shown(svg) ? svg : svg === M.grad ? M.svg : M.grad).getBoundingClientRect().width / svg.viewBox.baseVal.width;
    over.firstChild.setAttribute('transform', 'scale(' + over.k + ')');
  }
  function shown(svg) { return svg.getClientRects().length > 0 && (svg !== M.grad || document.getElementById('grad').open); }
  function above(svg, p) {                               /* a point of a map, on that layer. A folded map is its heading. */
    var o = over.getBoundingClientRect(), fold = !shown(svg), b = (fold ? document.getElementById('grad') : svg).getBoundingClientRect(), k = b.width / svg.viewBox.baseVal.width;
    return [(b.left - o.left + p[0] * k) / over.k, (b.top - o.top + (fold ? 20 : p[1] * k)) / over.k];
  }
  function move(layer, dx, dy) { dimo.x += dx; dimo.y += dy; home = layer; (layer === over ? over.firstChild : layer).appendChild(el); }
  function stand(id) { spot = id; var p = top(id); px = p[0]; py = p[1]; put(sheet(id)); }

  /* ---- the way there ---- */
  function route(a, b) {                                /* the shortest way over the lines, forwards or backwards */
    var far = {}, came = {}, open = [a], id; far[a] = 0;
    while (open.length) {
      open.sort(function (p, q) { return far[p] - far[q]; }); id = open.shift(); if (id === b) break;
      Store.core.forEach(function (s) {
        if (s.id !== id && s.needs.indexOf(id) < 0 && by[id].needs.indexOf(s.id) < 0) return;
        if (s.id === id) return;
        var n = far[id] + gap(id, s.id);
        if (far[s.id] === undefined || n < far[s.id]) { far[s.id] = n; came[s.id] = id; if (open.indexOf(s.id) < 0) open.push(s.id); }
      });
    }
    if (far[b] === undefined) return null;
    var way = [b]; while (way[0] !== a) way.unshift(came[way[0]]); return way;
  }
  function jump(a, b) { return { a: a, b: b }; }
  function plan(a, b) {
    var A = sheet(a), B = sheet(b);
    if (A !== B) return [{ over: A, a: top(a), b: top(b), id: b }];       /* over the fold, in one go */
    /* one stone at a time when they are close, over some of them when it is far, and never onto one that burns */
    var way = (A === M.svg && route(a, b) || [a, b]).filter(function (id, i, l) { return i === 0 || i === l.length - 1 || !hot(id); });
    var step = Math.ceil((way.length - 1) / 6), list = way.filter(function (_, i) { return i % step === 0 || i === way.length - 1; });
    return list.slice(1).map(function (id, i) { return Object.assign(jump(top(list[i]), top(id)), { id: id }); });
  }

  /* ---- one step ---- */
  function hands() { ARMS.forEach(function (m) { m.x = m.h[0]; m.y = m.h[1]; }); }
  function leap(g, dt) {
    g.t = (g.t || 0) + dt; var ready = .2, far, T;
    if (g.over && home !== over) { aloft(g.over); g.a = above(g.over, g.a); move(over, g.a[0] - px, g.a[1] - py); px = g.a[0]; py = g.a[1]; }
    if (g.over) g.b = above(sheet(g.id), top(g.id));      /* asked again each time, in case the page moved under him */
    far = Math.hypot(g.b[0] - g.a[0], g.b[1] - g.a[1]); T = Math.max(.55, Math.min(g.over ? 1.6 : 1.1, .4 + far / 480));
    if (g.t < ready) { me.by += (46 - me.by) * ease(dt, 18); hands(); face((g.b[0] - g.a[0]) / far, (g.b[1] - g.a[1]) / far, dt); return false; }
    /* thrown, not slid: up from here, over the top, down onto the stone */
    var u = Math.min(1, (g.t - ready) / T), peak = Math.min(g.a[1], g.b[1]) - 26 - Math.min(home === M.grad ? 32 : 45, far * .1), r = Math.sqrt(g.a[1] - peak), f = Math.sqrt(g.b[1] - peak), w = u * (r + f) - r;
    var open = Math.sin(Math.PI * u), side = !g.over && Math.abs(g.b[0] - g.a[0]) < 40 && far > 130 ? (g.a[0] < home.viewBox.baseVal.width / 2 ? 1 : -1) * 105 : 0;      /* straight up or down, he goes round what is in between */
    px = g.a[0] + (g.b[0] - g.a[0]) * u + side * open; py = peak + w * w;
    ARMS.forEach(function (m) { m.x = m.h[0] - m.side * 34 * open; m.y = m.h[1] - 62 * open; });
    me.by += (-6 - me.by) * ease(dt, 14); me.tilt += ((g.b[0] - g.a[0]) / (far || 1) * .16 * open - me.tilt) * ease(dt, 12); face((g.b[0] - g.a[0]) / (far || 1), w / (r + f), dt);
    if (u < 1) return false;
    if (g.over) { var end = top(g.id); move(sheet(g.id), end[0] - px, end[1] - py); px = end[0]; py = end[1]; }
    land = .22; return true;
  }
  /* His face and body turn towards something. His eyes are only so big here, so the rest of him leans that way too. */
  function face(dx, dy, dt) {
    var e = ease(dt, 7); me.ex += (dx * 13 - me.ex) * e; me.ey += (dy * 20 - me.ey) * e; me.x += (dx * 12 - me.x) * e;
  }
  function frame(now) {
    requestAnimationFrame(frame);
    if (!el || !home || now - last < 30) return;
    var dt = Math.min(.06, (now - last) / 1000); last = now;
    if ((look -= dt) < 0) { look = .3; seen = visible(spot) || !!going && visible(going) || !!legs; }
    if (!seen || still.matches) return;
    t += dt; if ((me.blink -= dt) < 0) me.blink = between(2.5, 7);
    if (going && !playing && shown(sheet(going)) && (wait -= dt) < 0) { legs = plan(spot, going); going = null; }
    if (legs) {
      if (land > 0) rest(dt);
      else if (leap(legs[0], dt)) {
        var done = legs.shift(); if (done.id) spot = done.id; hands();
        if (!legs.length) { legs = null; remember(spot); joy = 1.1; glance = 1.5; }
      }
    } else if (!playing) rest(dt);
    company(dt); draw();
  }
  function rest(dt) {
    hands(); land -= dt; if (joy > 0) joy -= dt;
    var see = pointed && by[pointed] && sheet(pointed) === home && pointed !== spot ? M.at[pointed] : trip && trip.on ? dimo : null;
    if (!see) {
      if ((glance -= dt) < 0) {                          /* on his own he looks at Dimo, at what is burning, or straight at you */
        var fire = Store.core.filter(function (s) { return s.id !== spot && hot(s.id); }), r = Math.random(); glance = between(1.8, 4.5);
        idly = home === M.svg && fire.length && r < .4 ? M.at[pick(fire).id] : r < .65 ? dimo : null;
      }
      see = idly;
    }
    var dx = see ? see.x - px : 0, dy = see ? see.y - (py - 22) : 0, n = Math.max(30, Math.hypot(dx, dy)); face(dx / n, dy / n, dt);
    me.tilt += (dx / n * .09 - me.tilt) * ease(dt, 7);
    me.by += ((land > 0 ? 40 : joy > 0 ? 4 - 30 * Math.abs(Math.sin(joy * 8)) : 4 + 4 * Math.sin(t * 1.9)) - me.by) * ease(dt, land > 0 ? 26 : 16);
  }

  /* ---- Dimo ---- */
  function company(dt) {
    var d = dimo; Gami.turn(d, dt, d.hide || d.fold < 1 ? 7 : legs ? 2.5 : 1);
    if (trip) {
      /* gone from beside him, then there on another stone, then back. It does not cross the map in between. */
      trip.t += dt;
      if (d.fold === 0 && d.hide) { trip.n++; if (trip.n === 2 || legs || going) { trip = null; away = between(16, 32); d.x = px + 44; d.y = py - 14; } else { d.x = trip.p[0]; d.y = trip.p[1]; trip.on = true; trip.t = 0; } d.hide = false; }
      else if (trip && !d.hide && (trip.t > 4 || legs)) { d.hide = true; trip.on = false; }
      return;
    }
    if (!d.hide && !legs && !going && !playing && (away -= dt) < 0) {
      var id = outing(); away = 6; if (id) { var c = M.at[id]; trip = { p: [c.x, c.y - M.H - 2], t: 0, n: 0 }; d.hide = true; return; }
    }
    var side = legs && legs[0].b[0] > legs[0].a[0] ? -1 : 1, e = ease(dt, legs ? 5 : 3); d.x += (px + side * 44 - d.x) * e; d.y += (py - 14 - d.y) * e;
  }
  function outing() {                                    /* a burning stone, where you are heading, or something this one opens */
    var goal = Store.route().goal, ok = STONES.filter(function (s) { return s.id !== spot && sheet(s.id) === home && visible(s.id) && Math.hypot(M.at[s.id].x - px, M.at[s.id].y - py) > 90; });
    function some(f) { var l = ok.filter(f); return l.length ? pick(l).id : null; }
    var r = Math.random(); return r < .35 && some(function (s) { return hot(s.id); }) || r < .6 && some(function (s) { return s.id === goal; }) || r < .85 && some(function (s) { return s.needs.indexOf(spot) >= 0; }) || some(function () { return true; });
  }

  function visible(id) {
    if (!id || !shown(sheet(id))) return false; var g = document.querySelector('#v-map .stone[data-id="' + id + '"]'), b = g && g.getClientRects().length && g.getBoundingClientRect();
    return !!b && b.bottom > 0 && b.top < innerHeight && b.right > 0 && b.left < innerWidth;
  }
  function draw() {
    var at = 'translate(' + px.toFixed(2) + ' ' + py.toFixed(2) + ')';
    hit.setAttribute('transform', at);
    if (!playing) Gami.draw(rig, me, ARMS, at + ' scale(' + K + ')');
    Gami.dimo(dimo, 6 + 2 * Math.sin(dimo.t * 1.7), px, py - 22, true);
  }

  /* ---- touched ---- */
  function stop() { if (!playing) return; clearTimeout(timer); playing = false; img.style.display = 'none'; rig.show.style.display = ''; }
  function touched() {
    if (still.matches || legs || going) return;
    var name = Gami.touched(), m = Gami.MOVES[name], k = 448 * K / (m[3] - m[2]); stop(); playing = true;
    img.setAttribute('width', m[0] * k); img.setAttribute('height', m[1] * k); img.setAttribute('x', px - (m[2] + m[3]) / 2 * k); img.setAttribute('y', py - m[4] * k);
    img.setAttribute('href', SITE + 'assets/' + name + '.webp'); img.style.display = ''; rig.show.style.display = 'none';
    timer = setTimeout(stop, Math.max(1500, m[5]));
  }

  window.MapGami = { place: place, look: function (id) { pointed = id; } };
  requestAnimationFrame(frame);
})();
