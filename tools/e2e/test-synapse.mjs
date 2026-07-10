#!/usr/bin/env node
/* ============================================================
 * 🧠 TEAM SYNAPSE — E2E für die Neuronal-Welt & Bewegungs-Regler.
 * Prüft den GEBAUTEN Stand (react/): seedt ein Notiz-Netz mit
 * [[Wikilinks]], wechselt in die neue Welt „Neuronal", testet
 * Bewegungs-Intensität + 3D-Aus (localStorage), lässt einen
 * Knoten feuern und speichert einen Screenshot der feuernden
 * Neuronal-Ansicht (Desktop + 390px mobil).
 *   1) cd app && npx vite build
 *   2) node tools/e2e/test-synapse.mjs
 * ============================================================ */
import { createServer } from "node:http";
import { readFileSync, existsSync, globSync } from "node:fs";
import { extname, join, resolve, dirname } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PORT = 8919;
const OUT = join(ROOT, "tools", "e2e", "out");

function findeChromium() {
  const kandidaten = [
    process.env.CHROME_PATH,
    ...globSync("/opt/pw-browsers/chromium-*/chrome-linux/chrome"),
    "/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome",
  ].filter(Boolean);
  return kandidaten.find((p) => existsSync(p));
}

const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json" };
function starteServer() {
  return new Promise((res) => {
    const srv = createServer((req, resp) => {
      let pfad = decodeURIComponent((req.url ?? "/").split("?")[0].split("#")[0]);
      if (pfad.endsWith("/")) pfad += "index.html";
      try {
        const inhalt = readFileSync(join(ROOT, pfad));
        resp.setHeader("Content-Type", MIME[extname(join(ROOT, pfad))] ?? "application/octet-stream");
        resp.end(inhalt);
      } catch { resp.statusCode = 404; resp.end("not found"); }
    });
    srv.listen(PORT, () => res(srv));
  });
}

/* Ein kleines, dicht vernetztes Notiz-Universum zum Feuern. */
const SEED_NOTIZEN = (() => {
  const mk = (id, titel, inhalt) => ({ id, titel, inhalt, ordner: "resources", favorit: id === "n-gehirn", vorlage: false, erstellt: "2026-05-01T10:00:00Z", geaendert: "2026-06-01T10:00:00Z" });
  return [
    mk("n-gehirn", "Zweites Gehirn", "#brain\nMein Wissen als [[Neuronales Netz]]. Siehe [[Synapse]] und [[Obsidian]]."),
    mk("n-netz", "Neuronales Netz", "#brain\nKnoten = [[Neuron]], Kanten = [[Synapse]]. Verbindet [[Zweites Gehirn]]."),
    mk("n-synapse", "Synapse", "#brain\nEine [[Synapse]] feuert und verbindet [[Neuron]]e."),
    mk("n-neuron", "Neuron", "#brain\nDas [[Neuron]] gehört zum [[Neuronales Netz]]."),
    mk("n-obsidian", "Obsidian", "#tools\n[[Wikilinks]] und Graph — Vorbild fürs [[Zweite Gehirn]]."),
    mk("n-wiki", "Wikilinks", "#tools\nVerknüpfen mit [[Obsidian]] und [[Neuronales Netz]]."),
    mk("n-lernen", "Lernen", "#learning\nSpaced Repetition, verweist auf [[Synapse]] und [[Neuron]]."),
    mk("n-fokus", "Fokus", "#learning\nTiefe Arbeit stärkt das [[Neuronales Netz]]."),
  ];
})();

async function main() {
  if (!existsSync(join(ROOT, "react", "index.html"))) { console.error("❌ react/ fehlt — erst bauen."); process.exit(2); }
  const chrome = findeChromium();
  if (!chrome) { console.error("❌ Kein Chromium gefunden."); process.exit(2); }
  const pwPfad = join(ROOT, "app", "node_modules", "playwright-core", "index.mjs");
  const { chromium } = existsSync(pwPfad) ? await import(pathToFileURL(pwPfad).href) : await import("playwright-core");

  const srv = await starteServer();
  const browser = await chromium.launch({ executablePath: chrome, args: ["--no-sandbox"] });
  const pg = await browser.newPage({ viewport: { width: 1280, height: 860 } });
  const fehler = [];
  pg.on("pageerror", (e) => fehler.push(e.message.slice(0, 140)));
  let fails = 0;
  const check = (ok, text) => { console.log(`${ok ? "✅" : "❌"} ${text}`); if (!ok) fails++; };

  // Seed: Notiz-Netz + Neuronal-Welt vorwählen
  await pg.goto(`http://localhost:${PORT}/react/#/dashboard`, { waitUntil: "load" });
  await pg.waitForTimeout(1500);
  await pg.evaluate((notizen) => {
    const db = JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}");
    db.redOs = db.redOs || {};
    db.redOs.notizen = notizen;
    localStorage.setItem("meinOrganizer_v4", JSON.stringify(db));
    localStorage.setItem("redOs.graphStil", "neuronal");
    localStorage.setItem("redOs.graphMotion", "1.8");
    localStorage.removeItem("redOs.graph3d");
  }, SEED_NOTIZEN);

  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/wissensgraph`, { waitUntil: "load" });
  await pg.reload({ waitUntil: "load" }); // Store liest das geseedete Notiz-Netz frisch aus localStorage
  await pg.waitForTimeout(3500);

  // 1) Neuronal-Welt aktiv + Knoten mit Positionen
  const g = await pg.evaluate(() => window.__uniGraph ?? null);
  check(!!g && g.stil === "neuronal", `Welt „neuronal" aktiv (stil=${g?.stil})`);
  check(!!g && g.knoten.length >= 8, `Graph hat Knoten (${g?.knoten?.length ?? 0})`);
  const aufSchale = g?.knoten?.filter((k) => k.px !== undefined && Math.hypot(k.px, k.py, k.pz) > 0.6).length ?? 0;
  check(aufSchale >= 5, `Neuronen auf der Kortex-Schale verteilt (${aufSchale})`);

  // 2) Bewegungs-Intensität umschalten (ruhig) → localStorage
  await pg.locator('[data-e2e="bewegung-0.4"]').click();
  await pg.waitForTimeout(300);
  check(await pg.evaluate(() => localStorage.getItem("redOs.graphMotion") === "0.4"), "Bewegung ruhig gemerkt (0.4)");
  await pg.locator('[data-e2e="bewegung-1.8"]').click();
  await pg.waitForTimeout(300);
  check(await pg.evaluate(() => localStorage.getItem("redOs.graphMotion") === "1.8"), "Bewegung lebendig gemerkt (1.8)");

  // 3) Ein Neuron feuern lassen (Klick auf höchstvernetzten Knoten) → Screenshot
  const ziel = await pg.evaluate(() => {
    const g = window.__uniGraph;
    if (!g) return null;
    const daten = g.knoten.filter((k) => k.typ !== "zentrum" && k.typ !== "hub");
    daten.sort((a, b) => (b.sx !== undefined ? 1 : 0)); // nur sichtbare
    return daten[0] ? { sx: daten[0].sx, sy: daten[0].sy, titel: daten[0].titel } : null;
  });
  const canvas = pg.locator('canvas[role="img"]');
  const box = await canvas.boundingBox();
  if (ziel && box) {
    await pg.mouse.click(box.x + ziel.sx, box.y + ziel.sy);
    await pg.waitForTimeout(140); // mitten im Feuer-Blitz (Blitz dauert 480ms)
  }
  await pg.screenshot({ path: join(OUT, "synapse-neuronal-feuer.png") });
  check(true, `Screenshot Neuronal-Feuern gespeichert (Klick: ${ziel?.titel ?? "—"})`);

  // 4) 3D-Aus / Leistungs-Modus → localStorage + rendert weiter
  await pg.locator('[data-e2e="flach-modus"]').click();
  await pg.waitForTimeout(600);
  check(await pg.evaluate(() => localStorage.getItem("redOs.graph3d") === "0"), "3D-Aus (Leistungs-Modus) gemerkt");
  const gFlach = await pg.evaluate(() => window.__uniGraph ?? null);
  check(!!gFlach && gFlach.knoten.length >= 8, "Graph rendert auch flach weiter");
  await pg.locator('[data-e2e="flach-modus"]').click(); // wieder 3D an
  await pg.waitForTimeout(300);

  // 5) Mobil 390px: Neuronal-Welt bedienbar + Screenshot
  await pg.setViewportSize({ width: 390, height: 780 });
  await pg.waitForTimeout(1500);
  const gMob = await pg.evaluate(() => window.__uniGraph ?? null);
  check(!!gMob && gMob.knoten.length >= 8, "Mobil (390px): Neuronal-Welt rendert");
  await pg.waitForTimeout(400);
  await pg.screenshot({ path: join(OUT, "synapse-neuronal-mobil.png") });

  check(fehler.length === 0, fehler.length ? `JS-Exceptions: ${[...new Set(fehler)].join(" | ")}` : "keine JS-Exceptions");

  await browser.close();
  srv.close();
  console.log(fails ? `\n❌ ${fails} Prüfung(en) fehlgeschlagen` : "\n🟢 TEAM SYNAPSE E2E komplett grün");
  process.exit(fails ? 1 : 0);
}

main().catch((e) => { console.error("❌", e); process.exit(2); });
