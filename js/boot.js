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

  /* Opened as an app: the phone shows assets/opening.png on the manifest's dark background. Pick up
     from that same picture, let the little ones jump for a moment, then fade into the page. Once per opening. */
  var app = navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone), (display-mode: minimal-ui)').matches), seen = 1;
  try { seen = sessionStorage.getItem('mwg_opened'); sessionStorage.setItem('mwg_opened', '1'); } catch (e) {}
  if (!app || seen) return;
  var says = ['There you are. I kept your place.', 'They heard you coming.', 'Welcome back, creature.', 'Careful. They bounce.'];
  try { if (!localStorage.getItem('mathmap_progress') && !localStorage.getItem('mwg_work')) says = ['Come in. Mind the little ones.']; } catch (e) {}
  var o = document.createElement('div'), t0 = Date.now(), gone = false;
  o.id = 'opening'; o.setAttribute('aria-hidden', 'true');
  o.innerHTML = '<style>' +
    '#opening{position:fixed;inset:0;z-index:99999;background:#15181d;display:grid;place-items:center;transition:opacity .4s ease}' +
    '#opening.gone{opacity:0;pointer-events:none}' +
    '#opening div{position:relative;width:min(16rem,64vw);aspect-ratio:1}' +
    '#opening img,#opening svg{position:absolute;inset:0;width:100%;height:100%}' +
    '#opening i{position:absolute;left:5%;top:19%;width:90%;height:78%;background:radial-gradient(closest-side,rgba(140,110,230,.26),rgba(140,110,230,.08) 50%,transparent)}' +
    '#opening p{position:absolute;left:50%;top:86%;width:88vw;margin:0;transform:translateX(-50%);text-align:center;color:#d9dee4;font:600 1.1rem/1.4 "Shantell Sans","Comic Neue","Segoe Print",cursive}' +
    '@media (prefers-reduced-motion:no-preference){' +
    '#opening i{animation:op-glow 1.7s ease-in-out infinite}' +
    '#opening .k{animation:op-hop .8s linear infinite}#opening .w{animation:op-walk 5s linear infinite}' +
    '#opening .w .l{transform-origin:0 -7px;animation:op-step .17s ease-in-out infinite alternate}#opening .w .l+.l{animation-direction:alternate-reverse}#opening .w .b{animation:op-bob .17s ease-in-out infinite alternate}' +
    '#opening p{animation:op-say .5s ease .15s both}}' +
    '@keyframes op-glow{50%{opacity:.8}}' +
    '@keyframes op-hop{0%,100%{transform:none;animation-timing-function:ease-in}14%{transform:scale(1.16,.78);animation-timing-function:cubic-bezier(.2,.6,.4,1)}44%{transform:translate(var(--x),-13px) scale(.93,1.09);animation-timing-function:cubic-bezier(.6,0,.8,.4)}74%{transform:translate(0,0) scale(1.14,.8)}}' +
    '@keyframes op-walk{48%{transform:translate(var(--x),0)}52%{transform:translate(var(--x),0) scaleX(-1)}98%{transform:scaleX(-1)}}' +
    '@keyframes op-step{from{transform:rotate(-28deg)}to{transform:rotate(28deg)}}@keyframes op-bob{to{transform:translateY(-1.4px)}}' +
    '@keyframes op-say{from{opacity:0}}' +
    '</style><div><i></i><img src="' + SITE + 'assets/opening-gami.webp" alt=""><svg viewBox="0 0 512 512">' +
    /* the ones that hatch from the plant in Gami's room. Jumping: [x, y, size, facing, wait, one hop, sideways]. Walking: [x, y, size, facing, how far] */
    [[146, 346, 1.8, 1, .1, .8, 4], [228, 346, 2.1, 1, 0, .85, 3], [366, 346, 1.8, -1, .3, .7, 4], [438, 346, 2.1, -1, .18, .9, 4], [210, 128, 1.6, 1, .22, .75, 3], [244, 127, 1.8, -1, .05, .85, -4], [280, 127, 1.6, 1, .4, .7, 3], [314, 139, 1.5, -1, .3, .8, 3], [34, 346, 2.2, 1, 96], [318, 346, 1.9, -1, 84], [484, 346, 2, -1, 88]].map(function (k) {
      var walks = k.length === 5;
      return '<g transform="translate(' + k[0] + ' ' + k[1] + ') scale(' + k[2] * k[3] + ' ' + k[2] + ')"><g class="' + (walks ? 'w" style="--x:' + k[4] / k[2] + 'px"' : 'k" style="--x:' + k[6] + 'px;animation-delay:' + k[4] + 's;animation-duration:' + k[5] + 's"') + '>' +
        '<g stroke="#b89aff" stroke-width="2.2"><path class="l" d="M-2.5 -7V-.6"/><path class="l" d="M2.5 -7V-.6"/></g><g class="b"><circle cy="-13" r="7.5" fill="#0c0716" stroke="#b89aff" stroke-width="2"/><circle cx="2" cy="-14" r="3.6" fill="#fff"/><circle cx="3" cy="-14" r="1.7" fill="#241a3d"/></g></g></g>';
    }).join('') + '</svg>' +
    '<p>' + says[Math.floor(Math.random() * says.length)] + '</p></div>';
  document.documentElement.appendChild(o);
  function leave() { if (gone) return; gone = true; o.className = 'gone'; setTimeout(function () { o.remove(); }, 450); }
  o.onclick = leave;
  document.addEventListener('DOMContentLoaded', function () { setTimeout(leave, Math.max(0, 1600 - (Date.now() - t0))); });
  setTimeout(leave, 5000);
})();
