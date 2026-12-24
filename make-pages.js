/* Run `node make-pages.js` after adding, renaming or removing a topic in data/stones.js.
   Not needed for edits to steps, questions or books: those show up on their own. */
const fs = require('fs');
const { STONES, LEVELS } = require('./data/stones.js');
const LIBRARY = require('./data/library.js');
[1, 2, 3, 4].forEach(n => require('./data/steps-' + n + '.js'));
const N = STONES.filter(s => s.level < 4).length; // Graduate is not counted: it stays folded away
const HOME = 'https://mathwithgami.com/';
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const head = (o) => `<!DOCTYPE html>
<html lang="en"${o.topic ? ` data-topic="${o.topic}"` : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}">
<link rel="canonical" href="${HOME + o.url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Math with Gami">
<meta property="og:url" content="${HOME + o.url}">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:image" content="${HOME}assets/app-512.png">
<meta property="og:image:alt" content="Gami looking down at a small one-eyed creature that has one hand on Dimo, a tesseract, under three stones marked plus, integral and infinity">
<meta name="twitter:card" content="summary">
${o.url ? '' : `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Math with Gami', url: HOME, description: o.desc })}</script>
`}<meta name="theme-color" content="#f7f9fb">
<link rel="manifest" href="${o.up}manifest.json">
<link rel="icon" href="${o.up}assets/face_icon.png">
<link rel="apple-touch-icon" href="${o.up}assets/app-512.png">
<script src="${o.up}js/boot.js"></script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;600;700&family=Comic+Neue:wght@400;700&family=Fira+Sans:wght@400;600;700&family=Lora:wght@400;600;700&family=Noto+Sans:wght@400;600;700&family=Shantell+Sans:wght@400;600;700&display=swap">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css">
${o.css.map(c => `<link rel="stylesheet" href="${o.up}css/${c}.css">`).join('\n')}
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/contrib/auto-render.min.js"></script>
${o.js.map(j => `<script defer src="${o.up}${j}.js"></script>`).join('\n')}
</head>
<body data-page="${o.page}">
<header id="top"></header>
${o.body}
</body>
</html>
`;
const DATA = ['data/stones', 'data/steps-1', 'data/steps-2', 'data/steps-3', 'data/steps-4', 'data/books'];
const CORE = [...DATA, 'js/store', 'js/ui', 'js/sync'];

fs.writeFileSync('index.html', head({ up: '', url: '', page: 'home', title: 'Math with Gami: learn mathematics step by step, free', css: ['site'], js: [...CORE, 'js/lzstring', 'js/save', 'js/gami', 'js/map-gami', 'js/home'],
  desc: `Learn mathematics step by step on a map of ${STONES.length} topics, from counting to graduate level. Free books, short steps and questions that make you think. No account.`,
  body: `<main>
<div id="sheet" class="sheet" hidden></div>
<div id="now" class="now"></div>
<div class="views" role="tablist" aria-label="How to see the topics">
<button type="button" role="tab" id="t-map" aria-controls="v-map">Map</button>
<button type="button" role="tab" id="t-path" aria-controls="v-path">List</button>
<span class="tally" id="tally"></span>
</div>
<div id="v-map" role="tabpanel" aria-labelledby="t-map">
<div class="mapwrap"><svg id="map" viewBox="0 0 1320 845" role="group" aria-label="Map of topics"></svg></div>
<details id="grad" class="fold-grad"><p>${LEVELS[4].line}</p><div class="mapwrap"><svg id="gradmap" class="map" viewBox="0 0 1320 500" role="group" aria-label="Map of graduate topics"></svg></div></details>
<ul class="key"><li><i class="k-got"></i>learned</li><li><i class="k-known"></i>you knew it already</li><li><i></i>ready</li><li><i class="k-later"></i>needs something first</li><li><i class="k-way"></i>your way</li><li><svg class="k-hot" viewBox="-14 -44 28 46" aria-hidden="true"><path class="f1" d="M-9 0 C-13 -10 -5 -15 -7 -27 C-3 -24 -2 -22 -1 -19 C0 -28 0 -35 4 -42 C4 -32 12 -23 10 -10 C10 -5 9 -2 8 0 Z"/></svg>a question in the fire</li></ul>
</div>
<div id="v-path" role="tabpanel" aria-labelledby="t-path" hidden><div id="path"></div></div>
</main>
<aside id="panel" aria-label="About this topic" hidden></aside>
<noscript><p style="padding:2rem">This site keeps your progress in your own browser, so it needs JavaScript.</p></noscript>` }));

fs.mkdirSync('topics', { recursive: true });
const want = new Set(STONES.map(s => s.slug + '.html'));
fs.readdirSync('topics').forEach(f => { if (!want.has(f)) fs.unlinkSync('topics/' + f); });
STONES.forEach(s => fs.writeFileSync(`topics/${s.slug}.html`, head({ up: '../', url: 'topics/' + s.slug, page: 'topic', topic: s.id, title: s.name + ' · Math with Gami', desc: s.idea + ' A free book, short steps and questions that make you think.', css: ['site', 'reader'],
  js: [...CORE, ...(fs.existsSync(`data/ask-${s.level}.js`) ? ['data/ask-' + s.level] : []), 'lib/pdf.min', 'js/reader', 'js/pages', 'js/offline', 'js/topic'],
  body: `<main>
<h1>${esc(s.name)}</h1>
<p>${LEVELS[s.level].name}. ${esc(s.idea)}</p>
<ol>${STEPS[s.id].steps.map(t => `<li>${esc(t.t)}: ${esc(t.q.replace(/\$/g, ""))}</li>`).join('')}</ol>
</main>` })));

fs.writeFileSync('room.html', head({ up: '', url: 'room', page: 'room', title: 'Gami’s room · Math with Gami', css: ['site'], js: [...CORE, 'js/gami', 'js/room', 'js/gami-talk'],
  desc: 'Where Gami lives. Ask what to learn next, hear a story, or try a riddle.',
  body: `<main id="gami-overlay" class="room">
<h1 style="position:absolute;left:-9999px">Gami’s room</h1>
<div id="roomwrap"><svg id="scene" viewBox="0 0 1200 584" aria-label="Gami’s room: a shield, a clock, a plant, Gami, and a fire"></svg></div>
<div class="bubble"><div id="gami-speech-text" aria-live="polite"></div></div>
<div id="gami-talk"></div>
<div class="under"><p id="friend"></p>
<details><summary>A note, left where you’d find it</summary>
<p>Welcome to my home, fellow creature. A few things about the room, that nothing may surprise you.</p>
<p><b>The shield</b> has three spaces, one for each level. They fill as you learn, and each one is finished when you are. Unfold the last part of the map and a small fourth one appears between them.</p>
<p><b>The plant</b> does not drink water. It drinks the steps you finish. It has seven forms, and it takes the next one when it has had enough. From the fourth it grows sacs, and small things with legs hatch out of them and wander about. They are harmless. It never wilts and it does not count days. Come back whenever you like and it will be exactly as you left it.</p>
<p><b>The fire</b> is a cursed thing that eats unproven questions. When you can’t answer a question, feed it to the fire: the question burns, and so does its stone on the map, until you prove it. If you feed the fire enough it grows a face. Prove something and watch it shrink.</p>
<p><b>The clock</b> is correct. You will have to work for it.</p>
<p>That is the room. Sit as long as you like.</p>
<p>Gami</p></details></div>
</main>` }));

fs.writeFileSync('library.html', head({ up: '', url: 'library', page: 'library', title: 'Gami’s weird library · Math with Gami', css: ['site', 'library'], js: ['data/stones', 'data/library', 'js/store', 'js/ui', 'js/sync', 'js/gami', 'js/library'].concat(['data/steps-1', 'data/steps-2', 'data/steps-3', 'data/steps-4']),
  desc: `${LIBRARY.reduce((n, p) => n + (p.books || []).length, 0)} free mathematics books to wander among: puzzles, logic, chance, physics and the far end. Take one off the shelf and Gami says where it really lives.`,
  body: `<main id="library">
<div class="door"><svg id="gami-here" viewBox="-66 -84 214 92" aria-hidden="true"></svg><div><h1>Gami’s weird library</h1><p id="says" aria-live="polite"></p></div></div>
<div class="tools"><input type="search" id="seek" placeholder="Find a book" aria-label="Find a book, an author or a subject" autocomplete="off"><button type="button" class="quiet" id="b-all" aria-expanded="false" aria-controls="drawer">All books</button>
<div id="drawer" role="region" aria-labelledby="drawer-h" hidden><button type="button" class="quiet x">Close</button><h2 id="drawer-h"></h2><div class="rows"></div></div></div>
<div id="cases"></div>
<div id="hand" role="status" hidden></div>
<dialog id="card" aria-labelledby="card-title"><button type="button" class="quiet" id="card-x">Put it back</button><div id="card-book" aria-hidden="true"></div><div class="about"><h2 id="card-title"></h2><p id="card-what"></p><p id="card-says"></p>
<div class="row"><a class="btn go" id="card-go" target="_blank" rel="noopener">Open the book</a><button type="button" class="btn" id="card-keep"></button><button type="button" class="btn" id="card-move">Move it</button></div><button type="button" class="linkish" id="card-home">Send it back to Gami’s shelf</button></div></dialog>
</main>` }));

fs.writeFileSync('you.html', head({ up: '', url: 'you', page: 'you', title: 'You · Math with Gami', css: ['site'], js: [...CORE, ...[1, 2, 3, 4].map(n => 'data/ask-' + n).filter(f => fs.existsSync(f + '.js')), 'data/old-map', 'js/lzstring', 'js/save', 'js/offline', 'js/you'],
  desc: 'Your progress, your notes and your settings. All of it stays in your browser.',
  body: `<main><div class="you">
<h1>You</h1>
<section><div class="three" id="levels"></div></section>
<section id="fire" hidden><h2>In the fire</h2><div id="burning"></div></section>
<section id="again"><h2>Worth another go</h2><div id="due"></div></section>
<section><h2>Your notes</h2><div id="notes"></div></section>
<section><h2>How it reads</h2><div class="set">
<label>Text size <input type="range" id="size" min="85" max="150" step="5"></label>
<label>Font <select id="font"><option value="default">Atkinson Hyperlegible</option><option value="verdana">Noto Sans</option><option value="georgia">Lora, with serifs</option><option value="trebuchet">Fira Sans</option><option value="easyread">Comic Neue</option></select></label>
</div></section>
<section><h2>Two devices</h2>
<div id="sync-idle"><p>Keep a phone and a computer in step. Type each device’s code into the other. No account needed.</p>
<p>This device’s code: <span class="sync-code" id="sync-mycode"></span></p>
<div class="row"><input id="sync-input" aria-label="The other device’s code" placeholder="The other code" autocomplete="off" autocapitalize="characters"><button type="button" class="btn" id="sync-pair">Pair</button></div><p class="sync-msg" id="sync-msg" role="status"></p></div>
<div id="sync-wait" style="display:none"><p>Now type <span class="sync-code" id="sync-wait-me"></span> into the other device and press Pair there. Then come back and press Check.</p>
<div class="row"><button type="button" class="btn go" id="sync-check">Check</button><button type="button" class="linkish" id="sync-cancel">Cancel</button></div><p class="sync-msg" id="sync-msg3" role="status"></p></div>
<div id="sync-live" style="display:none"><p>Paired. Last synced: <span id="sync-when"></span>.</p>
<div class="row"><button type="button" class="btn" id="sync-now">Sync now</button><button type="button" class="linkish" id="sync-off">Stop syncing</button></div><p class="sync-msg" id="sync-msg2" role="status"></p></div>
</section>
<section id="ud-books-sec" style="display:none"><h2>Saved books (<span id="ob-count">0</span>)</h2><p id="ob-meta"></p><div class="ob-meter"><div id="ob-meter-fill" class="ob-meter-fill"></div></div><div id="ob-list"></div><p><button type="button" class="linkish" id="ob-clear">Remove them all</button></p></section>
<section id="install" hidden><h2>Keep it on your device</h2><p>Install the site as an app and you can save books to read without internet.</p><button type="button" class="btn">Install</button></section>
<section><h2>Backup</h2><p>Everything lives in this browser and nowhere else. Clear the browser’s data and it goes too, so keep a copy.</p>
<div class="row"><button type="button" class="btn" id="copy">Copy a save link</button><button type="button" class="btn" id="paste">Load from a link</button><button type="button" class="btn" id="tofile">Save to a file</button><button type="button" class="btn" id="fromfile">Load from a file</button></div>
<input type="file" id="file" accept=".json,application/json" hidden><p class="sync-msg" id="told" role="status"></p>
<p><button type="button" class="linkish" id="erase">Erase everything in this browser</button></p></section>
</div></main>
<div class="sync-choice" id="sync-choice"><div class="sync-choice-in"><h3>Two devices, two sets of progress</h3><p id="sync-choice-p">Pick the one to keep. Both devices will use it, and the other is discarded.</p>
<button type="button" class="sync-opt" id="sync-take-cloud"><b>The other device</b><span id="sync-cloud-when"></span></button><button type="button" class="sync-opt" id="sync-take-local"><b>This device</b><span id="sync-local-when"></span></button></div></div>` }));

console.log('Wrote index.html, room.html, library.html, you.html and ' + STONES.length + ' topic pages.');

/* The list of pages for search engines. */
fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['', 'room', 'library', ...STONES.map(s => 'topics/' + s.slug)].map(u => `<url><loc>${HOME + u}</loc></url>`).join('\n')}
</urlset>
`);
