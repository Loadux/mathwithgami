/* Gami and Dimo, for every page that lets them move: the room and the map. */
(function () {
  var G = window.Gami = { MID: 320, SOLE: 407 };
  function between(a, b) { return a + Math.random() * (b - a); }
  function ease(dt, k) { return 1 - Math.exp(-dt * k); }
  var deg = G.deg = function (r) { return (r * 57.29578).toFixed(2); };

  /* ---- Gami moving: [width, height, left, right, feet, milliseconds] measured from each drawing ---- */
  G.MOVES = {
    dance: [600, 465, 103, 520, 442, 2400],
    jump: [600, 465, 75, 518, 414, 1636],
    levitate: [487, 514, 78, 397, 499, 3996],
    nice: [600, 465, 91, 552, 447, 2324],
    ok: [600, 465, 84, 534, 465, 2698],
    point: [600, 465, 68, 516, 414, 2982],
    sit: [600, 465, 70, 558, 433, 3700],
    stretch: [600, 465, 102, 516, 456, 2109],
    tear: [600, 465, 96, 544, 465, 3154],
    think: [600, 465, 92, 540, 465, 4686],
    wave: [600, 465, 96, 544, 407, 3550]
  };

  /* Touched, he does one of the drawn animations: any of the eleven, with these odds out of 64. */
  var TOUCHED = [['think', 8], ['ok', 8], ['jump', 8], ['sit', 8], ['stretch', 8], ['wave', 8], ['dance', 4], ['nice', 4], ['point', 4], ['levitate', 2], ['tear', 2]];
  G.touched = function () { var r = Math.random() * 64; for (var i = 0; i < TOUCHED.length; i++) if ((r -= TOUCHED[i][1]) < 0) return TOUCHED[i][0]; };

  /* ---- Gami, moving by himself ----
     His own drawing cut into eight pieces (assets/gami), never redrawn: body, two eyes, smile, and each arm
     in two halves that turn at the shoulder and the elbow. At rest they make exactly the picture they came
     from. He walks on his hands, like the drawing says. All numbers are in the drawing's own pixels. */
  var PARTS = { 'arm-l2': [96, 296, 41, 110], 'arm-l1': [120, 214, 84, 99], 'arm-r2': [507, 296, 37, 111], 'arm-r1': [431, 242, 93, 71], 'body': [180, 119, 271, 211], 'eye-l': [208, 164, 22, 26], 'eye-r': [412, 183, 16, 16], 'mouth': [261, 228, 111, 45] };
  G.RIG = '<g class="gami-svg gami-rig"><g>' + Object.keys(PARTS).map(function (n) {
    var b = PARTS[n]; return (n === 'body' ? '<g class="bod">' : '') + '<image data-n="' + n + '" href="' + SITE + 'assets/gami/' + n + '.webp" x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '"/>';
  }).join('') + '</g></g></g>';
  G.pieces = function (el) {
    var rig = { show: el.querySelector('.gami-rig') }; rig.all = rig.show.firstChild; rig.bod = rig.show.querySelector('.bod');
    rig.show.querySelectorAll('image').forEach(function (i) { rig[i.getAttribute('data-n')] = i; }); return rig;
  };
  G.arms = function () {
    return [[[190, 233], [128, 304], [104, 400]], [[446, 252], [515, 304], [536, 402]]].map(function (p, i) {
      var a = Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]), b = Math.atan2(p[2][1] - p[1][1], p[2][0] - p[1][0]);
      return { s: p[0], e: p[1], h: p[2], up: Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), low: Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]), a: a, b: b, side: i ? -1 : 1, x: p[2][0], y: p[2][1], t: 1, bend: 1 };
    });
  };
  G.body = function (me, p) {                           /* where a point of the body is now */
    var c = Math.cos(me.tilt), s = Math.sin(me.tilt), dx = p[0] - 316, dy = p[1] - 224;
    return [316 + me.x + dx * c - dy * s, 224 + me.by + dx * s + dy * c];
  };
  G.draw = function (rig, me, arms, where) {
    rig.all.setAttribute('transform', where + ' translate(' + -G.MID + ' ' + -G.SOLE + ')');
    arms.forEach(function (m, i) {
      var S = G.body(me, m.s), dx = m.x - S[0], dy = m.y - S[1], d = Math.max(30, Math.min(m.up + m.low - .3, Math.hypot(dx, dy)));
      var a = Math.atan2(dy, dx) + m.side * m.bend * Math.acos(Math.max(-1, Math.min(1, (m.up * m.up + d * d - m.low * m.low) / (2 * m.up * d))));
      var E = [S[0] + Math.cos(a) * m.up, S[1] + Math.sin(a) * m.up], f = Math.atan2(dy, dx), b = Math.atan2(S[1] + Math.sin(f) * d - E[1], S[0] + Math.cos(f) * d - E[0]), n = i ? 'r' : 'l';
      m.at = [E[0] + Math.cos(b) * m.low, E[1] + Math.sin(b) * m.low]; m.el = E;
      function turn(o, to, by, r) { o.setAttribute('transform', 'translate(' + to[0].toFixed(2) + ' ' + to[1].toFixed(2) + ') rotate(' + deg(r) + ') translate(' + -by[0] + ' ' + -by[1] + ')'); }
      turn(rig['arm-' + n + '1'], S, m.s, a - m.a); turn(rig['arm-' + n + '2'], E, m.e, b - m.b);
    });
    var shut = me.blink < .13 && me.blink > 0 ? .12 : 1;
    rig.bod.setAttribute('transform', 'translate(' + me.x.toFixed(2) + ' ' + me.by.toFixed(2) + ') rotate(' + deg(me.tilt) + ' 316 224)');
    rig['eye-l'].setAttribute('transform', 'translate(' + me.ex.toFixed(1) + ' ' + (me.ey + 180 * (1 - shut)).toFixed(1) + ') scale(1 ' + shut + ')');
    rig['eye-r'].setAttribute('transform', 'translate(' + me.ex.toFixed(1) + ' ' + (me.ey + 191 * (1 - shut)).toFixed(1) + ') scale(1 ' + shut + ')');
    rig.mouth.setAttribute('transform', 'translate(' + (me.ex * .7).toFixed(1) + ' ' + (me.ey * .5).toFixed(1) + ')');
  };

  /* ---- Dimo ----
     A small thing from four dimensions.
     It is a real tesseract: sixteen corners turned in four dimensions, then brought down to three and then two
     by perspective, so the inside passes through the outside the way it should. It floats, having no feet. */
  var CORNERS = [], EDGES = [];
  for (var ci = 0; ci < 16; ci++) {
    CORNERS.push([ci & 1 ? 1 : -1, ci & 2 ? 1 : -1, ci & 4 ? 1 : -1, ci & 8 ? 1 : -1]);
    for (var cb = 1; cb < 16; cb <<= 1) if (!(ci & cb)) EDGES.push([ci, ci | cb]);
  }
  /* up: how high it floats. gx, gy: what the eye is on. His relatives in the library bring their own corners and edges, d.V and d.E. */
  G.dimo = function (d, up, gx, gy, off) {
    var ca = Math.cos(d.a), sa = Math.sin(d.a), cb = Math.cos(d.b), sb = Math.sin(d.b), cc = Math.cos(d.c), sc = Math.sin(d.c), ct = .91, st = .41, R = 9.6;
    var P = (d.V || CORNERS).map(function (v) {
      var x = v[0] * ca - v[3] * sa, w = v[0] * sa + v[3] * ca, y = v[1] * cb - w * sb; w = v[1] * sb + w * cb;      /* turn in xw, then in yw */
      var k = 2.9 / (2.9 - w); x *= k; y *= k; var z = v[2] * k, x2 = x * cc - z * sc, z2 = x * sc + z * cc, y2 = y * ct - z2 * st, q = 7 / (7 - (y * st + z2 * ct));
      return [x2 * q * R, y2 * q * R, w];
    });
    var near = '', far = '', pts = P.slice().sort(function (p, q) { return p[0] - q[0] || p[1] - q[1]; }), low = [], high = [];
    (d.E || EDGES).forEach(function (e) { var p = P[e[0]], q = P[e[1]], s = 'M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + 'L' + q[0].toFixed(1) + ' ' + q[1].toFixed(1); if (p[2] + q[2] > 0) near += s; else far += s; });
    function side(list, p) { while (list.length > 1 && (list[list.length - 1][0] - list[list.length - 2][0]) * (p[1] - list[list.length - 2][1]) - (list[list.length - 1][1] - list[list.length - 2][1]) * (p[0] - list[list.length - 2][0]) <= 0) list.pop(); list.push(p); }
    pts.forEach(function (p) { side(low, p); }); pts.reverse().forEach(function (p) { side(high, p); });
    d.hull.setAttribute('d', 'M' + low.slice(0, -1).concat(high.slice(0, -1)).map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') + 'Z');
    d.near.setAttribute('d', near); d.far.setAttribute('d', far);
    var f = d.fold * d.fold * (3 - 2 * d.fold), s = Math.max(.001, f * d.size);
    d.el.setAttribute('transform', 'translate(' + d.x.toFixed(1) + ' ' + d.y.toFixed(1) + ')');
    d.bod.setAttribute('transform', 'translate(0 ' + (-up - (d.up || 0)).toFixed(1) + ') scale(' + s.toFixed(3) + ')');
    d.shade.setAttribute('opacity', off ? 0 : (.2 * f).toFixed(2));
    var ex = gx - d.x, ey = gy - d.y + up, n = Math.max(1, Math.hypot(ex, ey));
    /* The eye is a ball in four dimensions as well, and what is in the room is one slice of it. The pupil is a
       cap on that ball, looking at Gami. When it turns towards w, the slice cuts a smaller and smaller piece of
       it, then none; past that it is back, on the far side, seen through the eye. */
    var g3 = [ex / n * .74, ey / n * .74, .673], turn = .3 * Math.sin(d.t * .9) + d.roll, c3 = Math.cos(turn), size = Math.abs(c3), sign = c3 < 0 ? -1 : 1;
    [[d.iris, .53], [d.pupil, .83]].forEach(function (q) {
      if (size <= q[1]) return q[0].setAttribute('opacity', 0);
      var cosB = q[1] / size, rad = 6.6 * Math.sqrt(1 - cosB * cosB), x = g3[0] * sign * cosB * 6.6, y = g3[1] * sign * cosB * 6.6;
      q[0].setAttribute('rx', (rad * g3[2]).toFixed(2)); q[0].setAttribute('ry', rad.toFixed(2)); q[0].setAttribute('opacity', sign > 0 ? 1 : .35);
      q[0].setAttribute('transform', 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') rotate(' + deg(Math.atan2(g3[1], g3[0])) + ')');
    });
  };
  G.DIMO = '<g id="gami-dimo" class="dimo"><title>Dimo. The rest of it is in a direction you cannot point at.</title><ellipse class="shade" rx="13" ry="3"/><g class="bod"><path class="hull"/><path class="far"/><path class="near"/><circle class="white" r="6.6"/><ellipse class="iris"/><ellipse class="pupil"/></g></g>';
  G.newDimo = function (el) {
    var d = { dimo: true, el: el, roll: 0, look: 4, a: .5, b: .3, c: .5, t: 0, spin: 1, size: 1, fold: 1, life: 1e9 };
    ['shade', 'bod', 'hull', 'far', 'near', 'iris', 'pupil'].forEach(function (n) { d[n] = el.querySelector('.' + n); }); return d;
  };
  G.turn = function (d, dt, want) {
    d.spin += (want - d.spin) * ease(dt, 6); d.t += dt; d.a += dt * .62 * d.spin; d.b += dt * .37 * d.spin; d.c += dt * .25 * d.spin;
    /* every so often, and whenever it is thrown, the eye goes all the way round through w */
    if (d.roll) { d.at = Math.min(1, d.at + dt / 2.8); d.roll = d.at < 1 ? d.at * d.at * (3 - 2 * d.at) * 2 * Math.PI : 0; } else if ((d.look -= dt) < 0 || d.ride === 'air' && d.look < 5) { d.look = between(6, 12); d.at = 0; d.roll = 1e-4; }
    d.fold = Math.max(0, Math.min(1, d.fold + (d.hide ? -dt : dt) / .5));
  };
})();
