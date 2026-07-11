#!/usr/bin/env node
/* ============================================================
 * 🧠 TEAM SYNAPSE — Batch: Frage an mein Wissen (#75), Zeitreise
 * abspielen (#7), Vollbild-Graph (#24). E2E gegen den Build.
 *   1) cd app && npx vite build
 *   2) node tools/e2e/test-batch7.mjs
 * ============================================================ */
import { createServer } from "node:http";
import { readFileSync, existsSync, globSync } from "node:fs";
import { extname, join, resolve, dirname } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PORT = 8937;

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
const SEED = [
  { id: "w1", titel: "FSRS Spaced Repetition", inhalt: "#lernen Die Vergessenskurve wird durch Wiederholung flacher.", ordner: "resources", favorit: false, vorlage: false, erstellt: "2026-01-05T10:00:00Z", geaendert: "2026-01-05T10:00:00Z" },
  { id: "w2", titel: "Projekt Synapse", inhalt: "#projekt Ziel: Graph mit feuernden Synapsen.", ordner: "projects", favorit: false, vorlage: false, erstellt: "2026-03-10T10:00:00Z", geaendert: "2026-03-10T10:00:00Z" },
  { id: "w3", titel: "Neuronales Netz", inhalt: "#brain Knoten und Kanten wie ein Gehirn.", ordner: "resources", favorit: false, vorlage: false, erstellt: "2026-06-20T10:00:00Z", geaendert: "2026-06-20T10:00:00Z" },
];

async function main() {
  if (!existsSync(join(ROOT, "react", "index.html"))) { console.error("❌ react/ fehlt"); process.exit(2); }
  const chrome = findeChromium();
  if (!chrome) { console.error("❌ Kein Chromium"); process.exit(2); }
  const pwPfad = join(ROOT, "app", "node_modules", "playwright-core", "index.mjs");
  const { chromium } = existsSync(pwPfad) ? await import(pathToFileURL(pwPfad).href) : await import("playwright-core");
  const srv = await starteServer();
  const browser = await chromium.launch({ executablePath: chrome, args: ["--no-sandbox"] });
  const pg = await browser.newPage({ viewport: { width: 1200, height: 860 } });
  const fehler = [];
  pg.on("pageerror", (e) => fehler.push(e.message.slice(0, 140)));
  let fails = 0;
  const check = (ok, text) => { console.log(`${ok ? "✅" : "❌"} ${text}`); if (!ok) fails++; };

  // Seed
  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/wissen`, { waitUntil: "load" });
  await pg.waitForTimeout(1800);
  await pg.evaluate((n) => { const db = JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}"); db.redOs = db.redOs || {}; db.redOs.notizen = n; localStorage.setItem("meinOrganizer_v4", JSON.stringify(db)); localStorage.setItem("redOs.graphStil", "neuronal"); }, SEED);
  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/wissen`, { waitUntil: "load" });
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(2500);

  /* ---- #75 Frage an mein Wissen ---- */
  await pg.locator('button:has-text("🧠 Denken")').click();
  await pg.waitForTimeout(700);
  await pg.locator('[data-e2e="frage-wissen-toggle"]').click();
  await pg.locator('[data-e2e="frage-wissen-input"]').fill("vergessenskurve wiederholung");
  await pg.locator('[data-e2e="frage-wissen-senden"]').click();
  await pg.waitForTimeout(1200);
  const quellen = (await pg.locator('[data-e2e="wissen-quellen"]').textContent()) ?? "";
  check(quellen.includes("FSRS Spaced Repetition"), `Q&A findet die relevante Notiz als Quelle (${quellen.replace(/\s+/g, " ").slice(0, 70)}…)`);
  check(!quellen.includes("Keine passende"), "Quellen-Panel zeigt Treffer (nicht leer)");

  /* ---- #7 Zeitreise abspielen + #24 Vollbild (Graph) ---- */
  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/wissensgraph`, { waitUntil: "load" });
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(3000);
  // Zeitreise aktivieren (Button erscheint nur bei Datums-Spanne)
  const zeitBtn = pg.locator('button[title="Zeitreise: das Netz wachsen sehen"]');
  check(await zeitBtn.isVisible(), "Zeitreise-Schalter vorhanden (Datums-Spanne erkannt)");
  await zeitBtn.click();
  await pg.waitForTimeout(400);
  // auf 0 stellen, dann abspielen → Wert steigt
  await pg.locator('[aria-label="Zeitreise-Cutoff"]').fill("0");
  await pg.waitForTimeout(200);
  await pg.locator('[data-e2e="zeit-abspielen"]').click();
  await pg.waitForTimeout(700);
  const wert = Number(await pg.locator('[aria-label="Zeitreise-Cutoff"]').inputValue());
  check(wert > 0 && wert <= 100, `Zeitreise spielt ab — Cutoff wächst (Wert ${wert})`);

  // #24 Vollbild
  await pg.locator('[data-e2e="vollbild-toggle"]').click();
  await pg.waitForTimeout(400);
  check(await pg.locator('.uni-scene[data-vollbild="1"]').count() > 0, "Vollbild-Modus aktiv (fixed)");
  await pg.locator('[data-e2e="vollbild-toggle"]').click();
  await pg.waitForTimeout(300);
  check(await pg.locator('.uni-scene[data-vollbild="1"]').count() === 0, "Vollbild wieder verlassen");

  // Mobil 390px
  await pg.setViewportSize({ width: 390, height: 780 });
  await pg.waitForTimeout(800);
  const g = await pg.evaluate(() => window.__uniGraph ?? null);
  check(!!g && g.knoten.length >= 3, "Mobil (390px): Graph rendert");

  check(fehler.length === 0, fehler.length ? `JS-Exceptions: ${[...new Set(fehler)].join(" | ")}` : "keine JS-Exceptions");
  await browser.close();
  srv.close();
  console.log(fails ? `\n❌ ${fails} Prüfung(en) fehlgeschlagen` : "\n🟢 Batch (Q&A / Zeitreise / Vollbild) E2E komplett grün");
  process.exit(fails ? 1 : 0);
}
main().catch((e) => { console.error("❌", e); process.exit(2); });
