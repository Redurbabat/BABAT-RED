// Service Worker: Offline-Modus (Funktion 91) – alle Anwendungsdateien werden
// beim ersten Besuch zwischengespeichert; danach läuft die App ohne Internet.
const CACHE = "welt-karte-v16";
const ASSETS = [
  ".", "index.html", "manifest.webmanifest", "icon.svg",
  "css/style.css",
  "vendor/three.min.js", "vendor/topojson-client.min.js",
  "data/world-topo.js", "data/i18n.js", "data/cities.js", "data/regions.js",
  "data/pois.js", "data/history.js", "data/routes.js", "data/traderoutes.js",
  "data/languages.js", "data/quizdata.js", "data/tour.js",
  "js/texture.js", "js/geodata.js", "js/globe.js", "js/walk.js", "js/audio.js",
  "js/tools.js", "js/tour.js", "js/app.js", "js/red-bridge.js"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  // Externe Geodaten-APIs (Höhen, Wetter, Overpass, OSRM) nie cachen –
  // sonst würden veraltete Antworten dauerhaft ausgeliefert.
  if (new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit =>
      hit || fetch(e.request).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
    )
  );
});
