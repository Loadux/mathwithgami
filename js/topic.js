/* One topic: its steps, the pages they come from, what Gami would ask about those, your notes. */
(function () {
  var id = document.documentElement.dataset.topic, s = Store.byId[id], topic = STEPS[id], book = BOOKS[id];
  var opened = null, by = Store.byId;

  function bookOf(st) { return st.b ? { pdf: st.b, title: titleOf(st.b) } : book.main; }
  function titleOf(pdf) { for (var k in BOOKS) { var b = [BOOKS[k].main].concat(BOOKS[k].more).filter(function (x) { return x.pdf === pdf; })[0]; if (b) return b.title; } return ''; }
  function list(ids) { return ids.map(function (n) { return '<li class="' + (Store.done(n) ? 'y ' : '') + 'lv' + by[n].level + '"><a href="' + UI.topicUrl(n) + '">' + UI.esc(by[n].name) + '</a></li>'; }).join(''); }

  /* The questions are about the pages of the step (data/ask-*.js) and nobody answers them. The fire takes them one at a time. */
  function asks(i) { return ((window.ASK || {})[id] || [])[i] || []; }
  function question(i, x) {
    var a = asks(i)[x], hot = Store.burning(id, i, x);
    return '<li class="prob" data-x="' + x + '">' + (hot ? UI.burn(a[0]) : '<div class="q">' + a[0] + '</div>') +
      '<div class="row">' + (hot ? '<button type="button" class="btn" data-do="out">Oh, I got it now</button>' : '<button type="button" class="btn feed" data-do="feed">Feed the fire</button>') +
      '<button type="button" class="linkish small" data-at="' + a[1] + '">Open page ' + a[1] + '</button></div></li>';
  }
  /* What finishes a step is the reader saying so. */
  function verdict(st, i) {
    var hot = Store.hot(id, i), t = told[i], on = Store.nextStep(id);
    var burns = asks(i).map(function (_, x) { return x; }).filter(function (x) { return Store.burning(id, i, x) && !(t && t.list.indexOf(x) >= 0); });
    var fire = burns.length ? '<h3>In the fire</h3><ol class="burns">' + burns.map(function (x) { return question(i, x); }).join('') + '</ol>' : '';
    if (Store.stepDone(id, i) && !hot) return '<div class="verdict"><span class="ok">You’ve got this step.</span><button type="button" class="linkish small" data-do="undo">Undo</button></div>';
    return fire + (t ? note(st, i, t) : '') + '<div class="verdict"><p>If you can explain it without looking or taking peeks, you’ve got it.</p>' +
      '<div class="row"><button type="button" class="btn go" data-do="yes">I got it</button>' + (t || !asks(i).length ? '' : '<button type="button" class="btn" data-do="ask">Ask me about these pages</button>') + '</div>' +
      (hot ? '<p class="paper" role="status">What the fire has burns here and on the map until you get it, so come back when you can.' + (on >= 0 && on !== i && !Store.held(id) ? ' <button type="button" class="linkish" data-do="on">Go on to the next step</button>' : '') + '</p>' : '') + '</div>';
  }

  /* Gami looks at which of these pages were really open. He never stands in the way: he says what he saw, leaves a few
     questions, and the button still works. told keeps what he said on each step. */
  var told = {};
  function peek(st, i, wanted) {
    var two = [st.p].concat(st.and ? [st.and] : []), missed = [], all = 0, seen, few;
    two.forEach(function (p) { missed = missed.concat(Pages.missed(bookOf(st).pdf, p[0], p[1])); all += p[1] - p[0] + 1; });
    seen = all - missed.length; few = seen <= all * .15;
    if (!wanted && seen >= all * .7) return null;
    var q = asks(i), gone = {}, at = q.map(function (_, x) { return x; }); missed.forEach(function (p) { gone[p] = 1; });
    /* first what the unread pages could answer, then the rest. Asked for, he gives every question of the step */
    var list = wanted ? at : at.filter(function (x) { return gone[q[x][1]]; }), rest = at.filter(function (x) { return !gone[q[x][1]]; });
    list = (list.length < 5 ? list.concat(rest.slice(0, 5 - list.length)) : list).sort(function (a, b) { return q[a][1] - q[b][1]; });
    var say = wanted ? '' : few ? 'I ' + (seen ? 'barely saw' : 'didn’t see') + ' you in those pages. Maybe you know this already, or you have the book on a shelf of your own. ' : 'I saw you on ' + UI.plural(seen, 'page') + ' of ' + all + '. That can be enough. ';
    say += list.length ? (wanted ? 'It is all in those pages.' : 'If I were you, I’d see whether I could answer these.') + ' I won’t tell you the answers. If one of them makes you go quiet, you know where to look.' : 'If I were you, I’d try to explain the question above out loud before I said yes.';
    return { say: say, list: list, at: missed[0] || st.p[0], go: few || !missed.length ? 'Take me to the pages' : 'Take me to where I stopped' };
  }
  function note(st, i, t) {
    return '<div class="peek" role="status" tabindex="-1"><img class="gami-img" src="' + SITE + 'assets/think.webp" alt="Gami, thinking"><div><p>' + t.say + '</p>' +
      (t.list.length ? '<ol>' + t.list.map(function (x) { return question(i, x); }).join('') + '</ol>' : '') +
      '<button type="button" class="btn" data-at="' + t.at + '">' + t.go + '</button></div></div>';
  }

  function step(st, i) {
    var done = Store.stepDone(id, i), on = opened === i, b = bookOf(st), hot = Store.hot(id, i);
    return '<section class="step' + (on ? ' open' : '') + (done ? ' done' : '') + '" id="step-' + (i + 1) + '" data-i="' + i + '">' +
      '<h2><button type="button" aria-expanded="' + on + '" data-do="toggle"><span class="num">' + (i + 1) + '</span><span>' + UI.esc(st.t) + '</span><span class="state">' + (hot ? '<span class="hot">in the fire</span>' : done ? 'done' : '') + '</span></button></h2>' +
      (on ? '<div class="body"><p class="ask">' + st.q + '</p>' +
        '<div class="readit"><button type="button" class="btn go" data-do="read">Read about it</button><span>' + (st.b ? UI.esc(b.title) + ', ' : '') + UI.esc(st.s) + '. Pages ' + st.p[0] + ' to ' + st.p[1] + (st.and ? ' and <button type="button" class="linkish" data-at="' + st.and[0] + '">' + st.and[0] + ' to ' + st.and[1] + '</button>' : '') + '.</span></div>' +
        verdict(st, i) + '</div>' : '') + '</section>';
  }

  function finish() {
    var opens = Store.shown().filter(function (o) { return o.needs.indexOf(id) >= 0 && !Store.done(o.id) && Store.ready(o.id); }), n = Store.next();
    return '<div class="step finish"><img class="gami-img" src="' + SITE + 'assets/dance.webp" alt="Gami dancing" width="600" height="465"><h2>' + UI.esc(s.name) + ' is yours.</h2>' +
      '<p>' + (opens.length ? 'That opens ' + opens.map(function (o) { return UI.esc(o.name); }).join(', ') + '.' : 'Its steps come back in a week, to see if they stayed.') + '</p>' +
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

  function openAt(st, page) { openReader(bookOf(st).pdf, bookOf(st).title + ', ' + st.t, [page, page]); }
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
    if (!fromHash()) openStep(Store.nextStep(id) < 0 ? null : Store.nextStep(id), false, true);

    var ta = document.getElementById('note'), t; ta.value = Store.note(id);
    ta.oninput = function () { clearTimeout(t); t = setTimeout(function () { Store.note(id, ta.value); }, 300); };
    ta.onblur = function () { clearTimeout(t); if (ta.value !== Store.note(id)) Store.note(id, ta.value); };

    document.querySelector('main').addEventListener('click', function (e) {
      var b = e.target.closest('[data-book]'), sv = e.target.closest('[data-save]'), pg = e.target.closest('[data-at]'), d = e.target.closest('[data-do]');
      if (b) { var all = [book.main].concat(book.more).filter(function (k) { return k.pdf === b.dataset.book; })[0]; openReader(all.pdf, all.title); }
      if (sv) { var pdf = sv.dataset.save; OfflineBooks.toggle(pdf, function (p) { var el = document.querySelector('[data-save="' + pdf + '"]'); if (el) el.textContent = 'Saving, ' + p + '%'; }).then(renderBooks); }
      if (pg) openAt(topic.steps[+pg.closest('.step').dataset.i], +pg.dataset.at);
      if (!d) return;
      var i = +d.closest('.step').dataset.i, st = topic.steps[i], pr = d.closest('.prob'), x = pr && +pr.dataset.x, act = d.dataset.do;
      if (act === 'toggle') { openStep(opened === i ? null : i); var nb = document.querySelector('#step-' + (i + 1) + ' button'); if (nb) nb.focus({ preventScroll: true }); }
      if (act === 'read') openReader(bookOf(st).pdf, bookOf(st).title + ', ' + st.t, st.p);
      if (act === 'feed') { Store.feed(id, i, x); draw(); document.querySelector('#step-' + (i + 1) + ' [data-x="' + x + '"] .burning').classList.add('caught'); }
      if (act === 'out') {   /* takes this one question out of the fire and says nothing about the step */
        Store.prove(id, i, x); pr.querySelector('.burning').classList.add('out'); d.closest('.row').inert = true;
        setTimeout(function () { draw(); var n = document.querySelector('#step-' + (i + 1) + ' [data-x="' + x + '"] .btn') || document.querySelector('#step-' + (i + 1) + ' .verdict .btn'); if (n) n.focus({ preventScroll: true }); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 750);
      }
      if (act === 'ask') { told[i] = peek(st, i, true); draw(); face(); }
      if (act === 'on') openStep(Store.nextStep(id), true);
      if (act === 'undo') { Store.unsolveStep(id, i); draw(); }
      if (act === 'yes') {
        if (!told[i] && (told[i] = peek(st, i))) { draw(); face(); return; }
        delete told[i];
        var hot = d.closest('.step').querySelectorAll('.burning'), topicDone = Store.solveStep(id, i);
        if (hot.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) { hot.forEach(function (b) { b.classList.add('out'); }); d.closest('.row').inert = true; setTimeout(function () { onward(topicDone); }, 750); }
        else onward(topicDone);
      }
      function face() { var g = document.querySelector('#step-' + (i + 1) + ' .peek'); g.focus({ preventScroll: true }); g.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
      function onward(topicDone) {
        if (topicDone) { openStep(null); document.querySelector('.finish').scrollIntoView({ block: 'center' }); }
        else if (Store.stepDone(id, i) && Store.nextStep(id) >= 0) openStep(Store.nextStep(id), true);
        else draw();
      }
    });
  });
  /* #step-3 opens a step, #step-3-page-85 opens the book there as well */
  function fromHash() {
    var m = /^#step-(\d+)(?:-page-(\d+))?$/.exec(location.hash), st = m && topic.steps[m[1] - 1]; if (!st) return false;
    openStep(m[1] - 1, true); if (m[2]) openAt(st, +m[2]); return true;
  }
  window.addEventListener('hashchange', fromHash);
})();
