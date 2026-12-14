// Service worker: offline reading for Interview Prep Notebook.
// Pages: network first, falling back to the last copy saved. Build assets: cache first (their names change on every build).
const VERSION = "v1";
const PAGES = `pages-${VERSION}`;
const ASSETS = `assets-${VERSION}`;
const CORE = ["/", "/map", "/practise", "/projects", "/drill", "/plan", "/questions", "/problems", "/mock", "/search-index.json", "/questions.json"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PAGES)
      .then((c) => Promise.all(CORE.map((u) => c.add(u).catch(() => undefined))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== PAGES && k !== ASSETS).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const OFFLINE_HTML = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Offline · Interview Prep Notebook</title>
<body style="margin:0;min-height:100dvh;display:grid;place-items:center;background:#f7f1e6;color:#2a241d;font:17px/1.6 system-ui,sans-serif">
<main style="max-width:34rem;padding:2rem"><h1 style="line-height:1.2">You're offline and this page isn't saved</h1>
<p>Pages you've opened before, and everything if you used “Save all pages for offline” in the footer, still work. <a href="/" style="color:#a8481b">Go to the home page</a>.</p></main></body></html>`;

async function networkFirst(request) {
  const cache = await caches.open(PAGES);
  try {
    const res = await fetch(request);
    if (res.ok) cache.put(request, res.clone());
    return res;
  } catch {
    const hit = await caches.match(request, { ignoreVary: true, ignoreSearch: true });
    return hit ?? new Response(OFFLINE_HTML, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
}

async function cacheFirst(request) {
  const hit = await caches.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) (await caches.open(ASSETS)).put(request, res.clone());
  return res;
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(PAGES);
  const hit = await cache.match(request);
  const fresh = fetch(request)
    .then((res) => {
      if (res.ok) cache.put(request, res.clone());
      return res;
    })
    .catch(() => hit);
  return hit ?? fresh;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/_next/static/") || /^\/(icon|apple-icon)/.test(url.pathname)) {
    event.respondWith(cacheFirst(request));
  } else if (url.pathname === "/search-index.json" || url.pathname === "/questions.json" || url.pathname.startsWith("/answers/")) {
    event.respondWith(staleWhileRevalidate(request));
  } else if (request.mode === "navigate") {
    event.respondWith(networkFirst(request));
  }
});
