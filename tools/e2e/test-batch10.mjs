#!/usr/bin/env node
/* ============================================================
 * 🧠 SYNAPSE — Batch: Pflege-Badge (Nav), Kantendicke = zusammen
 * geöffnet (#9), Notiz teilen (#96). E2E gegen den Build.
 *   1) cd app && npx vite build
 *   2) node tools/e2e/test-batch10.mjs
 * ============================================================ */
import { createServer } from "node:http";
import { readFileSync, existsSync, globSync } from "node:fs";
import { extname, join, resolve, dirname } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PORT = 8945;

function findeChromium() {
  return [process.env.CHROME_PATH, ...globSync("/opt/pw-browsers/chromium-*/chrome-linux/chrome"), "/usr/bin/chromium", "/usr/bin/chromium-browser"].filter(Boolean).find((p) => existsSync(p));
}
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json" };
function starteServer() {
  return new Promise((res) => {
    const srv = createServer((req, resp) => {
      let p = decodeURIComponent((req.url ?? "/").split("?")[0].split("#")[0]);
      if (p.endsWith("/")) p += "index.html";
      try { const c = readFileSync(join(ROOT, p)); resp.setHeader("Content-Type", MIME[extname(join(ROOT, p))] ?? "application/octet-stream"); resp.end(c); }
      catch { resp.statusCode = 404; resp.end("nf"); }
    });
    srv.listen(PORT, () => res(srv));
  });
}
const now = new Date().toISOString();
const SEED = [
  { id: "a1", titel: "Alpha Notiz", inhalt: "#brain [[Beta Notiz]] verbunden.", ordner: "resources", favorit: false, vorlage: false, erstellt: now, geaendert: now },
  { id: "b1", titel: "Beta Notiz", inhalt: "#brain [[Alpha Notiz]] zurück.", ordner: "resources", favorit: false, vorlage: false, erstellt: now, geaendert: now },
  { id: "c1", titel: "Gamma", inhalt: "Erwähnt Alpha Notiz ohne Link.", ordner: "resources", favorit: false, vorlage: false, erstellt: now, geaendert: now },
];

async function main() {
  if (!existsSync(join(ROOT, "react", "index.html"))) { console.error("❌ react/ fehlt"); process.exit(2); }
  const chrome = findeChromium();
  if (!chrome) { console.error("❌ Kein Chromium"); process.exit(2); }
  const pwPfad = join(ROOT, "app", "node_modules", "playwright-core", "index.mjs");
  const { chromium } = existsSync(pwPfad) ? await import(pathToFileURL(pwPfad).href) : await import("playwright-core");
  const srv = await starteServer();
  const browser = await chromium.launch({ executablePath: chrome, args: ["--no-sandbox"] });
  const pg = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  const fehler = [];
  pg.on("pageerror", (e) => fehler.push(e.message.slice(0, 140)));
  let fails = 0;
  const check = (ok, text) => { console.log(`${ok ? "✅" : "❌"} ${text}`); if (!ok) fails++; };

  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/wissen`, { waitUntil: "load" });
  await pg.waitForTimeout(1800);
  await pg.evaluate((n) => {
    const db = JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}");
    db.redOs = db.redOs || {}; db.redOs.notizen = n;
    localStorage.setItem("meinOrganizer_v4", JSON.stringify(db));
    localStorage.removeItem("redOs.notizPaare"); localStorage.removeItem("redOs.pflegeAbgelehnt");
  }, SEED);
  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/wissen`, { waitUntil: "load" });
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(2500);

  // 1) #9 Paar-Tracking: Alpha öffnen, dann Beta → Paar gezählt
  await pg.locator('button:has-text("Alpha Notiz")').first().click();
  await pg.waitForTimeout(400);
  await pg.locator('button:has-text("Beta Notiz")').first().click();
  await pg.waitForTimeout(400);
  const paare = await pg.evaluate(() => JSON.parse(localStorage.getItem("redOs.notizPaare") ?? "{}"));
  const paarWert = paare["a1|b1"] ?? paare["b1|a1"] ?? 0;
  check(paarWert >= 1, `Notiz-Sprung zählt Paar (a1|b1 = ${paarWert})`);

  // 2) #96 Teilen-Button: sichtbar; navigator.share wird gestubbt und aufgerufen
  await pg.evaluate(() => { window.__geteilt = null; navigator.share = async (d) => { window.__geteilt = d; }; });
  await pg.locator('[data-e2e="notiz-teilen"]').first().click();
  await pg.waitForTimeout(400);
  const geteilt = await pg.evaluate(() => window.__geteilt);
  check(!!geteilt && geteilt.title === "Beta Notiz", `Teilen ruft Web-Share auf (title=${geteilt?.title})`);

  // 3) Pflege-Badge: Denk-Netz-Nav zeigt Vorschlags-Zähler (Gamma erwähnt Alpha → 1 Link-Vorschlag)
  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/denknetz`, { waitUntil: "load" });
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(2500);
  const navText = await pg.evaluate(() => document.body.textContent ?? "");
  check(navText.includes("Denk-Netz"), "Denk-Netz-Nav sichtbar");
  // Badge: das kleinste Element, dessen Text „Denk-Netz" enthält, trägt eine Zahl
  const badgeDa = await pg.evaluate(() => {
    const alle = [...document.querySelectorAll("a,button,li,span,div")]
      .filter((x) => (x.textContent ?? "").includes("Denk-Netz") && (x.textContent ?? "").length < 60);
    return alle.some((x) => /\d/.test(x.textContent ?? ""));
  });
  check(badgeDa, "Pflege-Badge am Denk-Netz-Eintrag (Zahl sichtbar)");

  // 4) Graph rendert mit Paar-Dicke ohne Exception (visuell nicht messbar, aber stabil)
  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/wissensgraph`, { waitUntil: "load" });
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(2500);
  const g = await pg.evaluate(() => window.__uniGraph ?? null);
  check(!!g && g.knoten.length >= 3, "Graph rendert mit Paar-Dicke");

  // 5) Mobil 390px
  await pg.setViewportSize({ width: 390, height: 780 });
  await pg.waitForTimeout(800);
  const gMob = await pg.evaluate(() => window.__uniGraph ?? null);
  check(!!gMob && gMob.knoten.length >= 3, "Mobil (390px) rendert");

  check(fehler.length === 0, fehler.length ? `JS-Exceptions: ${[...new Set(fehler)].join(" | ")}` : "keine JS-Exceptions");
  await browser.close();
  srv.close();
  console.log(fails ? `\n❌ ${fails} Prüfung(en) fehlgeschlagen` : "\n🟢 Batch (Badge / Kantendicke / Teilen) E2E komplett grün");
  process.exit(fails ? 1 : 0);
}
main().catch((e) => { console.error("❌", e); process.exit(2); });
