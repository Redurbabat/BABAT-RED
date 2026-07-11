#!/usr/bin/env node
/* ============================================================
 * 🧭 TEAM SYNAPSE — Graph-Werkzeuge (E2E): kürzester Pfad (#11),
 * Cluster-Färbung (#5), Mini-Map (#13). Seedt ein verbundenes
 * Notiz-Netz und prüft BFS-Pfad-Hervorhebung + die zwei Schalter.
 *   1) cd app && npx vite build
 *   2) node tools/e2e/test-graph-pfad.mjs
 * ============================================================ */
import { createServer } from "node:http";
import { readFileSync, existsSync, globSync } from "node:fs";
import { extname, join, resolve, dirname } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PORT = 8935;
const OUT = join(ROOT, "tools", "e2e", "out");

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
  ["n1", "Zweites Gehirn", "#brain [[Neuronales Netz]] [[Synapse]] [[Obsidian]]"],
  ["n2", "Neuronales Netz", "#brain [[Neuron]] [[Synapse]] [[Zweites Gehirn]] [[Fokus]]"],
  ["n3", "Synapse", "#brain [[Neuron]]"], ["n4", "Neuron", "#brain [[Neuronales Netz]]"],
  ["n5", "Obsidian", "#tools [[Wikilinks]] [[Zweites Gehirn]]"], ["n6", "Wikilinks", "#tools [[Obsidian]] [[Neuronales Netz]]"],
  ["n7", "Fokus", "#learning [[Neuronales Netz]]"],
].map((a) => ({ id: a[0], titel: a[1], inhalt: a[2], ordner: "resources", favorit: false, vorlage: false, erstellt: "2026-05-01T10:00:00Z", geaendert: "2026-06-01T10:00:00Z" }));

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

  await pg.goto(`http://localhost:${PORT}/react/#/dashboard`, { waitUntil: "load" });
  await pg.waitForTimeout(1500);
  await pg.evaluate((n) => { const db = JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}"); db.redOs = db.redOs || {}; db.redOs.notizen = n; localStorage.setItem("meinOrganizer_v4", JSON.stringify(db)); localStorage.setItem("redOs.graphStil", "neuronal"); }, SEED);
  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/wissensgraph`, { waitUntil: "load" });
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(3000);

  // #11 Kürzester Pfad
  await pg.locator('[data-e2e="pfad-panel"]').click();
  await pg.locator('[data-e2e="pfad-von"]').fill("Obsidian");
  await pg.locator('[data-e2e="pfad-bis"]').fill("Fokus");
  await pg.locator('[data-e2e="pfad-finden"]').click();
  await pg.waitForTimeout(900);
  const erg = (await pg.locator('[data-e2e="pfad-ergebnis"]').textContent()) ?? "";
  check(/Schritt/.test(erg) && erg.includes("Obsidian") && erg.includes("Fokus"), `Kürzester Pfad gefunden (${erg.replace(/\s+/g, " ").slice(0, 70)}…)`);
  await pg.screenshot({ path: join(OUT, "graph-pfad.png") });
  // aktiver Pfad im Debug-Handle sichtbar? (mind. Endpunkte + 1 Zwischenknoten)
  check(erg.split("→").length >= 3 || /[2-9]\s*Schritt/.test(erg), "Pfad hat Zwischenstationen (Schritt ≥ 2)");
  // Fehlerfall: nicht existierender Knoten
  await pg.locator('[data-e2e="pfad-bis"]').fill("gibtesnicht-xyz");
  await pg.locator('[data-e2e="pfad-finden"]').click();
  await pg.waitForTimeout(400);
  check(/nicht gefunden/i.test((await pg.locator('[data-e2e="pfad-ergebnis"]').textContent()) ?? ""), "Unbekannter Knoten → klare Fehlermeldung");

  // #5 Cluster-Färbung
  await pg.locator('button:has-text("🧩 Cluster")').click();
  await pg.waitForTimeout(400);
  check(await pg.evaluate(() => localStorage.getItem("redOs.graphPalette") === "cluster"), "Cluster-Färbung aktiv (Palette gemerkt)");

  // #13 Mini-Map
  await pg.locator('[data-e2e="minimap-toggle"]').click();
  await pg.waitForTimeout(500);
  check(await pg.evaluate(() => localStorage.getItem("redOs.graphMinimap") === "1"), "Mini-Map an (gemerkt)");
  await pg.screenshot({ path: join(OUT, "graph-cluster-minimap.png") });

  // Mobil 390px
  await pg.setViewportSize({ width: 390, height: 780 });
  await pg.waitForTimeout(1000);
  const g = await pg.evaluate(() => window.__uniGraph ?? null);
  check(!!g && g.knoten.length >= 7, "Mobil (390px): Graph mit Werkzeugen rendert");

  check(fehler.length === 0, fehler.length ? `JS-Exceptions: ${[...new Set(fehler)].join(" | ")}` : "keine JS-Exceptions");
  await browser.close();
  srv.close();
  console.log(fails ? `\n❌ ${fails} Prüfung(en) fehlgeschlagen` : "\n🟢 Graph-Werkzeuge (Pfad/Cluster/Mini-Map) E2E komplett grün");
  process.exit(fails ? 1 : 0);
}
main().catch((e) => { console.error("❌", e); process.exit(2); });
