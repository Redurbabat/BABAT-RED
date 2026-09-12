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
const CACHE_VERSION = 119;
const SHELL = `red-os-shell-v${CACHE_VERSION}`;
const ASSETS = `red-os-assets-v${CACHE_VERSION}`;
const BEHALTENE_CACHES = new Set([
  SHELL,
  ASSETS,
  `red-os-shell-v${CACHE_VERSION - 1}`,
  `red-os-assets-v${CACHE_VERSION - 1}`,
]);
const START = "/react/";
const PRECACHE_MANIFEST = `${START}precache-manifest.json`;

async function cacheOfflineKern() {
  const antwort = await fetch(PRECACHE_MANIFEST, { cache: "no-store" });
  if (!antwort.ok) throw new Error(`Precache-Manifest: HTTP ${antwort.status}`);
  const urls = await antwort.json();
  if (!Array.isArray(urls) || !urls.every((url) => typeof url === "string")) {
    throw new Error("Precache-Manifest hat ein ungültiges Format");
  }
  const cache = await caches.open(ASSETS);
  await cache.addAll(urls);
}

self.addEventListener("install", (e) => {
  e.waitUntil(
    Promise.all([
      caches.open(SHELL).then((c) =>
        c.addAll([START, `${START}manifest.json`, `${START}favicon.svg`, PRECACHE_MANIFEST]),
      ),
      cacheOfflineKern(),
    ]).catch((error) => {
      console.error("Offline-Kern konnte nicht vollständig vorgeladen werden", error);
      throw error; // alten, vollständigen Worker und dessen Caches aktiv lassen
    }),
  );
});

self.addEventListener("message", (e) => {
  if (e.data?.type === "SKIP_WAITING") {
    e.waitUntil(self.skipWaiting());
  }
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) =>
      Promise.all(
        ks
          .filter((k) =>
            /^red-os-(?:shell|assets)-v\d+$/.test(k) && !BEHALTENE_CACHES.has(k))
          .map((k) => caches.delete(k)),
      ),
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
          const contentType = res.headers.get("content-type")?.toLowerCase() || "";
          if (res.ok && contentType.includes("text/html")) {
            caches.open(SHELL).then((c) => c.put(START, res.clone())).catch(() => {});
          }
          return res;
        })
        .catch(() =>
          caches.open(SHELL).then((cache) =>
            cache.match(START).then((r) => r || caches.match(e.request)),
          )),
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
