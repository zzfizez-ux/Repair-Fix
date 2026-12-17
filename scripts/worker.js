const key = "repair-fix-pages-BUILD_VERSION";
const base = self.registration.scope;
const assets = [
  "./",
  "./pages.js?v=BUILD_VERSION",
  "./pages.css?v=BUILD_VERSION",
  "./public/car.svg",
  "./public/parts.svg",
  "./public/fz2-2026.json",
].map((x) => new URL(x, base).href);
self.addEventListener("install", (e) =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(key);
      await cache.addAll(
        assets.map((x) => new Request(x, { cache: "reload" })),
      );
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const old of await caches.keys())
        if (old.startsWith("repair-fix-pages-") && old !== key)
          await caches.delete(old);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || !req.url.startsWith(base)) return;
  const home =
    req.mode === "navigate" &&
    [base, base + "index.html"].includes(req.url.split("?")[0]);
  if (!home && !assets.includes(req.url)) return;
  e.respondWith(
    fetch(req).catch(
      async () =>
        (await (await caches.open(key)).match(home ? base : req.url)) ||
        Response.error(),
    ),
  );
});
