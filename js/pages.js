/* Which pages of a book have really been on the screen. It watches the reader from outside and changes nothing in it.
   A page counts once it has been looked at for eight seconds, so leafing through does not.
   mwg_seen  { book: { page: 1 } } */
var Pages = (function () {
  var LOOK = 8, book = null, spent = {}, open = window.openReader;
  function name(pdf) { return pdf.replace(/^pdfs\//, '').replace(/\.pdf$/, ''); }
  function mark(pdf, pages) {
    var all = Store.read('mwg_seen'), b = all[name(pdf)] = all[name(pdf)] || {};
    pages.forEach(function (p) { b[p] = 1; }); Store.write('mwg_seen', all);
  }
  if (open) window.openReader = function (pdf, title, pages) {
    book = pdf; var here = open.apply(this, arguments);
    if (!here && pages) for (var p = pages[0], l = []; p <= pages[1]; p++) l.push(p);      /* it opened somewhere we cannot see, so he takes your word for it */
    if (l) mark(pdf, l);
    return here;
  };
  setInterval(function () {
    var r = document.getElementById('rdr'), box = document.getElementById('rdr-page');
    if (!book || !r || !box || document.hidden || !r.classList.contains('on') || r.classList.contains('loading') || document.activeElement === box) return;
    var p = +box.value, two = document.getElementById('rdr-canvas2'), now = [p].concat(two && two.style.display !== 'none' ? p + 1 : []);
    var full = now.filter(function (n) { var k = book + n; spent[k] = (spent[k] || 0) + 1; return n && spent[k] === LOOK; });
    if (full.length) mark(book, full);
  }, 1000);
  /* the pages of a stretch that have not been looked at */
  function missed(pdf, from, to) { var b = Store.read('mwg_seen')[name(pdf)] || {}, out = []; for (var p = from; p <= to; p++) if (!b[p]) out.push(p); return out; }
  return { missed: missed, mark: mark };
})();
