const V = "kanto-v1";
const SHELL = ["./", "index.html", "styles.css", "app.js", "data/dex.js", "data/static.js", "manifest.webmanifest", "icons/icon.svg", "fonts/bricolage.woff2", "fonts/dotgothic.woff2"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const same = new URL(r.url).origin === location.origin;
  if (same) { // red primero, caché si no hay conexión
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; }).catch(() => caches.match(r).then(m => m || caches.match("index.html"))));
  } else { // sprites: caché primero
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { const cp = res.clone(); caches.open(V + "-img").then(c => c.put(r, cp)); return res; }).catch(() => new Response("", { status: 504 }))));
  }
});
