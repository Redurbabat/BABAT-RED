/* Dateien, die Crawler und KI-Dienste DIREKT abrufen: nie durch die React-App
 * und nie über den SPA-Fallback. Eine gemeinsame Quelle für den Cloudflare-Build
 * (tools/build-cloudflare.mjs) und die Prüfung (tools/validators/check-static-files.mjs).
 *
 * `pruefung` beschreibt, woran man erkennt, dass wirklich die Datei ausgeliefert
 * wurde und nicht die HTML-Auffangseite. */
export const STATISCHE_TEXTDATEIEN = [
  { datei: "robots.txt", typ: "text/plain", muss: "User-agent:" },
  { datei: "sitemap.xml", typ: "application/xml", muss: "<urlset" },
  { datei: "ai.txt", typ: "text/plain", muss: "User-agent:" },
  { datei: "llms.txt", typ: "text/plain", muss: "# BABAT RED OS" },
];

export const STATISCHE_DATEINAMEN = STATISCHE_TEXTDATEIEN.map((e) => e.datei);
