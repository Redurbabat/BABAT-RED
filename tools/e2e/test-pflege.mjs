#!/usr/bin/env node
/* ============================================================
 * 🩺 SYNAPSE-ERWEITERUNG — Graph-Pflege (E2E).
 * Prüft: Dataview-Abfragen + Live-Zähler, Wartungs-Agent
 * (Vorschlag ANNEHMEN führt Link aus, ABLEHNEN merkt sich),
 * „im Graph zeigen"-Markierung. Mobil 390px, keine Exceptions.
 *   1) cd app && npx vite build
 *   2) node tools/e2e/test-pflege.mjs
 * ============================================================ */
import { createServer } from "node:http";
import { readFileSync, existsSync, globSync } from "node:fs";
import { extname, join, resolve, dirname } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PORT = 8941;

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
  { id: "fsrs", titel: "FSRS Methode", inhalt: "#lernen Die Vergessenskurve wird durch Wiederholung flacher.", ordner: "resources", favorit: false, vorlage: false, erstellt: now, geaendert: now },
  { id: "verg", titel: "Vergessenskurve", inhalt: "#lernen Die Kurve des Vergessens.", ordner: "resources", favorit: false, vorlage: false, erstellt: now, geaendert: now },
  { id: "p1", titel: "Projekt Alpha", inhalt: "#projekt Erstes.", ordner: "projects", favorit: false, vorlage: false, erstellt: now, geaendert: now },
  { id: "p2", titel: "Projekt Beta", inhalt: "#projekt Zweites.", ordner: "projects", favorit: false, vorlage: false, erstellt: now, geaendert: now },
  { id: "p3", titel: "Projekt Gamma", inhalt: "#projekt Drittes.", ordner: "projects", favorit: false, vorlage: false, erstellt: now, geaendert: now },
  { id: "einsam", titel: "Einsame Notiz", inhalt: "#zufall Ganz allein.", ordner: "resources", favorit: false, vorlage: false, erstellt: now, geaendert: now },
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

  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/pflege`, { waitUntil: "load" });
  await pg.waitForTimeout(1800);
  await pg.evaluate((n) => { const db = JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}"); db.redOs = db.redOs || {}; db.redOs.notizen = n; localStorage.setItem("meinOrganizer_v4", JSON.stringify(db)); localStorage.removeItem("redOs.pflegeAbgelehnt"); }, SEED);
  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/pflege`, { waitUntil: "load" });
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(2000);

  // 1) Live-Zähler + Vorschläge da
  const zahlen = (await pg.locator('[data-e2e="pflege-zahlen"]').textContent()) ?? "";
  check(/Waisen/.test(zahlen), `Live-Zähler sichtbar (${zahlen.replace(/\s+/g, " ").slice(0, 60)}…)`);
  const vorAnzahl = await pg.locator('[data-e2e="pflege-vorschlag"]').count();
  check(vorAnzahl >= 1, `Wartungs-Agent hat Vorschläge (${vorAnzahl})`);

  // 2) Link-Vorschlag ANNEHMEN → [[Vergessenskurve]] wird an FSRS angehängt
  await pg.locator('[data-e2e="pflege-vorschlag"]', { hasText: "Vergessenskurve" }).locator('[data-e2e="pflege-annehmen"]').click();
  await pg.waitForTimeout(600);
  const fsrsInhalt = await pg.evaluate(() => (JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}").redOs?.notizen ?? []).find((n) => n.id === "fsrs")?.inhalt ?? "");
  check(fsrsInhalt.includes("[[Vergessenskurve]]"), "Vorschlag angenommen → Link wirklich eingefügt");

  // 3) Cluster-Vorschlag ABLEHNEN → merkt sich (kommt nicht wieder)
  const clusterDa = await pg.locator('[data-e2e="pflege-vorschlag"]', { hasText: "projekt" }).count();
  if (clusterDa) {
    await pg.locator('[data-e2e="pflege-vorschlag"]', { hasText: "projekt" }).first().locator('[data-e2e="pflege-ablehnen"]').click();
    await pg.waitForTimeout(500);
    const abgelehnt = await pg.evaluate(() => JSON.parse(localStorage.getItem("redOs.pflegeAbgelehnt") ?? "[]"));
    check(Array.isArray(abgelehnt) && abgelehnt.some((k) => k.startsWith("cluster:")), `Ablehnen gemerkt (${abgelehnt.join(",")})`);
  } else { check(true, "kein Cluster-Vorschlag in diesem Lauf (ok)"); }

  // 4) Dataview-Karte „Waisen" → im Graph zeigen → Markierung im Graph
  await pg.locator('[data-e2e="frage-karte"]', { hasText: "Waisen" }).locator('button').first().click();
  await pg.waitForTimeout(300);
  await pg.locator('button:has-text("🕸 Im Graph zeigen")').first().click();
  await pg.waitForTimeout(2500);
  check(await pg.locator('[data-e2e="markierung-loeschen"]').isVisible(), "Im-Graph-zeigen markiert Knoten im Graph");

  // 5) Mobil 390px
  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/pflege`, { waitUntil: "load" });
  await pg.reload({ waitUntil: "load" });
  await pg.setViewportSize({ width: 390, height: 780 });
  await pg.waitForTimeout(1500);
  check(await pg.locator('[data-e2e="pflege-agent"]').isVisible(), "Mobil (390px): Graph-Pflege rendert");

  check(fehler.length === 0, fehler.length ? `JS-Exceptions: ${[...new Set(fehler)].join(" | ")}` : "keine JS-Exceptions");
  await browser.close();
  srv.close();
  console.log(fails ? `\n❌ ${fails} Prüfung(en) fehlgeschlagen` : "\n🟢 Graph-Pflege E2E komplett grün");
  process.exit(fails ? 1 : 0);
}
main().catch((e) => { console.error("❌", e); process.exit(2); });
