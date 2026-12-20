// Anchor Point public shell. API and cross-origin requests always use the network.
const CACHE = "anchor-point-public-v2";
self.addEventListener("install", event => {
  event.waitUntil(self.skipWaiting());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key === "lake-levels-v1" || (key.startsWith("anchor-point-public-") && key !== CACHE)) {
        await caches.delete(key);
      }
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  if (req.mode !== "navigate" && url.pathname !== "/manifest.json" && !url.pathname.startsWith("/icons/")) return;
  if (req.mode === "navigate" && !["/", "/index.html"].includes(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const fresh = await fetch(req);
      if (fresh.ok) await cache.put(req, fresh.clone());
      return fresh;
    } catch (error) {
      const cached = await cache.match(req);
      if (cached) return cached;
      if (req.mode === "navigate") return new Response("Anchor Point Fishing is offline. Reconnect for current information.", {status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}});
      return Response.error();
    }
  })());
});
