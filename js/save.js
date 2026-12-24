/* Taking your progress with you: a link, a file, or a ?save= link opened from the old site. */
var Save = (function () {
  var KEYS = ['mathmap_progress', 'mathmap_activity', 'mathmap_pos', 'mathmap_prac', 'mathmap_notes_order', 'mathmap_gami', 'mathmap_theme', 'mathmap_display',
    'gami_read_pos', 'gami_read_night', 'gami_read_spread', 'mwg_work', 'mwg_route', 'mwg_view', 'mwg_grad', 'mwg_seen', 'mwg_library'];
  function bundle() {
    var b = {};
    KEYS.forEach(function (k) { var v = localStorage.getItem(k); if (!v) return; try { b[k] = JSON.parse(v); } catch (e) { b[k] = v; } });
    b.__exported = new Date().toISOString();
    return b;
  }
  function apply(b) {
    if (!b || typeof b !== 'object' || !KEYS.some(function (k) { return b[k]; })) throw new Error('empty');
    KEYS.forEach(function (k) {
      if (b[k] !== undefined && b[k] !== null) localStorage.setItem(k, typeof b[k] === 'object' ? JSON.stringify(b[k]) : b[k]);
    });
    if (window.syncTouch) window.syncTouch();
  }
  function decode(text) {
    if (text.indexOf('save=') >= 0) text = text.split('save=')[1].split(/[&#]/)[0];
    return JSON.parse(LZString.decompressFromEncodedURIComponent(text.trim()));
  }
  function link() { return SITE + 'index.html?save=' + LZString.compressToEncodedURIComponent(JSON.stringify(bundle())); }

  document.addEventListener('DOMContentLoaded', function () {
    var code = new URLSearchParams(location.search).get('save'); if (!code) return;
    var clean = location.href.split('?')[0];
    if (confirm('This link carries saved progress. Load it here?\n\nIt replaces the progress already in this browser.')) {
      try { apply(decode(code.replace(/ /g, '+'))); } catch (e) { alert('That save link is damaged or incomplete, so nothing was changed.'); }
    }
    history.replaceState(null, '', clean); location.reload();
  });
  return { KEYS: KEYS, bundle: bundle, apply: apply, decode: decode, link: link };
})();
