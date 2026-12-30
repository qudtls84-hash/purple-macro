// 퍼플 녹화매크로 제작기: 인터넷이 되면 늘 새 버전, 안 되면 마지막으로 열었던 버전
const C = "pmk-app-1";
self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(c => c.add(new Request("./", { cache: "no-cache" }))).catch(() => {}));
});
self.addEventListener("activate", e =>
  e.waitUntil(
    caches
      .keys()
      .then(k => Promise.all(k.filter(n => n.startsWith("pmk-app-") && n !== C).map(n => caches.delete(n))))
      .then(() => self.clients.claim()),
  ),
);
const put = (k, r) => (r && (r.ok || r.type === "opaque") ? caches.open(C).then(c => c.put(k, r)).catch(() => {}) : null);
self.addEventListener("fetch", e => {
  const q = e.request,
    u = new URL(q.url);
  if (q.method !== "GET") return;
  if (q.mode === "navigate") {
    e.respondWith(
      fetch(q, { cache: "no-cache" })
        .then(r => {
          if (r.ok) e.waitUntil(put("./", r.clone()) || Promise.resolve());
          return r;
        })
        .catch(() => caches.match("./").then(r => r || Response.error())),
    );
  } else if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.match(q).then(r => r || fetch(q).then(n => (e.waitUntil(put(q, n.clone()) || Promise.resolve()), n))));
  } else if (u.origin === location.origin && u.href.startsWith(self.registration.scope)) {
    e.respondWith(
      fetch(q)
        .then(r => (r.ok && e.waitUntil(put(q, r.clone()) || Promise.resolve()), r))
        .catch(() => caches.match(q).then(r => r || Response.error())),
    );
  }
});
