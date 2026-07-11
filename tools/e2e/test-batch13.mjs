#!/usr/bin/env node
/* ============================================================
 * 🧠 SYNAPSE — Batch: Sprung-Historie (#63), Knoten-Icons (#17).
 *   1) cd app && npx vite build
 *   2) node tools/e2e/test-batch13.mjs
 * ============================================================ */
import { createServer } from "node:http";
import { readFileSync, existsSync, globSync } from "node:fs";
import { extname, join, resolve, dirname } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PORT = 8953;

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
const SEED = ["Notiz Eins", "Notiz Zwei", "Notiz Drei"].map((titel, i) => ({
  id: `h${i + 1}`, titel, inhalt: `#brain ${titel}.`, ordner: "resources", favorit: false, vorlage: false, erstellt: now, geaendert: now,
}));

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
  await pg.evaluate((n) => { const db = JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}"); db.redOs = db.redOs || {}; db.redOs.notizen = n; localStorage.setItem("meinOrganizer_v4", JSON.stringify(db)); localStorage.removeItem("redOs.graphIcons"); }, SEED);
  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/wissen`, { waitUntil: "load" });
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(2500);

  // #63: Eins → Zwei → Drei öffnen, dann ◀ zurück zu Zwei, nochmal ◀ zu Eins, ▶ vor zu Zwei
  for (const t of ["Notiz Eins", "Notiz Zwei", "Notiz Drei"]) {
    await pg.locator(`button:has-text("${t}")`).first().click();
    await pg.waitForTimeout(350);
  }
  const titelJetzt = async () => (await pg.locator("h2").first().textContent()) ?? "";
  await pg.locator('[data-e2e="sprung-zurueck"]').click();
  await pg.waitForTimeout(400);
  check((await titelJetzt()).includes("Notiz Zwei"), `◀ zurück → Notiz Zwei (${(await titelJetzt()).slice(0, 20)})`);
  await pg.locator('[data-e2e="sprung-zurueck"]').click();
  await pg.waitForTimeout(400);
  check((await titelJetzt()).includes("Notiz Eins"), "◀◀ zurück → Notiz Eins");
  await pg.locator('[data-e2e="sprung-vor"]').click();
  await pg.waitForTimeout(400);
  check((await titelJetzt()).includes("Notiz Zwei"), "▶ vor → wieder Notiz Zwei");

  // #17: Icons-Schalter im Graph
  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/wissensgraph`, { waitUntil: "load" });
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(2500);
  await pg.locator('[data-e2e="icons-toggle"]').click();
  await pg.waitForTimeout(500);
  check(await pg.evaluate(() => localStorage.getItem("redOs.graphIcons") === "1"), "Knoten-Icons gemerkt");
  const g = await pg.evaluate(() => window.__uniGraph ?? null);
  check(!!g && g.knoten.length >= 3, "Graph rendert mit Icons");

  // Mobil
  await pg.setViewportSize({ width: 390, height: 780 });
  await pg.waitForTimeout(800);
  const gMob = await pg.evaluate(() => window.__uniGraph ?? null);
  check(!!gMob && gMob.knoten.length >= 3, "Mobil (390px) rendert");

  check(fehler.length === 0, fehler.length ? `JS-Exceptions: ${[...new Set(fehler)].join(" | ")}` : "keine JS-Exceptions");
  await browser.close();
  srv.close();
  console.log(fails ? `\n❌ ${fails} Prüfung(en) fehlgeschlagen` : "\n🟢 Batch (Historie / Icons) E2E komplett grün");
  process.exit(fails ? 1 : 0);
}
main().catch((e) => { console.error("❌", e); process.exit(2); });
