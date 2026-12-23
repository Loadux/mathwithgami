/* Runs first on every page: works out where the site lives, then sets the theme,
   font and text size before anything is drawn. */
(function () {
  var here = document.currentScript.src;
  window.SITE = here.slice(0, here.lastIndexOf('/js/') + 1);

  window.FONTS = {
    'default':   '"Atkinson Hyperlegible Next","Atkinson Hyperlegible",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif',
    'verdana':   '"Noto Sans",Verdana,Geneva,sans-serif',
    'georgia':   'Lora,Georgia,"Times New Roman",serif',
    'trebuchet': '"Fira Sans","Trebuchet MS","Segoe UI",sans-serif',
    'easyread':  '"Comic Neue","Comic Sans MS","Trebuchet MS",sans-serif'
  };
  window.applyDisplay = function () {
    var root = document.documentElement, th = null, d = {};
    try { th = localStorage.getItem('mathmap_theme'); } catch (e) {}
    try { d = JSON.parse(localStorage.getItem('mathmap_display') || '{}') || {}; } catch (e) {}
    var dark = th ? th === 'dark' : (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    root.classList.toggle('dark', !!dark);
    root.style.setProperty('--scale', Math.max(85, Math.min(150, d.size || 100)) / 100);
    root.style.setProperty('--read', FONTS[d.font] || FONTS['default']);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.content = dark ? '#15181d' : '#f7f9fb';
  };
  applyDisplay();
})();
