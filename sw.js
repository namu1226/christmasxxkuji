// 오프라인 지원: 온라인이면 최신 파일을, 끊기거나 느리면 저장해 둔 파일을 쓴다.
importScripts("config.js");

const CACHE = "kuji";
const { prizes, lastOne } = self.KUJI_CONFIG;
const FILES = [
  "./", "style.css", "config.js", "sfx.js", "app.js", "manifest.webmanifest", "icon-180.png", "icon-512.png",
  ...prizes.map((p) => p.image), lastOne.image,
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;

  const fresh = fetch(e.request.url, { cache: "no-cache" }).then(async (res) => {
    if (res.ok) await (await caches.open(CACHE)).put(e.request.url, res.clone());
    return res;
  });
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  const slow = new Promise((r) => setTimeout(r, 2500)).then(saved);

  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(
    Promise.race([fresh, slow.then((hit) => hit || fresh)])
      .catch(async () => (await saved()) || Response.error())
  );
});
