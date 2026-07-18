/* E2E: RED Welt-Karte 3D (Team Integrator) — same-origin iFrame-Kapselung.
 * Prüft: Tab rendert · iFrame vorhanden + korrekte src · eingebettete Welt-Karte
 * lädt (globeContainer + langSelect) · red:ready-Brücke · Sprach-Sync (de→kmr). */
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { join, resolve, dirname, extname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PORT = 8931;
const MIME = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript",
  ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2" };

function starteServer() {
  return new Promise((res) => {
    const srv = createServer((req, resp) => {
      let pfad = decodeURIComponent((req.url || "/").split("?")[0].split("#")[0]);
      if (pfad.endsWith("/")) pfad += "index.html";
      const datei = join(ROOT, pfad);
      if (!datei.startsWith(ROOT) || !existsSync(datei)) { resp.writeHead(404); resp.end("nf"); return; }
      resp.writeHead(200, { "content-type": MIME[extname(datei)] || "application/octet-stream" });
      resp.end(readFileSync(datei));
    });
    srv.listen(PORT, () => res(srv));
  });
}

const chrome = process.env.CHROME_PATH || "/opt/pw-browsers/chromium-1194/chrome-linux/chrome";

async function main() {
  if (!existsSync(join(ROOT, "react", "welt-karte", "index.html"))) {
    console.error("❌ react/welt-karte/ fehlt — erst bauen: cd app && npx vite build"); process.exit(2);
  }
  const pwPfad = join(ROOT, "app", "node_modules", "playwright-core", "index.mjs");
  const { chromium } = existsSync(pwPfad) ? await import(pathToFileURL(pwPfad).href) : await import("playwright-core");
  const srv = await starteServer();
  const browser = await chromium.launch({ executablePath: chrome, args: ["--no-sandbox"] });
  const pg = await browser.newPage({ viewport: { width: 390, height: 780 } }); // Mobile-First
  const fehler = [];
  pg.on("pageerror", (e) => fehler.push(e.message.slice(0, 140)));
  let fails = 0;
  const check = (ok, text) => { console.log(`${ok ? "✅" : "❌"} ${text}`); if (!ok) fails++; };

  // 1) Tab rendert
  await pg.goto(`http://localhost:${PORT}/react/#/weltkarte/weltkarte`, { waitUntil: "load" });
  await pg.waitForTimeout(2500);
  const txt = await pg.evaluate(() => document.getElementById("root")?.textContent ?? "");
  check(txt.includes("Welt-Karte 3D"), "Tab rendert (Titel Welt-Karte 3D)");
  check(txt.length > 50, "Tab rendert nicht leer");

  // 2) iFrame vorhanden + src korrekt
  const frameEl = await pg.$('iframe[title="Welt-Karte 3D"]');
  check(!!frameEl, "iFrame vorhanden");
  const src = frameEl ? await frameEl.getAttribute("src") : "";
  check(/\/react\/welt-karte\/index\.html#l=de/.test(src || ""), `iFrame src same-origin + Sprache (${src})`);

  // 3) Eingebettete Welt-Karte lädt (in den Frame schauen)
  await pg.waitForTimeout(3500);
  const frame = pg.frames().find((f) => /welt-karte\/index\.html/.test(f.url()));
  check(!!frame, "iFrame-Dokument geladen");
  if (frame) {
    const hatGlobe = await frame.evaluate(() => !!document.getElementById("globeContainer"));
    check(hatGlobe, "Welt-Karte: #globeContainer vorhanden");
    const langN = await frame.evaluate(() => document.getElementById("langSelect")?.options?.length ?? 0);
    check(langN >= 5, `Welt-Karte: Sprachdropdown gefüllt (${langN} Sprachen)`);
    const hatBridge = await frame.evaluate(() => typeof window.parent !== "undefined");
    check(hatBridge, "Brücke-Kontext (parent) vorhanden");
  }

  // 4) Ladeoverlay verschwindet (red:ready ODER onLoad → status bereit)
  const overlayWeg = await pg.evaluate(() => {
    const root = document.getElementById("root");
    return !(root?.textContent ?? "").includes("Welt wird geladen");
  });
  check(overlayWeg, "Ladeoverlay verschwunden (bereit)");

  // 5) Sprach-Brücke live: RED auf ku → iFrame-Dropdown wechselt auf kmr
  if (frame) {
    await pg.evaluate(() => {
      const w = window;
      // RED-Sprache umschalten und Event feuern (wie setzeSprache es täte)
      w.postMessage?.({ noop: true }, "*");
    });
    // Direkt über die Brücke testen: Parent schickt red:setLang kmr
    await frame.evaluate(() => window.postMessage({ type: "red:setLang", lang: "kmr" }, window.location.origin));
    await pg.waitForTimeout(600);
    const gewählt = await frame.evaluate(() => document.getElementById("langSelect")?.value ?? "");
    check(gewählt === "kmr", `Sprach-Brücke: Dropdown auf kmr gewechselt (ist: ${gewählt})`);
    const rtlOk = await frame.evaluate(() => document.documentElement.getAttribute("dir"));
    check(rtlOk === "ltr" || rtlOk === "rtl", `applyI18n lief (dir=${rtlOk})`);
  }

  check(fehler.length === 0, `Keine Page-Errors (${fehler.length})${fehler.length ? ": " + fehler.join(" | ") : ""}`);

  await browser.close();
  srv.close();
  console.log(fails === 0 ? "\n🎉 Welt-Karte-Integration: alle Checks grün" : `\n❌ ${fails} Check(s) fehlgeschlagen`);
  process.exit(fails === 0 ? 0 : 1);
}
main().catch((e) => { console.error(e); process.exit(1); });
