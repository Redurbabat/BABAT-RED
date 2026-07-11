#!/usr/bin/env node
/* ============================================================
 * 🧠 SYNAPSE — Batch: Notiz duplizieren (#49), Verbindungs-
 * Statistik (#65), tote Links (#70). E2E gegen den Build.
 *   1) cd app && npx vite build
 *   2) node tools/e2e/test-batch14.mjs
 * ============================================================ */
import { createServer } from "node:http";
import { readFileSync, existsSync, globSync } from "node:fs";
import { extname, join, resolve, dirname } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PORT = 8955;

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
  { id: "d1", titel: "Original Notiz", inhalt: "#brain Verweist auf [[Existiert]] und [[Fehlt Total]].", ordner: "resources", favorit: false, vorlage: false, erstellt: now, geaendert: now },
  { id: "d2", titel: "Existiert", inhalt: "#brain Da.", ordner: "resources", favorit: false, vorlage: false, erstellt: now, geaendert: now },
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
  await pg.evaluate((n) => { const db = JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}"); db.redOs = db.redOs || {}; db.redOs.notizen = n; localStorage.setItem("meinOrganizer_v4", JSON.stringify(db)); }, SEED);
  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/wissen`, { waitUntil: "load" });
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(2500);

  // 1) #49 Duplizieren: Original öffnen → 📑 → Kopie existiert mit gleichem Inhalt
  await pg.locator('button:has-text("Original Notiz")').first().click();
  await pg.waitForTimeout(500);
  await pg.locator('[data-e2e="notiz-duplizieren"]').click();
  await pg.waitForTimeout(600);
  const kopie = await pg.evaluate(() => (JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}").redOs?.notizen ?? []).find((n) => n.titel === "Original Notiz (Kopie)"));
  check(!!kopie && kopie.inhalt.includes("[[Existiert]]"), `Kopie angelegt mit gleichem Inhalt (${kopie?.titel})`);

  // 2) #65/#70 Karten in der Graph-Pflege
  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/pflege`, { waitUntil: "load" });
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(2000);
  // Statistik-Karte aufklappen (Emoji-Präfix gegen hasText-Kollisionen)
  await pg.locator('[data-e2e="frage-karte"]', { hasText: "🔢" }).locator("button").first().click();
  await pg.waitForTimeout(300);
  const stats = (await pg.locator('[data-e2e="verb-statistik"]').textContent()) ?? "";
  check(/Links gesamt/.test(stats) && /tote Links/.test(stats), `Statistik-Karte zeigt Kennzahlen (${stats.replace(/\s+/g, " ").slice(0, 60)}…)`);
  check(/👻 [1-9]/.test(stats.replace(/\s+/g, " ")), "Tote-Links-Zähler > 0 in der Statistik");
  // Tote-Links-Karte: "Fehlt Total" muss auftauchen (eindeutiger Titel-Zusatz)
  await pg.locator('button:has-text("(Ziel fehlt)")').first().click();
  await pg.waitForTimeout(300);
  const toteTxt = (await pg.locator('[data-e2e="toter-link"]').first().textContent().catch(() => "")) ?? "";
  check(toteTxt.includes("Fehlt Total"), `Toter Link erkannt ([[Fehlt Total]] fehlt)`);

  // 3) Mobil 390px
  await pg.setViewportSize({ width: 390, height: 780 });
  await pg.waitForTimeout(800);
  check(await pg.locator('[data-e2e="verb-statistik"]').isVisible(), "Mobil (390px): Statistik sichtbar");

  check(fehler.length === 0, fehler.length ? `JS-Exceptions: ${[...new Set(fehler)].join(" | ")}` : "keine JS-Exceptions");
  await browser.close();
  srv.close();
  console.log(fails ? `\n❌ ${fails} Prüfung(en) fehlgeschlagen` : "\n🟢 Batch (Duplizieren / Statistik / tote Links) E2E komplett grün");
  process.exit(fails ? 1 : 0);
}
main().catch((e) => { console.error("❌", e); process.exit(2); });
