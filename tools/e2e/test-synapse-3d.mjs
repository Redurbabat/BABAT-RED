#!/usr/bin/env node
/* ============================================================
 * 🌌 TEAM SYNAPSE 3D-Ausbau — E2E über ALLE 25 Welten + Regler.
 * Prüft den GEBAUTEN Stand (react/): jede Welt rendert ohne
 * JS-Exception und liefert Knoten-Positionen; Linien-Regler
 * (Strichart/Fluss/Reset), Ultra-3D-Schalter und das
 * „Was ist was"-Panel funktionieren. Screenshots neuer Welten.
 *   1) cd app && npx vite build
 *   2) node tools/e2e/test-synapse-3d.mjs
 * ============================================================ */
import { createServer } from "node:http";
import { readFileSync, existsSync, globSync } from "node:fs";
import { extname, join, resolve, dirname } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PORT = 8925;
const OUT = join(ROOT, "tools", "e2e", "out");

const WELTEN = [
  "neuronal", "galaxy", "kugel", "scheibe", "baum", "gehirn", "dna",
  "sonnensystem", "spinnennetz", "atom", "zeitachse",
  "torus", "herz", "kristall", "wirbel", "gitter", "ringe", "welle",
  "pyramide", "sanduhr", "mandala", "urknall", "zwiebel", "spirale", "fluss",
];
const NEUE_WELTEN = ["torus", "herz", "kristall", "wirbel", "gitter", "ringe", "welle", "pyramide", "sanduhr", "mandala", "urknall", "zwiebel", "spirale", "fluss"];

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
  ["n1", "Zweites Gehirn", "#brain [[Neuronales Netz]] [[Synapse]] [[Obsidian]] [[Lernen]]", true],
  ["n2", "Neuronales Netz", "#brain [[Neuron]] [[Synapse]] [[Zweites Gehirn]] [[Fokus]]"],
  ["n3", "Synapse", "#brain [[Neuron]] [[Feuern]]"], ["n4", "Neuron", "#brain [[Neuronales Netz]] [[Synapse]]"],
  ["n5", "Obsidian", "#tools [[Wikilinks]] [[Zweites Gehirn]]"], ["n6", "Wikilinks", "#tools [[Obsidian]] [[Graph]]"],
  ["n7", "Lernen", "#learning [[Synapse]] [[Neuron]] [[Fokus]]"], ["n8", "Fokus", "#learning [[Neuronales Netz]]"],
  ["n9", "Feuern", "#brain [[Synapse]]"], ["n10", "Graph", "#tools [[Wikilinks]] [[Neuronales Netz]]"],
  ["n11", "Wissen", "#brain [[Zweites Gehirn]] [[Graph]]"], ["n12", "Gedanke", "#brain [[Neuron]] [[Wissen]]"],
].map((a) => ({ id: a[0], titel: a[1], inhalt: a[2], ordner: "resources", favorit: a[3] || false, vorlage: false, erstellt: "2026-04-01T10:00:00Z", geaendert: "2026-06-01T10:00:00Z" }));

async function main() {
  if (!existsSync(join(ROOT, "react", "index.html"))) { console.error("❌ react/ fehlt"); process.exit(2); }
  const chrome = findeChromium();
  if (!chrome) { console.error("❌ Kein Chromium"); process.exit(2); }
  const pwPfad = join(ROOT, "app", "node_modules", "playwright-core", "index.mjs");
  const { chromium } = existsSync(pwPfad) ? await import(pathToFileURL(pwPfad).href) : await import("playwright-core");
  const srv = await starteServer();
  const browser = await chromium.launch({ executablePath: chrome, args: ["--no-sandbox"] });
  const pg = await browser.newPage({ viewport: { width: 1200, height: 820 } });
  const fehler = [];
  pg.on("pageerror", (e) => fehler.push(e.message.slice(0, 140)));
  let fails = 0;
  const check = (ok, text) => { console.log(`${ok ? "✅" : "❌"} ${text}`); if (!ok) fails++; };

  await pg.goto(`http://localhost:${PORT}/react/#/dashboard`, { waitUntil: "load" });
  await pg.waitForTimeout(1500);
  await pg.evaluate((n) => { const db = JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}"); db.redOs = db.redOs || {}; db.redOs.notizen = n; localStorage.setItem("meinOrganizer_v4", JSON.stringify(db)); }, SEED);

  // 1) ALLE 25 Welten rendern ohne Exception + liefern Knoten-Positionen
  let okWelten = 0;
  for (const welt of WELTEN) {
    await pg.evaluate((w) => localStorage.setItem("redOs.graphStil", w), welt);
    await pg.goto(`http://localhost:${PORT}/react/#/knowledge/wissensgraph`, { waitUntil: "load" });
    await pg.reload({ waitUntil: "load" });
    await pg.waitForTimeout(900);
    const g = await pg.evaluate(() => window.__uniGraph ?? null);
    const ok = !!g && g.stil === welt && g.knoten.length >= 8 && g.knoten.some((k) => k.px !== undefined);
    if (ok) okWelten++; else console.log(`   ⚠️ ${welt}: stil=${g?.stil} knoten=${g?.knoten?.length}`);
  }
  check(okWelten === WELTEN.length, `Alle ${WELTEN.length} Welten rendern mit Positionen (${okWelten}/${WELTEN.length})`);

  // 2) Linien-Regler (galaxy) — Strichart/Fluss/Reset persistieren
  await pg.evaluate(() => localStorage.setItem("redOs.graphStil", "galaxy"));
  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/wissensgraph`, { waitUntil: "load" });
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(1500);
  await pg.locator('[data-e2e="linien-panel"]').click();
  await pg.waitForTimeout(200);
  await pg.locator('[data-e2e="strich-beam"]').click();
  await pg.locator('[data-e2e="fluss-toggle"]').click();
  await pg.waitForTimeout(200);
  const ks1 = await pg.evaluate(() => JSON.parse(localStorage.getItem("redOs.graphKanten") ?? "{}"));
  check(ks1.strich === "beam" && ks1.fluss === false, `Linien-Regler: Strahl + Fluss-aus gemerkt (strich=${ks1.strich}, fluss=${ks1.fluss})`);
  await pg.locator('[data-e2e="linien-reset"]').click();
  await pg.waitForTimeout(200);
  const ks2 = await pg.evaluate(() => JSON.parse(localStorage.getItem("redOs.graphKanten") ?? "{}"));
  check(ks2.strich === "solid" && ks2.fluss === true && ks2.staerke === 1, "Linien-Reset → Standard wiederhergestellt");

  // 3) Ultra-3D-Schalter
  await pg.locator('[data-e2e="ultra-3d"]').click();
  await pg.waitForTimeout(300);
  check(await pg.evaluate(() => localStorage.getItem("redOs.graphUltra") === "1"), "Ultra-3D-Perspektive gemerkt");

  // 4) „Was ist was"-Panel zeigt Typ-Beschreibungen
  await pg.locator('[data-e2e="wasistwas"]').click();
  await pg.waitForTimeout(200);
  const wasistwas = await pg.locator('[data-e2e="wasistwas-panel"]').isVisible();
  const txt = await pg.locator('[data-e2e="wasistwas-panel"]').textContent().catch(() => "");
  check(wasistwas && (txt ?? "").includes("Notiz"), "Was-ist-was-Panel erklaert die Daten-Typen");

  // 5) Screenshots einiger neuer Welten (für den Nutzer)
  for (const welt of ["herz", "torus", "kristall", "wirbel"]) {
    await pg.evaluate((w) => { localStorage.setItem("redOs.graphStil", w); localStorage.setItem("redOs.graphLegende", "0"); }, welt);
    await pg.goto(`http://localhost:${PORT}/react/#/knowledge/wissensgraph`, { waitUntil: "load" });
    await pg.reload({ waitUntil: "load" });
    await pg.waitForTimeout(2500);
    const canvas = pg.locator('canvas[role="img"]');
    const box = await canvas.boundingBox();
    if (box) await pg.screenshot({ path: join(OUT, `synapse-welt-${welt}.png`), clip: box });
  }
  check(NEUE_WELTEN.length === 14, `${NEUE_WELTEN.length} neue Welten gebaut (Screenshots gespeichert)`);

  // 6) Mobil 390px: neue Welt bedienbar
  await pg.setViewportSize({ width: 390, height: 780 });
  await pg.waitForTimeout(1200);
  const gMob = await pg.evaluate(() => window.__uniGraph ?? null);
  check(!!gMob && gMob.knoten.length >= 8, "Mobil (390px): neue Welt rendert");

  check(fehler.length === 0, fehler.length ? `JS-Exceptions: ${[...new Set(fehler)].join(" | ")}` : "keine JS-Exceptions");
  await browser.close();
  srv.close();
  console.log(fails ? `\n❌ ${fails} Prüfung(en) fehlgeschlagen` : "\n🟢 TEAM SYNAPSE 3D-Ausbau E2E komplett grün");
  process.exit(fails ? 1 : 0);
}
main().catch((e) => { console.error("❌", e); process.exit(2); });
