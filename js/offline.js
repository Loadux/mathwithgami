/* Books kept for reading without internet. Only offered once the site is installed as an app. */
(function(){
  'use strict';
  var BOOKS_CACHE = 'gami-books';
  var CAP_MB      = 300;         
  var supported   = ('caches' in window) && !!window.fetch && !!window.Blob;
  var DISPLAY_MODES = ['standalone','minimal-ui','fullscreen','window-controls-overlay'];
  function isInstalledApp(){
    try {
      if (window.navigator.standalone === true) return true;  
      for (var i = 0; i < DISPLAY_MODES.length; i++){
        if (window.matchMedia('(display-mode: ' + DISPLAY_MODES[i] + ')').matches) return true;
      }
    } catch(e){}
    return false;
  }
  var installed = isInstalledApp();
  var BOOKS   = {};              
  var kept    = Object.create(null);
  var current = null;            
  var busy    = false;
  function abs(p){ try { return new URL(p, SITE).href; } catch(e){ return p; } }
  function fmt(mb){ return (mb >= 10 ? Math.round(mb) : Math.round(mb*10)/10) + ' MB'; }
  function usedMB(){ var s=0; for(var p in kept) s += kept[p]; return Math.round(s*10)/10; }
  function buildIndex(){
    Object.keys(window.BOOKS || {}).forEach(function(id){
      [window.BOOKS[id].main].concat(window.BOOKS[id].more).forEach(function(e){
        if (!e.pdf) return;
        var b = BOOKS[e.pdf];
        if (!b) b = BOOKS[e.pdf] = { rec: e.title, mb: e.mb || 0, nodes: [] };
        if (b.nodes.indexOf(id) < 0) b.nodes.push(id);
      });
    });
    [['pdfs/book_of_proof_r_hammack.pdf', 'Book of Proof', 1.8]].forEach(function(x){ if (!BOOKS[x[0]]) BOOKS[x[0]] = { rec: x[1], mb: x[2], nodes: [] }; });
  }
  function reconcile(){
    if (!supported) return Promise.resolve();
    var byHref = {};
    Object.keys(BOOKS).forEach(function(p){ byHref[abs(p)] = p; });
    return caches.open(BOOKS_CACHE).then(function(c){ return c.keys(); }).then(function(reqs){
      kept = Object.create(null);
      reqs.forEach(function(r){
        var p = byHref[r.url.split('?')[0]];
        if (p) kept[p] = BOOKS[p].mb;
        else { var old = decodeURIComponent(r.url.split('/').pop()); BOOKS[r.url] = { rec: old.replace(/\.pdf$/, '').replace(/_/g, ' '), mb: 0, nodes: [] }; kept[r.url] = 0; }
      });
    }).catch(function(){ kept = Object.create(null); });
  }
  function roomFor(mb){
    if (usedMB() + mb > CAP_MB) return Promise.resolve('cap');
    if (navigator.storage && navigator.storage.estimate){
      return navigator.storage.estimate().then(function(est){
        if (est && est.quota && (est.usage + mb*1048576) > est.quota*0.85) return 'quota';
        return null;
      }).catch(function(){ return null; });
    }
    return Promise.resolve(null);
  }
  function download(pdf, onProgress){
    var meta = BOOKS[pdf];
    if (!meta) return Promise.reject(new Error('unknown book'));
    if (navigator.storage && navigator.storage.persist){
      try { navigator.storage.persist(); } catch(e){}
    }
    return caches.open(BOOKS_CACHE).then(function(cache){
      return fetch(abs(pdf), { cache: 'no-store' }).then(function(res){
        if (!res.ok) throw new Error('HTTP ' + res.status);
        var total = parseInt(res.headers.get('Content-Length') || '0', 10)
                 || Math.round(meta.mb * 1048576);
        var store = function(blob){
          return cache.put(abs(pdf), new Response(blob, {
            status: 200,
            headers: { 'Content-Type': 'application/pdf', 'Content-Length': String(blob.size) }
          }));
        };
        if (!res.body || !res.body.getReader) return res.blob().then(store);
        var reader = res.body.getReader(), chunks = [], got = 0;
        return (function pump(){
          return reader.read().then(function(r){
            if (r.done) return;
            chunks.push(r.value);
            got += r.value.length;
            if (onProgress && total) onProgress(Math.min(99, Math.round(got/total*100)));
            return pump();
          });
        })().then(function(){ return store(new Blob(chunks, { type: 'application/pdf' })); });
      });
    }).then(function(){ kept[pdf] = meta.mb; render(); });
  }
  function remove(pdf){
    return caches.open(BOOKS_CACHE).then(function(c){
      return c.delete(abs(pdf), { ignoreSearch: true, ignoreVary: true });
    }).then(function(){ delete kept[pdf]; render(); });
  }
  function removeAll(){
    return caches.delete(BOOKS_CACHE).then(function(){ kept = Object.create(null); render(); });
  }
  var btn  = null, note = null;
  function renderButton(){
    if (!btn) return;
    if (!current || !supported || !installed || !BOOKS[current]){
      btn.style.display = 'none';
      if (note) note.textContent = '';
      return;
    }
    var meta = BOOKS[current], on = !!kept[current];
    btn.style.display = 'inline-block';
    btn.disabled = busy;
    btn.className = on ? 'kept' : '';
    if (busy) {  }
    else btn.textContent = on ? '✓ Saved' : '⬇ Save (' + fmt(meta.mb) + ')';
    btn.title = on ? 'Remove this saved book'
                   : 'Save this book to read without internet';
    if (note && !busy){
      var extra = meta.nodes.length > 1 ? ' · covers ' + meta.nodes.length + ' topics' : '';
      note.textContent = on ? 'Opens without internet' + extra
                            : 'Save to read without internet · ' + usedMB() + ' of ' + CAP_MB + ' MB used' + extra;
    }
  }
  function onBtn(){
    if (busy || !current) return;
    var pdf = current, meta = BOOKS[pdf];
    if (kept[pdf]){
      if (!confirm('Remove the saved copy of "' + meta.rec + '"?\n\nYou can save it again any time.')) return;
      busy = true; renderButton();
      remove(pdf).catch(function(){}).then(function(){ busy = false; renderButton(); });
      return;
    }
    roomFor(meta.mb).then(function(problem){
      if (problem === 'cap'){
        alert(meta.mb > CAP_MB
          ? 'This book is ' + fmt(meta.mb) + ', larger than the ' + CAP_MB + ' MB save limit.'
          : 'Not enough space to save this book (' + fmt(meta.mb) + ').\n\n' +
            usedMB() + ' of ' + CAP_MB + ' MB is in use. Remove a book in ' +
            'You → Saved books to make room.');
        return;
      }
      if (problem === 'quota'){
        alert('Your device is low on storage for this site, so this book was not saved.\n\n' +
              'Free up space, or remove a book in You → Saved books.');
        return;
      }
      busy = true;
      btn.disabled = true;
      btn.textContent = 'Saving… 0%';
      if (note) note.textContent = 'Keep this page open until it finishes.';
      download(pdf, function(pct){ if (busy) btn.textContent = 'Saving… ' + pct + '%'; })
        .catch(function(err){
          alert('Could not save this book.\n\n' + (err && err.message ? err.message : 'Check your connection and try again.'));
        })
        .then(function(){ busy = false; renderButton(); });
    });
  }
  function renderList(){
    var listEl  = document.getElementById('ob-list');
    var metaEl  = document.getElementById('ob-meta');
    var fillEl  = document.getElementById('ob-meter-fill');
    var countEl = document.getElementById('ob-count');
    var clearEl = document.getElementById('ob-clear');
    var secEl   = document.getElementById('ud-books-sec');
    if (!listEl || !secEl) return;
    var paths = Object.keys(kept).sort(function(a,b){
      return (BOOKS[a].rec || '').localeCompare(BOOKS[b].rec || '');
    });
    if (!supported || (!installed && !paths.length)){
      secEl.style.display = 'none';
      listEl.innerHTML = '';         
      if (countEl) countEl.textContent = '0';
      return;
    }
    secEl.style.display = '';
    var used = usedMB(), pct = Math.min(100, Math.round(used / CAP_MB * 100));
    if (countEl) countEl.textContent = paths.length;
    if (fillEl){
      fillEl.style.width = pct + '%';
      fillEl.className = 'ob-meter-fill' + (pct >= 90 ? ' full' : pct >= 70 ? ' warn' : '');
    }
    if (metaEl){
      metaEl.textContent = paths.length
        ? used + ' of ' + CAP_MB + ' MB used · these open without internet'
        : 'Nothing saved yet. Open a topic and choose “Keep for offline” beside a book.';
    }
    if (clearEl) clearEl.style.display = paths.length ? 'inline-block' : 'none';
    listEl.innerHTML = '';
    paths.forEach(function(p){
      var b = BOOKS[p];
      var row = document.createElement('div');
      row.className = 'ob-row';
      var t = document.createElement('span');
      t.className = 'ob-row-title';
      t.textContent = b.rec;
      t.title = b.rec + (b.nodes.length > 1 ? ', covers ' + b.nodes.length + ' topics' : '');
      var s = document.createElement('span');
      s.className = 'ob-row-size';
      s.textContent = fmt(b.mb);
      var x = document.createElement('button');
      x.className = 'ob-row-rm';
      x.type = 'button';
      x.textContent = '✕';
      x.title = 'Remove';
      x.setAttribute('aria-label', 'Remove ' + b.rec);
      x.addEventListener('click', function(){
        if (!confirm('Remove the saved copy of "' + b.rec + '"?')) return;
        remove(p).catch(function(){});
      });
      row.appendChild(t); row.appendChild(s); row.appendChild(x);
      listEl.appendChild(row);
    });
  }
  function render(){ renderButton(); renderList();
    if (window.__shelfRefresh) window.__shelfRefresh();   
  }
  function init(){
    btn  = document.getElementById('fd-offline-btn');
    note = document.getElementById('fd-offline-note');
    if (btn) btn.addEventListener('click', onBtn);
    var clearEl = document.getElementById('ob-clear');
    if (clearEl) clearEl.addEventListener('click', function(){
      var n = Object.keys(kept).length;
      if (!n) return;
      if (!confirm('Remove all ' + n + ' saved book' + (n>1?'s':'') + ' (' + usedMB() + ' MB)?\n\nYour progress and notes are not affected.')) return;
      removeAll().catch(function(){});
    });
    var recheck = function(){ installed = isInstalledApp(); render(); };
    try {
      var mq = window.matchMedia('(display-mode: standalone)');
      if (mq.addEventListener) mq.addEventListener('change', recheck);
      else if (mq.addListener) mq.addListener(recheck);
    } catch(e){}
    window.addEventListener('appinstalled', recheck);
    buildIndex();
    reconcile().then(render);
  }
  window.OfflineBooks = {
    attach: function(pdf){ current = (pdf && BOOKS[pdf]) ? pdf : null; renderButton(); },
    refresh: function(){ return reconcile().then(render); },
    supported: supported,
    canSave:  function(){ return !!(supported && installed); },
    isSaved:  function(pdf){ return !!kept[pdf]; },
    isBusy:   function(){ return busy; },
    sizeOf:   function(pdf){ return BOOKS[pdf] ? BOOKS[pdf].mb : 0; },
    toggle: function(pdf, onTick){
      if (busy || !BOOKS[pdf]) return Promise.resolve();
      var meta = BOOKS[pdf];
      if (kept[pdf]){
        if (!confirm('Remove the saved copy of "' + meta.rec + '"?\n\nYou can save it again any time.')) return Promise.resolve();
        busy = true; render();
        return remove(pdf)['catch'](function(){}).then(function(){ busy = false; render(); });
      }
      return roomFor(meta.mb).then(function(problem){
        if (problem === 'cap'){
          alert(meta.mb > CAP_MB
            ? 'This document is ' + fmt(meta.mb) + ', larger than the ' + CAP_MB + ' MB save limit.'
            : 'Not enough space (' + fmt(meta.mb) + ').\n\n' + usedMB() + ' of ' + CAP_MB +
              ' MB is in use. Remove one in You → Saved books.');
          return;
        }
        if (problem === 'quota'){
          alert('Your device is low on storage, so this was not saved.'); return;
        }
        busy = true; render();
        return download(pdf, onTick)['catch'](function(err){
          alert('Could not save.\n\n' + (err && err.message ? err.message : 'Check your connection.'));
        }).then(function(){ busy = false; render(); });
      });
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
