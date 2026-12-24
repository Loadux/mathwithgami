const CACHE_NAME = "gami-math";
// Books the user explicitly chose to keep offline. Kept separate from the
// shell cache, which activate() clears: downloaded books must survive that.
// Only the user removes books.
const BOOKS_CACHE = "gami-books";
const ASSETS_TO_CACHE = [
  "./",
  "./index.html",
  "./room.html",
  "./library.html",
  "./you.html",
  "./manifest.json",
  "./assets/dance.webp",
  "./assets/face_icon.png",
  "./assets/jump.webp",
  "./assets/levitate.webp",
  "./assets/nice.webp",
  "./assets/ok.webp",
  "./assets/app-192.png",
  "./assets/gami/body.webp",
  "./assets/gami/eye-l.webp",
  "./assets/gami/eye-r.webp",
  "./assets/gami/mouth.webp",
  "./assets/gami/arm-l1.webp",
  "./assets/gami/arm-l2.webp",
  "./assets/gami/arm-r1.webp",
  "./assets/gami/arm-r2.webp",
  "./assets/app-256.png",
  "./assets/app-512.png",
  "./assets/app-mask-432.png",
  "./assets/opening-mask.png",
  "./assets/opening.png",
  "./assets/opening-gami.webp",
  "./assets/point.webp",
  "./assets/sit.webp",
  "./assets/stretch.webp",
  "./assets/tear.webp",
  "./assets/think.webp",
  "./assets/wave.webp",
  "./css/reader.css",
  "./css/site.css",
  "./css/library.css",
  "./data/ask-1.js",
  "./data/ask-2.js",
  "./data/ask-3.js",
  "./data/ask-4.js",
  "./data/books.js",
  "./data/library.js",
  "./data/old-map.js",
  "./data/steps-1.js",
  "./data/steps-2.js",
  "./data/steps-3.js",
  "./data/steps-4.js",
  "./data/stones.js",
  "./js/boot.js",
  "./js/gami.js",
  "./js/gami-talk.js",
  "./js/home.js",
  "./js/library.js",
  "./js/lzstring.js",
  "./js/map-gami.js",
  "./js/pages.js",
  "./js/offline.js",
  "./js/reader.js",
  "./js/room.js",
  "./js/save.js",
  "./js/store.js",
  "./js/sync.js",
  "./js/topic.js",
  "./js/ui.js",
  "./js/you.js",
  "./lib/pdf.min.js",
  "./lib/pdf.worker.min.js",
  "./assets/thumb.webp",
  "./topics/arithmetic.html",
  "./topics/pre-algebra.html",
  "./topics/school-algebra.html",
  "./topics/school-geometry.html",
  "./topics/basic-probability.html",
  "./topics/trigonometry.html",
  "./topics/precalculus.html",
  "./topics/calculus.html",
  "./topics/linear-algebra.html",
  "./topics/reading-and-writing-proofs.html",
  "./topics/statistics.html",
  "./topics/game-theory.html",
  "./topics/enumerative-combinatorics.html",
  "./topics/elementary-number-theory.html",
  "./topics/set-theory.html",
  "./topics/algorithms.html",
  "./topics/graph-theory.html",
  "./topics/multivariable-calculus.html",
  "./topics/differential-equations.html",
  "./topics/probability-theory.html",
  "./topics/group-theory.html",
  "./topics/mathematical-logic.html",
  "./topics/cryptography.html",
  "./topics/real-analysis.html",
  "./topics/partial-differential-equations.html",
  "./topics/numerical-analysis.html",
  "./topics/markov-chains.html",
  "./topics/rings-and-fields.html",
  "./topics/point-set-topology.html",
  "./topics/measure-theory.html",
  "./topics/complex-analysis.html",
  "./topics/fourier-analysis.html",
  "./topics/galois-theory.html",
  "./topics/differential-geometry.html",
  "./topics/optimization.html",
  "./topics/information-theory.html",
  "./topics/computability-and-complexity.html",
  "./topics/non-euclidean-geometry.html",
  "./topics/dynamical-systems.html",
  "./topics/representation-theory.html",
  "./topics/commutative-algebra.html",
  "./topics/functional-analysis.html",
  "./topics/smooth-manifolds.html",
  "./topics/algebraic-number-theory.html",
  "./topics/algebraic-topology.html",
  "./topics/lie-groups.html",
  "./topics/algebraic-geometry.html",
  "./topics/analytic-number-theory.html",
  "./topics/brownian-motion.html",
  "./topics/stochastic-calculus.html",
  "./topics/riemannian-geometry.html",
  "./topics/modern-pdes.html",
  "./topics/ergodic-theory.html",
  "./topics/elliptic-curves.html",
  "./topics/category-theory.html",
  "./topics/model-theory-and-forcing.html",
  "./topics/machine-learning.html",
  "https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css",
  "https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js",
  "https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/contrib/auto-render.min.js"
];

// A host may answer room.html with a redirect to /room. A redirected answer can't be
// replayed for a page later, so store a plain copy of what arrived.
async function keep(cache, url) {
  const res = await fetch(url, { cache: "no-cache" });
  if (!res.ok) return;
  await cache.put(url, res.redirected ? new Response(await res.blob(), { headers: res.headers }) : res);
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // addAll fails atomically if any single asset fails; cache each
      // individually so one miss (e.g. running from a different filename
      // locally) doesn't kill offline support for everything else.
      return Promise.allSettled(ASSETS_TO_CACHE.map((url) => keep(cache, url)));
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== BOOKS_CACHE)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

// The Full Depth library is ~410 MB of PDFs. Auto-caching those would blow the
// origin's storage quota and get the WHOLE cache evicted, taking offline
// support down with it. So a PDF is stored ONLY when the user explicitly taps
// "Keep offline" (the page writes it into BOOKS_CACHE itself). Here we just
// serve whatever they chose to keep, and stream everything else from network.
function isPdf(request) {
  const url = new URL(request.url);
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;
  return url.pathname.toLowerCase().endsWith(".pdf");
}

function isHttp(request) {
  const p = new URL(request.url).protocol;
  return p === "http:" || p === "https:";
}

// PDF viewers routinely ask for byte ranges. A cached entry is a full 200
// response, so satisfy Range ourselves rather than handing back the whole file
// and hoping the viewer copes.
async function serveRange(request, cached) {
  const range = request.headers.get("range");
  if (!range) return cached;
  const buf = await cached.arrayBuffer();
  const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  if (!m) return cached;
  const start = m[1] ? parseInt(m[1], 10) : 0;
  const end = m[2] ? parseInt(m[2], 10) : buf.byteLength - 1;
  if (isNaN(start) || start >= buf.byteLength) return cached;
  const stop = Math.min(end, buf.byteLength - 1);
  return new Response(buf.slice(start, stop + 1), {
    status: 206,
    statusText: "Partial Content",
    headers: {
      "Content-Type": cached.headers.get("Content-Type") || "application/pdf",
      "Content-Length": String(stop - start + 1),
      "Content-Range": "bytes " + start + "-" + stop + "/" + buf.byteLength,
      "Accept-Ranges": "bytes"
    }
  });
}

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  if (!isHttp(event.request)) return;

  // PDFs: serve a kept-offline copy if there is one, otherwise straight to the
  // network. Never stored here — only the user's explicit "Keep offline" does that.
  if (isPdf(event.request)) {
    event.respondWith(
      caches.open(BOOKS_CACHE)
        .then((c) => c.match(event.request, { ignoreSearch: true, ignoreVary: true }))
        .then((hit) => (hit ? serveRange(event.request, hit) : fetch(event.request)))
        .catch(() => fetch(event.request))
    );
    return;
  }

  // NETWORK-FIRST STRATEGY
  // Always try the network first to get the latest update.
  // If offline, fall back to the cached copy.
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Network succeeded: update the cache with the fresh response
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) =>
            cache.put(event.request, copy).catch(() => {})
          );
        }
        return response;
      })
      .catch(() => {
        // Network failed (offline): try to serve from cache
        return caches.match(event.request).then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }
          // If the exact request isn't in cache and it's a page load, try the root files
          if (event.request.mode === "navigate" || event.request.destination === "document") {
            const url = new URL(event.request.url);
            const page = url.origin + url.pathname;
            return caches.match(page)
              .then((r) => r || caches.match(page.replace(/\/$/, "") + ".html"))
              .then((r) => r || caches.match("./index.html"))
              .then((r) => r || Response.error());
          }
          return Response.error();
        });
      })
  );
});
