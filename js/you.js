/* Your own page: how far you are, problems that came back, notes, settings, backups. */
(function () {
  function $(id) { return document.getElementById(id); }
  function problemsIn(s) { return STEPS[s.id].steps.reduce(function (n, t) { return n + t.x.length; }, 0); }

  function drawLevels() {
    var w = Store.work();
    $('levels').innerHTML = (Store.gradShown() ? [1, 2, 3, 4] : [1, 2, 3]).map(function (l) {
      var list = STONES.filter(function (s) { return s.level === l; }), got = list.filter(function (s) { return Store.learned(s.id); }).length, all = 0, did = 0;
      list.forEach(function (s) { all += problemsIn(s); });
      Object.keys(w).forEach(function (k) { var s = Store.byId[k.split('/')[0]]; if (s && s.level === l && w[k].n) did++; });
      return '<div class="lv' + l + '"><div class="level">' + LEVELS[l].name + '</div><div class="meter"><i style="width:' + got / list.length * 100 + '%"></i></div><p class="small">' + got + ' of ' + list.length + ' topics, ' + did + ' of ' + all + ' problems</p></div>';
    }).join('');
  }

  var open = {};
  function card(d, hot) {
    var x = STEPS[d.id].steps[d.s].x[d.x], k = d.id + '/' + d.s + '/' + d.x, s = Store.byId[d.id];
    return '<div class="notecard lv' + s.level + '" data-k="' + k + '"><a class="small" href="' + UI.topicUrl(d.id, d.s) + '">' + UI.esc(s.name) + '</a><div class="prob" style="border:0;padding:.3rem 0 0">' + (hot ? UI.burn(x[0]) : '<div class="q">' + x[0] + '</div>') +
      (open[k] ? '<div class="a">' + x[1] + '</div><div class="row"><button type="button" class="btn go" data-r="yes">' + (hot ? 'I got it' : 'Still got it') + '</button><button type="button" class="btn feed" data-r="feed">' + (hot ? 'Leave it burning' : 'Feed the fire') + '</button></div>' : '<button type="button" class="btn" data-r="show">Compare with the solution</button>') + '</div></div>';
  }
  function drawFire() {
    var f = Store.fires(), box = $('burning');
    $('fire').hidden = !f.length;
    box.innerHTML = f.length ? '<p>' + (f.length === 1 ? 'One question is' : f.length + ' questions are') + ' burning. Prove one and the fire lets go of it.' + (f.length > 5 ? ' These have been in there longest.' : '') + '</p>' + f.slice(0, 5).map(function (d) { return card(d, true); }).join('') : '';
    UI.math(box);
  }
  function drawAgain() {
    var due = Store.due(), box = $('due');
    if (!due.length) {
      box.innerHTML = '<p>Nothing today. A problem you solve comes back after a week, then a month, then three months, so you find out whether it stayed.</p>'; return;
    }
    box.innerHTML = '<p>' + (due.length === 1 ? 'One problem has' : due.length + ' problems have') + ' come back. Do a few on paper. The rest will wait.</p>' + due.slice(0, 5).map(function (d) { return card(d, false); }).join('');
    UI.math(box);
  }

  function drawNotes() {
    var p = Store.progress(), order = STONES.map(function (s) { return s.id; });
    var mine = order.filter(function (i) { return (p[i] || {}).note; }), old = Object.keys(p).filter(function (i) { return !Store.byId[i]; });
    var oldNotes = old.filter(function (i) { return p[i].note; }), oldGot = old.filter(function (i) { return p[i].status === 'got'; });
    $('notes').innerHTML = (mine.length || oldNotes.length ? '' : '<p>You haven’t written any yet. Every topic has room for them.</p>') +
      mine.map(function (i) { return '<div class="notecard"><h3><a href="' + UI.topicUrl(i) + '">' + UI.esc(Store.byId[i].name) + '</a></h3><p>' + UI.esc(p[i].note) + '</p></div>'; }).join('') +
      (old.length ? '<details' + (oldNotes.length ? ' open' : '') + '><summary>From the old, bigger map</summary>' +
        (oldGot.length ? '<p style="margin-top:.6rem">Topics you had learned there: ' + oldGot.map(function (i) { return UI.esc(OLD_TOPICS[i] || i); }).join(', ') + '.</p>' : '') +
        oldNotes.map(function (i) { return '<div class="notecard" style="margin-top:.6rem"><h3>' + UI.esc(OLD_TOPICS[i] || i) + '</h3><p>' + UI.esc(p[i].note) + '</p></div>'; }).join('') +
        '<p class="small">These topics left the map, but nothing you wrote was thrown away.</p></details>' : '');
  }

  function display(k, v) { var d = Store.read('mathmap_display'); d[k] = v; try { localStorage.setItem('mathmap_display', JSON.stringify(d)); } catch (e) {} applyDisplay(); }
  function told(t) { $('told').textContent = t; }
  function all() { drawLevels(); drawFire(); drawAgain(); drawNotes(); }
  window.applyProgressVisuals = all;

  document.addEventListener('DOMContentLoaded', function () {
    all();
    $('due').onclick = $('burning').onclick = function (e) {
      var b = e.target.closest('[data-r]'); if (!b) return;
      var k = b.closest('[data-k]').dataset.k, q = k.split('/'), act = b.dataset.r;
      if (act === 'show') open[k] = 1;
      var hot = b.closest('.prob').querySelector('.burning'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (act !== 'show') delete open[k];
      if (act === 'yes') Store.solve(q[0], +q[1], +q[2]);
      if (act === 'feed' && !hot) Store.feed(q[0], +q[1], +q[2]);
      function redraw() { drawFire(); drawAgain(); drawLevels(); }
      if (act === 'yes' && hot && !calm) { hot.classList.add('out'); b.closest('.row').inert = true; setTimeout(redraw, 750); } else redraw();
    };
    var d = Store.read('mathmap_display');
    $('size').value = Math.max(85, Math.min(150, d.size || 100)); $('size').oninput = function () { display('size', +this.value); };
    $('font').value = d.font && FONTS[d.font] ? d.font : 'default'; $('font').onchange = function () { display('font', this.value); };

    $('copy').onclick = function () {
      var l = Save.link();
      (navigator.clipboard ? navigator.clipboard.writeText(l) : Promise.reject()).then(function () { told('Copied. Open that link anywhere to get your progress back.'); }, function () { prompt('Copy this link:', l); });
    };
    $('paste').onclick = function () {
      var t = prompt('Paste your save link here. It replaces the progress in this browser.'); if (!t) return;
      try { Save.apply(Save.decode(t)); location.reload(); } catch (e) { told('That link is damaged or incomplete, so nothing was changed.'); }
    };
    $('tofile').onclick = function () {
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(Save.bundle(), null, 2)], { type: 'application/json' }));
      a.download = 'math-with-gami-' + Store.today() + '.json'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    };
    $('fromfile').onclick = function () { $('file').click(); };
    $('file').onchange = function () {
      var f = this.files[0]; if (!f) return; this.value = '';
      f.text().then(function (t) { Save.apply(JSON.parse(t)); location.reload(); }).catch(function () { told('That file isn’t a save from this site, so nothing was changed.'); });
    };
    $('erase').onclick = function () {
      if (!confirm('Erase your progress, notes and settings from this browser?\n\nThis can’t be undone. Save a file first if you might want them back.')) return;
      Save.KEYS.forEach(function (k) { localStorage.removeItem(k); }); location.reload();
    };
    if (location.hash === '#again' || location.hash === '#fire' && !$('fire').hidden) $(location.hash.slice(1)).scrollIntoView();
  });
  var ask = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); ask = e; var b = $('install'); if (!b) return; b.hidden = false; b.querySelector('button').onclick = function () { ask.prompt(); ask.userChoice.then(function () { b.hidden = true; }); }; });
})();
