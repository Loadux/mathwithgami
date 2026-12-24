/* Shared by every page: the header, search, the light/dark switch, maths typesetting. */
var UI = (function () {
  function el(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function topicUrl(id, step) { return SITE + 'topics/' + Store.byId[id].slug + '.html' + (step == null || step < 0 ? '' : '#step-' + (step + 1)); }
  function math(node) {
    if (!window.renderMathInElement) return;
    try {
      renderMathInElement(node, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false });
    } catch (e) {}
  }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }

  /* ---- flames, for whatever the fire has hold of ---- */
  /* one tongue of flame, standing on 0 0, about 20 wide and 42 high */
  function lick(delay) {
    return '<g class="lick" style="animation-delay:-' + delay.toFixed(2) + 's"><path class="f1" d="M-9 0 C-13 -10 -5 -15 -7 -27 C-3 -24 -2 -22 -1 -19 C0 -28 0 -35 4 -42 C4 -32 12 -23 10 -10 C10 -5 9 -2 8 0 Z"/><path class="f2" d="M-5 0 C-7 -7 -3 -9 -3 -16 C0 -14 1 -11 1 -9 C2 -14 3 -18 5 -21 C5 -14 8 -10 6 -4 L5 0 Z"/></g>';
  }
  /* A question in the fire: it burns along the bottom and creeps up the sides. */
  function burn(html, id) {
    var out = '', n = 40, seed = 7;
    function r() { seed = (seed * 16807) % 2147483647; return (seed % 1000) / 1000; }
    for (var i = 0; i < n; i++) {
      var t = i / (n - 1), edge = Math.pow(Math.abs(2 * t - 1), 5), h = 20 + r() * 27 + edge * 46;
      out += '<svg class="tongue" viewBox="-14 -46 28 46" preserveAspectRatio="none" style="left:' + (t * 100).toFixed(1) + '%;height:' + h.toFixed(0) + 'px">' + lick(r() * 2) + '</svg>';
    }
    return '<div class="q burning"><div class="flames" aria-hidden="true">' + out + '</div><div class="held">' + html + '</div></div>';
  }

  function find(q) {
    q = q.toLowerCase().trim(); if (!q) return [];
    var out = [];
    STONES.forEach(function (s) {
      var name = s.name.toLowerCase();
      if (name.indexOf(q) >= 0) out.push({ r: name.indexOf(q) === 0 ? 0 : 1, id: s.id, step: null, a: s.name, b: LEVELS[s.level].name });
      STEPS[s.id].steps.forEach(function (st, i) {
        if ((st.t + ' ' + st.q + ' ' + st.s).toLowerCase().indexOf(q) >= 0) out.push({ r: st.t.toLowerCase().indexOf(q) >= 0 ? 2 : 3, id: s.id, step: i, a: st.t, b: s.name });
      });
    });
    return out.sort(function (a, b) { return a.r - b.r; }).slice(0, 8);
  }

  function header() {
    var at = document.body.dataset.page, box = document.getElementById('top');
    function link(p, href, label) { return '<a href="' + SITE + href + '"' + (at === p ? ' aria-current="page"' : '') + '>' + label + '</a>'; }
    box.innerHTML =
      '<a class="brand" href="' + SITE + 'index.html"><img src="' + SITE + 'assets/face_icon.png" alt="" width="34" height="34"><span>Math with Gami</span></a>' +
      '<nav aria-label="Main">' + link('home', 'index.html', 'Map') + link('room', 'room.html', 'Gami’s room') + link('library', 'library.html', 'Library') + link('you', 'you.html', 'You') + '</nav>' +
      '<div class="find"><input type="search" id="find" placeholder="Find a topic" aria-label="Find a topic" autocomplete="off"><ul id="found" hidden></ul></div>' +
      '<button type="button" class="quiet" id="theme" aria-label="Switch between light and dark"></button>';
    var th = box.querySelector('#theme');
    function paint() { th.textContent = document.documentElement.classList.contains('dark') ? 'Light' : 'Dark'; }
    paint();
    th.onclick = function () {
      try { localStorage.setItem('mathmap_theme', document.documentElement.classList.contains('dark') ? 'light' : 'dark'); } catch (e) {}
      applyDisplay(); paint();
    };
    var inp = box.querySelector('#find'), ul = box.querySelector('#found');
    inp.oninput = function () {
      var r = find(inp.value);
      ul.hidden = !inp.value.trim();
      ul.innerHTML = r.length ? r.map(function (h) {
        return '<li><a href="' + topicUrl(h.id, h.step) + '"><b>' + esc(h.a) + '</b><span>' + esc(h.b) + '</span></a></li>';
      }).join('') : '<li class="none">Nothing by that name. Try a shorter word.</li>';
    };
    inp.onkeydown = function (e) {
      if (e.key === 'Enter') { var a = ul.querySelector('a'); if (a) location.href = a.href; }
      if (e.key === 'Escape') { inp.value = ''; ul.hidden = true; }
      if (e.key === 'ArrowDown') { var f = ul.querySelector('a'); if (f) { e.preventDefault(); f.focus(); } }
    };
    ul.onkeydown = function (e) {
      var li = document.activeElement.closest('li'), to = e.key === 'ArrowDown' ? li.nextElementSibling : e.key === 'ArrowUp' ? li.previousElementSibling : null;
      if (e.key === 'ArrowUp' && !to) { e.preventDefault(); inp.focus(); }
      if (to && to.querySelector('a')) { e.preventDefault(); to.querySelector('a').focus(); }
    };
    document.addEventListener('click', function (e) { if (!e.target.closest('.find')) ul.hidden = true; });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (document.getElementById('top')) header();
  });
  if ('serviceWorker' in navigator && /^http/.test(location.protocol)) {
    window.addEventListener('load', function () { navigator.serviceWorker.register(SITE + 'sw.js').catch(function () {}); });
  }
  return { el: el, esc: esc, topicUrl: topicUrl, math: math, plural: plural, lick: lick, burn: burn };
})();
