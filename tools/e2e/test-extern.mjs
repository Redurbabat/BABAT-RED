/* E2E: die 7 integrierten Kimi-Sub-Apps (ExternFrame-iframes).
 * Prüft je App den Wrapper (H2 + Tab-Link) und den ECHTEN Inhalt im iframe
 * (Radio-Shell, 502 Papers, VS-Code-UI, Ozean-Canvas, ORBIT VEIL,
 * Literatur-Karte mit 244 Papern, Gargantua-Klick-Start) + Vollbild-Knopf.
 *
 * Läuft gegen den GEBAUTEN Stand: erst `cd app && npx vite build`.
 *   node tools/e2e/test-extern.mjs
 */
import { createServer } from "node:http";
import { readFileSync, existsSync, globSync } from "node:fs";
import { extname, join, resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PORT = 8919;

function findeChromium() {
  const kandidaten = [
    ...globSync("/opt/pw-browsers/chromium-*/chrome-linux/chrome"),
    "/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome",
  ];
  return kandidaten.find((p) => existsSync(p));
}

const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".txt": "text/plain", ".mp3": "audio/mpeg", ".woff": "font/woff", ".woff2": "font/woff2" };
function starteServer() {
  return new Promise((res) => {
    const srv = createServer((req, resp) => {
      let pfad = decodeURIComponent((req.url ?? "/").split("?")[0].split("#")[0]);
      if (pfad.endsWith("/")) pfad += "index.html";
      try {
        const inhalt = readFileSync(join(ROOT, pfad));
        resp.setHeader("Content-Type", MIME[extname(pfad)] ?? "application/octet-stream");
        resp.end(inhalt);
      } catch { resp.statusCode = 404; resp.end("not found"); }
    });
    srv.listen(PORT, () => res(srv));
  });
}

async function main() {
  if (!existsSync(join(ROOT, "react", "extern"))) {
    console.error("❌ react/extern fehlt — erst bauen: cd app && npx vite build");
    process.exit(2);
  }
  const chromePfad = findeChromium();
  if (!chromePfad) { console.error("❌ Kein Chromium gefunden"); process.exit(2); }
  const pwModul = await import(pathToFileURL(join(ROOT, "app", "node_modules", "playwright-core", "index.js")).href);
  const { chromium } = pwModul.default ?? pwModul;
  const srv = await starteServer();
  const browser = await chromium.launch({ executablePath: chromePfad, args: ["--no-sandbox", "--enable-unsafe-swiftshader"] });
  const page = await browser.newPage({ viewport: { width: 1380, height: 950 } });
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e)));

  let ok = 0, fail = 0;
  const check = (n, c) => { if (c) { ok++; console.log("✅", n); } else { fail++; console.log("❌", n); } };

  await page.goto(`http://127.0.0.1:${PORT}/react/#/dashboard`);
  await page.waitForTimeout(4000);

  async function pruefe(hash, name, warteMs, imFrame) {
    await page.goto(`http://127.0.0.1:${PORT}/react/${hash}`);
    await page.waitForTimeout(warteMs);
    const body = await page.textContent("body");
    check(`${name}: Wrapper (H2 + Tab-Link)`, body.includes(name) && body.includes("Im eigenen Tab öffnen"));
    if (!imFrame) return;
    const frame = page.frames().find((f) => f.url().includes("/extern/"));
    if (!frame) { check(`${name}: iframe`, false); return; }
    try { check(`${name}: App-Inhalt`, await imFrame(frame)); }
    catch (e) { check(`${name}: App-Inhalt (${String(e).slice(0, 50)})`, false); }
  }

  await pruefe("#/dashboard/radio", "RED Radio", 4000, async (f) => /radio/i.test(await f.title()));
  await pruefe("#/documents/papers", "RED Papers", 4500, async (f) =>
    /502|My Library/i.test(await f.evaluate(() => document.body.innerText.slice(0, 600))));
  await pruefe("#/workshop/codestudio", "Code Studio", 5000, async (f) => /VS Code/i.test(await f.title()));
  await pruefe("#/space/opensea", "Open Sea", 4000, async (f) =>
    f.evaluate(() => !!document.querySelector("canvas")));
  await pruefe("#/space/satelliten", "Satelliten", 7000, async (f) =>
    /ORBIT VEIL/i.test(await f.evaluate(() => document.body.innerText.slice(0, 300))));
  await pruefe("#/documents/litmap", "Literatur-Karte", 6000, async (f) =>
    /LITERATURE MAP/i.test(await f.evaluate(() => document.body.innerText.slice(0, 400))));

  // Gargantua: bewusst Klick-Start (GPU-intensiv) — iframe darf NICHT vorab laden
  await page.goto(`http://127.0.0.1:${PORT}/react/#/space/blackhole`);
  await page.waitForTimeout(2500);
  const gBody = await page.textContent("body");
  check("Gargantua 3D: Start-Karte statt Auto-Load", gBody.includes("Gargantua 3D starten"));
  check("Gargantua 3D: iframe nicht vorab geladen", !page.frames().some((f) => f.url().includes("/extern/gargantua")));

  // Vollbild-Knopf vorhanden (ExternFrame-Feinschliff)
  check("Vollbild-Knopf im Wrapper", gBody.includes("Vollbild"));

  check("0 JS-Exceptions (Haupt-App)", fehler.length === 0);
  if (fehler.length) console.log(fehler.slice(0, 3));
  console.log(`\n${fail === 0 ? "🟢" : "🔴"} test-extern: ${ok} ok / ${fail} fail`);
  await browser.close();
  srv.close();
  process.exit(fail === 0 ? 0 : 1);
}

main().catch((e) => { console.error(e); process.exit(1); });
