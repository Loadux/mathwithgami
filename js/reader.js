/* The book reader: pages, zoom, pinch, two-page view, dark pages, contents, last place kept. */
if (window.pdfjsLib) pdfjsLib.GlobalWorkerOptions.workerSrc = SITE + 'lib/pdf.worker.min.js';
(function(){
  var POS = 'gami_read_pos';                 
  var doc = null, page = 1, total = 0, path = '';
  var zoom = 1, canPan = false;      
  var tasks = [];                   
  var spread = false;               
  var night = false;                
  var scrubbing = false;            
  var firstPaint = false;           
  var ZMIN = 0.5, ZMAX = 6;
  var el = {};
  var MARKUP = ''
    + '<div id="rdr" role="dialog" aria-label="Reader">'
    + '<div id="rdr-top">'
    + '<div id="rdr-bar">'
    + '<button type="button" id="rdr-toc-btn" title="Contents">&#9776;</button>'
    + '<span id="rdr-title"></span>'
    + '<span class="rdr-grp" id="rdr-nav">'
    + '<button type="button" id="rdr-prev" title="Previous page">&#8249;</button>'
    + '<input id="rdr-page" type="text" inputmode="numeric" aria-label="Page number">'
    + '<span id="rdr-count"></span>'
    + '<button type="button" id="rdr-next" title="Next page">&#8250;</button>'
    + '</span>'
    + '<span class="rdr-grp" id="rdr-zoomgrp">'
    + '<button type="button" id="rdr-out" title="Zoom out">&#8722;</button>'
    + '<span id="rdr-zoom">100%</span>'
    + '<button type="button" id="rdr-in" title="Zoom in">&#43;</button>'
    + '</span>'
    + '<span class="rdr-grp" id="rdr-viewgrp">'
    + '<button type="button" id="rdr-book" title="Two-page view">Book View</button>'
    + '<button type="button" id="rdr-night" title="Dark mode">Dark Mode</button>'
    + '<button type="button" id="rdr-full" title="Full screen (f)">Full Screen</button>'
    + '</span>'
    + '<button type="button" id="rdr-close" title="Close">&#10005;</button>'
    + '</div>'
    + '<div id="rdr-prog"><i></i></div>'
    + '</div>'
    + '<div id="rdr-peek" aria-hidden="true"></div>'
    + '<div id="rdr-wrap"><canvas id="rdr-canvas"></canvas><canvas id="rdr-canvas2" style="display:none"></canvas></div>'
    + '<div id="rdr-load" role="status" aria-live="polite"><span class="rdr-spin"></span><span id="rdr-load-txt">Loading&#8230;</span></div>'
    + '<nav id="rdr-toc"></nav>'
    + '</div>';
  function $(id){ return document.getElementById(id); }
  function positions(){
    try { return JSON.parse(localStorage.getItem(POS) || '{}') || {}; }
    catch(e){ return {}; }
  }
  function remember(){
    try {
      var m = positions(); m[path] = page;
      localStorage.setItem(POS, JSON.stringify(m));
      if (window.syncTouch) window.syncTouch();   
    } catch(e){}
  }
  function paintUi(){
    el.page.value = page;
    el.count.textContent = '/ ' + total;
    el.prev.disabled = (page <= 1);
    el.next.disabled = (page + (twoUp() ? 1 : 0) >= total);
    el.prog.style.width = total ? (page / total * 100) + '%' : '0';
    remember();
  }
  function cancelTasks(){
    for (var i = 0; i < tasks.length; i++){
      try { tasks[i].cancel(); } catch(e){}
    }
    tasks = [];
  }
  var chromeTimer = null;
  function showChrome(){
    if (!el.root || !el.root.classList.contains('full')) return;
    el.root.classList.add('chrome');
    clearTimeout(chromeTimer);
    chromeTimer = setTimeout(hideChrome, 2600);
  }
  function hideChrome(){
    if (!el.root) return;
    if (el.root.classList.contains('toc')) return;   
    el.root.classList.remove('chrome');
  }
  function isFull(){ return !!el.root && el.root.classList.contains('full'); }
  function paintFullBtn(){ if (el.full) el.full.classList.toggle('on', isFull()); }
  function enterFull(){
    var r = el.root;
    var req = r.requestFullscreen || r.webkitRequestFullscreen || r.msRequestFullscreen;
    if (req) {
      try { var p = req.call(r); if (p && p['catch']) p['catch'](function(){}); } catch(e){}
    }
    r.classList.add('full');
    paintFullBtn();
    showChrome();
    setTimeout(function(){ syncBarHeight(); render(); }, 120);
  }
  function exitFull(){
    var ex = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
    var on = document.fullscreenElement || document.webkitFullscreenElement;
    if (on && ex) {
      try { var p = ex.call(document); if (p && p['catch']) p['catch'](function(){}); } catch(e){}
    }
    el.root.classList.remove('full', 'chrome');
    clearTimeout(chromeTimer);
    paintFullBtn();
    setTimeout(function(){ syncBarHeight(); render(); }, 120);
  }
  function toggleFull(){ if (isFull()) exitFull(); else enterFull(); }
  function showLoad(txt){
    if (el.loadTxt && txt) el.loadTxt.textContent = txt;
    if (el.root) el.root.classList.add('loading');
  }
  function hideLoad(){ if (el.root) el.root.classList.remove('loading'); }
  function syncBarHeight(){
    if (!el.bar || !el.root) return;
    var h = (el.top ? el.top.offsetHeight : el.bar.offsetHeight);
    if (h > 0) el.root.style.setProperty('--rdr-bar-h', h + 'px');
  }
  function applyNight(){
    if (!el.root) return;
    el.root.classList.toggle('night', night);
    if (el.night) el.night.classList.toggle('on', night);
  }
  function twoUp(){
    return spread && total > 1;
  }
  function paintOne(pg, canvas, fit, q){
    var vp = pg.getViewport({ scale: fit * q });
    var w = Math.round(vp.width), h = Math.round(vp.height);
    canvas.width = w;
    canvas.height = h;
    canvas.style.transform = '';        
    canvas.style.width = (w / q) + 'px';
    canvas.style.height = (h / q) + 'px';
    canvas.style.display = 'block';
    var t = pg.render({ canvasContext: canvas.getContext('2d'), viewport: vp });
    tasks.push(t);
    return t.promise;
  }
  var renderSeq = 0;
  function render(){
    if (!doc) return;
    var seq = ++renderSeq;
    var pending = tasks.slice();
    cancelTasks();
    Promise.all(pending.map(function(t){
      return t.promise['catch'](function(){});
    })).then(function(){
      if (seq !== renderSeq || !doc) return null;
      var two = twoUp();
      var nums = two ? [page, (page + 1 <= total ? page + 1 : 0)] : [page];
      return Promise.all(nums.filter(Boolean).map(function(n){ return doc.getPage(n); }));
    }).then(function(pgs){
      if (!pgs || seq !== renderSeq) return;
      var wrap = el.wrap;
      var base = pgs[0].getViewport({ scale: 1 });
      var aw = Math.max(200, wrap.clientWidth - 24);
      var ah = Math.max(200, wrap.clientHeight - 24);
      var gap = (pgs.length > 1) ? 14 : 0;
      var perW = (aw - gap) / pgs.length;   
      var narrow = wrap.clientWidth < 700;
      var fit = narrow ? (perW / base.width)
                       : Math.min(perW / base.width, ah / base.height);
      fit *= zoom;
      var totalW = base.width * fit * pgs.length + gap;
      var overY = (base.height * fit) > ah, overX = totalW > aw;
      canPan = overY || overX;
      wrap.style.overflowY = overY ? 'auto' : 'hidden';
      wrap.style.overflowX = overX ? 'auto' : 'hidden';
      wrap.style.alignItems = overY ? 'flex-start' : 'center';
      wrap.style.justifyContent = overX ? 'flex-start' : 'center';
      wrap.style.touchAction = 'none';
      wrap.classList.toggle('pannable', canPan);
      wrap.classList.toggle('two', pgs.length > 1);
      var MAXPX = 16e6;
      var q = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
      var cssPx = (base.width * fit) * (base.height * fit) * pgs.length;
      if (cssPx * q * q > MAXPX) q = Math.max(1, Math.sqrt(MAXPX / cssPx));
      el.canvas2.style.display = 'none';
      var jobs = [paintOne(pgs[0], el.canvas, fit, q)];
      if (pgs.length > 1) jobs.push(paintOne(pgs[1], el.canvas2, fit, q));
      return Promise.all(jobs);
    }).then(function(){
      if (seq !== renderSeq) return;
      tasks = [];
      if (!firstPaint){ firstPaint = true; hideLoad(); }
      applyAnchor();              
    })['catch'](function(err){
      if (seq === renderSeq) tasks = [];
      if (err && err.name === 'RenderingCancelledException') return;
      if (window.console) console.warn('reader: page ' + page + ' failed', err);
    });
  }
  var zoomAnchor = null;
  function captureAnchor(clientX, clientY){
    var w = el.wrap;
    if (!w) { zoomAnchor = null; return; }
    var wr = w.getBoundingClientRect();
    var cr = el.canvas.getBoundingClientRect();
    if (!cr.width || !cr.height) { zoomAnchor = null; return; }
    var cx = (clientX == null) ? wr.left + wr.width / 2 : clientX;
    var cy = (clientY == null) ? wr.top + wr.height / 2 : clientY;
    zoomAnchor = {
      fx: Math.max(0, Math.min(1, (cx - cr.left) / cr.width)),
      fy: Math.max(0, Math.min(1, (cy - cr.top) / cr.height)),
      px: cx - wr.left,
      py: cy - wr.top
    };
  }
  function applyAnchor(){
    var a = zoomAnchor; zoomAnchor = null;
    var w = el.wrap;
    if (!a) { w.scrollTop = 0; return; }   
    var wr = w.getBoundingClientRect();
    var cr = el.canvas.getBoundingClientRect();
    if (!cr.width || !cr.height) return;
    var wantX = (cr.left - wr.left) + a.fx * cr.width;
    var wantY = (cr.top - wr.top) + a.fy * cr.height;
    var maxX = Math.max(0, w.scrollWidth - w.clientWidth);
    var maxY = Math.max(0, w.scrollHeight - w.clientHeight);
    w.scrollLeft = Math.max(0, Math.min(maxX, w.scrollLeft + (wantX - a.px)));
    w.scrollTop = Math.max(0, Math.min(maxY, w.scrollTop + (wantY - a.py)));
  }
  function setZoom(z, ax, ay){
    z = Math.max(ZMIN, Math.min(ZMAX, z));
    if (Math.abs(z - zoom) < 0.001) return;
    captureAnchor(ax, ay);
    zoom = z;
    el.zoom.textContent = Math.round(zoom * 100) + '%';
    if (!scrubbing) render();
  }
  function stepZoom(dir){
    var STEP = 0.10, n = zoom / STEP;
    n = (dir > 0) ? Math.floor(n + 1e-6) + 1 : Math.ceil(n - 1e-6) - 1;
    setZoom(n * STEP);
  }
  function step(){ return twoUp() ? 2 : 1; }
  function go(n){
    n = Math.max(1, Math.min(total, n | 0));
    if (n === page) return;
    page = n;
    paintUi();          
    if (!scrubbing) render();
  }
  function noToc(){ el.tocBtn.style.display = 'none'; syncBarHeight(); }
  function buildToc(){
    el.toc.innerHTML = '';
    if (!doc.getOutline) { noToc(); return; }
    doc.getOutline().then(function(items){
      if (!items || !items.length) { noToc(); return; }
      var frag = document.createDocumentFragment();
      (function walk(list, depth){
        list.forEach(function(it){
          var a = document.createElement('a');
          a.textContent = it.title || '';
          if (depth > 1) a.className = 'd' + Math.min(depth, 3);
          a.onclick = function(){
            var dest = it.dest;
            Promise.resolve(typeof dest === 'string' ? doc.getDestination(dest) : dest)
              .then(function(d){ return d && doc.getPageIndex(d[0]); })
              .then(function(i){
                if (typeof i === 'number') { go(i + 1); el.root.classList.remove('toc'); }
              })['catch'](function(){});
          };
          frag.appendChild(a);
          if (it.items && it.items.length && depth < 3) walk(it.items, depth + 1);
        });
      })(items, 1);
      el.toc.appendChild(frag);
    })['catch'](function(){ noToc(); });
  }
  function close(){
    if (isFull()) exitFull();
    el.root.classList.remove('on', 'toc', 'loading', 'full', 'chrome');
    clearTimeout(chromeTimer);
    cancelTasks();
    if (doc) { try { doc.destroy(); } catch(e){} doc = null; }
    document.removeEventListener('keydown', onKey, true);
    if (window.__shelfRefresh) { try { window.__shelfRefresh(); } catch(e){} }
  }
  function onKey(ev){
    if (!el.root.classList.contains('on')) return;
    if (ev.target && /^(INPUT|TEXTAREA)$/.test(ev.target.tagName)) {
      if (ev.key === 'Escape') ev.target.blur();
      return;
    }
    if (ev.key === 'Escape'){
      ev.preventDefault();
      if (isFull()) exitFull(); else close();
    }
    else if (ev.key === 'f' || ev.key === 'F'){ ev.preventDefault(); toggleFull(); }
    else if (ev.key === 'ArrowRight' || ev.key === 'PageDown'){ ev.preventDefault(); go(page + step()); }
    else if (ev.key === 'ArrowLeft'  || ev.key === 'PageUp'){ ev.preventDefault(); go(page - step()); }
    else if (ev.key === 'Home'){ ev.preventDefault(); go(1); }
    else if (ev.key === 'End'){ ev.preventDefault(); go(total); }
    else if (ev.key === '+' || ev.key === '='){ ev.preventDefault(); stepZoom(1); }
    else if (ev.key === '-' || ev.key === '_'){ ev.preventDefault(); stepZoom(-1); }
    else if (ev.key === '0'){ ev.preventDefault(); setZoom(1); }
  }
  function wire(){
    if (!$('rdr')) document.body.insertAdjacentHTML('beforeend', MARKUP);
    el.root = $('rdr');
    if (!el.root || el.root.getAttribute('data-wired')) return;
    el.root.setAttribute('data-wired', '1');
    el.wrap = $('rdr-wrap'); el.canvas = $('rdr-canvas'); el.title = $('rdr-title');
    el.page = $('rdr-page'); el.count = $('rdr-count'); el.prev = $('rdr-prev');
    el.next = $('rdr-next'); el.toc = $('rdr-toc'); el.tocBtn = $('rdr-toc-btn');
    el.prog = $('rdr-prog').firstElementChild;
    el.bar = $('rdr-bar');
    el.load = $('rdr-load'); el.loadTxt = $('rdr-load-txt');
    el.top = $('rdr-top'); el.full = $('rdr-full'); el.peek = $('rdr-peek');
    el.full.onclick = toggleFull;
    el.root.addEventListener('mousemove', showChrome);
    el.peek.addEventListener('pointerdown', function(ev){
      ev.stopPropagation(); showChrome();
    });
    el.peek.addEventListener('pointerenter', showChrome);
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(function(t){
      document.addEventListener(t, function(){
        var on = document.fullscreenElement || document.webkitFullscreenElement;
        if (!on && isFull()){
          el.root.classList.remove('full', 'chrome');
          paintFullBtn();
          setTimeout(function(){ syncBarHeight(); render(); }, 120);
        }
      });
    });
    syncBarHeight();
    window.addEventListener('resize', syncBarHeight);
    el.prev.onclick = function(){ go(page - step()); };
    el.next.onclick = function(){ go(page + step()); };
    $('rdr-close').onclick = close;
    el.night = $('rdr-night');
    try { night = localStorage.getItem('gami_read_night') === '1'; } catch(e){}
    applyNight();
    el.night.onclick = function(){
      night = !night;
      try { localStorage.setItem('gami_read_night', night ? '1' : '0'); } catch(e){}
      applyNight();
    };
    el.tocBtn.onclick = function(){ el.root.classList.toggle('toc'); showChrome(); };
    el.page.onchange = function(){ go(parseInt(el.page.value, 10) || 1); };
    el.canvas2 = $('rdr-canvas2');
    el.zoom = $('rdr-zoom');
    el.book = $('rdr-book');
    try { spread = localStorage.getItem('gami_read_spread') === '1'; } catch(e){}
    el.book.classList.toggle('on', spread);
    el.book.onclick = function(){
      spread = !spread;
      try { localStorage.setItem('gami_read_spread', spread ? '1' : '0'); } catch(e){}
      el.book.classList.toggle('on', spread);
      if (spread && page % 2 === 0) page = page - 1;   
      paintUi();
      render();
    };
    $('rdr-in').onclick  = function(){ stepZoom(1); };
    $('rdr-out').onclick = function(){ stepZoom(-1); };
    var holdWait = null, holdTick = null, swallow = null;
    function holdStop(){
      clearTimeout(holdWait); clearInterval(holdTick);
      holdWait = holdTick = null;
      if (scrubbing){ scrubbing = false; render(); }
    }
    function holdable(btn, act){
      btn.addEventListener('pointerdown', function(ev){
        if (ev.button || btn.disabled) return;
        holdStop();
        swallow = null;
        holdWait = setTimeout(function(){
          scrubbing = true;
          holdTick = setInterval(function(){
            if (btn.disabled){ holdStop(); return; }
            swallow = btn;      
            act();
          }, 100);
        }, 400);
      });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function(t){
        btn.addEventListener(t, holdStop);
      });
    }
    el.bar.addEventListener('click', function(ev){
      var b = ev.target && ev.target.closest ? ev.target.closest('button') : null;
      if (b && b === swallow){ swallow = null; ev.preventDefault(); ev.stopPropagation(); }
    }, true);
    holdable(el.prev,      function(){ go(page - step()); });
    holdable(el.next,      function(){ go(page + step()); });
    holdable($('rdr-out'), function(){ stepZoom(-1); });
    holdable($('rdr-in'),  function(){ stepZoom(1); });
    el.wrap.addEventListener('wheel', function(ev){
      ev.preventDefault();
      setZoom(zoom * (ev.deltaY < 0 ? 1.12 : 1 / 1.12), ev.clientX, ev.clientY);
    }, { passive: false });
    var pointers = new Map(), gest = null, preview = 1;
    var PADPX = 12;   
    function previewPlan(k, base){
      var w = el.wrap, cw = w.clientWidth, chh = w.clientHeight;
      var NW = base.GW * k, NH = base.GH * k;
      var left, top;
      if (NW + PADPX * 2 > cw){
        var maxX = NW + PADPX * 2 - cw;
        var sl = Math.max(0, Math.min(maxX, base.wrL + PADPX - (base.mx - base.fx * NW)));
        left = base.wrL + PADPX - sl;
      } else {
        left = base.wrL + (cw - NW) / 2;
      }
      if (NH + PADPX * 2 > chh){
        var maxY = NH + PADPX * 2 - chh;
        var st = Math.max(0, Math.min(maxY, base.wrT + PADPX - (base.my - base.fy * NH)));
        top = base.wrT + PADPX - st;
      } else {
        top = base.wrT + (chh - NH) / 2;
      }
      return { left: left, top: top };
    }
    function setPreview(k, base){
      preview = k;
      if (k === 1 || !base){
        [el.canvas, el.canvas2].forEach(function(c){
          if (!c) return;
          c.style.transformOrigin = '';
          c.style.transform = '';
        });
        return;
      }
      var plan = previewPlan(k, base);
      base.rects.forEach(function(r, i){
        var c = base.cs[i];
        var dx = (plan.left + (r.left - base.gL) * k) - r.left;
        var dy = (plan.top + (r.top - base.gT) * k) - r.top;
        c.style.transformOrigin = '0 0';
        c.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + k + ')';
      });
    }
    function pinchBase(mid){
      var w = el.wrap, wr = w.getBoundingClientRect();
      var cs = [el.canvas, el.canvas2].filter(function(c){
        return c && c.style.display !== 'none';
      });
      if (!cs.length || !mid) return null;
      var rects = cs.map(function(c){ return c.getBoundingClientRect(); });
      var gL = rects[0].left, gT = rects[0].top;
      var gR = rects[rects.length - 1].right, gB = rects[0].bottom;
      var GW = gR - gL, GH = gB - gT;
      if (!GW || !GH) return null;
      return {
        cs: cs, rects: rects, gL: gL, gT: gT, GW: GW, GH: GH,
        wrL: wr.left, wrT: wr.top, mx: mid.x, my: mid.y,
        fx: Math.max(0, Math.min(1, (mid.x - gL) / GW)),
        fy: Math.max(0, Math.min(1, (mid.y - gT) / GH))
      };
    }
    function commitPreview(ax, ay){
      if (preview === 1) return;
      var z = zoom * preview;
      setPreview(1);
      setZoom(z, ax, ay);         
    }
    function pinchMid(){
      var p = Array.from(pointers.values());
      if (p.length < 2) return null;
      return { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 };
    }
    function pinchDist(){
      var p = Array.from(pointers.values());
      if (p.length < 2) return 0;
      return Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
    }
    el.wrap.addEventListener('pointerdown', function(ev){
      if (ev.button === 1) ev.preventDefault();      
      try { el.wrap.setPointerCapture(ev.pointerId); } catch(e){}
      pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (pointers.size === 2){
        var mid0 = pinchMid();
        gest = { type: 'pinch', d0: pinchDist() || 1, z0: zoom,
                 mx: mid0 && mid0.x, my: mid0 && mid0.y,
                 base: pinchBase(mid0) };
        el.wrap.classList.remove('grabbing');
        return;
      }
      if (pointers.size > 2){ gest = null; return; }
      if (ev.button) return;          
      gest = { type: 'drag', x: ev.clientX, y: ev.clientY,
               sl: el.wrap.scrollLeft, st: el.wrap.scrollTop, moved: false };
      if (canPan) el.wrap.classList.add('grabbing');
    });
    el.wrap.addEventListener('pointermove', function(ev){
      if (!pointers.has(ev.pointerId)) return;
      pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (!gest) return;
      if (gest.type === 'pinch'){
        if (pointers.size < 2) return;
        var k = pinchDist() / gest.d0;
        var want = Math.max(ZMIN, Math.min(ZMAX, gest.z0 * k));
        setPreview(want / zoom, gest.base);
        return;
      }
      var dx = ev.clientX - gest.x, dy = ev.clientY - gest.y;
      if (!gest.moved && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) gest.moved = true;
      if (canPan && gest.moved){
        el.wrap.scrollLeft = gest.sl - dx;
        el.wrap.scrollTop  = gest.st - dy;
      }
    });
    function releasePointer(ev){
      pointers['delete'](ev.pointerId);
      try { el.wrap.releasePointerCapture(ev.pointerId); } catch(e){}
      if (!gest) return;
      if (gest.type === 'pinch'){
        if (pointers.size < 2){ commitPreview(gest.mx, gest.my); gest = null; }
        return;
      }
      var g = gest; gest = null;
      el.wrap.classList.remove('grabbing');
      var dx = ev.clientX - g.x, dy = ev.clientY - g.y;
      if (!g.moved){
        var r = el.canvas.getBoundingClientRect();
        if (el.canvas2.style.display !== 'none'){
          var r2 = el.canvas2.getBoundingClientRect();
          r = { left: r.left, right: r2.right, top: Math.min(r.top, r2.top),
                bottom: Math.max(r.bottom, r2.bottom), width: r2.right - r.left };
        }
        if (ev.clientX < r.left || ev.clientX > r.right ||
            ev.clientY < r.top  || ev.clientY > r.bottom) return;
        go(page + ((ev.clientX - r.left) / r.width < 0.5 ? -step() : step()));
        return;
      }
      if (!canPan && Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)){
        go(page + (dx < 0 ? step() : -step()));
      }
    }
    el.wrap.addEventListener('pointerup', releasePointer);
    el.wrap.addEventListener('pointercancel', function(ev){
      pointers['delete'](ev.pointerId);
      if (gest && gest.type === 'pinch') commitPreview(gest.mx, gest.my);
      gest = null;
      el.wrap.classList.remove('grabbing');
    });
    el.wrap.addEventListener('auxclick', function(ev){
      if (ev.button === 1) ev.preventDefault();
    });
    el.wrap.addEventListener('mousedown', function(ev){
      if (ev.button === 1) ev.preventDefault();
    });
    var t;
    window.addEventListener('resize', function(){
      if (!el.root.classList.contains('on')) return;
      clearTimeout(t); t = setTimeout(render, 180);
    });
  }
  /* pages: optional [first, last]. The reader opens there, or where you left off inside it. */
  window.openReader = function(pdfPath, title, pages){
    var url = SITE + pdfPath;
    if (!window.pdfjsLib) { window.open(url + (pages ? '#page=' + pages[0] : ''), '_blank', 'noopener'); return false; }
    wire();
    if (!el.root) return false;
    path = pdfPath;
    applyNight();                  
    zoom = 1;
    if (el.zoom) el.zoom.textContent = '100%';
    el.title.textContent = title || '';
    el.tocBtn.style.display = '';      
    el.root.classList.add('on');
    el.root.classList.remove('toc');
    syncBarHeight();               
    document.addEventListener('keydown', onKey, true);
    firstPaint = false;
    el.canvas.style.display = 'none';      
    el.canvas2.style.display = 'none';
    showLoad('Loading…');
    var job = pdfjsLib.getDocument(url);
    job.onProgress = function(p){
      if (path !== pdfPath) return;        
      if (p && p.total) showLoad('Loading ' + Math.round(p.loaded / p.total * 100) + '%');
    };
    job.promise.then(function(d){
      doc = d; total = d.numPages;
      var saved = positions()[pdfPath];
      if (pages && !(saved >= pages[0] && saved <= pages[1])) saved = pages[0];
      page = (saved && saved >= 1 && saved <= total) ? saved : 1;
      paintUi();
      buildToc();
      showLoad('Drawing the page…');   
      render();
    })['catch'](function(err){
      close();
      if (window.console) console.warn(
        'reader: could not open ' + pdfPath +
        (location.protocol === 'file:'
          ? ' - the page is on file://, where the browser forbids reading local' +
            ' files. Serve the folder over http:// instead.'
          : ' - ' + (err && (err.name + ': ' + err.message))) +
        ' | falling back to the browser PDF viewer');
      window.open(url + (pages ? '#page=' + pages[0] : ''), '_blank', 'noopener');   
    });
    return true;
  };
})();
