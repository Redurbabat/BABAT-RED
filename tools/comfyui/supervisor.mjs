#!/usr/bin/env node
/* ============================================================
 * 🎬 RED ComfyUI-Supervisor (Team Comfy) — Startup/Watchdog/Logs.
 * Startet ComfyUI aus der venv, überwacht per Health-Check
 * (/system_stats), startet bei Absturz automatisch neu (Backoff),
 * schreibt Logs nach <ziel>/red-logs/ und setzt den CORS-Header,
 * damit BABAT RED im Browser andocken darf.
 *
 *   node tools/comfyui/supervisor.mjs [zielordner] [--port 8188] [--origin URL]
 *
 * Standard-Ziel: ~/RED-ComfyUI (vom install.sh/ps1 angelegt).
 * --origin schränkt CORS auf deine RED-URL ein (Standard: *
 * = nur auf 127.0.0.1 gebunden, daher lokal vertretbar).
 * Stoppen: Ctrl+C (beendet auch ComfyUI sauber).
 * ============================================================ */
import { spawn } from "node:child_process";
import { createWriteStream, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";

const args = process.argv.slice(2);
const ZIEL = args.find((a) => !a.startsWith("--")) || join(homedir(), "RED-ComfyUI");
const PORT = Number(args[args.indexOf("--port") + 1]) || 8188;
const ORIGIN = args.includes("--origin") ? args[args.indexOf("--origin") + 1] : "*";

const PY = process.platform === "win32" ? join(ZIEL, "venv", "Scripts", "python.exe") : join(ZIEL, "venv", "bin", "python");
if (!existsSync(join(ZIEL, "main.py")) || !existsSync(PY)) {
  console.error(`[RED] ComfyUI/venv nicht gefunden in ${ZIEL} — erst installieren: bash tools/comfyui/install.sh`);
  process.exit(2);
}

const LOG_DIR = join(ZIEL, "red-logs");
mkdirSync(LOG_DIR, { recursive: true });

let kind = null;
let beenden = false;
let neustarts = 0;
let letzterStart = 0;

function log(t) {
  console.log(`[RED ${new Date().toLocaleTimeString("de-CH")}] ${t}`);
}

function starte() {
  letzterStart = Date.now();
  const logDatei = join(LOG_DIR, `comfyui-${new Date().toISOString().slice(0, 10)}.log`);
  const strom = createWriteStream(logDatei, { flags: "a" });
  strom.write(`\n===== Start ${new Date().toISOString()} (Neustart #${neustarts}) =====\n`);

  kind = spawn(PY, ["main.py", "--listen", "127.0.0.1", "--port", String(PORT), "--enable-cors-header", ORIGIN], {
    cwd: ZIEL,
    stdio: ["ignore", "pipe", "pipe"],
  });
  kind.stdout.pipe(strom, { end: false });
  kind.stderr.pipe(strom, { end: false });
  log(`ComfyUI gestartet (PID ${kind.pid}) → http://127.0.0.1:${PORT} · Log: ${logDatei}`);

  kind.on("exit", (code) => {
    strom.write(`===== Exit code=${code} ${new Date().toISOString()} =====\n`);
    if (beenden) return;
    neustarts++;
    // Backoff: schnelle Crash-Loops bremsen (5s → 10s → … max 60s).
    const lief = Date.now() - letzterStart;
    const pause = lief > 120_000 ? 3_000 : Math.min(60_000, 5_000 * neustarts);
    log(`⚠️ ComfyUI beendet (code ${code}) — Neustart in ${Math.round(pause / 1000)}s…`);
    setTimeout(starte, pause);
  });
}

async function health() {
  try {
    const res = await fetch(`http://127.0.0.1:${PORT}/system_stats`, { signal: AbortSignal.timeout(4000) });
    return res.ok;
  } catch {
    return false;
  }
}

let fehlschlaege = 0;
setInterval(async () => {
  if (beenden || !kind || kind.exitCode !== null) return;
  if (Date.now() - letzterStart < 90_000) return; // Boot-Phase (Modelle laden) nicht anfassen
  if (await health()) {
    if (fehlschlaege > 0) log("✅ Health wieder ok.");
    fehlschlaege = 0;
    return;
  }
  fehlschlaege++;
  log(`⚠️ Health-Check fehlgeschlagen (${fehlschlaege}/3).`);
  if (fehlschlaege >= 3) {
    log("🔁 Prozess hängt — erzwinge Neustart.");
    fehlschlaege = 0;
    kind.kill("SIGKILL");
  }
}, 10_000);

for (const sig of ["SIGINT", "SIGTERM"]) {
  process.on(sig, () => {
    beenden = true;
    log("Beende ComfyUI…");
    kind?.kill("SIGTERM");
    setTimeout(() => process.exit(0), 3000);
  });
}

starte();
