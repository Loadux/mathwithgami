/* Everything the site remembers. It all lives in this browser.
   mathmap_progress  { topic: { status:'got'|'learning'|'want', note } }   (shared with the old site)
   mwg_work          { 'topic/step':    { n: times you said you had it, t: when },
                       'topic/step/q3': { f: 1 while the fire has question 3 of that step, t: when, n: 1 once proved } }
                     Older saves have 'topic/step/0' and /1 instead, from when a step was made of problems. They still count.
   mwg_route         { goal: topic, known: { topic: 1 }, asked: 1 once the welcome has been answered }
   mwg_seen          { book: { page: 1 } }   the pages that have really been looked at (pages.js)
   mwg_library       { book: { k: 1 if a favorite, f: place among them, s: shelf, o: place in the row, t: when }, '#shelf': { n: its new name, d: its new description } }   (library.js)
   mwg_grad          '1' while the Graduate stones are unfolded, '0' once folded away again */
var Store = (function () {
  var DAY = 86400000, GAPS = [7, 30, 90];
  var byId = {}; STONES.forEach(function (s) { byId[s.id] = s; });

  function read(k) { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } }
  function write(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
    if (window.syncTouch) window.syncTouch();
  }
  function progress() { return read('mathmap_progress'); }
  function work() { return read('mwg_work'); }
  function route() { var r = read('mwg_route'); r.known = r.known || {}; return r; }
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }

  function setStatus(id, st) {
    var p = progress(), e = p[id] || {};
    if (st) e.status = st; else delete e.status;
    if (e.status || e.note) p[id] = e; else delete p[id];
    write('mathmap_progress', p);
  }
  /* The second half matters after two devices are merged: all the work is there but the mark may not be. */
  function learned(id) { return (progress()[id] || {}).status === 'got' || nextStep(id) < 0; }
  function known(id) { return !!route().known[id]; }
  function done(id) { return learned(id) || known(id); }
  function ready(id) { return byId[id].needs.every(done); }
  /* What is known about a step. The work of older saves counts when all the problems it had then were solved. */
  function entry(id, s, w) {
    w = w || work();
    var e = w[id + '/' + s]; if (e) return e;
    var a = w[id + '/' + s + '/0'], b = STEPS[id].steps[s].was ? w[id + '/' + s + '/1'] : a;
    return a && b && a.n && b.n ? { n: Math.min(a.n, b.n), t: Math.max(a.t, b.t) } : { n: 0, t: 0 };
  }
  function stepDone(id, s, w) { return !!entry(id, s, w).n; }
  function stepsDone(id) {
    var w = work();
    return STEPS[id].steps.filter(function (_, s) { return stepDone(id, s, w); }).length;
  }
  function started(id) { return !done(id) && (stepsDone(id) > 0 || (progress()[id] || {}).status === 'learning'); }
  /* The first step not done yet. Steps with a question in the fire come last. -1 is all done. */
  function nextStep(id) {
    var w = work(), n = STEPS[id].steps.length, held = -1;
    for (var s = 0; s < n; s++) if (!stepDone(id, s, w)) {
      if (!hot(id, s, w)) return s;
      if (held < 0) held = s;
    }
    return held;
  }

  /* The fire takes questions nobody has proved yet, and lets go of one when it is proved. */
  function key(id, s, x) { return id + '/' + s + '/q' + x; }
  function burning(id, s, x, w) { return !!((w || work())[key(id, s, x)] || {}).f; }
  function hot(id, s, w) {
    w = w || work(); var k = id + '/' + s + '/q';
    return Object.keys(w).some(function (n) { return w[n].f && n.indexOf(k) === 0; });
  }
  function feed(id, s, x) {
    var w = work(), e = entry(id, s, w);
    w[key(id, s, x)] = { n: 0, t: Date.now(), f: 1 };
    if (e.n) w[id + '/' + s] = { n: e.n, t: Date.now() };   /* a step that came back rests while its question burns */
    write('mwg_work', w);
    if (!done(id)) setStatus(id, 'learning');
  }
  function fires(id) {
    var w = work(), out = [];
    Object.keys(w).forEach(function (k) {
      var p = /^(\w+)\/(\d+)\/q(\d+)$/.exec(k);
      if (!p || !w[k].f || (id && p[1] !== id) || !STEPS[p[1]] || !STEPS[p[1]].steps[p[2]]) return;
      out.push({ id: p[1], s: +p[2], x: +p[3], t: w[k].t });
    });
    return out.sort(function (a, b) { return a.t - b.t; });
  }
  function prove(id, s, x) { var w = work(); w[key(id, s, x)] = { n: 1, t: Date.now() }; write('mwg_work', w); }
  /* nothing left on this stone but what the fire holds */
  function held(id) { var s = nextStep(id); return s >= 0 && hot(id, s); }

  /* "I got it" is said once for a whole step, and it puts out what burns there. Returns true when that finished the topic. */
  function solveStep(id, s) {
    var was = learned(id), w = work(), k = id + '/' + s;
    w[k] = { n: entry(id, s, w).n + 1, t: Date.now() };
    Object.keys(w).forEach(function (q) { if (w[q].f && q.indexOf(k + '/q') === 0) w[q] = { n: 1, t: Date.now() }; });
    write('mwg_work', w);
    var a = read('mathmap_activity'), d = today();
    a[d] = (a[d] || 0) + 1;
    write('mathmap_activity', a);
    if (nextStep(id) < 0) { setStatus(id, 'got'); return !was; }
    if (!was) setStatus(id, 'learning');
    return false;
  }
  function unsolveStep(id, s) {
    var was = learned(id), w = work(); w[id + '/' + s] = { n: 0, t: Date.now() };
    write('mwg_work', w);
    if (was) setStatus(id, 'learning');
  }
  /* Steps worth another look: a week, a month, then three months later. */
  function due() {
    var w = work(), now = Date.now(), out = [];
    STONES.forEach(function (o) {
      STEPS[o.id].steps.forEach(function (_, s) {
        var e = entry(o.id, s, w);
        if (e.n && e.n <= GAPS.length && now - e.t >= GAPS[e.n - 1] * DAY && !hot(o.id, s, w)) out.push({ id: o.id, s: s, n: e.n, t: e.t });
      });
    });
    return out.sort(function (a, b) { return a.t - b.t; });
  }

  function below(id, seen) {
    seen = seen || {};
    byId[id].needs.forEach(function (n) { if (!seen[n]) { seen[n] = 1; below(n, seen); } });
    return seen;
  }
  /* The stones between here and the destination, in an order that works. */
  function path(goal) {
    var b = below(goal); b[goal] = 1;
    return STONES.filter(function (s) { return b[s.id]; }).map(function (s) { return s.id; });
  }
  function setKnown(ids, on) {
    var r = route();
    ids.forEach(function (id) { if (on) r.known[id] = 1; else delete r.known[id]; });
    write('mwg_route', r);
  }
  function setGoal(id) { if (id && byId[id].level === 4) setGrad(true); var r = route(); if (id) r.goal = id; else delete r.goal; r.asked = 1; write('mwg_route', r); }

  /* Any answer to the welcome counts, also walking past it. */
  function begin() { var r = route(); if (!r.asked) { r.asked = 1; write('mwg_route', r); } }

  /* The Graduate stones stay out of sight until somebody unfolds them, or has already set foot there. */
  var core = STONES.filter(function (s) { return s.level < 4; }), beyond = STONES.filter(function (s) { return s.level === 4; });
  function touched() { var g = route().goal; return beyond.some(function (s) { return s.id === g || done(s.id) || started(s.id); }); }
  function gradOpen() { var v = null; try { v = localStorage.getItem('mwg_grad'); } catch (e) {} return v === null ? touched() : v === '1'; }
  function gradShown() { return gradOpen() || touched(); }
  function setGrad(on) { try { localStorage.setItem('mwg_grad', on ? '1' : '0'); } catch (e) {} }
  function shown() { return gradShown() ? STONES : core; }
  function finished() { return core.every(function (s) { return done(s.id); }); }

  /* What to do now: something already started, else the first ready stone on the way
     to the destination, else the first ready stone anywhere. */
  function next() {
    var g = route().goal, all = shown().map(function (s) { return s.id; });
    function todo(ids) { return ids.filter(function (id) { return !done(id) && ready(id); }); }
    /* a Graduate stone waits until the rest is done, unless it was started or chosen. So does one that is only waiting for the fire. */
    function first(ids) { var o = todo(ids), free = o.filter(function (id) { return !held(id); }), low = free.filter(function (id) { return byId[id].level < 4; }); return free.filter(started)[0] || low[0] || free[0] || o[0]; }
    return (g && byId[g] && !done(g) && first(path(g))) || first(all) || null;
  }
  function isNew() {
    return !Object.keys(progress()).length && !Object.keys(work()).length && !read('mwg_route').asked && !Object.keys(route().known).length;
  }
  function note(id, text) {
    if (text === undefined) return (progress()[id] || {}).note || '';
    var p = progress(), e = p[id] || {};
    if (text.trim()) e.note = text; else delete e.note;
    if (e.status || e.note) p[id] = e; else delete p[id];
    write('mathmap_progress', p);
  }
  /* steps done on these stones */
  function count(list) { return (list || STONES).reduce(function (n, s) { return n + stepsDone(s.id); }, 0); }

  return { byId: byId, read: read, write: write, progress: progress, work: work, route: route, today: today,
    setStatus: setStatus, learned: learned, known: known, done: done, ready: ready, started: started,
    stepDone: stepDone, stepsDone: stepsDone, nextStep: nextStep, solveStep: solveStep, unsolveStep: unsolveStep, prove: prove, hot: hot,
    burning: burning, feed: feed, fires: fires, held: held, due: due, below: below, path: path, setKnown: setKnown, setGoal: setGoal, next: next, isNew: isNew, begin: begin,
    core: core, beyond: beyond, gradOpen: gradOpen, gradShown: gradShown, setGrad: setGrad, shown: shown, finished: finished,
    note: note, count: count };
})();
