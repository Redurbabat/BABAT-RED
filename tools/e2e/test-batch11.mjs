#!/usr/bin/env node
/* ============================================================
 * 🧠 SYNAPSE — Batch: Emoji-Reaktionen (#48), Zufalls-Notiz (#12),
 * Notiz-Aktivität je Tag (#64). E2E gegen den Build.
 *   1) cd app && npx vite build
 *   2) node tools/e2e/test-batch11.mjs
 * ============================================================ */
import { createServer } from "node:http";
import { readFileSync, existsSync, globSync } from "node:fs";
import { extname, join, resolve, dirname } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PORT = 8949;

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
  { id: "r1", titel: "Reaktions-Notiz", inhalt: "#brain Testinhalt.", ordner: "resources", favorit: false, vorlage: false, erstellt: now, geaendert: now },
  { id: "r2", titel: "Zweite Notiz", inhalt: "#brain Noch eine.", ordner: "resources", favorit: false, vorlage: false, erstellt: now, geaendert: now },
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

  // 1) #48 Reaktion setzen → in DB persistiert + in der Liste sichtbar
  await pg.locator('button:has-text("Reaktions-Notiz")').first().click();
  await pg.waitForTimeout(500);
  await pg.locator('[data-e2e="reaktion-💡"]').click();
  await pg.waitForTimeout(500);
  const reaktion = await pg.evaluate(() => (JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}").redOs?.notizen ?? []).find((n) => n.id === "r1")?.reaktion);
  check(reaktion === "💡", `Reaktion gespeichert (r1.reaktion=${reaktion})`);
  check(await pg.locator('[data-e2e="reaktion-liste"]').first().isVisible(), "Reaktion in der Notiz-Liste sichtbar");
  // Toggle: gleiche Reaktion nochmal → entfernt
  await pg.locator('[data-e2e="reaktion-💡"]').click();
  await pg.waitForTimeout(400);
  const wiederWeg = await pg.evaluate(() => (JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}").redOs?.notizen ?? []).find((n) => n.id === "r1")?.reaktion);
  check(!wiederWeg, "Zweiter Tap entfernt die Reaktion (Toggle)");

  // 2) #12 Zufalls-Notiz: öffnet eine echte Notiz
  await pg.locator('[data-e2e="zufalls-notiz"]').click();
  await pg.waitForTimeout(600);
  const detailTitel = await pg.locator("h2").first().textContent();
  check(/Reaktions-Notiz|Zweite Notiz/.test(detailTitel ?? ""), `Zufalls-Notiz geöffnet (${(detailTitel ?? "").slice(0, 30)})`);

  // 3) #64 Aktivitäts-Karte in der Graph-Pflege (2 neue Notizen heute)
  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/pflege`, { waitUntil: "load" });
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(2000);
  const akt = (await pg.locator('[data-e2e="aktivitaet"]').textContent()) ?? "";
  check(/2 neu/.test(akt), `Aktivitäts-Karte zählt heute korrekt (${akt.replace(/\s+/g, " ").slice(0, 60)}…)`);

  // 4) Mobil 390px
  await pg.setViewportSize({ width: 390, height: 780 });
  await pg.waitForTimeout(800);
  check(await pg.locator('[data-e2e="aktivitaet"]').isVisible(), "Mobil (390px): Aktivitäts-Karte rendert");

  check(fehler.length === 0, fehler.length ? `JS-Exceptions: ${[...new Set(fehler)].join(" | ")}` : "keine JS-Exceptions");
  await browser.close();
  srv.close();
  console.log(fails ? `\n❌ ${fails} Prüfung(en) fehlgeschlagen` : "\n🟢 Batch (Reaktionen / Zufall / Aktivität) E2E komplett grün");
  process.exit(fails ? 1 : 0);
}
main().catch((e) => { console.error("❌", e); process.exit(2); });
