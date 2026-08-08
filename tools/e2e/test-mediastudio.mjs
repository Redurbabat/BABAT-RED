#!/usr/bin/env node
/* ============================================================
 * 🎬 TEAM COMFY — E2E: RED Media Studio gegen einen GEMOCKTEN
 * ComfyUI-Server (offizielle API-Formen). Prüft den ECHTEN Fluss:
 * Setup-Hinweis → Sidecar verbinden → Modelle laden → Preset →
 * Generieren → POST /prompt (Graph-Assertions) → History → /view →
 * Bild in IndexedDB → Verlauf zeigt ✅ + <img>. Dazu Prompt-Bibliothek
 * und Workflow-Import-Validierung.
 *   1) cd app && npx vite build
 *   2) node tools/e2e/test-mediastudio.mjs
 * ============================================================ */
import { createServer } from "node:http";
import { readFileSync, existsSync, globSync } from "node:fs";
import { extname, join, resolve, dirname } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PORT = 8951;
const COMFY_PORT = 8952;

function findeChromium() {
  return [process.env.CHROME_PATH, ...globSync("/opt/pw-browsers/chromium-*/chrome-linux/chrome"), "/usr/bin/chromium", "/usr/bin/chromium-browser"].filter(Boolean).find((p) => existsSync(p));
}
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json" };
function starteStatic() {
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

/* ---------- Mock-ComfyUI (nur offizielle API-Formen) ---------- */
// 1×1-PNG (rot)
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
const empfangen = { prompts: [], uploads: 0, free: 0, interrupt: 0 };
let historyAbrufe = 0;

function nodeInfo(node, feld, werte) {
  return { [node]: { input: { required: { [feld]: [werte] } } } };
}

function starteMockComfy() {
  return new Promise((res) => {
    const srv = createServer((req, resp) => {
      const url = (req.url ?? "/").split("?")[0];
      // CORS — die App läuft auf einem anderen Port.
      resp.setHeader("Access-Control-Allow-Origin", "*");
      resp.setHeader("Access-Control-Allow-Headers", "*");
      resp.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
      if (req.method === "OPTIONS") { resp.statusCode = 204; return resp.end(); }
      const json = (o) => { resp.setHeader("Content-Type", "application/json"); resp.end(JSON.stringify(o)); };

      if (url === "/system_stats") {
        return json({ system: { os: "posix", comfyui_version: "0.3.99-mock", python_version: "3.11.9", ram_total: 16 * 1024 ** 3, ram_free: 9 * 1024 ** 3 }, devices: [{ name: "Mock RTX", type: "cuda", vram_total: 8 * 1024 ** 3, vram_free: 6 * 1024 ** 3 }] });
      }
      if (url === "/object_info/CheckpointLoaderSimple") return json(nodeInfo("CheckpointLoaderSimple", "ckpt_name", ["mock-sd15.safetensors", "mock-xl.safetensors"]));
      if (url === "/object_info/LoraLoader") return json(nodeInfo("LoraLoader", "lora_name", ["mock-lora.safetensors"]));
      if (url === "/object_info/VAELoader") return json(nodeInfo("VAELoader", "vae_name", ["mock-vae.pt"]));
      if (url === "/object_info/UpscaleModelLoader") return json(nodeInfo("UpscaleModelLoader", "model_name", ["mock-esrgan.pth"]));
      if (url === "/object_info/ControlNetLoader") return json(nodeInfo("ControlNetLoader", "control_net_name", ["canny-sdxl.safetensors"]));
      if (url === "/object_info/KSampler") return json({ KSampler: { input: { required: { sampler_name: [["euler", "dpmpp_2m"]], scheduler: [["normal", "karras"]] } } } });
      if (url === "/embeddings") return json(["mock-embedding"]);
      if (url === "/queue") return json({ queue_running: [], queue_pending: [] });
      if (url === "/prompt" && req.method === "POST") {
        let body = "";
        req.on("data", (c) => { body += c; });
        req.on("end", () => {
          empfangen.prompts.push(JSON.parse(body));
          json({ prompt_id: `mockjob-${empfangen.prompts.length}` });
        });
        return;
      }
      if (url.startsWith("/history/")) {
        const id = url.split("/").pop();
        if (id === "stuck-job") return json({}); // bleibt absichtlich offen (für „Alle abbrechen")
        historyAbrufe++;
        // Erst „läuft noch" (leer), ab dem 2. Abruf fertig mit einem Bild.
        if (historyAbrufe < 2) return json({});
        return json({ [id]: { status: { completed: true, status_str: "success" }, outputs: { 9: { images: [{ filename: "red-mock.png", subfolder: "", type: "output" }] } } } });
      }
      if (url === "/view") { resp.setHeader("Content-Type", "image/png"); return resp.end(PNG); }
      if (url === "/upload/image" && req.method === "POST") { let b = ""; req.on("data", (c) => b += c); req.on("end", () => { empfangen.uploads++; json({ name: `quelle-${empfangen.uploads}.png`, subfolder: "" }); }); return; }
      if (url === "/free" && req.method === "POST") { empfangen.free++; return json({}); }
      if (url === "/interrupt" && req.method === "POST") { empfangen.interrupt++; return json({}); }
      resp.statusCode = 404; resp.end("nf");
    });
    srv.listen(COMFY_PORT, () => res(srv));
  });
}

async function main() {
  if (!existsSync(join(ROOT, "react", "index.html"))) { console.error("❌ react/ fehlt — erst bauen: cd app && npx vite build"); process.exit(2); }
  const chrome = findeChromium();
  if (!chrome) { console.error("❌ Kein Chromium"); process.exit(2); }
  const pwPfad = join(ROOT, "app", "node_modules", "playwright-core", "index.mjs");
  const { chromium } = existsSync(pwPfad) ? await import(pathToFileURL(pwPfad).href) : await import("playwright-core");
  const srv = await starteStatic();
  const mock = await starteMockComfy();
  const browser = await chromium.launch({ executablePath: chrome, args: ["--no-sandbox"] });
  const pg = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  const fehler = [];
  pg.on("pageerror", (e) => fehler.push(e.message.slice(0, 160)));
  let fails = 0;
  const check = (ok, text) => { console.log(`${ok ? "✅" : "❌"} ${text}`); if (!ok) fails++; };

  // 1) Ohne Verbindung → ehrlicher Setup-Hinweis
  await pg.goto(`http://localhost:${PORT}/react/#/council/mediastudio`, { waitUntil: "load" });
  await pg.waitForTimeout(1600);
  check(await pg.locator("text=ComfyUI ist noch nicht verbunden").isVisible(), "Setup-Hinweis ohne Verbindung");
  check(await pg.locator("text=tools/comfyui/install.sh").isVisible(), "Installer-Anleitung sichtbar");

  // 2) Sidecar verbinden (wie das Sidecars-Panel es täte) + neu laden
  await pg.evaluate((port) => {
    const db = JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}");
    db.redOs = db.redOs || {};
    db.redOs.sidecars = { comfyui: { url: `http://localhost:${port}` } };
    localStorage.setItem("meinOrganizer_v4", JSON.stringify(db));
  }, COMFY_PORT);
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(2200);
  // Landing-Tab = Übersicht (Master-Prompt „Dashboard")
  check(await pg.locator('[data-uebersicht="1"]').isVisible(), "Übersicht-Tab ist Landing");
  check(await pg.locator("text=🟢 Engine bereit").isVisible(), "Übersicht zeigt Engine bereit");

  // 3) Zum Generator, Preset wählen → Prompt-Gerüst gefüllt
  await pg.locator("button", { hasText: "🎨 Generator" }).click();
  await pg.waitForTimeout(600);
  check(await pg.locator('[data-start="1"]').isVisible(), "Generator sichtbar");
  check(await pg.locator('[data-modell="1"] option[value="mock-sd15.safetensors"]').count() === 1, "Model Manager: Checkpoints aus /object_info geladen");
  check(await pg.locator('[data-enhance="1"]').count() === 1, "KI-Prompt-Verbessern-Button verdrahtet");
  await pg.locator("button", { hasText: "👤 Portrait" }).first().click();
  const promptWert = await pg.locator("textarea").first().inputValue();
  check(promptWert.includes("portrait photo"), "Stil-Preset füllt den Prompt");

  // 4) Motiv setzen + Generieren → Job läuft komplett durch
  await pg.locator('input[placeholder*="Oldtimer"]').fill("a friendly robot");
  await pg.locator('[data-start="1"]').click();
  await pg.waitForTimeout(500);
  check(empfangen.prompts.length === 1, "POST /prompt kam an");
  const graph = empfangen.prompts[0]?.prompt ?? {};
  const nodes = Object.values(graph).map((n) => n.class_type);
  check(nodes.includes("KSampler") && nodes.includes("CheckpointLoaderSimple") && nodes.includes("SaveImage"), "Graph enthält KSampler/Checkpoint/SaveImage");
  check(JSON.stringify(graph).includes("a friendly robot"), "Motiv steht im gesendeten Prompt");
  check(graph["4"]?.inputs?.ckpt_name === "mock-sd15.safetensors", "gewähltes Modell im Graph");

  // Wechsel zur Queue passiert automatisch; Poll (1,5 s) + Bild-Abruf abwarten.
  await pg.waitForTimeout(4500);
  check(await pg.locator("text=✅ fertig").first().isVisible(), "Job im Verlauf ✅ fertig");
  const bildSrc = await pg.locator('[data-jobs] img').first().getAttribute("src").catch(() => null);
  check(!!bildSrc && bildSrc.startsWith("blob:"), "Bild aus IndexedDB (blob:) angezeigt");

  // 4b) Galerie + Favorit (Welle 2)
  await pg.locator("button", { hasText: "🖼 Galerie" }).click();
  await pg.waitForTimeout(600);
  check(await pg.locator("[data-galerie] img").first().isVisible(), "Galerie zeigt erzeugtes Bild");
  await pg.locator('[data-galerie] button[title*="Favorit"]').first().click();
  await pg.waitForTimeout(300);
  await pg.locator('[data-favfilter="1"]').click();
  await pg.waitForTimeout(300);
  check(await pg.locator("[data-galerie] img").count() >= 1, "Favoriten-Filter zeigt gemerktes Bild");
  // zurück auf „alle", dann Iteration (Welle 9): upscalen + weiterentwickeln
  await pg.locator('[data-favfilter="1"]').click();
  await pg.waitForTimeout(200);
  const vorIter = empfangen.prompts.length, vorIterUp = empfangen.uploads;
  await pg.locator('[data-galerie] button[title*="vergrößern"]').first().click();
  await pg.waitForTimeout(700);
  await pg.locator('[data-galerie] button[title*="weiterentwickeln"]').first().click();
  await pg.waitForTimeout(700);
  check(empfangen.prompts.length === vorIter + 2, `Galerie-Iteration reihte 2 Jobs ein (${empfangen.prompts.length - vorIter})`);
  check(empfangen.uploads === vorIterUp + 2, "Iteration lädt das Bild erneut hoch");
  const iterTypes = empfangen.prompts.slice(vorIter).flatMap((p) => Object.values(p.prompt).map((n) => n.class_type));
  check(iterTypes.includes("ImageUpscaleWithModel") && iterTypes.includes("VAEEncode"), "Upscale- + img2img-Graph erzeugt");

  // 4c) Variationen (Welle 2): 2 Seeds → 2 zusätzliche /prompt
  await pg.locator("button", { hasText: "🎨 Generator" }).click();
  await pg.waitForTimeout(400);
  await pg.locator("button", { hasText: "👤 Portrait" }).first().click(); // Generator remountet leer → Prompt neu füllen
  await pg.locator('input[placeholder*="Oldtimer"]').fill("a wizard");
  const vorher = empfangen.prompts.length;
  await pg.locator('[data-variationen="1"]').fill("2");
  await pg.locator('[data-start="1"]').click();
  await pg.waitForTimeout(800);
  check(empfangen.prompts.length === vorher + 2, `Variationen reihten 2 Jobs ein (${empfangen.prompts.length - vorher})`);
  const seeds = empfangen.prompts.slice(vorher).map((p) => Object.values(p.prompt).find((n) => typeof n.inputs?.seed === "number")?.inputs?.seed);
  check(seeds[0] !== seeds[1], "Variationen nutzen unterschiedliche Seeds");

  // 4c2) Wildcards (Welle 3): {a|b} wird pro Job aufgelöst
  await pg.locator("button", { hasText: "🎨 Generator" }).click(); // nach Variationen ist die Queue offen
  await pg.waitForTimeout(400);
  await pg.locator("textarea").first().fill("a {crimson|azure} sports car");
  await pg.locator('[data-variationen="1"]').fill("1");
  const vorWc = empfangen.prompts.length;
  await pg.locator('[data-start="1"]').click();
  await pg.waitForTimeout(700);
  const wcPrompt = JSON.stringify(empfangen.prompts[vorWc]?.prompt ?? {});
  check(!wcPrompt.includes("|") && /crimson|azure/.test(wcPrompt), "Wildcard {a|b} wurde zu einer Option aufgelöst");

  // 4d0) ControlNet (Welle 3): native Canny → ControlNetApplyAdvanced
  await pg.locator("button", { hasText: "🎨 Generator" }).click(); // nach Wildcard-Start ist die Queue offen
  await pg.waitForTimeout(400);
  await pg.locator("button", { hasText: "🕹 ControlNet" }).first().click();
  await pg.waitForTimeout(300);
  check(await pg.locator('[data-controlnet="1"] option[value="canny-sdxl.safetensors"]').count() === 1, "ControlNet-Modell aus /object_info geladen");
  await pg.locator('[data-quellbild="1"]').setInputFiles({ name: "src.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64") });
  await pg.locator("textarea").first().fill("a medieval castle");
  const vorCn = empfangen.prompts.length;
  await pg.locator('[data-start="1"]').click();
  await pg.waitForTimeout(900);
  check(empfangen.prompts.length === vorCn + 1, "ControlNet-Job eingereiht");
  const cnGraph = empfangen.prompts[vorCn]?.prompt ?? {};
  const cnTypes = Object.values(cnGraph).map((n) => n.class_type);
  check(cnTypes.includes("Canny") && cnTypes.includes("ControlNetApplyAdvanced"), "ControlNet-Graph hat Canny + Apply");

  // 4d1) Multi-Bild-Batch (Welle 5): 3 Quellbilder → 3 img2img-Jobs
  await pg.locator("button", { hasText: "🎨 Generator" }).click();
  await pg.waitForTimeout(400);
  await pg.locator("button", { hasText: "🖼 Bild → Bild" }).first().click();
  await pg.waitForTimeout(200);
  const einPng = { mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64") };
  await pg.locator('[data-quellbild="1"]').setInputFiles([{ name: "a.png", ...einPng }, { name: "b.png", ...einPng }, { name: "c.png", ...einPng }]);
  await pg.locator("textarea").first().fill("make it a painting");
  const vorBatch = empfangen.prompts.length;
  const vorUp = empfangen.uploads;
  await pg.locator('[data-start="1"]').click();
  await pg.waitForTimeout(1400);
  check(empfangen.prompts.length === vorBatch + 3, `Multi-Batch reihte 3 Jobs ein (${empfangen.prompts.length - vorBatch})`);
  check(empfangen.uploads === vorUp + 3, "3 Quellbilder hochgeladen");

  // 4d2) Inpaint-Maskeneditor (Welle 7): Bild → Maske malen → Inpaint-Job
  await pg.locator("button", { hasText: "🎨 Generator" }).click();
  await pg.waitForTimeout(400);
  await pg.locator("button", { hasText: "🩹 Inpainting" }).first().click();
  await pg.waitForTimeout(200);
  // Ein 8x8-PNG als Quellbild, damit der Editor eine echte Fläche hat.
  const png8 = "iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAEklEQVR42mNk+M9Qz0BkYBxVSFwFAKO5A/9lJ4W6AAAAAElFTkSuQmCC";
  await pg.locator('[data-quellbild="1"]').setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: Buffer.from(png8, "base64") });
  await pg.waitForTimeout(600);
  check(await pg.locator('[data-maskeneditor="1"]').isVisible(), "Maskeneditor erscheint bei Inpaint");
  // Maske programmatisch malen (Pointer-Events auf den Canvas).
  const cv = pg.locator('[data-maskeneditor="1"] canvas');
  const box = await cv.boundingBox();
  await pg.mouse.move(box.x + box.width * 0.4, box.y + box.height * 0.4);
  await pg.mouse.down();
  await pg.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.6, { steps: 4 });
  await pg.mouse.up();
  await pg.waitForTimeout(300);
  await pg.locator("textarea").first().fill("a golden crown");
  const vorInp = empfangen.prompts.length;
  const vorInpUp = empfangen.uploads;
  await pg.locator('[data-start="1"]').click();
  await pg.waitForTimeout(1000);
  check(empfangen.prompts.length === vorInp + 1, "Inpaint-Job eingereiht");
  check(empfangen.uploads === vorInpUp + 1, "Maske (RGBA) hochgeladen");
  const inpTypes = Object.values(empfangen.prompts[vorInp]?.prompt ?? {}).map((n) => n.class_type);
  check(inpTypes.includes("VAEEncodeForInpaint"), "Inpaint-Graph nutzt VAEEncodeForInpaint");

  // 4d) Retry: fehlgeschlagenen Job seeden → Wiederholen reiht neu ein
  await pg.evaluate(() => {
    const db = JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}");
    db.redOs.mediaStudio.jobs.unshift({ id: "fail-1", zeit: new Date().toISOString(), status: "fehler", engine: "comfyui", workflow: "txt2img", prompt: "broken job", seed: 5, steps: 20, cfg: 6, breite: 512, hoehe: 512, modell: "mock-sd15.safetensors", fehler: "Testfehler" });
    localStorage.setItem("meinOrganizer_v4", JSON.stringify(db));
  });
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(1800);
  await pg.locator("button", { hasText: "📋 Warteschlange & Verlauf" }).click();
  await pg.waitForTimeout(400);
  const vorRetry = empfangen.prompts.length;
  check(await pg.locator('[data-retry="1"]').first().isVisible(), "Wiederholen-Button bei Fehler-Job");
  await pg.locator('[data-retry="1"]').first().click();
  await pg.waitForTimeout(800);
  check(empfangen.prompts.length === vorRetry + 1, "Wiederholen reiht den Job neu ein");

  // 4f) Storyboard-Batch (Welle 4): 3 Zeilen → 3 Jobs mit verschiedenen Prompts
  await pg.locator("button", { hasText: "🎬 Storyboard" }).click();
  await pg.waitForTimeout(500);
  await pg.locator('[data-scenes="1"]').fill("a hero overlooks a ruined city\nclose up of determined eyes\nwide landscape at sunrise");
  const vorSb = empfangen.prompts.length;
  await pg.locator('[data-batchstart="1"]').click();
  await pg.waitForTimeout(1200);
  check(empfangen.prompts.length === vorSb + 3, `Storyboard reihte 3 Szenen ein (${empfangen.prompts.length - vorSb})`);
  const sbPrompts = empfangen.prompts.slice(vorSb).map((p) => JSON.stringify(p.prompt));
  check(sbPrompts.some((x) => x.includes("ruined city")) && sbPrompts.some((x) => x.includes("sunrise")), "Storyboard-Zeilen wurden zu eigenen Prompts");

  // 4g) „Alle abbrechen" (Welle 8): hängenden Job seeden → Queue-Delete + Interrupt
  await pg.evaluate(() => {
    const db = JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}");
    db.redOs.mediaStudio.jobs.unshift({ id: "stuck-job", zeit: new Date().toISOString(), status: "wartet", engine: "comfyui", workflow: "txt2img", prompt: "stuck", seed: 1, steps: 20, cfg: 6, breite: 512, hoehe: 512 });
    localStorage.setItem("meinOrganizer_v4", JSON.stringify(db));
  });
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(2000);
  await pg.locator("button", { hasText: "📋 Warteschlange & Verlauf" }).click();
  await pg.waitForTimeout(500);
  const vorInt = empfangen.interrupt;
  check(await pg.locator('[data-cancelall="1"]').isVisible(), "Alle-abbrechen-Button bei offenen Jobs");
  await pg.locator('[data-cancelall="1"]').click();
  await pg.waitForTimeout(600);
  check(empfangen.interrupt > vorInt, "Alle abbrechen ruft /interrupt");
  check(await pg.locator("text=🛑 abgebrochen").first().isVisible(), "Job als abgebrochen markiert");

  // 5) System-Tab: GPU/Version aus /system_stats
  await pg.locator("button", { hasText: "🖥 Modelle & GPU" }).click();
  await pg.waitForTimeout(1200);
  check(await pg.locator("text=Mock RTX").isVisible(), "GPU-Monitor zeigt Gerät");
  check(await pg.locator("text=0.3.99-mock").isVisible(), "Engine-Version sichtbar");
  const vorFree = empfangen.free;
  await pg.locator('[data-free="1"]').click();
  await pg.waitForTimeout(500);
  check(empfangen.free === vorFree + 1, "VRAM freigeben ruft /free");

  // 6) Prompts & Workflows: speichern + Import-Validierung
  await pg.locator("button", { hasText: "📚 Prompts & Workflows" }).click();
  await pg.locator('input[placeholder="Name"]').first().fill("Testprompt");
  await pg.locator('input[placeholder="Prompt"]').fill("epic castle at night");
  await pg.locator("button", { hasText: "＋ Speichern" }).click();
  await pg.waitForTimeout(300);
  check(await pg.locator("text=epic castle at night").isVisible(), "Prompt-Bibliothek speichert");
  await pg.locator('[data-wfjson="1"]').fill('{"nodes":[],"links":[]}');
  await pg.locator('[data-wfimport="1"]').click();
  check(await pg.locator("text=Kein gültiges ComfyUI-API-Format").isVisible(), "Workflow-Import weist UI-Format ab");
  await pg.locator('[data-wfjson="1"]').fill('{"3":{"class_type":"KSampler","inputs":{"seed":1}},"9":{"class_type":"SaveImage","inputs":{}}}');
  await pg.locator('[data-wfimport="1"]').click();
  await pg.waitForTimeout(300);
  check(await pg.locator("button", { hasText: "▶ Starten" }).first().isVisible(), "Eigener Workflow importiert");

  // 6a2) PNG-Workflow-Import (Welle 8): Workflow aus eingebettetem tEXt lesen
  const pngMitWf = (() => {
    const enc = (s) => [...s].map((c) => c.charCodeAt(0));
    const textChunk = (key, val) => {
      const daten = [...enc(key), 0, ...enc(val)];
      const len = daten.length;
      return [(len >>> 24) & 255, (len >>> 16) & 255, (len >>> 8) & 255, len & 255, 0x74, 0x45, 0x58, 0x74, ...daten, 0, 0, 0, 0];
    };
    const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    const iend = [0, 0, 0, 0, 0x49, 0x45, 0x4e, 0x44, 0, 0, 0, 0];
    return Buffer.from([...sig, ...textChunk("prompt", '{"3":{"class_type":"KSampler","inputs":{"seed":1}},"9":{"class_type":"SaveImage","inputs":{}}}'), ...iend]);
  })();
  await pg.locator('[data-pngimport="1"]').setInputFiles({ name: "gen.png", mimeType: "image/png", buffer: pngMitWf });
  await pg.waitForTimeout(400);
  check((await pg.locator("button", { hasText: "▶ Starten" }).count()) >= 2, "Workflow aus PNG-Metadaten importiert");

  // 6b) Config-Export/Import (Welle 6)
  check(await pg.locator('[data-cfgexport="1"]').isVisible(), "Config-Export-Button verdrahtet");
  await pg.locator('[data-cfgimport="1"]').setInputFiles({
    name: "cfg.json", mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ typ: "red-media-studio", version: 1, prompts: [{ id: "imp1", name: "Importiert", prompt: "neon cyberpunk alley at night" }], eigeneWorkflows: [] })),
  });
  await pg.waitForTimeout(400);
  check(await pg.locator("text=neon cyberpunk alley at night").isVisible(), "Config-Import übernimmt Prompt");

  // 7) Persistenz: Reload → Job-Verlauf bleibt (Metadaten in redOs.mediaStudio)
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(1800);
  await pg.locator("button", { hasText: "📋 Warteschlange & Verlauf" }).click();
  await pg.waitForTimeout(400);
  check(await pg.locator("text=✅ fertig").first().isVisible(), "Verlauf überlebt Reload");

  check(fehler.length === 0, `keine JS-Exceptions (${fehler.length}${fehler.length ? ": " + fehler[0] : ""})`);

  await browser.close();
  srv.close(); mock.close();
  console.log(fails ? `\n❌ ${fails} Checks rot` : "\n🎬 Team Comfy E2E: alles grün");
  process.exit(fails ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(1); });
