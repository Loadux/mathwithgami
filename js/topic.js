/* One topic: its steps, their problems, the book, your notes. */
(function () {
  var id = document.documentElement.dataset.topic, s = Store.byId[id], topic = STEPS[id], book = BOOKS[id];
  var opened = null, shown = {}, by = Store.byId;

  function bookOf(st) { return st.b ? { pdf: st.b, title: titleOf(st.b) } : book.main; }
  function titleOf(pdf) { for (var k in BOOKS) { var b = [BOOKS[k].main].concat(BOOKS[k].more).filter(function (x) { return x.pdf === pdf; })[0]; if (b) return b.title; } return ''; }
  function list(ids) { return ids.map(function (n) { return '<li class="' + (Store.done(n) ? 'y ' : '') + 'lv' + by[n].level + '"><a href="' + UI.topicUrl(n) + '">' + UI.esc(by[n].name) + '</a></li>'; }).join(''); }

  function problem(st, i, x) {
    var hot = Store.burning(id, i, x), ok = Store.solved(id, i, x) && !hot, vis = shown[i + '/' + x] || ok, q = st.x[x];
    return '<div class="prob" data-x="' + x + '">' + (hot ? UI.burn(q[0]) : '<div class="q">' + q[0] + '</div>') +
      (vis ? '<div class="a">' + q[1] + '</div>' : '') +
      (ok ? '<div class="row"><span class="ok">You did this one.</span><button type="button" class="linkish small" data-do="undo">Undo</button></div>'
        : vis ? '<div class="row"><button type="button" class="btn go" data-do="yes">I got it</button><button type="button" class="btn feed" data-do="feed">' + (hot ? 'Leave it burning' : 'Feed the fire') + '</button></div>'
          : '<button type="button" class="btn" data-do="show">Compare with the solution</button>') + '</div>';
  }
  function step(st, i) {
    var done = Store.stepDone(id, i), on = opened === i, left = st.x.filter(function (_, x) { return !Store.solved(id, i, x); }).length, b = bookOf(st), hot = st.x.some(function (_, x) { return Store.burning(id, i, x); });
    return '<section class="step' + (on ? ' open' : '') + (done ? ' done' : '') + '" id="step-' + (i + 1) + '" data-i="' + i + '">' +
      '<h2><button type="button" aria-expanded="' + on + '" data-do="toggle"><span class="num">' + (i + 1) + '</span><span>' + UI.esc(st.t) + '</span><span class="state">' + (hot ? '<span class="hot">in the fire</span>' : done ? 'done' : left < st.x.length ? left + ' left' : '') + '</span></button></h2>' +
      (on ? '<div class="body"><p class="ask">' + st.q + '</p>' +
        '<div class="readit"><button type="button" class="btn go" data-do="read">Read about it</button><span>' + (st.b ? UI.esc(b.title) + ', ' : '') + UI.esc(st.s) + '. Pages ' + st.p[0] + ' to ' + st.p[1] + '.</span></div>' +
        '<h3>Then try ' + (st.x.length === 1 ? 'this' : 'these') + ', on paper</h3>' + st.x.map(function (_, x) { return problem(st, i, x); }).join('') + '</div>' : '') + '</section>';
  }

  function finish() {
    var opens = Store.shown().filter(function (o) { return o.needs.indexOf(id) >= 0 && !Store.done(o.id) && Store.ready(o.id); }), n = Store.next();
    return '<div class="step finish"><img class="gami-img" src="' + SITE + 'assets/dance.webp" alt="Gami dancing" width="600" height="465"><h2>' + UI.esc(s.name) + ' is yours.</h2>' +
      '<p>' + (opens.length ? 'That opens ' + opens.map(function (o) { return UI.esc(o.name); }).join(', ') + '.' : 'A few of these problems will come back in a week, to see if they stayed.') + '</p>' +
      '<div class="row" style="justify-content:center">' + (n ? '<a class="btn go" href="' + UI.topicUrl(n) + '">On to ' + UI.esc(by[n].name) + '</a>' : '<a class="btn go" href="' + SITE + 'room.html">Go and see Gami</a>') + '<a href="' + SITE + 'index.html">Back to the map</a></div></div>';
  }

  function draw() {
    var miss = s.needs.filter(function (n) { return !Store.done(n); });
    document.getElementById('warn').innerHTML = miss.length && !Store.done(id) ?
      '<div class="warn"><p>This will make more sense after ' + miss.map(function (n) { return '<a href="' + UI.topicUrl(n) + '">' + UI.esc(by[n].name) + '</a>'; }).join(' and ') + '. Nothing is locked, so have a look around if you like.</p></div>' : '';
    var box = document.getElementById('steps');
    box.innerHTML = topic.steps.map(step).join('') + (Store.nextStep(id) < 0 ? finish() : '');
    UI.math(box);
    var did = Store.stepsDone(id), n = topic.steps.length;
    document.getElementById('meter').innerHTML = '<div class="meter"><i style="width:' + (did / n * 100) + '%"></i></div><p class="small">' + (Store.learned(id) ? 'Learned' + (did < n ? ', on the old map' : '') : did + ' of ' + n + ' steps') + '</p>';
    renderBooks();
  }
  function save(pdf) {
    var O = window.OfflineBooks; if (!O || !O.canSave()) return '';
    return ' <button type="button" class="linkish small" data-save="' + pdf + '">' + (O.isSaved(pdf) ? 'Saved. Remove' : 'Keep for offline (' + Math.max(1, Math.round(O.sizeOf(pdf))) + ' MB)') + '</button>';
  }
  function renderBooks() {
    var m = book.main;
    document.getElementById('mainbook').innerHTML = 'The steps follow <b>' + UI.esc(m.title) + '</b> by ' + UI.esc(m.by.replace(/\.$/, '')) + '. ' + '<button type="button" class="linkish" data-book="' + m.pdf + '">Open the whole book</button>' + save(m.pdf);
    var o = document.getElementById('others'); if (!o) return;
    o.innerHTML = book.more.map(function (b) {
      return '<li>' + '<button type="button" class="linkish" data-book="' + b.pdf + '">' + UI.esc(b.title) + '</button>' +
        '<div class="small">' + UI.esc(b.by) + '. ' + UI.esc(b.why) + '</div>' + save(b.pdf) + '</li>';
    }).join('');
  }
  window.__shelfRefresh = function () { if (document.getElementById('mainbook')) renderBooks(); };
  window.applyProgressVisuals = draw;

  function openStep(i, scroll, quiet) {
    opened = i; draw();
    if (!quiet) try { history.replaceState(null, '', i == null ? location.pathname + location.search : '#step-' + (i + 1)); } catch (e) {}
    if (scroll && i != null) document.getElementById('step-' + (i + 1)).scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  document.addEventListener('DOMContentLoaded', function () {
    Store.begin();
    var after = Store.shown().filter(function (o) { return o.needs.indexOf(id) >= 0; }).map(function (o) { return o.id; });
    document.querySelector('main').className = 'lv' + s.level;
    document.querySelector('main').innerHTML = '<div class="topic"><div>' +
      '<div class="level">' + LEVELS[s.level].name + '</div><h1>' + UI.esc(s.name) + '</h1><p class="lead">' + UI.esc(s.idea) + '</p><div id="warn"></div><p class="mainbook" id="mainbook"></p><div id="steps"></div></div>' +
      '<aside class="side"><section><h2>How far you are</h2><div id="meter"></div></section>' +
      '<section><h2>Your notes</h2><textarea id="note" aria-label="Your notes on ' + UI.esc(s.name) + '" placeholder="Anything worth remembering. It saves as you type."></textarea></section>' +
      (book.more.length ? '<section><details><summary>This one isn’t clicking</summary><p class="small">Same ideas, another voice. Try one of these.</p><ul class="plain others" id="others"></ul></details></section>' : '') +
      (s.needs.length ? '<section><h2>What it needs</h2><ul class="plain ticks">' + list(s.needs) + '</ul></section>' : '') +
      (after.length ? '<section><h2>What it opens</h2><ul class="plain ticks">' + list(after) + '</ul></section>' : '') + '</aside></div>';
    var m = /^#step-(\d+)$/.exec(location.hash);
    if (m && topic.steps[m[1] - 1]) openStep(m[1] - 1, true); else openStep(Store.nextStep(id) < 0 ? null : Store.nextStep(id), false, true);

    var ta = document.getElementById('note'), t; ta.value = Store.note(id);
    ta.oninput = function () { clearTimeout(t); t = setTimeout(function () { Store.note(id, ta.value); }, 300); };
    ta.onblur = function () { clearTimeout(t); if (ta.value !== Store.note(id)) Store.note(id, ta.value); };

    document.querySelector('main').addEventListener('click', function (e) {
      var b = e.target.closest('[data-book]'), sv = e.target.closest('[data-save]'), d = e.target.closest('[data-do]');
      if (b) { var all = [book.main].concat(book.more).filter(function (k) { return k.pdf === b.dataset.book; })[0]; openReader(all.pdf, all.title); }
      if (sv) { var pdf = sv.dataset.save; OfflineBooks.toggle(pdf, function (p) { var el = document.querySelector('[data-save="' + pdf + '"]'); if (el) el.textContent = 'Saving, ' + p + '%'; }).then(renderBooks); }
      if (!d) return;
      var i = +d.closest('.step').dataset.i, st = topic.steps[i], pr = d.closest('.prob'), x = pr && +pr.dataset.x, act = d.dataset.do;
      if (act === 'toggle') { openStep(opened === i ? null : i); var nb = document.querySelector('#step-' + (i + 1) + ' button'); if (nb) nb.focus({ preventScroll: true }); }
      if (act === 'read') openReader(bookOf(st).pdf, bookOf(st).title + ', ' + st.t, st.p);
      if (act === 'show') { shown[i + '/' + x] = 1; draw(); }
      if (act === 'feed') {
        var was = Store.burning(id, i, x), on; delete shown[i + '/' + x];
        if (!was) Store.feed(id, i, x);
        draw(); on = Store.nextStep(id);
        if (!was) {
          var pb = document.querySelector('#step-' + (i + 1) + ' [data-x="' + x + '"]'); pb.querySelector('.burning').classList.add('caught');
          note(i, x, 'The fire has it now. It burns here and on the map until you prove it, so come back when you can.' + (on >= 0 && on !== i && !Store.held(id) ? ' <button type="button" class="linkish" data-do="on">Go on to the next step</button>' : ''));
        }
      }
      if (act === 'on') openStep(Store.nextStep(id), true);
      if (act === 'undo') { Store.unsolve(id, i, x); draw(); }
      if (act === 'yes') {
        var hot = pr.querySelector('.burning'), topicDone = Store.solve(id, i, x);
        if (hot && !matchMedia('(prefers-reduced-motion: reduce)').matches) { hot.classList.add('out'); d.closest('.row').inert = true; setTimeout(function () { onward(topicDone); }, 750); }
        else onward(topicDone);
      }
      function onward(topicDone) {
        if (topicDone) { openStep(null); document.querySelector('.finish').scrollIntoView({ block: 'center' }); }
        else if (Store.stepDone(id, i) && Store.nextStep(id) >= 0) openStep(Store.nextStep(id), true);
        else draw();
      }
    });
  });
  function note(i, x, text) {
    var p = document.querySelector('#step-' + (i + 1) + ' [data-x="' + x + '"]'); if (p) p.appendChild(UI.el('<p class="paper" role="status">' + text + '</p>'));
  }
  window.addEventListener('hashchange', function () { var m = /^#step-(\d+)$/.exec(location.hash); if (m && topic.steps[m[1] - 1]) openStep(m[1] - 1, true); });
})();
