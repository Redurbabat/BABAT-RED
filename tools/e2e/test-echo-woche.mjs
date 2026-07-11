#!/usr/bin/env node
/* ============================================================
 * 🪞 TEAM SYNAPSE — ECHO-Wochensynthese (Block 3 #71⭐, E2E).
 * Seedt Notizen dieser Woche (mit #Themen + [[Wikilinks]]) und prüft,
 * dass der deterministische Wochenrückblick sie korrekt zusammenfasst
 * (offline, ohne KI). Mobil 390px + keine JS-Exceptions.
 *   1) cd app && npx vite build
 *   2) node tools/e2e/test-echo-woche.mjs
 * ============================================================ */
import { createServer } from "node:http";
import { readFileSync, existsSync, globSync } from "node:fs";
import { extname, join, resolve, dirname } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PORT = 8931;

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

async function main() {
  if (!existsSync(join(ROOT, "react", "index.html"))) { console.error("❌ react/ fehlt"); process.exit(2); }
  const chrome = findeChromium();
  if (!chrome) { console.error("❌ Kein Chromium"); process.exit(2); }
  const pwPfad = join(ROOT, "app", "node_modules", "playwright-core", "index.mjs");
  const { chromium } = existsSync(pwPfad) ? await import(pathToFileURL(pwPfad).href) : await import("playwright-core");
  const srv = await starteServer();
  const browser = await chromium.launch({ executablePath: chrome, args: ["--no-sandbox"] });
  const pg = await browser.newPage({ viewport: { width: 1100, height: 820 } });
  const fehler = [];
  pg.on("pageerror", (e) => fehler.push(e.message.slice(0, 140)));
  let fails = 0;
  const check = (ok, text) => { console.log(`${ok ? "✅" : "❌"} ${text}`); if (!ok) fails++; };

  // Zwei „diese Woche" Notizen (neu) mit Thema + Wikilink, eine alte
  const nowIso = new Date().toISOString();
  const altIso = "2020-01-01T00:00:00Z";
  const SEED = [
    { id: "w1", titel: "FSRS Spaced Repetition", inhalt: "#lernen Heute [[Vergessenskurve]] verstanden.", ordner: "resources", favorit: false, vorlage: false, erstellt: nowIso, geaendert: nowIso },
    { id: "w2", titel: "Projekt Synapse", inhalt: "#projekt Ziel: [[FSRS Spaced Repetition]] in den Graph.", ordner: "projects", favorit: false, vorlage: false, erstellt: nowIso, geaendert: nowIso },
    { id: "alt", titel: "Alte Notiz", inhalt: "#altthema nichts Neues.", ordner: "resources", favorit: false, vorlage: false, erstellt: altIso, geaendert: altIso },
  ];

  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/wissen`, { waitUntil: "load" });
  await pg.waitForTimeout(2000);
  await pg.evaluate((n) => { const db = JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}"); db.redOs = db.redOs || {}; db.redOs.notizen = n; localStorage.setItem("meinOrganizer_v4", JSON.stringify(db)); }, SEED);
  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/wissen`, { waitUntil: "load" });
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(2500);

  // In den ECHO-/Denken-Bereich wechseln
  await pg.locator('button:has-text("🧠 Denken")').click();
  await pg.waitForTimeout(800);
  await pg.locator('[data-e2e="wochenrueckblick-toggle"]').click();
  await pg.waitForTimeout(500);
  const txt = (await pg.locator('[data-e2e="wochenrueckblick-inhalt"]').textContent()) ?? "";

  check(/2\s*neue/i.test(txt), `Zählt die neuen Notizen der Woche (Auszug: ${txt.replace(/\s+/g, " ").slice(0, 80)}…)`);
  check(txt.includes("#lernen") && txt.includes("#projekt"), "Nennt die neuen Themen (#lernen, #projekt)");
  check(!txt.includes("#altthema"), "Alte Themen erscheinen NICHT als neu");
  check(txt.includes("Vergessenskurve") || txt.includes("FSRS Spaced Repetition"), "Nennt neu verknüpfte Notizen");
  check(await pg.locator('[data-e2e="wochenrueckblick-ki"]').isVisible(), "KI-Vertiefen-Button vorhanden (optional)");

  // Mobil 390px
  await pg.setViewportSize({ width: 390, height: 780 });
  await pg.waitForTimeout(600);
  check(await pg.locator('[data-e2e="wochenrueckblick-inhalt"]').isVisible(), "Mobil (390px): Wochenrückblick sichtbar");

  check(fehler.length === 0, fehler.length ? `JS-Exceptions: ${[...new Set(fehler)].join(" | ")}` : "keine JS-Exceptions");
  await browser.close();
  srv.close();
  console.log(fails ? `\n❌ ${fails} Prüfung(en) fehlgeschlagen` : "\n🟢 ECHO-Wochensynthese E2E komplett grün");
  process.exit(fails ? 1 : 0);
}
main().catch((e) => { console.error("❌", e); process.exit(2); });
