/* MINI BLOXY service worker — tukar VERSION setiap kali deploy versi baharu */
const VERSION = "mini-bloxy-v104-operation-frontline"; // MINI BLOXY v104

const CORE = [
  "/",
  "/index.html",
  "/manifest.json",
  "/poster.jpg",
  "/icon-192.png",
  "/icon-512.png",
  "/icon-maskable-192.png",
  "/icon-maskable-512.png"
];
// Skrip CDN yang selamat disimpan (fail versi tetap)
const CDN_HOSTS = ["cdnjs.cloudflare.com", "unpkg.com", "cdn.jsdelivr.net", "www.gstatic.com"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => Promise.all(CORE.map((url) => cache.add(url).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  if (req.headers.get("range") || /\.mp3(\?|$)/.test(req.url)) return; // muzik: biar browser urus terus

  const url = new URL(req.url);

  // 1) Buka halaman: cuba rangkaian dulu (dapat versi terbaru), jika offline guna salinan cache
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put("/index.html", copy));
          }
          return res;
        })
        .catch(() => caches.match("/index.html").then((r) => r || caches.match("/")))
    );
    return;
  }

  // 2) Fail dalam laman sendiri + skrip CDN: cache dulu, kemudian rangkaian
  const sameOrigin = url.origin === self.location.origin;
  const isCdn = CDN_HOSTS.includes(url.hostname);
  if (!sameOrigin && !isCdn) return; // Firebase, pelayan PVP, PeerJS dll: jangan sentuh

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res.ok || res.type === "opaque") {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy));
        }
        return res;
      });
    })
  );
});
