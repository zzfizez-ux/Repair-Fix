const nameRF = "repair-v1";
self.addEventListener("install", (e) =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(nameRF);
      const response = await fetch("/");
      const html = await response.clone().text();
      await cache.put("/", response);
      const files = new Set(
        [...html.matchAll(/(?:href|src)="(\/_next\/static\/[^"]+)"/g)].map(
          (x) => x[1],
        ),
      );
      await cache.addAll(["/car.svg", "/parts.svg", ...files]);
    })(),
  ),
);
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (
    u.origin !== location.origin ||
    e.request.method !== "GET" ||
    e.request.headers.has("RSC") ||
    !(
      u.pathname === "/" ||
      u.pathname.startsWith("/_next/static/") ||
      ["/car.svg", "/parts.svg"].includes(u.pathname)
    )
  )
    return;
  e.respondWith(
    (async () => {
      const cache = await caches.open(nameRF);
      try {
        const r = await fetch(e.request);
        if (r.ok) await cache.put(e.request, r.clone());
        return r;
      } catch {
        return (
          (await cache.match(e.request, { ignoreVary: true })) ||
          Response.error()
        );
      }
    })(),
  );
});
