#!/usr/bin/env node
/* ============================================================
 * 🧠 TEAM SYNAPSE — Batch: Heatmap (#21), Bereich-Fokus (#67),
 * Rückblick (#98). E2E gegen den Build.
 *   1) cd app && npx vite build
 *   2) node tools/e2e/test-batch8.mjs
 * ============================================================ */
import { createServer } from "node:http";
import { readFileSync, existsSync, globSync } from "node:fs";
import { extname, join, resolve, dirname } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PORT = 8939;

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
// „vor einem Jahr" relativ zu heute berechnen (± innerhalb der 10-Tage-Fensters)
const einJahr = new Date(Date.now() - 366 * 86400000).toISOString();
const NOTIZEN = [
  { id: "n1", titel: "FSRS Spaced Repetition", inhalt: "#lernen Vergessenskurve und Wiederholung.", ordner: "resources", favorit: false, vorlage: false, erstellt: "2026-06-01T10:00:00Z", geaendert: "2026-06-01T10:00:00Z" },
  { id: "n2", titel: "Alte Idee", inhalt: "#brain Ein Gedanke von damals.", ordner: "resources", favorit: false, vorlage: false, erstellt: einJahr, geaendert: einJahr },
];
const ZIELE = [{ id: "z1", txt: "Marathon laufen" }];
const GEWOHNHEITEN = [{ id: "g1", name: "Lesen", ico: "📖" }];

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

  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/wissen`, { waitUntil: "load" });
  await pg.waitForTimeout(1800);
  await pg.evaluate((d) => {
    const db = JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}");
    db.redOs = db.redOs || {}; db.redOs.notizen = d.n; db.ziele = d.z; db.gewohnheiten = d.g;
    localStorage.setItem("meinOrganizer_v4", JSON.stringify(db));
    localStorage.setItem("redOs.graphStil", "neuronal");
    localStorage.removeItem("redOs.notizBesuche");
  }, { n: NOTIZEN, z: ZIELE, g: GEWOHNHEITEN });
  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/wissen`, { waitUntil: "load" });
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(2500);

  /* ---- #21 Heatmap: Besuch zählt beim Öffnen ---- */
  await pg.locator('button:has-text("FSRS Spaced Repetition")').first().click();
  await pg.waitForTimeout(500);
  const besuche = await pg.evaluate(() => JSON.parse(localStorage.getItem("redOs.notizBesuche") ?? "{}"));
  check((besuche.n1 ?? 0) >= 1, `Notiz-Öffnen zählt Besuch (n1=${besuche.n1 ?? 0})`);

  /* ---- #98 Rückblick: „vor einem Jahr" ---- */
  await pg.locator('button:has-text("🧠 Denken")').click();
  await pg.waitForTimeout(700);
  const rueckblick = (await pg.locator('[data-e2e="rueckblick"]').textContent().catch(() => "")) ?? "";
  check(rueckblick.includes("Alte Idee") && /vor einem Jahr/i.test(rueckblick), `Rückblick zeigt Notiz von vor einem Jahr (${rueckblick.replace(/\s+/g, " ").slice(0, 70)}…)`);

  /* ---- Graph: #21 Heatmap-Schalter + #67 Bereich-Fokus ---- */
  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/wissensgraph`, { waitUntil: "load" });
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(3000);

  await pg.locator('[data-e2e="heatmap-toggle"]').click();
  await pg.waitForTimeout(400);
  check(await pg.evaluate(() => localStorage.getItem("redOs.graphHeatmap") === "1"), "Heatmap-Schalter aktiv (gemerkt)");

  // Vor Fokus: es gibt Knoten aus mehreren Hubs (Ziel/Gewohnheit)
  const vorher = await pg.evaluate(() => { const g = window.__uniGraph; return { total: g.knoten.length, hubs: [...new Set(g.knoten.map((k) => k.hub))] }; });
  check(vorher.hubs.includes("hub:brain") && (vorher.hubs.includes("hub:projekte") || vorher.hubs.includes("hub:health")), "Vor Fokus: mehrere Bereiche im Graph");

  await pg.selectOption('[data-e2e="bereich-fokus"]', "hub:brain");
  await pg.waitForTimeout(700);
  const brainOnly = await pg.evaluate(() => window.__uniGraph?.knoten.length ?? 0);
  const nurBrain = await pg.evaluate(() => window.__uniGraph.knoten.filter((k) => k.typ !== "zentrum").every((k) => k.hub === "hub:brain"));
  check(nurBrain, "Bereich-Fokus: nur noch der gewählte Bereich sichtbar");
  await pg.selectOption('[data-e2e="bereich-fokus"]', "");
  await pg.waitForTimeout(500);
  const wiederAlle = await pg.evaluate(() => window.__uniGraph?.knoten.length ?? 0);
  check(wiederAlle > brainOnly, `Fokus aufgehoben → wieder mehr Bereiche (${brainOnly} → ${wiederAlle})`);

  // Mobil 390px
  await pg.setViewportSize({ width: 390, height: 780 });
  await pg.waitForTimeout(800);
  const g = await pg.evaluate(() => window.__uniGraph ?? null);
  check(!!g && g.knoten.length >= 3, "Mobil (390px): Graph rendert");

  check(fehler.length === 0, fehler.length ? `JS-Exceptions: ${[...new Set(fehler)].join(" | ")}` : "keine JS-Exceptions");
  await browser.close();
  srv.close();
  console.log(fails ? `\n❌ ${fails} Prüfung(en) fehlgeschlagen` : "\n🟢 Batch (Heatmap / Bereich / Rückblick) E2E komplett grün");
  process.exit(fails ? 1 : 0);
}
main().catch((e) => { console.error("❌", e); process.exit(2); });
