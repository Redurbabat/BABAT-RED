#!/usr/bin/env node
/* ============================================================
 * 🔗 TEAM SYNAPSE — Direkte Obsidian-Verbindung (E2E).
 * Stubbt die File System Access API mit einem Fake-Vault (3 echte
 * .md-Dateien mit Frontmatter + [[Wikilinks]]), verbindet den Ordner,
 * liest DIREKT aus dem verbundenen Ordner und prüft, dass die Notizen
 * in RED landen und im Graph als Knoten auftauchen. Duplikatsicher.
 *   1) cd app && npx vite build
 *   2) node tools/e2e/test-obsidian.mjs
 * ============================================================ */
import { createServer } from "node:http";
import { readFileSync, existsSync, globSync } from "node:fs";
import { extname, join, resolve, dirname } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PORT = 8927;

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
  const pg = await browser.newPage({ viewport: { width: 1200, height: 820 } });
  const fehler = [];
  pg.on("pageerror", (e) => fehler.push(e.message.slice(0, 140)));
  let fails = 0;
  const check = (ok, text) => { console.log(`${ok ? "✅" : "❌"} ${text}`); if (!ok) fails++; };

  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/wissen`, { waitUntil: "load" });
  await pg.waitForTimeout(2500);

  // File System Access API mit einem Fake-Obsidian-Vault stubben (3 .md-Dateien)
  await pg.evaluate(() => {
    const files = [
      ["Projekt Alpha.md", "---\ntyp: project\nstatus: aktiv\n---\n#projekt\nSiehe [[Meeting Notes]] und [[Idee X]]."],
      ["Meeting Notes.md", "#meeting\nBesprechung zu [[Projekt Alpha]]."],
      ["Ordner/Idee X.md", "#idee\nEine Idee, verweist auf [[Projekt Alpha]]."],
    ];
    // Verschachtelt: Root-Dateien + ein Unterordner mit einer Datei
    const mkFile = (text) => ({ kind: "file", getFile: async () => ({ text: async () => text }) });
    const rootEntries = [
      ["Projekt Alpha.md", mkFile(files[0][1])],
      ["Meeting Notes.md", mkFile(files[1][1])],
      ["Ordner", {
        kind: "directory", name: "Ordner",
        async *entries() { yield ["Idee X.md", mkFile(files[2][1])]; },
        queryPermission: async () => "granted", requestPermission: async () => "granted",
      }],
      [".obsidian", { kind: "directory", name: ".obsidian", async *entries() { yield ["app.json", mkFile("{}")]; }, queryPermission: async () => "granted", requestPermission: async () => "granted" }],
    ];
    window.showDirectoryPicker = async () => ({
      name: "MeinObsidianVault", kind: "directory",
      async *entries() { for (const e of rootEntries) yield e; },
      queryPermission: async () => "granted", requestPermission: async () => "granted",
      getDirectoryHandle: async () => { throw new Error("nur Lese-Test"); },
      getFileHandle: async () => ({ createWritable: async () => ({ write: async () => {}, close: async () => {} }) }),
    });
  });

  // 1) Verbinden
  await pg.locator(".red-disclosure > summary").filter({ hasText: "Tagesnotizen und Verwaltung" }).click();
  await pg.locator('[data-e2e="vault-verbinden"]').click();
  await pg.waitForTimeout(600);
  check(await pg.locator('[data-e2e="vault-verbunden"]').isVisible(), "Obsidian-Ordner verbunden (Status sichtbar)");

  // 2) Direkt aus dem verbundenen Ordner lesen
  await pg.locator('[data-e2e="vault-lesen"]').click();
  await pg.waitForTimeout(1200);
  const titel = await pg.evaluate(() => (JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}").redOs?.notizen ?? []).map((n) => n.titel));
  check(titel.includes("Projekt Alpha") && titel.includes("Meeting Notes") && titel.includes("Idee X"),
    `3 Obsidian-Notizen direkt gelesen (${titel.filter((t) => ["Projekt Alpha", "Meeting Notes", "Idee X"].includes(t)).length}/3, inkl. Unterordner)`);

  // 3) Duplikatsicher: erneut lesen → nichts Neues, RED nicht überschrieben
  await pg.locator('[data-e2e="vault-lesen"]').click();
  await pg.waitForTimeout(800);
  const anzahl = await pg.evaluate(() => (JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}").redOs?.notizen ?? []).filter((n) => ["Projekt Alpha", "Meeting Notes", "Idee X"].includes(n.titel)).length);
  check(anzahl === 3, `Zweites Lesen dupliziert nicht (weiterhin ${anzahl})`);

  // 4) Im Graph tauchen die Obsidian-Notizen als Knoten auf
  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/wissensgraph`, { waitUntil: "load" });
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(3000);
  const imGraph = await pg.evaluate(() => {
    const g = window.__uniGraph;
    if (!g) return 0;
    return g.knoten.filter((k) => ["Projekt Alpha", "Meeting Notes", "Idee X"].includes(k.titel)).length;
  });
  check(imGraph >= 2, `Obsidian-Notizen erscheinen im 3D-Graph (${imGraph} Knoten sichtbar)`);

  check(fehler.length === 0, fehler.length ? `JS-Exceptions: ${[...new Set(fehler)].join(" | ")}` : "keine JS-Exceptions");
  await browser.close();
  srv.close();
  console.log(fails ? `\n❌ ${fails} Prüfung(en) fehlgeschlagen` : "\n🟢 Direkte Obsidian-Verbindung E2E komplett grün");
  process.exit(fails ? 1 : 0);
}
main().catch((e) => { console.error("❌", e); process.exit(2); });
