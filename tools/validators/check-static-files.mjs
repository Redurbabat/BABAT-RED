import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { STATISCHE_TEXTDATEIEN } from "../statische-dateien.mjs";

/* ============================================================
 * Prüft, dass robots.txt, sitemap.xml und ai.txt als ECHTE DATEIEN im
 * Cloudflare-Artefakt liegen — nicht über die React-App und nicht über den
 * SPA-Fallback ausgeliefert.
 *
 * Hintergrund: Fehlt eine dieser Dateien, antwortet Cloudflare Pages mit der
 * HTML-Auffangseite und Status 200. Crawler, die zuerst robots.txt holen,
 * brechen daran teils hart ab (der Nutzer sah dadurch einen 500er).
 * Deshalb wird hier geprüft:
 *   1. Die Datei existiert im Artefakt (dist/) und im Repo-Wurzelverzeichnis.
 *   2. Ihr Inhalt ist KEIN HTML.
 *   3. Sie enthält ihr fachliches Erkennungsmerkmal.
 *   4. _headers setzt einen expliziten Content-Type (nosniff ist aktiv).
 * ============================================================ */

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DIST = path.join(ROOT, "dist");
const fehler = [];

function istHtml(text) {
  const anfang = text.trimStart().slice(0, 200).toLowerCase();
  return anfang.startsWith("<!doctype html") || anfang.startsWith("<html");
}

const headersPfad = path.join(ROOT, "_headers");
const headers = existsSync(headersPfad) ? readFileSync(headersPfad, "utf8") : "";

for (const { datei, typ, muss } of STATISCHE_TEXTDATEIEN) {
  const quelle = path.join(ROOT, datei);
  if (!existsSync(quelle)) {
    fehler.push(`${datei}: fehlt im Repo-Wurzelverzeichnis`);
    continue;
  }

  const artefakt = path.join(DIST, datei);
  if (!existsSync(DIST)) {
    // Ohne Artefakt prüfen wir nur die Quelle (z. B. lokal ohne Build).
    console.log(`ℹ️  dist/ fehlt — ${datei} nur im Repo geprüft (Build läuft in CI).`);
  } else if (!existsSync(artefakt)) {
    fehler.push(`${datei}: NICHT im Artefakt (dist/) — würde als SPA-Fallback-HTML ausgeliefert`);
  } else {
    const inhalt = readFileSync(artefakt, "utf8");
    if (istHtml(inhalt)) fehler.push(`${datei}: enthält HTML statt echtem Inhalt`);
    if (!inhalt.includes(muss)) fehler.push(`${datei}: Erkennungsmerkmal „${muss}" fehlt`);
  }

  // Content-Type muss explizit gesetzt sein — nosniff verbietet Korrekturen.
  const regel = new RegExp(`^/${datei.replace(".", "\\.")}\\s*$`, "m");
  if (!regel.test(headers)) {
    fehler.push(`${datei}: keine eigene Regel in _headers (Content-Type nicht gesetzt)`);
  } else if (!headers.includes(typ)) {
    fehler.push(`${datei}: Content-Type „${typ}" fehlt in _headers`);
  }
}

if (fehler.length) {
  console.error("❌ Statische Crawler-Dateien fehlerhaft:");
  for (const f of fehler) console.error(`   - ${f}`);
  process.exit(1);
}

console.log(`✅ Statische Dateien ok: ${STATISCHE_TEXTDATEIEN.map((e) => e.datei).join(", ")} — echte Dateien, kein SPA-Fallback.`);
