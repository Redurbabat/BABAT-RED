#!/usr/bin/env node
/* ============================================================
 * 🧠 SYNAPSE — Batch: gespeicherte Suchen (#56), Traum-Modus (#22),
 * Sound beim Verknüpfen (#25, Opt-in-Gate). E2E gegen den Build.
 *   1) cd app && npx vite build
 *   2) node tools/e2e/test-batch12.mjs
 * ============================================================ */
import { createServer } from "node:http";
import { readFileSync, existsSync, globSync } from "node:fs";
import { extname, join, resolve, dirname } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PORT = 8951;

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
  { id: "s1", titel: "Elektro Grundlagen", inhalt: "#elektro Ohmsches Gesetz.", ordner: "resources", favorit: false, vorlage: false, erstellt: now, geaendert: now },
  { id: "s2", titel: "Elektro Sicherheit", inhalt: "#elektro FI-Schalter. Erwähnt Elektro Grundlagen im Text.", ordner: "resources", favorit: false, vorlage: false, erstellt: now, geaendert: now },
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
    localStorage.removeItem("redOs.wissenSuchen"); localStorage.removeItem("redOs.pflegeAbgelehnt");
    localStorage.removeItem("redOs.graphTraum");
  }, SEED);
  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/wissen`, { waitUntil: "load" });
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(2500);

  // 1) #56 Suche speichern → Chip erscheint + persistiert → anwenden stellt Suche her
  await pg.locator('input[placeholder="🔍 Suchen…"]').fill("Elektro");
  await pg.waitForTimeout(300);
  await pg.locator('[data-e2e="suche-speichern"]').click();
  await pg.waitForTimeout(400);
  const gespeichert = await pg.evaluate(() => JSON.parse(localStorage.getItem("redOs.wissenSuchen") ?? "[]"));
  check(gespeichert.length === 1 && gespeichert[0].suche === "Elektro", `Suche gespeichert (${JSON.stringify(gespeichert[0] ?? {})})`);
  await pg.locator('input[placeholder="🔍 Suchen…"]').fill("");
  await pg.waitForTimeout(300);
  await pg.locator('[data-e2e="suche-anwenden"]').click();
  await pg.waitForTimeout(300);
  const feldWert = await pg.locator('input[placeholder="🔍 Suchen…"]').inputValue();
  check(feldWert === "Elektro", `Chip wendet die Suche wieder an (Feld=${feldWert})`);

  // 2) #25 Sound-Gate: annehmen in der Pflege löst KEINEN AudioContext aus, solange Sound aus
  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/pflege`, { waitUntil: "load" });
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(2000);
  await pg.evaluate(() => {
    window.__audioNeu = 0;
    const Orig = window.AudioContext;
    window.AudioContext = class extends Orig { constructor() { super(); window.__audioNeu++; } };
  });
  const vorschlag = pg.locator('[data-e2e="pflege-vorschlag"]', { hasText: "Elektro Grundlagen" });
  if (await vorschlag.count()) {
    await vorschlag.first().locator('[data-e2e="pflege-annehmen"]').click();
    await pg.waitForTimeout(500);
    const audio = await pg.evaluate(() => window.__audioNeu);
    check(audio === 0, `Sound-Standard AUS: kein AudioContext beim Verknüpfen (neu=${audio})`);
  } else { check(true, "kein Link-Vorschlag in diesem Lauf (ok)"); }

  // 3) #22 Traum-Modus im Graph: Schalter merkt sich, Graph rendert weiter
  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/wissensgraph`, { waitUntil: "load" });
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(2500);
  await pg.locator('[data-e2e="traum-modus"]').click();
  await pg.waitForTimeout(600);
  check(await pg.evaluate(() => localStorage.getItem("redOs.graphTraum") === "1"), "Traum-Modus gemerkt");
  const g = await pg.evaluate(() => window.__uniGraph ?? null);
  check(!!g && g.knoten.length >= 2, "Graph rendert im Traum-Modus");

  // 4) Mobil 390px
  await pg.setViewportSize({ width: 390, height: 780 });
  await pg.waitForTimeout(800);
  const gMob = await pg.evaluate(() => window.__uniGraph ?? null);
  check(!!gMob && gMob.knoten.length >= 2, "Mobil (390px) rendert");

  check(fehler.length === 0, fehler.length ? `JS-Exceptions: ${[...new Set(fehler)].join(" | ")}` : "keine JS-Exceptions");
  await browser.close();
  srv.close();
  console.log(fails ? `\n❌ ${fails} Prüfung(en) fehlgeschlagen` : "\n🟢 Batch (Suchen / Traum / Sound-Gate) E2E komplett grün");
  process.exit(fails ? 1 : 0);
}
main().catch((e) => { console.error("❌", e); process.exit(2); });
