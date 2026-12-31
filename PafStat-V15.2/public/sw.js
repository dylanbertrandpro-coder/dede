const version = "pafstat-15-2";
self.oninstall = (e) =>
  e.waitUntil(
    caches
      .open(version)
      .then((c) =>
        c.addAll([
          "/",
          "/style.css",
          "/app.js","/local-face.js",
          "/buddy.svg",
          "/dm.woff2",
          "/icon.png",
          "/small.png",
          "/manifest.webmanifest",
        ]),
      )
      .then(() => self.skipWaiting()),
  );
self.onactivate = (e) => e.waitUntil(self.clients.claim());
self.onfetch = (e) => {
  if (
    e.request.method === "GET" &&
    new URL(e.request.url).origin === location.origin
  )
    e.respondWith(
      fetch(e.request).catch(() =>
        caches.open(version).then(c=>c.match(e.request.mode === "navigate" ? "/" : e.request)),
      ),
    );
};
