/* Gami's room, after the sketch: shield on the left, a clock, a plant, Gami, the fire.
   Everything drawn here reflects something real. The talking is in gami-talk.js. */

/* What gami-talk.js expects to find. */
var ROOT = { id: 'math', label: 'the map', children: [1, 2, 3, 4].map(function (l) {
  return { id: 'level-' + l, label: LEVELS[l].name, children: STONES.filter(function (s) { return s.level === l; }).map(function (s) { return { id: s.id, label: s.name }; }) };
}) };
var nodes = STONES.map(function (s) { return { id: s.id, group: s.level - 1 }; });
var AREA_NAMES = [1, 2, 3].concat(Store.gradShown() ? 4 : []).map(function (l) { return LEVELS[l].name; });
function gotoNode(id) { location.href = UI.topicUrl(id); }

(function () {
  /* the plant is in crown when every problem up to Advanced is solved. Graduate ones are extra, so it does not count them */
  var total = Store.core.reduce(function (n, s) { return n + STEPS[s.id].steps.reduce(function (m, t) { return m + t.x.length; }, 0); }, 0);
  /* The plant changes form at these many solved problems, and never goes back a form for being left alone. */
  var PHASES = [0, 1, 12, 40, 90, 160, total], NAMES = ['a seed', 'a sprout', 'a cluster', 'a thicket', 'a biter', 'a watcher', 'in crown'];
  window.__plantState = function () {
    var p = 0, w = Store.work(), n = Store.core.reduce(function (n, s) { STEPS[s.id].steps.forEach(function (t, i) { t.x.forEach(function (_, x) { if (Store.solved(s.id, i, x, w)) n++; }); }); return n; }, 0);
    PHASES.forEach(function (at, i) { if (n >= at) p = i; });
    return { best: n, phase: p, stage: p, name: NAMES[p], next: PHASES[p + 1] || 0, wilted: false };
  };
  window.__fireCount = function () { return Store.fires().length; };

  /* The room has two arrangements of the same things: wide, after the sketch, and upright for narrow
     screens, where the shield hangs above a low hearth and Gami sits in front. Nothing ever slides. */
  var WIDE = { box: '0 0 1200 584', floor: [[0, 500, 380, 506], [462, 505, 830, 503], [826, 504, 1200, 508]], crest: '', clock: '', hearth: '', pot: '', potAt: [0, 0, 1], walk: [30, 1170, 520, 556], gami: [622, 572, 246], roam: [225, 790], fire: [1014, 440], face: [622, 150], crests: [[128, 250], [320, 250], [222, 390], [224, 292]], under: 80 };
  var TALL = { box: '-9 -7 449 499', floor: [[0, 420, 236, 422]], crest: 'translate(224 -34) scale(.52)', clock: 'translate(-277 5) scale(.64)', hearth: 'translate(-213 137) scale(.56)', low: true, pot: 'translate(-359 -43) scale(.95)', potAt: [-359, -43, .95], walk: [8, 424, 438, 476], gami: [215.5, 482, 186], roam: [105, 330], fire: [355, 372], face: [121, 100], crests: [[125, 227], [326, 227], [225, 362], [225, 268]], under: 83, mantel: 'M238 233 L446 231 L446 242 L240 243 Z' };
  var L = WIDE;

  /* ---- a hand that is not quite steady ---- */
  var h = 77;
  function r() { h = (h * 16807) % 2147483647; return h / 2147483647 - .5; }
  function ln(x1, y1, x2, y2, w) {
    w = w == null ? 5 : w;
    return 'M' + (x1 + r() * w).toFixed(1) + ' ' + (y1 + r() * w).toFixed(1) + ' Q' + ((x1 + x2) / 2 + r() * w * 1.6).toFixed(1) + ' ' + ((y1 + y2) / 2 + r() * w * 1.6).toFixed(1) + ' ' + (x2 + r() * w).toFixed(1) + ' ' + (y2 + r() * w).toFixed(1) + ' ';
  }
  function box(x, y, w, hh) { return ln(x, y, x + w, y) + ln(x + w, y, x + w, y + hh) + ln(x + w, y + hh, x, y + hh) + ln(x, y + hh, x, y); }

  function shield() {
    var out = '<path class="ink fillcard" d="M48 84 Q210 100 392 92 Q424 200 404 330 Q384 440 214 492 Q90 466 62 380 Q32 230 48 84 Z"/>';
    /* two rows of small marks: creatures who came before */
    for (var row = 0; row < 2; row++) for (var i = 0; i < 9; i++) {
      var x = 82 + i * 35 + r() * 5, y = 122 + row * 32 + r() * 4, k = (i * 3 + row * 5) % 5;
      var d = ['M-7 6 L0 -8 L7 6 Z', 'M-7 -6 H7 V6 H-7 Z', 'M0 -8 L7 0 L0 8 L-7 0 Z', 'M-7 0 A7 7 0 1 0 7 0 A7 7 0 1 0 -7 0', 'M-7 -6 L7 6 M7 -6 L-7 6'][k];
      out += '<path class="old" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + (r() * 24).toFixed(1) + ')" d="' + d + '"/>';
    }
    /* three spaces: one for each level, and a small one between them once the Graduate stones are unfolded */
    var at = L.crests, sign = { 1: '+', 2: '∫', 3: '∞', 4: '∂' };
    [1, 2, 3].concat(Store.gradShown() ? 4 : []).forEach(function (l, i) {
      var all = STONES.filter(function (s) { return s.level === l; }), got = all.filter(function (s) { return Store.learned(s.id); }).length, f = got / all.length, c = at[i], R = 60, small = l === 4;
      out += '<g class="lv' + l + '" transform="translate(' + c[0] + ' ' + c[1] + ')' + (small ? ' scale(.42)' : '') + '"><title>' + LEVELS[l].name + ': ' + got + ' of ' + all.length + ' stones learned</title>' +
        '<clipPath id="cr' + l + '"><path d="M-58 -6 Q-54 -58 2 -60 Q60 -56 59 2 Q56 58 -2 59 Q-56 56 -58 -6 Z"/></clipPath>' +
        '<rect x="-62" y="' + (R - 2 * R * f).toFixed(1) + '" width="124" height="' + (2 * R * f).toFixed(1) + '" clip-path="url(#cr' + l + ')" fill="var(--lvw)"/>' +
        '<path d="M-58 -6 Q-54 -58 2 -60 Q60 -56 59 2 Q56 58 -2 59 Q-56 56 -58 -6 Z" fill="none" stroke="var(--lv)" stroke-width="' + (f === 1 ? 5 : 2.4) + '"' + (got ? '' : ' stroke-dasharray="6 7"') + '/>' +
        '<text y="17" class="sign" style="fill:var(--lv);opacity:' + (.3 + .7 * f) + '">' + sign[l] + '</text>' +
        (small ? '' : '<text y="' + L.under + '" class="tiny">' + got + ' of ' + all.length + '</text>') + '</g>';
    });
    return out;
  }

  function bricks() {
    var x0 = 826, x1 = 1188, d = ln(x0, 18, x0 - 6, 506, 8) + ln(x0, 22, x1, 28, 8), rows = 11, H = 44;
    for (var j = 0; j < rows; j++) {
      var y = 24 + j * H, off = j % 2 ? 42 : 0;
      if (j) { if (y < 268) d += ln(x0, y, x1, y + 3, 9); else { d += ln(x0, y, edge(y, -1), y, 7) + ln(edge(y, 1), y, x1, y + 2, 7); } }
      for (var x = x0 + 62 + off; x < x1 - 14; x += 84 + r() * 16) if (y + H < 268 || x < edge(y + H, -1) - 4 || x > edge(y, 1) + 14) d += ln(x, y + 2, x + r() * 6, y + H - 2, 5);
    }
    return '<path class="ink thin" d="' + d + '"/><path class="ink fillcard" d="M910 504 Q906 420 916 378 Q952 276 1010 268 Q1082 272 1108 372 Q1122 430 1118 504"/>';
    function edge(y, s) { var t = Math.min(1, Math.max(0, (y - 268) / 120)); return s < 0 ? 1000 - 92 * Math.sqrt(t) : 1016 + 104 * Math.sqrt(t); }
  }
  /* The fire is a beast under a curse, and it eats the questions you could not prove. Each one lies in it
     as a scrap of paper and makes it bigger, until it is solved. From three it has a face, from six the horns, the claws and a third eye. It is never angry about it. */
  function fire() {
    var food = Store.fires(), c = food.length, lvl = c === 0 ? 0 : c <= 2 ? 1 : c <= 5 ? 2 : 3;
    var s = c === 0 ? .2 : c === 1 ? .44 : c === 2 ? .58 : c <= 5 ? .62 + .08 * (c - 2) : Math.min(1.16, .96 + .04 * (c - 6));
    var col = [['var(--ember)', '#ffc14d'], ['var(--ember)', '#ffc14d'], ['#c9402f', '#ff8f4a'], ['#6d2f9c', '#c25fb0']][lvl], o = '';
    if (lvl === 3) o += '<path class="ink" style="fill:' + col[0] + '" d="M-64 -4 C-82 -26 -104 -26 -112 -8 L-118 8 L-108 2 L-104 14 L-97 3 L-89 13 L-86 -2 C-80 -6 -72 0 -60 8 Z M64 -6 C82 -28 104 -28 112 -10 L118 6 L108 0 L104 12 L97 1 L89 11 L86 -4 C80 -8 72 -2 60 8 Z"/>' +
      '<path class="ink" style="fill:var(--obsidian)" d="M-46 -112 C-76 -124 -84 -158 -70 -190 C-64 -162 -46 -152 -26 -140 Z M50 -108 C78 -124 90 -154 78 -186 C70 -160 52 -150 32 -140 Z"/>';
    o += '<path class="ink" style="fill:' + col[0] + '" d="M-62 6 C-86 -28 -78 -66 -62 -94 C-60 -76 -52 -70 -46 -74 C-60 -112 -36 -138 -32 -168 C-16 -148 -14 -130 -4 -124 C2 -146 20 -154 22 -182 C40 -152 36 -128 44 -116 C52 -122 58 -130 62 -146 C80 -106 72 -84 78 -66 C90 -32 74 -6 62 6 Z"/>' +
      '<path style="fill:' + col[1] + '" d="M-44 4 C-58 -22 -52 -44 -42 -58 C-38 -46 -32 -44 -28 -48 C-32 -76 -14 -88 -10 -108 C0 -92 4 -84 12 -82 C18 -90 22 -96 24 -108 C38 -80 34 -66 40 -54 C46 -58 48 -62 50 -70 C62 -40 54 -10 44 4 Z"/>';
    /* the face is an old thing by a warm fire: heavy-lidded, content, in no hurry */
    if (lvl >= 2) o += '<g class="blink" style="animation-delay:-3s"><path class="hollow" d="M-42 -62 Q-26 -70 -10 -61 Q-13 -43 -26 -43 Q-39 -44 -42 -62 Z M12 -61 Q28 -70 44 -62 Q41 -44 28 -43 Q15 -43 12 -61 Z"/><ellipse class="gleam" cx="-26" cy="-55" rx="4.4" ry="6"/><ellipse class="gleam" cx="28" cy="-55" rx="4.4" ry="6"/></g>' +
      '<path class="lip" d="M-14 -25 Q2 -15 18 -25"/>';
    if (lvl === 3) o += '<g class="blink" style="animation-delay:-6s"><path class="hollow" d="M1 -104 Q11 -92 1 -78 Q-9 -92 1 -104 Z"/><circle class="gleam" cx="1" cy="-91" r="3.2"/></g>';
    var sparks = '';
    if (lvl >= 2) for (var i = 0; i < 6; i++) sparks += '<circle class="spark" cx="' + (-60 + i * 24 + r() * 14).toFixed(0) + '" cy="' + (-90 + r() * 60).toFixed(0) + '" r="' + (2.4 + r() * 2).toFixed(1) + '" style="fill:' + col[1] + ';animation-delay:-' + (i * .7).toFixed(1) + 's"/>';
    var left = food.slice(0, 7).map(function (f, i, l) {
      var x = (i - (l.length - 1) / 2) * 27;
      var s = Store.byId[f.id]; return '<g class="lv' + s.level + '" transform="translate(' + x.toFixed(0) + ' ' + (22 + (i % 2) * 5) + ') scale(.86)"><title>' + UI.esc(s.name) + ', ' + UI.esc(STEPS[f.id].steps[f.s].t) + '</title><path class="morsel" d="M-11 -10 L7 -12 L12 -5 L11 9 L3 7 L-4 10 L-12 8 Z"/><text class="ask-it" y="5">?</text></g>';
    }).join('');
    return '<g transform="translate(1014 480)">' + sparks + '<g class="flame" style="--s:' + s.toFixed(2) + '">' + o + '</g>' +
      '<path class="ink fillcard" d="M-86 20 Q-70 0 -60 -4 L58 0 Q76 10 82 22 Z"/><path class="ink thin" d="' + ln(-60, 18, 40, 0, 4) + ln(-30, -2, 62, 20, 4) + ln(-74, 8, 70, 12, 4) + '"/>' + left + '</g>';
  }

  /* The Corollary. Not a plant from here: obsidian that grows in splinters, some of them not quite
     attached, with eyes where flowers would be. */
  function T(x, y, deg, k) { return 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + (deg || 0).toFixed(0) + ') scale(' + (k || 1).toFixed(2) + ')'; }
  function shard(x, y, deg, len, wide, cls) {
    return '<g transform="' + T(x, y, deg) + '"><path class="' + cls + '" d="M0 0 L' + (len * .34).toFixed(1) + ' ' + (-wide).toFixed(1) + ' L' + len.toFixed(1) + ' 0 L' + (len * .28).toFixed(1) + ' ' + (wide * .8).toFixed(1) + ' Z"/><path class="facet" d="M0 0 L' + len.toFixed(1) + ' 0"/></g>';
  }
  function eye(x, y, k, deg, open) {
    var o = '', w = open == null ? 1 : open;
    if (w > .4) for (var i = 0; i < 7; i++) o += '<path class="thorn" transform="rotate(' + (i * 51.4 + r() * 14).toFixed(0) + ')" d="M12 -2.6 L' + (18 + r() * 8).toFixed(1) + ' 0 L12 2.6 Z"/>';
    return '<g transform="' + T(x, y, deg, k) + '">' + o + '<g transform="scale(1 ' + w + ')"><g class="blink" style="animation-delay:-' + ((r() + .5) * 9).toFixed(1) + 's"><path class="white" d="M-11 0 Q0 -11 11 0 Q0 11 -11 0 Z"/><ellipse class="slit" rx="2.3" ry="5.4"/></g></g></g>';
  }
  /* it bites */
  function jaw(x, y, deg, open) {
    var half = 'M0 0 Q12 -17 30 -11 Q38 -8 40 -1 L34 -1 L31 -7 L27 -1 L23 -7 L18 -1 L14 -6 L9 0 Z';
    return '<g transform="' + T(x, y, deg) + '"><g class="jaw up"><path class="splinter" transform="rotate(' + -open + ')" d="' + half + '"/></g><g class="jaw"><path class="splinter" transform="scale(1 -1) rotate(' + -open + ')" d="' + half + '"/></g></g>';
  }
  /* One stem: splinters end to end, bending as it climbs. Gives back where each joint is. */
  function stem(at, deg, len, bend, wide, out, bare) {
    var n = Math.max(2, Math.round(len / 17)), step = len / n, x = at[0], y = at[1], joints = [[x, y, deg]];
    for (var i = 0; i < n; i++) {
      var a = deg + bend * i + (i % 2 ? 11 : -11), nx = x + Math.cos(a / 57.3) * step, ny = y + Math.sin(a / 57.3) * step, side = i % 2 ? 1 : -1;
      if (!bare && i && i < n - 1) { var b = a + side * (50 + r() * 24), off = i % 3 === 2 ? 6 : 0; out.back += shard(nx + Math.cos(b / 57.3) * off, ny + Math.sin(b / 57.3) * off, b, 11 + r() * 7, 3.1, 'splinter'); }
      out.front += shard(x, y, a, step + 5, wide * (1 - .55 * i / n), 'obsidian');
      x = nx; y = ny; joints.push([x, y, a]);
    }
    return joints;
  }
  /* Sacs, from the fourth form on. Each hangs on a cord from (x, y) down to its neck, with something curled up inside. */
  var sacs = [];
  function sac(x, y, nx, ny, k) {
    sacs.push([nx, ny + 24 * k]);
    return '<path class="cord" d="M' + x.toFixed(1) + ' ' + y.toFixed(1) + ' Q' + nx.toFixed(1) + ' ' + (y - 5).toFixed(1) + ' ' + nx.toFixed(1) + ' ' + ny.toFixed(1) + '"/><g transform="' + T(nx, ny, 0, k) + '"><g class="sac"><g class="sway" style="animation-delay:-' + sacs.length * 1.3 + 's">' +
      '<path class="skin" d="M0 -1 C3 4 12 8 12 18 C12 27 6 31 0 31 C-6 31 -12 27 -12 18 C-12 8 -3 4 0 -1 Z"/><circle class="curl" cx="1" cy="19" r="6"/><circle class="curl-eye" cx="3" cy="18" r="1.9"/><path class="glint" d="M-7.5 16 Q-7 11 -4 9"/></g></g></g>';
  }
  function plant(svg) {
    var st = window.__plantState(), p = st.phase, g = svg.querySelector('#gami-flowers'), o = { back: '', front: '' }, top = '', hang = '', t, e, m; sacs = [];
    function end(j) { return j[j.length - 1]; }
    if (p === 0) {                                                   /* a seed, asleep */
      top = shard(410, 474, -28, 36, 9, 'obsidian') + '<path class="crack" style="stroke-width:2" d="M421 465 Q427 468 432 461"/>';
    } else if (p === 1) {                                            /* a sprout, with one eye half open */
      e = end(stem([424, 478], -104, 46, 9, 5, o, true)); top = eye(e[0], e[1] - 5, .85, -8, .45);
    } else if (p === 2) {                                            /* a cluster */
      e = end(stem([416, 478], -110, 58, 8, 5, o)); top = eye(e[0], e[1] - 6, .95, -12);
      e = end(stem([434, 478], -68, 40, -8, 4.6, o)); top += eye(e[0], e[1] - 5, .75, 16);
    } else {
      /* from here it has a trunk, and what hangs off it depends on the phase */
      t = stem([424, 480], -94, [0, 0, 0, 98, 126, 156, 168][p], 1.4, [0, 0, 0, 6, 6.8, 7.6, 8.4][p], o); e = end(t);
      top = eye(e[0], e[1] - 8, [0, 0, 0, 1, 1.05, 1.2, 1.75][p], 0);
      e = end(stem([410, 480], -122, 48 + p * 4, 9, 4.6, o)); top += eye(e[0], e[1] - 5, .75, -14);
      e = end(stem([438, 480], -60, 40 + p * 4, -9, 4.6, o));
      if (p === 3) top += eye(e[0], e[1] - 5, .7, 14); else top += jaw(e[0], e[1], -38, p === 4 ? 7 : 17);
      hang = sac(452, 479, 478, 482, 1.12);
      if (p >= 4) hang += sac(404, 480, 407, 493, .95);
      if (p >= 4) { e = end(stem(t[4], -150, 34, 16, 4, o, true)); top += eye(e[0], e[1] - 4, .62, -20); }
      if (p >= 5) { m = stem(t[5], -34, 34, -14, 4, o, true); e = end(m); hang += sac(m[1][0], m[1][1] + 7, m[1][0] + 4, m[1][1] + 14, .9); top += eye(e[0], e[1] - 4, .66, 18); e = t[7]; top += jaw(e[0] - 4, e[1], -158, 14); }
      if (p === 6) hang += sac(440, 480, 443, 493, .85);
      if (p === 6) {                                                 /* a crown that is not attached to anything */
        e = end(t); var ring = '';
        for (var i = 0; i < 10; i++) { var a = i * 36; ring += shard(Math.cos(a / 57.3) * 43, Math.sin(a / 57.3) * 43, a, 13 + (i % 2) * 7, 4, i % 2 ? 'obsidian' : 'splinter'); }
        top += '<g transform="' + T(e[0], e[1] - 8) + '"><g class="crown">' + ring + '</g></g>';
      }
    }
    var cracks = 'M421 494 L432 506 L425 514 L441 530 M432 506 L446 501' + (p >= 4 ? ' M421 494 L408 508 L414 520 L404 534' : '') + (p >= 5 ? ' M441 530 L452 522 M408 508 L396 503' : '');
    /* what it lives in: a cracked stone that has never touched the floor */
    g.innerHTML = '<title>The Corollary, ' + st.name + '. It has had ' + UI.plural(st.best, 'problem') + (st.next ? ' and changes again at ' + st.next : '') + '.</title>' +
      '<ellipse class="shade" cx="424" cy="560" rx="30" ry="4" transform="' + L.pot + '"/><g transform="' + L.pot + '"><g class="hover"><path class="ink inside" d="M379 474 L397 459 L451 457 L469 475 L421 494 Z"/><g transform="translate(0 7)">' + o.back + o.front + top + '</g>' +
      '<path class="ink fillcard" d="M379 474 L421 494 L469 475 L459 518 L437 545 L410 548 L388 520 Z"/><path class="ink thin" d="M421 494 L410 548"/>' +
      (p ? '<path class="crack" d="' + cracks + '"/>' : '') +
      (p >= 5 ? shard(404, 534, 118, 22, 4, 'obsidian') + shard(441, 530, 66, 24, 4, 'obsidian') + shard(396, 503, 166, 20, 3.6, 'obsidian') : '') + hang + '</g></g>';
  }

  /* ---- what hatches ----
     Dots with one eye and two legs. A sac swells, one drops out, wanders the floor for a while, then slips
     back behind the pot, and another sac takes its turn. With reduced motion they simply stand about. */
  var dots = [], due = 0, turn = 0, before = 0, running = false;
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  function between(a, b) { return a + Math.random() * (b - a); }
  function potX() { return 424 * L.potAt[2] + L.potAt[0]; }
  function dot(x, y) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', 'g'); el.setAttribute('class', 'dot');
    el.innerHTML = '<title>It hatched from the Corollary</title><path class="legs"/><g class="bod"><circle class="skull" cy="-13" r="7.5"/><circle class="white" cx="2" cy="-14" r="3.6"/><circle class="slit" cx="3" cy="-14" r="1.7"/></g>';
    var d = { el: el, legs: el.firstChild.nextSibling, bod: el.lastChild, x: x, y: y, face: Math.random() < .5 ? -1 : 1, step: Math.random() * 6, wait: between(0, 2), pace: between(17, 30), life: between(35, 80), hatch: 0, size: between(.8, 1.1), show: 1 };
    svg.querySelector('#dots').appendChild(el); dots.push(d); aim(d); return d;
  }
  function aim(d) { d.tx = Math.max(L.walk[0], Math.min(L.walk[1], d.x + between(-1, 1) * (L.walk[1] - L.walk[0]) * .55)); d.ty = between(L.walk[2], L.walk[3]); }
  function put(d) {
    if (d.dimo) return putDimo(d);
    var a = d.moving ? Math.sin(d.step) * 3.4 : 0, up = d.moving ? Math.abs(Math.sin(d.step)) * 1.6 : 0;
    d.el.setAttribute('transform', 'translate(' + d.x.toFixed(1) + ' ' + (d.y - (d.up || 0)).toFixed(1) + ') scale(' + (d.face * d.size).toFixed(2) + ' ' + d.size.toFixed(2) + ')');
    d.el.setAttribute('opacity', d.show.toFixed(2));
    d.legs.setAttribute('d', d.fall ? 'M-2.5 -7 L-4 -2 M2.5 -7 L4 -2' : 'M-2.5 -7 L' + (-2.5 + a).toFixed(1) + ' 0 M2.5 -7 L' + (2.5 - a).toFixed(1) + ' 0');
    d.bod.setAttribute('transform', 'translate(0 ' + (-up).toFixed(1) + ')');
  }
  function many() { return [0, 0, 0, 1, 3, 5, 8][window.__plantState().phase]; }
  function settle(svg) {
    svg.querySelector('#dots').innerHTML = svg.querySelector('#dots-near').innerHTML = svg.querySelector('#dots-top').innerHTML = ''; dots = [];
    var n = many(), out = still.matches ? n : n - 1;
    /* most are already up and about; the last one is still to come */
    for (var i = 0; i < out; i++) { var d = dot(L.walk[0] + (L.walk[1] - L.walk[0]) * (i + between(.2, .8)) / out, between(L.walk[2], L.walk[3])); put(d); }
    due = 3; if (n && !still.matches && !running) { running = true; before = performance.now(); requestAnimationFrame(frame); }
    dimoHome();
  }
  function hatch() {
    var i = turn++ % sacs.length, el = svg.querySelectorAll('.sac')[i], from = sacs[i], home = L;
    el.classList.add('swell');
    setTimeout(function () {
      if (L !== home || !el.isConnected) return;
      el.classList.remove('swell'); el.classList.add('spent'); setTimeout(function () { el.classList.remove('spent'); }, 1500);
      var d = dot(from[0] * L.potAt[2] + L.potAt[0], from[1] * L.potAt[2] + L.potAt[1]);
      d.fall = 1; d.ground = L.walk[3] + 8; d.wait = 1.2; svg.querySelector('#dots-near').appendChild(d.el); put(d);
    }, 1700);
  }
  function frame(now) {
    var dt = Math.min(.05, (now - before) / 1000); before = now;
    if (still.matches || !many()) { running = false; return; }
    due -= dt; if (due <= 0) { due = between(7, 13); if (dots.length < many()) hatch(); }
    dots = dots.filter(function (d) {
      d.moving = false; if (d.ride) return true;
      cheer(d, dt);
      if (d.fall) { d.fall = d.fall + dt * 260 || .1; d.y += d.fall * dt; if (d.y >= d.ground) { d.y = d.ground; d.fall = d.fall > 70 ? -d.fall * .3 : 0; if (d.fall > -20) d.fall = 0; } }
      else if (d.wait > 0) { d.wait -= dt; if (Math.random() < dt * .5) d.face *= -1; }
      else {
        d.life -= dt; if (d.life < 0) { d.tx = potX(); d.ty = L.walk[3]; }
        var dx = d.tx - d.x, dy = d.ty - d.y, far = Math.sqrt(dx * dx + dy * dy * 4), go = d.pace * dt;
        if (far < 2) { if (d.life < 0) { d.show -= dt * 2; if (d.show <= 0) { d.el.remove(); return false; } } else { d.wait = between(.6, 4); aim(d); } }
        else { d.moving = true; d.x += dx / far * go; d.y += dy / far * go; d.step += go * .55; if (Math.abs(dx) > 1) d.face = dx < 0 ? -1 : 1; }
        /* once it is clear of the pot it belongs to the floor again */
        if (d.el.parentNode.id === 'dots-near' && Math.abs(d.x - potX()) > 58 * L.potAt[2]) svg.querySelector('#dots').appendChild(d.el);
      }
      put(d); return true;
    });
    requestAnimationFrame(frame);
  }
  still.addEventListener('change', function () { if (svg.querySelector('#dots')) settle(svg); });

  /* ---- the clock tells the time in mathematics ----
     It arrived. Something mid-division: the hour in one cell, the minute in the other, and in each a
     bright grain that drifts round once every twelve hours, or every hour. */
  var CELL = [[541, 150], [703, 150]];
  function clockArt() {
    var o = '<path class="drip" d="M498 214 C492 238 508 246 499 266 M560 218 C566 240 552 250 561 282 M690 217 C684 236 698 246 690 262 M748 208 C758 232 742 244 752 274"/>';
    [[499, 268], [561, 285], [690, 265], [752, 277]].forEach(function (c, i) { o += '<path class="thorn" transform="' + T(c[0], c[1], 0, i % 2 ? 1.2 : .9) + '" d="M0 -6 L4 1 L0 9 L-4 1 Z"/>'; });
    o += '<path class="membrane" d="M455 150 C450 98 496 70 541 76 C584 80 598 106 622 108 C646 106 660 80 703 75 C752 72 794 104 790 152 C788 202 746 226 702 220 C662 216 648 194 622 192 C598 194 584 218 541 222 C494 226 459 200 455 150 Z"/>';
    CELL.forEach(function (c) {
      for (var i = 0; i < 12; i++) {
        var a = i * 30 - 90, x = c[0] + Math.cos(a / 57.3) * 73, y = c[1] + Math.sin(a / 57.3) * 60;
        o += '<path class="glyph" transform="' + T(x, y, a) + '" d="' + ['M-5 0 H4', 'M-2 -3 L2 0 L-2 3', 'M-2 -3 V3 M2 -2 V2', 'M-3 0 A3 3 0 1 0 3 0 A3 3 0 1 0 -3 0'][i % 3 ? (i % 2 ? 1 : 2) : i % 2 ? 3 : 0] + '"/>';
      }
    });
    return '<g class="hover slow">' + o + '<circle class="grain beat" cx="622" cy="134" r="5"/><circle class="grain beat late" cx="622" cy="166" r="5"/><circle class="grain" id="g-h" r="6.5"/><circle class="grain" id="g-m" r="6.5"/><text id="c-h" x="541" y="159"></text><text id="c-m" x="703" y="159"></text></g>';
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function say(v) {
    if (v === 0) return pick(['e^iπ+1', 'sin π', '1−1', 'cos(π/2)', 'ln 1']);
    if (v === 1) return pick(['ln e', 'cos 0', 'e⁰', '0!', '1!', 'π/π', '√1']);
    var o = ['0x' + v.toString(16).toUpperCase(), '√' + v * v, v * 2 + '/2', v + 3 + '−3'];
    if (v < 16) o.push(v.toString(2) + '₂');
    [2, 3, 5].forEach(function (p) { if (v % p === 0 && v > p) o.push(v / p + '×' + p); });
    return pick(o);
  }
  var last = '';
  function tick() {
    var d = new Date(), key = d.getHours() + ':' + d.getMinutes(); if (key === last) return; last = key;
    [['h', d.getHours(), (d.getHours() % 12 + d.getMinutes() / 60) / 12], ['m', d.getMinutes(), d.getMinutes() / 60]].forEach(function (p, i) {
      var t = document.getElementById('c-' + p[0]), g = document.getElementById('g-' + p[0]), a = p[2] * 2 * Math.PI - Math.PI / 2;
      t.textContent = say(p[1]); t.style.fontSize = t.textContent.length > 6 ? '23px' : '';
      g.setAttribute('cx', (CELL[i][0] + Math.cos(a) * 73).toFixed(1)); g.setAttribute('cy', (CELL[i][1] + Math.sin(a) * 60).toFixed(1));
    });
    document.getElementById('clock-t').textContent = 'It is ' + key.replace(/:(\d)$/, ':0$1');
  }

  var img, timer;
  function pose(name) {
    img.style.display = name ? '' : 'none'; rig.show.style.display = name ? 'none' : '';
    if (!name) return drawGami();
    var m = Gami.MOVES[name], k = L.gami[2] / (m[3] - m[2]);
    img.setAttribute('width', m[0] * k); img.setAttribute('height', m[1] * k);
    img.setAttribute('x', here() - (m[2] + m[3]) / 2 * k); img.setAttribute('y', L.gami[1] - m[4] * k);
    img.setAttribute('href', SITE + 'assets/' + name + '.webp');
  }
  var busy = 0;
  function move(name) {
    if (!Gami.MOVES[name] || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var ms = Math.max(1500, Gami.MOVES[name][5] || 2500);
    rest(); clearTimeout(timer); pose(name); busy = Date.now() + ms; timer = setTimeout(function () { pose(); }, ms);
  }

  /* Gami, moving by himself: his pieces and how they hang together are in gami.js, shared with the map. */
  var MID = Gami.MID, SOLE = Gami.SOLE, SPEED = 170, SWING = .24, ARMS = Gami.arms(), deg = Gami.deg;
  var me = { x: 0, by: 0, tilt: 0, ex: 0, ey: 0, blink: 3, t: 0, walk: 0, todo: [], look: null, glance: 0, pause: 2 }, rig = {}, last2 = 0, tip = function () {};
  function K() { return L.gami[2] / 448; }
  function toRoom(x, y) { return [L.gami[0] + (x - MID) * K(), L.gami[1] + (y - SOLE) * K()]; }
  function toArt(x, y) { return [(x - L.gami[0]) / K() + MID, (y - L.gami[1]) / K() + SOLE]; }
  function here() { return L.gami[0] + me.x * K(); }
  function ease(dt, k) { return 1 - Math.exp(-dt * k); }
  function body(p) { return Gami.body(me, p); }
  function drawGami() { Gami.draw(rig, me, ARMS, 'translate(' + L.gami[0] + ' ' + L.gami[1] + ') scale(' + K().toFixed(4) + ')'); }
  function rest() {
    me.todo = []; me.pause = between(1.2, 2.5); me.look = null; me.by = me.tilt = me.ex = me.ey = me.walk = 0;
    ARMS.forEach(function (m) { m.x = m.h[0] + me.x; m.y = m.h[1]; m.t = 1; m.bend = 1; m.to = m.arc = m.down = null; m.set = false; });
    me.sit = 0; creatures().forEach(function (d) { if (d.ride) letGo(d); d.hide = false; });
  }
  /* off his head and down his back: behind him all the way, so there is no moment where it changes places */
  function letGo(d) { d.ride = null; d.up = 0; d.fall = -80; d.ground = between(L.walk[2], L.walk[3]); d.wait = 1; svg.querySelector('#dots').appendChild(d.el); }
  /* things to do, one after another; each is called with the time step until it says it is done */
  function walkTo(x) {
    x = Math.max(L.roam[0], Math.min(L.roam[1], x)); var to = (x - L.gami[0]) / K();
    return function (dt) {
      var far = to - me.x, go = Math.min(Math.abs(far), SPEED * dt) * (far < 0 ? -1 : 1);
      me.x += go; me.walk = Math.abs(far) > 1 ? (far < 0 ? -1 : 1) : 0; me.look = me.walk ? [here() + me.walk * 200, L.gami[1] - 90] : null; tip();
      return !me.walk && ARMS.every(function (m) { return m.t >= 1 && Math.abs(m.x - me.x - m.h[0]) < 3; });
    };
  }
  /* A hand goes up, and comes down, by way of straight out to the side. An arm has its elbow above the hand when
     the hand is down and below it when the hand is up, and only a straight arm can change from one to the other.
     Angles are from the shoulder, outwards and up. */
  function polar(m, x, y) { var S = body(m.s), o = -m.side * (x - S[0]), u = S[1] - y; return [Math.atan2(u, o), Math.hypot(o, u)]; }
  function along(m, from, to, u) {
    var e = u * u * (3 - 2 * u), full = m.up + m.low - .35, S = body(m.s), k = e < .5 ? e * 2 : e * 2 - 1, p = e < .5 ? from : [0, full], q = e < .5 ? [0, full] : to;
    var a = p[0] + (q[0] - p[0]) * k, l = Math.min(full, p[1] + (q[1] - p[1]) * k); return [S[0] - m.side * Math.cos(a) * l, S[1] - Math.sin(a) * l, e < .5];
  }
  function raise(m, dt, sec, x, y) {                    /* call every step while the hand is up; true once it is there */
    if (!m.arc) { m.arc = polar(m, m.x, m.y); m.arc.u = 0; }
    m.arc.u = Math.min(1, m.arc.u + dt / sec); var p = along(m, m.arc, polar(m, x, y), m.arc.u);
    m.to = [p[0], p[1]]; m.bend = p[2] ? 1 : -1; m.set = true; return m.arc.u === 1;
  }
  function drop(m) { m.to = null; m.set = false; m.arc = null; }
  /* what he has picked up settles into the hand instead of jumping to it */
  function carry(m, d, dt, low) {
    var p = toRoom(m.at[0], m.at[1]); if (!d.off) d.off = [d.x - p[0], d.y - p[1]];
    var e = ease(dt, 7); d.off[0] += -d.off[0] * e; d.off[1] += (low - d.off[1]) * e; d.x = p[0] + d.off[0]; d.y = p[1] + d.off[1]; put(d);
  }
  function hold(sec, fn) { var t = 0; return function (dt) { t += dt; if (fn) fn(t, dt); return t >= sec; }; }
  function free() { return creatures().filter(function (d) { return !d.hide && !(d.fold < 1) && !d.ride && !d.fall && d.life > 12 && d.el.parentNode.id === 'dots' && d.x > L.roam[0] - 60 && d.x < L.roam[1] + 60; }); }
  /* go and stand so that this creature is by one of his hands */
  function visit(d, then) {
    var i = d.x > here() ? 1 : 0, reach = (ARMS[i].h[0] - MID) * K(); if (d.x - reach < L.roam[0]) i = 0; if (d.x - reach > L.roam[1]) i = 1;
    d.wait = 14; me.look = d; me.todo.push(walkTo(d.x - (ARMS[i].h[0] - MID) * K()), function (dt) { me.look = d; return then(ARMS[i], dt); });
  }
  function touch(m, d) { var p = toArt(d.x, d.y - 24 * d.size); m.to = p; return Math.hypot(m.x - p[0], m.y - p[1]) < 14; }
  /* a free place on his head, on the side of the hand that is lifting */
  function spot(side) {
    var on = creatures().filter(function (d) { return d.ride && typeof d.ride !== 'string'; });
    return (side > 0 ? [262, 292, 236, 322, 350] : [328, 298, 354, 268, 240]).filter(function (x) { return !on.some(function (d) { return Math.abs(d.ride.at - x) < 24; }); })[0] || 295;
  }
  /* not to stand in front of the plant for long */
  function aside() { if (L === WIDE && Math.abs(here() - potX()) < 150) me.todo.push(walkTo(between(600, 700))); }
  /* He is black and so are his hands: a hand in front of him or behind him is a hand that is gone. So no
     move of his takes one across his body. He scoops the creature up at his side and throws it, and it
     lands on his head by itself. */
  function lift(d) {
    var t = 0, got = 0, on, from;
    visit(d, function (m, dt) {
      if (!d.el.isConnected) { m.to = null; return true; }
      t += dt;
      if (!got) { if (touch(m, d) && t > .5) { got = 1; t = 0; d.off = null; svg.querySelector('#dots-top').appendChild(d.el); d.ride = 'hand'; } else if (t > 4) { m.to = null; return true; } return false; }
      if (got === 1) {
        var S = body(m.s), there = raise(m, dt, .8, S[0] - m.side * 112, S[1] - 62); carry(m, d, dt, 12 * d.size);
        if (there) { got = 2; t = 0; on = spot(m.side); from = [d.x, d.y]; d.ride = 'air'; }
        return false;
      }
      /* straight up well above him, a moment at the top, and down: thrown, not carried */
      var v = Math.min(1, t / 1.25), q = crown(on), top = q[1] - 200 * K(), up = Math.sqrt(from[1] - top), down = Math.sqrt(q[1] - top), w = v * (up + down) - up;
      if (v > .3) drop(m);
      d.x = from[0] + (q[0] - from[0]) * v * v * (3 - 2 * v); d.y = top + w * w; put(d);
      if (v < 1) return false;
      d.ride = { at: on, left: between(14, 26) }; d.joy = .5; me.by += 12; me.look = null; aside(); return true;
    });
  }
  function crown(x) { var p = body([x, x < 250 ? 131 - (x - 238) * .5 : x > 335 ? 121 + (x - 335) * .25 : 124]); p = toRoom(p[0], p[1]); p[1] += 1.5; return p; }
  function pat(d) {
    var t = 0;
    visit(d, function (m, dt) {
      if (!d.el.isConnected) { m.to = null; return true; }
      t += dt; touch(m, d); if (t > .5) { m.to[1] += Math.sin(t * 13) * 9 - 6; d.joy = .3; }
      if (t < 2.4) return false;
      m.to = null; d.joy = 1.2; d.wait = 1.6; aside(); return true;
    });
  }
  function warm() {
    var f = L.fire; me.todo.push(walkTo(f[0] - L.gami[2] * .5 - 66 * (L === WIDE ? 1 : .2)), hold(3.8, function (t, dt) { var p = toArt(f[0] - (L === WIDE ? 104 : 74), f[1]); me.look = f; var S = body(ARMS[1].s); raise(ARMS[1], dt, .9, Math.max(S[0] + 125, p[0]), Math.max(S[1] - 70, p[1]) + Math.sin(t * 3) * 7);   /* out towards it, never up by his own face */ }), hold(.1, function () { drop(ARMS[1]); }));
  }
  function gaze(at, sec) { me.todo.push(hold(sec || 2.6, function () { me.look = at; }), hold(.05, function () { me.look = null; })); }
  function goLook(x, at) { me.todo.push(walkTo(x)); gaze(at, 3); }
  function gamiFrame(now) {
    requestAnimationFrame(gamiFrame);
    if (now - last2 < 30) return;                      /* thirty a second is plenty for a drawing */
    var dt = Math.min(.06, (now - last2) / 1000); last2 = now; me.t += dt;
    if (still.matches) return;
    dimoStep(dt);
    if (Date.now() < busy) return;
    if (me.todo[0]) { if (me.todo[0](dt)) me.todo.shift(); me.pause = between(1.2, 3.8); }
    else if ((me.pause -= dt) < 0) next();
    /* hands: planted until the body has left them behind, then one at a time they step */
    var swinging = ARMS.some(function (m) { return m.t < 1; });
    ARMS.map(function (m) { return [m, (me.x + m.h[0] - m.x) * (me.walk || 1)]; }).sort(function (a, b) { return Math.abs(b[1]) - Math.abs(a[1]); }).forEach(function (q) {
      var m = q[0], home = me.x + m.h[0];
      if (m.to && m.set) { m.x = m.to[0]; m.y = m.to[1]; m.t = 1; return; }
      if (m.to) { var gx = m.to[0] - m.x, gy = m.to[1] - m.y, e = Math.min(ease(dt, 9), 620 * dt / Math.max(1, Math.hypot(gx, gy))); m.x += gx * e; m.y += gy * e; m.t = 1; return; }
      if (m.t >= 1 && m.bend < 0) { m.t = 0; m.down = polar(m, m.x, m.y); swinging = true; }
      if (m.t >= 1 && !swinging && (me.walk ? q[1] > 4 : Math.abs(q[1]) > 1.5 || Math.abs(m.y - m.h[1]) > 1.5)) { m.t = 0; m.fx = m.x; m.fy = m.y; swinging = true; }
      if (m.t < 1) {
        m.t = Math.min(1, m.t + dt / (m.down ? .6 : SWING));
        if (m.down) { var w = along(m, m.down, polar(m, home, m.h[1]), m.t); m.x = w[0]; m.y = w[1]; m.bend = w[2] ? -1 : 1; if (m.t >= 1) m.down = null; return; }
        var c = m.t * m.t * (3 - 2 * m.t), end = home + me.walk * 30;
        m.x = m.fx + (end - m.fx) * c; m.y = m.fy + (m.h[1] - m.fy) * c - Math.sin(Math.PI * m.t) * (me.walk ? 26 : 12);
      }
    });
    ARMS.forEach(function (m) {                          /* never across the body: push the hand back out to the edge */
      var x = (m.x - 316 - me.x) / 152, y = (m.y - 224 - me.by) / 124, v = Math.hypot(x, y);
      if (v < 1) { if (v < .05) { x = -m.side; y = 0; v = 1; } m.x = 316 + me.x + x / v * 152; m.y = 224 + me.by + y / v * 124; }
    });
    if (me.sit === 2 && ARMS.every(function (m) { return m.bend > 0; })) me.sit = 0;      /* up again once he has his hands down */
    /* body: breathes, sinks a little to walk, leans to where he looks */
    var air = ARMS.filter(function (m) { return m.t < 1; })[0], reach = ARMS.filter(function (m) { return m.to; })[0], e = ease(dt, 8);
    me.by += ((me.sit ? 68 : me.walk ? 20 : reach ? 14 : 2.5 + 2.5 * Math.sin(me.t * 1.9)) - (air && me.walk ? 9 * Math.sin(Math.PI * air.t) : 0) - me.by) * ease(dt, 14);
    me.tilt += ((me.walk && air ? air.side * -.05 : 0) + (reach && !me.sit ? reach.side * -.05 : 0) + me.walk * .03 - me.tilt) * e;
    if (!me.look && (me.glance -= dt) < 0) { me.glance = between(1.6, 4.5); var near = creatures().filter(function (d) { return !d.ride && !d.hide; }), r = Math.random(); me.idly = r < .45 && near.length ? pick(near) : r < .6 ? L.fire : r < .7 ? L.face : null; }
    var at = me.look || me.idly, gx = 0, gy = 0;
    if (at) { var head = toRoom(316 + me.x, 200), ax = (at.x == null ? at[0] : at.x) - head[0], ay = (at.y == null ? at[1] : at.y - 13) - head[1], n = Math.max(60, Math.hypot(ax, ay)); gx = ax / n * 11; gy = ay / n * 9; }
    me.ex += (gx - me.ex) * e; me.ey += (gy - me.ey) * e;
    if ((me.blink -= dt) < 0) me.blink = between(2.5, 7);
    drawGami();
    creatures().forEach(function (d) {
      if (!d.ride || typeof d.ride === 'string') return;
      var p = crown(d.ride.at); d.x = p[0]; d.y = p[1];
      d.ride.left -= dt; if (d.ride.left < 0) return letGo(d);
      if (!(d.joy > 0) && Math.random() < dt * .35) d.joy = between(.5, 1.4); cheer(d, dt); put(d);
    });
  }
  function cheer(d, dt) { if (d.joy > 0) { d.joy -= dt; d.beat = (d.beat || 0) + dt * 10; d.up = Math.abs(Math.sin(d.beat)) * 9; } else if (d.up) { d.beat = 0; d.up = Math.max(0, d.up - dt * 60); } }


  /* ---- Dimo, drawn by gami.js: here from the first day, so Gami has company before anything hatches ---- */
  var dimo = null;
  function putDimo(d) { var g = toRoom(316 + me.x, 200); Gami.dimo(d, d.ride ? 21 : 27 + 3 * Math.sin(d.t * 1.7), g[0], g[1], d.ride || d.fall); }
  function dimoHome() {                                  /* called whenever the room is laid out again */
    var el = dimoEl;
    if (!dimo) dimo = Gami.newDimo(el);
    dimo.ride = null; dimo.fall = 0; dimo.up = 0; dimo.hide = false; dimo.fold = 1; dimo.wait = 2; dimo.joy = 0;
    dimo.x = L.gami[0] + L.gami[2] * .78; dimo.y = L.walk[2] + 8; dimoAim(); svg.querySelector('#dots').appendChild(el); putDimo(dimo);
  }
  function dimoAim() { dimo.tx = Math.max(L.walk[0] + 20, Math.min(L.walk[1] - 20, here() + between(-1.3, 1.3) * L.gami[2])); dimo.ty = between(L.walk[2], L.walk[3]); }
  function dimoStep(dt) {
    var d = dimo, want = d.ride === 'air' ? 6 : d.hide || d.fold < 1 ? 7 : d.joy > 0 ? 4 : 1;
    Gami.turn(d, dt, want);
    if (d.ride) return;                                  /* whoever has it puts it where it is */
    if (d.fall) { d.fall = Math.min(95, d.fall + dt * 170) || .1; d.y += d.fall * dt; if (d.y >= d.ground) { d.y = d.ground; d.fall = 0; } }
    else if (d.hide) { /* not in this room, strictly speaking */ }
    else if (d.wait > 0) d.wait -= dt;
    else { var dx = d.tx - d.x, dy = d.ty - d.y, far = Math.hypot(dx, dy * 2), go = 34 * dt; if (far < 2) { d.wait = between(1, 5); dimoAim(); } else { d.x += dx / far * go; d.y += dy / far * go; } }
    cheer(d, dt); putDimo(d);
  }
  function creatures() { return dimo ? dots.concat(dimo) : dots; }
  function dimoFree() { return !dimo.ride && !dimo.fall && !dimo.hide && dimo.fold === 1; }
  /* he sits down and throws Dimo from one hand to the other, and the last one goes onto his head */
  function juggle() {
    var d = dimo, t = 0, got = 0, n = 0, turns = 3 + Math.floor(Math.random() * 3), m, from, on, dip = 0; if (!dimoFree()) return false;
    visit(d, function (near, dt) {
      t += dt; dip *= 1 - ease(dt, 9); m = m || near;
      if (!got) { if (touch(m, d) && t > .5) { got = 1; t = 0; d.off = null; svg.querySelector('#dots-top').appendChild(d.el); d.ride = 'hand'; } else if (t > 4) { m.to = null; return true; } return false; }
      if (got < 4) { me.sit = 1; ARMS.forEach(function (o) { var S = body(o.s); raise(o, dt, .9, S[0] - o.side * 104, S[1] - 66 + (o === m ? dip : 0)); }); }
      if (got === 1 || got === 2) {                      /* in the hand */
        carry(m, d, dt, 10);
        if (t < (got === 1 ? 1 : .22)) return false;
        from = [d.x, d.y]; t = 0; n++; got = 3; on = null; d.ride = 'air';
        if (n > turns) { on = spot(m.side); got = 4; ARMS.forEach(drop); me.sit = 2; } else m = ARMS[m === ARMS[0] ? 1 : 0];
        return false;
      }
      var v = Math.min(1, t / (on ? 1.2 : 1)), q = on ? crown(on) : toRoom(m.at[0], m.at[1]); if (!on) q[1] += 10;
      var top = Math.min(q[1], from[1], toRoom(0, 122 + me.by)[1]) - 105 * K(), up = Math.sqrt(from[1] - top), down = Math.sqrt(q[1] - top), w = v * (up + down) - up;
      d.x = from[0] + (q[0] - from[0]) * v; d.y = top + w * w; put(d);
      if (v < 1) return false;
      if (on) { d.ride = { at: on, left: between(10, 20) }; d.joy = 1; me.by += 10; me.look = null; aside(); return true; }
      d.ride = 'hand'; d.off = [0, 10]; got = 2; t = 0; dip = 26; return false;
    });
  }
  /* hide and seek, which is not fair: Dimo steps out of the room in a direction Gami cannot look, and comes back on his head */
  function seek() {
    var d = dimo; if (!dimoFree()) return false;
    d.wait = 12; me.look = d;
    me.todo.push(hold(.9, function () { me.look = d; }), function () { d.hide = true; return d.fold === 0; },
      hold(1, function () { me.look = [here() - 300, L.gami[1] - 60]; }), hold(1, function () { me.look = [here() + 300, L.gami[1] - 60]; }), hold(.9, function () { me.look = [here(), L.gami[1] + 200]; }),
      function () { d.ride = { at: spot(1), left: between(9, 16) }; svg.querySelector('#dots-top').appendChild(d.el); d.hide = false; return true; },
      hold(1.6, function (t) { me.look = t > .4 ? [here(), L.gami[1] - 600] : null; if (t > .5 && !(d.joy > 0)) { d.joy = 1.3; me.by += 14; } }), hold(.05, function () { me.look = null; aside(); }));
  }

  function touched() { move(Gami.touched()); }
  /* Left alone, he goes from one thing to the next with a short pause between. The numbers are how often each
     comes up against the others. None of the drawn animations are here: those are for when he is touched. */
  var OWN = [[lift, .16], [pat, .14], [warm, .1], [function () { me.todo.push(walkTo(L.gami[0])); }, .08], [function () { me.todo.push(walkTo(between(L.roam[0], L.roam[1]))); if (L === WIDE) me.todo.push(hold(3), function () { aside(); return true; }); }, .14], [function () { gaze(L.face); }, .04], [juggle, .16], [seek, .1]];
  function next() {
    var r = Math.random() * OWN.reduce(function (n, o) { return n + o[1]; }, 0), some = free();
    for (var i = 0; i < OWN.length; i++) if ((r -= OWN[i][1]) < 0) return i > 1 ? OWN[i][0]() === false && OWN[4][0]() : some.length ? OWN[i][0](pick(some)) : OWN[4][0]();
  }
  var CUES = [[/bye/i, 'wave'], [/take me|learn next|do next/i, 'point'], [/riddle|question|why|how/i, 'think'], [/story|tell me/i, 'sit'], [/pat|genius|best/i, 'dance'], [/afraid|worst|regret|lost/i, 'tear'], [/map/i, 'point']];

  function friend() {
    var G = window.GamiFriend; if (!G) return;
    var c = G.chapter(), n = G.ladder[c + 1], el = document.getElementById('friend');
    el.innerHTML = 'To Gami you are <b>' + G.ladder[c].name.toLowerCase() + '</b>. ' + (!n ? 'There is no further to go. You have all of him.' : n.hidden ? 'There is further to go than this. He will not say how far.' : 'He warms up as you work, not as you visit: about ' + UI.plural(Math.max(1, n.at - G.score()), 'more problem') + ' until you are ' + n.name.toLowerCase() + '.');
  }

  /* Built straight away, not on DOMContentLoaded: gami-talk.js runs next and makes these things answer when touched. */
  var svg = document.getElementById('scene');
  svg.innerHTML =
    '<clipPath id="low"><rect x="780" y="184" width="460" height="400"/></clipPath><path id="floor" class="ink"/>' +
    '<g id="gami-crest"></g>' +
    '<g id="gami-wall-time"><title id="clock-t"></title><g id="clockbox">' + clockArt() + '</g></g>' +
    '<g id="gami-fireplace"><title>The fire. It is living on ' + UI.plural(window.__fireCount(), 'unproven question') + '.</title><g id="hearth">' + bricks() + fire() + '</g></g>' +
    '<path id="mantel" class="ink fillcard"/>' +
    '<g id="dots">' + Gami.DIMO + '</g><g id="gami-flowers"></g><g id="dots-near"></g>' +          /* the dots walk in front of the hearth, behind the pot and behind Gami */
    '<g id="gami-char"><title>Gami</title><image class="gami-svg"/>' + Gami.RIG + '</g><g id="dots-top"></g>';

  var dimoEl = document.getElementById('gami-dimo');     /* kept, because laying out the room empties the floor */

  document.addEventListener('DOMContentLoaded', function () {
    var wrap = document.getElementById('roomwrap'), bubble = document.querySelector('.bubble');
    img = svg.querySelector('#gami-char image');
    rig = Gami.pieces(svg);
    function arrange() {
      h = 4242;
      svg.setAttribute('viewBox', L.box); svg.setAttribute('class', L === TALL ? 'tall' : '');
      svg.querySelector('#floor').setAttribute('d', L.floor.map(function (f) { return ln(f[0], f[1], f[2], f[3], 6); }).join(''));
      svg.querySelector('#gami-crest').innerHTML = '<g transform="' + L.crest + '">' + shield() + '</g>';
      svg.querySelector('#clockbox').setAttribute('transform', L.clock);
      svg.querySelector('#hearth').setAttribute('transform', L.hearth);
      if (L.low) svg.querySelector('#hearth').setAttribute('clip-path', 'url(#low)'); else svg.querySelector('#hearth').removeAttribute('clip-path');
      svg.querySelector('#mantel').setAttribute('d', L.mantel || '');
      plant(svg); settle(svg); clearTimeout(timer); me.x = 0; rest(); pose();
    }
    /* point the speech bubble at Gami, wherever he is */
    function fit() {
      var want = wrap.clientWidth < 820 ? TALL : WIDE; if (want !== L || !svg.getAttribute('class') && !svg.querySelector('#gami-crest').firstChild) { L = want; arrange(); }
      tip();
    }
    tip = function () {
      var m = svg.getScreenCTM(), b = bubble.getBoundingClientRect(); if (m) bubble.style.setProperty('--tip', Math.max(30, Math.min(b.width - 30, here() * m.a + m.e - b.left)).toFixed(0) + 'px');
    };
    fit(); window.addEventListener('resize', fit); tick(); setInterval(tick, 5000); requestAnimationFrame(gamiFrame);
    /* ask about something in the room and he goes over to it */
    [['gami-dimo', function () { if (dimo.fold < 1) return; dimo.fall = 0; juggle(); }], ['gami-fireplace', warm], ['gami-flowers', function () { goLook(potX() + (L === WIDE ? 175 : 110), [potX(), L.walk[2] - 70]); }], ['gami-crest', function () { goLook(L === WIDE ? 330 : L.gami[0], [L === WIDE ? 225 : 340, 200]); }], ['gami-wall-time', function () { goLook(L.gami[0], L.face); }]].forEach(function (p) {
      document.getElementById(p[0]).addEventListener('click', function () { if (still.matches) return; if (Date.now() < busy) { busy = 0; clearTimeout(timer); pose(); } rest(); p[1](); });
    });

    document.getElementById('gami-talk').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var cue = CUES.filter(function (c) { return c[0].test(b.textContent); })[0]; move(cue ? cue[1] : pick(['nice', 'ok', 'stretch', 'jump', 'levitate']));
      if (e.detail === 0) setTimeout(function () { var f = document.querySelector('#gami-talk button'); if (f) f.focus(); }, 0);
    }, true);
    svg.querySelector('#gami-char').addEventListener('click', touched);

    friend();
    document.getElementById('gami-overlay').classList.add('open');
    move('wave');
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); });
})();
