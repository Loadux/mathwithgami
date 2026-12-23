/* Everything the site remembers. It all lives in this browser.
   mathmap_progress  { topic: { status:'got'|'learning'|'want', note } }   (shared with the old site)
   mwg_work          { 'topic/step/problem': { n: times done, t: when, f: 1 while the fire has it } }
   mwg_route         { goal: topic, known: { topic: 1 }, asked: 1 once the welcome has been answered }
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
  function key(id, s, x) { return id + '/' + s + '/' + x; }
  function solved(id, s, x, w) { return !!((w || work())[key(id, s, x)] || {}).n; }
  function stepDone(id, s, w) {
    w = w || work();
    return STEPS[id].steps[s].x.every(function (_, x) { return solved(id, s, x, w); });
  }
  function stepsDone(id) {
    var w = work();
    return STEPS[id].steps.filter(function (_, s) { return stepDone(id, s, w); }).length;
  }
  function started(id) { return !done(id) && (stepsDone(id) > 0 || (progress()[id] || {}).status === 'learning'); }
  /* The first step with something left to try. Steps where the fire holds all that is left come last. -1 is all done. */
  function nextStep(id) {
    var w = work(), n = STEPS[id].steps.length, held = -1;
    for (var s = 0; s < n; s++) if (!stepDone(id, s, w)) {
      if (STEPS[id].steps[s].x.some(function (_, x) { return !solved(id, s, x, w) && !burning(id, s, x, w); })) return s;
      if (held < 0) held = s;
    }
    return held;
  }

  /* The fire takes questions nobody has proved yet, and lets go of one when it is solved. */
  function burning(id, s, x, w) { return !!((w || work())[key(id, s, x)] || {}).f; }
  function feed(id, s, x) {
    var w = work(), k = key(id, s, x);
    w[k] = { n: Math.min(1, (w[k] || {}).n || 0), t: Date.now(), f: 1 };
    write('mwg_work', w);
    if (!done(id)) setStatus(id, 'learning');
  }
  function fires(id) {
    var w = work();
    return Object.keys(w).filter(function (k) { return w[k].f; }).map(function (k) { var p = k.split('/'); return { id: p[0], s: +p[1], x: +p[2], t: w[k].t }; })
      .filter(function (f) { return (!id || f.id === id) && STEPS[f.id] && STEPS[f.id].steps[f.s] && STEPS[f.id].steps[f.s].x[f.x]; })
      .sort(function (a, b) { return a.t - b.t; });
  }
  /* nothing left on this stone but what the fire holds */
  function held(id) {
    var s = nextStep(id), w = work();
    return s >= 0 && STEPS[id].steps[s].x.every(function (_, x) { return solved(id, s, x, w) || burning(id, s, x, w); });
  }

  /* Marking a problem. Returns true when that finished the whole topic. */
  function solve(id, s, x) {
    var was = learned(id), w = work(), k = key(id, s, x), e = w[k] || { n: 0 };
    w[k] = { n: e.f ? 1 : e.n + 1, t: Date.now() };
    write('mwg_work', w);
    var a = read('mathmap_activity'), d = today();
    a[d] = (a[d] || 0) + 1;
    write('mathmap_activity', a);
    if (nextStep(id) < 0) { setStatus(id, 'got'); return !was; }
    else if (!was) setStatus(id, 'learning');
    return false;
  }
  function unsolve(id, s, x) {
    var was = learned(id), w = work(); w[key(id, s, x)] = { n: 0, t: Date.now() };
    write('mwg_work', w);
    if (was) setStatus(id, 'learning');
  }
  /* Problems worth another look: a week, a month, then three months later. */
  function due() {
    var w = work(), now = Date.now(), out = [];
    Object.keys(w).forEach(function (k) {
      var e = w[k], p = k.split('/');
      if (!e.n || e.f || e.n > GAPS.length || now - e.t < GAPS[e.n - 1] * DAY) return;
      if (!STEPS[p[0]] || !STEPS[p[0]].steps[p[1]] || !STEPS[p[0]].steps[p[1]].x[p[2]]) return;
      out.push({ id: p[0], s: +p[1], x: +p[2], t: e.t });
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
  function problemsDone() {
    var w = work(); return Object.keys(w).filter(function (k) { return w[k].n; }).length;
  }

  return { byId: byId, read: read, write: write, progress: progress, work: work, route: route, today: today,
    setStatus: setStatus, learned: learned, known: known, done: done, ready: ready, started: started,
    solved: solved, stepDone: stepDone, stepsDone: stepsDone, nextStep: nextStep, solve: solve, unsolve: unsolve,
    burning: burning, feed: feed, fires: fires, held: held, due: due, below: below, path: path, setKnown: setKnown, setGoal: setGoal, next: next, isNew: isNew, begin: begin,
    core: core, beyond: beyond, gradOpen: gradOpen, gradShown: gradShown, setGrad: setGrad, shown: shown, finished: finished,
    note: note, problemsDone: problemsDone };
})();
