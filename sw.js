/* ورد (Ward) service worker. The app shell, mushaf data and fonts are precached and served cache-first (bump VERSION to ship
   a release, which also shows the "Update" banner); recitation audio is cached as it plays, or all at once from Me → Offline. */
const VERSION = "ward-v25";
const SHELL = "ward-shell-" + VERSION;
const AUDIO = "hifz-audio"; // name kept from the Hifz planner so audio that is already downloaded survives the rename
const FILES = [
  "./", "index.html", "manifest.webmanifest", "mushaf.json", "hafs.ttf",
  "assets/icons/icon-192.png", "assets/icons/icon-512.png", "assets/icons/maskable-512.png", "assets/icons/apple-touch-icon.png",
  ...["inter-400","inter-500","inter-600","inter-700","naskh-400","naskh-600","naskh-700","garamond-400","garamond-500","garamond-600","garamond-400i","amiri-400","amiri-700","amiri-quran-400"].map(f => `assets/fonts/${f}.woff2`)
];
// present only when the built-in recitation is hosted. When it isn't, the page gets "{}" from here, so no 404 reaches its console
const AIDX = "audio/index.json", NOAIDX = "audio/index.json?none";
const EMPTY = () => new Response("{}", { headers: { "Content-Type": "application/json" } });

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL);
    // cache: "reload" skips the HTTP cache, so a release never precaches a stale copy
    await Promise.all(FILES.map(async u => {
      const r = await fetch(new Request(u, { cache: "reload" }));
      if (!r.ok) throw new Error("precache " + u + " " + r.status);
      await c.put(u, r);
    }));
    try {
      const r = await fetch(new Request(AIDX, { cache: "reload" }));
      await c.put(r.ok ? AIDX : NOAIDX, r.ok ? r : new Response(""));
    } catch { /* offline during install: asked again when the page needs it */ }
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== SHELL && k !== AUDIO) await caches.delete(k);
    await self.clients.claim();
  })());
});

// the page asks for this when the person taps "Update"
self.addEventListener("message", e => { if (e.data && e.data.type === "skip") self.skipWaiting(); });

self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return; // streamed recitation from everyayah.com passes straight through

  // pages: the cached copy opens at once (no waiting on a slow network); a fresh copy is saved in the background
  if (req.mode === "navigate") {
    e.respondWith((async () => {
      const c = await caches.open(SHELL), hit = await c.match("index.html");
      const net = fetch(req).then(r => { if (r.ok && r.type === "basic") c.put("index.html", r.clone()); return r; }).catch(() => null);
      if (hit) { e.waitUntil(net); return hit; }
      return (await net) || Response.error();
    })());
    return;
  }

  // the optional recitation index: real file if hosted, otherwise a quiet empty answer
  if (url.pathname.endsWith("/" + AIDX)) {
    e.respondWith((async () => {
      const c = await caches.open(SHELL), hit = await c.match(AIDX);
      if (hit) return hit;
      if (await c.match(NOAIDX)) return EMPTY();
      try {
        const r = await fetch(req);
        if (r.ok) { c.put(AIDX, r.clone()); return r; }
        c.put(NOAIDX, new Response(""));
      } catch {}
      return EMPTY();
    })());
    return;
  }

  // recitation: whole surah files, cache first. Range requests get the full file (status 200); the app slices it.
  if (/\/audio\/\d{3}\.mp3$/.test(url.pathname)) {
    e.respondWith((async () => {
      const c = await caches.open(AUDIO), key = url.href;
      const hit = await c.match(key);
      if (hit) return hit;
      const net = await fetch(key);
      if (net.ok) c.put(key, net.clone()).catch(() => {});
      return net;
    })());
    return;
  }

  // everything else is versioned with the shell: cache first, network only for a miss.
  // (The old worker re-downloaded mushaf.json, hafs.ttf and every font in the background on each visit.)
  e.respondWith((async () => {
    const c = await caches.open(SHELL), hit = await c.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const r = await fetch(req);
      if (r.ok && r.type === "basic" && !req.headers.has("range")) c.put(req, r.clone()).catch(() => {});
      return r;
    } catch { return Response.error(); }
  })());
});
