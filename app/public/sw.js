/* ============================================================
 * RED OS Service-Worker — Scope /react/ (NUR die React-App).
 * Bewusst getrennt vom Vanilla-SW unter / (der bleibt unangetastet).
 *
 * Strategie (offline-fähig OHNE Stale-Gefahr online):
 *  - Navigationen (index.html): NETWORK-FIRST → online immer frisch, offline
 *    fällt auf die zuletzt gecachte Shell zurück.
 *  - /react/assets/* (content-gehasht, unveränderlich): CACHE-FIRST.
 *  - Alles andere (Lexikon-Dumps, externe APIs): unberührt durchreichen.
 * ============================================================ */
const SHELL = "red-os-shell-v15";
const ASSETS = "red-os-assets-v15";
const START = "/react/";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll([START])).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) =>
      Promise.all(ks.filter((k) => k !== SHELL && k !== ASSETS).map((k) => caches.delete(k))),
    ).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return; // externe APIs nie anfassen
  if (!url.pathname.startsWith("/react")) return;   // außerhalb des Scopes nichts tun

  const istNavigation = e.request.mode === "navigate" ||
    (e.request.headers.get("accept") || "").includes("text/html");

  // Navigationen: network-first, offline → gecachte Shell.
  if (istNavigation) {
    e.respondWith(
      fetch(e.request)
        .then((res) => {
          caches.open(SHELL).then((c) => c.put(START, res.clone())).catch(() => {});
          return res;
        })
        .catch(() => caches.match(START).then((r) => r || caches.match(e.request))),
    );
    return;
  }

  // Gehashte, unveränderliche Assets: cache-first.
  if (url.pathname.startsWith("/react/assets/")) {
    e.respondWith(
      caches.match(e.request).then((cached) =>
        cached ||
        fetch(e.request).then((res) => {
          if (res.ok) caches.open(ASSETS).then((c) => c.put(e.request, res.clone())).catch(() => {});
          return res;
        }),
      ),
    );
  }
  // Rest (Lexikon-Assets etc.): durchreichen (kein respondWith).
});
