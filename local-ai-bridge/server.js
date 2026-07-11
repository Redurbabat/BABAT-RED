/* ============================================================
 * RED Local AI Bridge
 * ------------------------------------------------------------
 * Kleiner lokaler Server, damit die RED-Webseite (Vercel, HTTPS)
 * mit deinem lokalen Ollama sprechen kann — über eine kontrollierte
 * Brücke mit CORS-Schutz und einem geheimen Zugangswort.
 *
 * Die Bridge SPIEGELT die Ollama-Endpunkte (/api/chat, /api/tags),
 * damit RED sie mit dem bestehenden "Lokal (Ollama)"-Provider nutzen
 * kann — einfach die Server-Adresse auf die Bridge zeigen.
 *
 * Läuft komplett lokal. Kein API-Key für Ollama nötig.
 * Benötigt Node.js 18+ (globales fetch) und express.
 * ============================================================ */

const fs = require("node:fs");
const path = require("node:path");
const { Readable } = require("node:stream");
const { execFile } = require("node:child_process");
const express = require("express");

/* --- winziger .env-Loader (ohne Zusatz-Abhängigkeit) --- */
(() => {
  const envPath = path.join(__dirname, ".env");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const m = trimmed.match(/^([A-Z0-9_]+)=(.*)$/i);
    if (m) {
      const key = m[1].toUpperCase();
      const value = m[2].trim().replace(/^['\"]|['\"]$/g, "");
      if (process.env[key] === undefined) {
        process.env[key] = value;
      }
    }
  }
})();

const PORT = parseInt(process.env.PORT || "8787", 10);
const OLLAMA_URL = (process.env.OLLAMA_URL || "http://localhost:11434").replace(/\/$/, "");
const SECRET = (process.env.RED_BRIDGE_SECRET || "redbridge123").trim();
if (SECRET) process.env.RED_BRIDGE_SECRET = SECRET;
const ALLOWED = (process.env.ALLOWED_ORIGIN || "https://babat-red.vercel.app,http://localhost:5173")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const app = express();
app.use(express.json({ limit: "4mb" }));
app.use((err, _req, res, next) => {
  if (err && err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Ungültiges JSON-Body." });
  }
  next(err);
});

/* --- CORS: nur erlaubte Webseiten dürfen die Bridge nutzen --- */
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && (ALLOWED.includes("*") || ALLOWED.includes(origin))) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, x-red-secret");
  // Chrome „Private Network Access": öffentliche Seite → localhost erlauben
  res.setHeader("Access-Control-Allow-Private-Network", "true");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

/* --- Secret-Prüfung für die API-Endpunkte --- */
function requireSecret(req, res, next) {
  if (SECRET && req.headers["x-red-secret"] !== SECRET) {
    return res.status(401).json({ error: "Ungültiges oder fehlendes Secret." });
  }
  next();
}

/* --- Gesundheitscheck (ohne Secret, praktisch zum Testen) --- */
app.get("/health", (_req, res) => {
  res.json({ ok: true, bridge: "red-local-ai", ollama: OLLAMA_URL, secretRequired: !!SECRET });
});

/* --- Modell-Liste: leitet an Ollama /api/tags weiter --- */
app.get("/api/tags", requireSecret, async (_req, res) => {
  try {
    const upstream = await fetch(`${OLLAMA_URL}/api/tags`);
    const text = await upstream.text();
    res.status(upstream.status).type("application/json").send(text);
  } catch {
    res.status(502).json({ error: "Ollama nicht erreichbar. Läuft `ollama serve`?" });
  }
});

/* --- Chat: leitet an Ollama /api/chat weiter (auch streamend) ---
 * Body wie bei Ollama: { model, messages, stream }.
 * Modell-Auswahl (z.B. "qwen3:8b") kommt aus dem Body. */
app.post("/api/chat", requireSecret, async (req, res) => {
  const body = req.body || {};
  if (!body.model || !Array.isArray(body.messages)) {
    return res.status(400).json({ error: "Body braucht { model, messages }." });
  }
  let upstream;
  try {
    upstream = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    return res.status(502).json({ error: "Ollama nicht erreichbar. Läuft `ollama serve`?" });
  }
  res.status(upstream.status);
  res.setHeader("Content-Type", upstream.headers.get("content-type") || "application/json");
  if (upstream.body) {
    // NDJSON-Stream 1:1 an den Browser durchreichen
    Readable.fromWeb(upstream.body).pipe(res);
  } else {
    res.end();
  }
});

/* ============================================================
 * 🐳 ADMIN: Docker-Sidecars installieren/steuern
 * ------------------------------------------------------------
 * RED (Browser) kann keine Shell ausführen. Diese Endpunkte führen
 * NUR fest vordefinierte `docker`-Befehle aus — der Browser schickt
 * ausschließlich { id, aktion }, NIE rohe Kommandos. Kein User-Input
 * wird je in eine Shell interpoliert (execFile, kein shell:true).
 *
 * Harte Schutzschichten (alle /admin/*):
 *  - Localhost-Guard: nur 127.0.0.1 / ::1 dürfen zugreifen (sonst 403).
 *  - Secret-Pflicht: RED_BRIDGE_SECRET MUSS gesetzt sein UND passen
 *    (härter als die KI-Routen; ohne Secret ist Admin komplett aus).
 *  - Feste Kommando-Map SIDECAR_CMDS: unbekannte id → 400.
 *  - Timeouts pro Kommando; keine Secrets in Logs.
 * ============================================================ */

/* Feste, sichere Befehls-Map. Schlüssel = RED-Sidecar-id.
 * `run` ist die vollständige, konstante Argumentliste für `docker run`.
 * Nur diese vier Dienste laufen automatisch; alles andere = manual-required. */
const SIDECAR_CMDS = {
  crawl4ai: {
    container: "crawl4ai",
    port: 11235,
    run: ["run", "-d", "--name", "crawl4ai", "-p", "11235:11235", "unclecode/crawl4ai:latest"],
  },
  stirling: {
    container: "stirling-pdf",
    port: 8080,
    run: ["run", "-d", "--name", "stirling-pdf", "-p", "8080:8080", "stirlingtools/stirling-pdf:latest"],
  },
  openwebui: {
    container: "open-webui",
    port: 3000,
    run: ["run", "-d", "--name", "open-webui", "-p", "3000:8080", "ghcr.io/open-webui/open-webui:main"],
  },
  langflow: {
    container: "langflow",
    port: 7860,
    run: ["run", "-d", "--name", "langflow", "-p", "7860:7860", "-e", "LANGFLOW_SUPERUSER_USERNAME=langflow", "-e", "LANGFLOW_SUPERUSER_PASSWORD=redlangflow123", "-e", "LANGFLOW_HOST=0.0.0.0", "langflowai/langflow:latest"],
  },
};

/* Dienste, die RED bewusst NICHT automatisch installiert (zu komplex / Compose /
 * eigenes Setup). Werden ehrlich als manual-required gemeldet. */
const MANUAL_SIDECARS = ["browseruse", "coolify", "openhands", "dify", "supabase", "maxun", "odysseus"];

const CMD_TIMEOUT = 20000;   // normale docker-Aktionen
const PULL_TIMEOUT = 600000; // `docker run` zieht ggf. ein Image (bis 10 min)

/** Ein festes docker-Kommando ausführen (execFile — keine Shell, kein Injection-Risiko). */
function docker(args, timeoutMs) {
  return new Promise((resolve) => {
    execFile("docker", args, { timeout: timeoutMs || CMD_TIMEOUT, maxBuffer: 4 * 1024 * 1024 }, (err, stdout, stderr) => {
      resolve({
        code: err && typeof err.code === "number" ? err.code : err ? 1 : 0,
        stdout: (stdout || "").toString(),
        stderr: (stderr || "").toString(),
        timedOut: !!(err && err.killed),
        missing: !!(err && err.code === "ENOENT"),
      });
    });
  });
}

/** Localhost-Guard: Admin nie aus dem Netz. */
function localhostOnly(req, res, next) {
  const ip = (req.socket && req.socket.remoteAddress) || "";
  const ok = ip === "127.0.0.1" || ip === "::1" || ip === "::ffff:127.0.0.1";
  if (!ok) return res.status(403).json({ error: "Admin nur von localhost erlaubt." });
  next();
}

/** Admin-Secret-Pflicht: RED_BRIDGE_SECRET MUSS gesetzt sein und passen. */
function requireAdmin(req, res, next) {
  if (!SECRET) {
    return res.status(403).json({ error: "Admin deaktiviert: setze RED_BRIDGE_SECRET in der .env, um Docker-Steuerung freizuschalten." });
  }
  if (req.headers["x-red-secret"] !== SECRET) {
    return res.status(403).json({ error: "Ungültiges oder fehlendes Admin-Secret." });
  }
  next();
}

const adminGuard = [localhostOnly, requireAdmin];

/* --- Docker-Diagnose: ist Docker installiert & läuft der Daemon? --- */
app.get("/admin/docker", adminGuard, async (_req, res) => {
  const version = await docker(["--version"], 8000);
  if (version.missing) {
    return res.json({
      zustand: "docker-fehlt",
      hinweis: "Docker wurde nicht gefunden. Installiere Docker Desktop (docker.com/products/docker-desktop) und aktiviere WSL2 (`wsl --install` in PowerShell als Admin), dann PC neu starten.",
    });
  }
  const ps = await docker(["ps"], 8000);
  if (ps.code !== 0) {
    const txt = (ps.stderr || "").toLowerCase();
    const wsl = txt.includes("wsl");
    return res.json({
      zustand: wsl ? "wsl-fehlt" : "docker-daemon-aus",
      version: version.stdout.trim(),
      hinweis: wsl
        ? "WSL2 fehlt oder ist nicht aktiv. In PowerShell (Admin): `wsl --install`, dann Windows neu starten und Docker Desktop öffnen."
        : "Docker ist installiert, aber der Daemon läuft nicht. Starte Docker Desktop und warte, bis der Wal grün ist.",
    });
  }
  res.json({ zustand: "ok", version: version.stdout.trim() });
});

/* --- Status ALLER bekannten Container (auto + manual) --- */
app.get("/admin/sidecars/status", adminGuard, async (_req, res) => {
  const dv = await docker(["--version"], 8000);
  if (dv.missing) return res.json({ dockerFehlt: true, dienste: {} });
  const dienste = {};
  for (const [id, c] of Object.entries(SIDECAR_CMDS)) {
    // State + Health je Container (leer = nicht vorhanden)
    const r = await docker(["ps", "-a", "--filter", `name=^/${c.container}$`, "--format", "{{.State}}|{{.Status}}|{{.Ports}}"], 8000);
    const line = r.stdout.trim();
    if (!line) { dienste[id] = { vorhanden: false, laeuft: false }; continue; }
    const [state, statusText, ports] = line.split("|");
    const running = state === "running";
    dienste[id] = {
      vorhanden: true,
      laeuft: running,
      state,
      statusText: (statusText || "").trim(),
      ports: (ports || "").trim(),
      port: c.port,
    };
  }
  for (const id of MANUAL_SIDECARS) dienste[id] = { manuell: true };
  res.json({ dockerFehlt: false, dienste });
});

/* --- Logs eines Containers (letzte N Zeilen) --- */
app.get("/admin/sidecars/logs", adminGuard, async (req, res) => {
  const id = String(req.query.id || "");
  const c = SIDECAR_CMDS[id];
  if (!c) return res.status(400).json({ error: `Unbekannter oder manueller Dienst: ${id}` });
  const tail = Math.min(Math.max(parseInt(String(req.query.tail || "80"), 10) || 80, 1), 500);
  const r = await docker(["logs", "--tail", String(tail), c.container], 10000);
  if (r.missing) return res.status(200).json({ ok: false, hinweis: "Docker nicht gefunden." });
  res.json({ ok: r.code === 0, logs: (r.stdout + (r.stderr ? "\n" + r.stderr : "")).slice(-20000) });
});

/* --- Aktionen: install | start | stop | restart --- */
app.post("/admin/sidecars/:aktion", adminGuard, async (req, res) => {
  const aktion = req.params.aktion;
  if (!["install", "start", "stop", "restart"].includes(aktion)) {
    return res.status(400).json({ error: `Unbekannte Aktion: ${aktion}` });
  }
  const id = (req.body && req.body.id) || "";
  if (MANUAL_SIDECARS.includes(id)) {
    return res.status(200).json({ ok: false, manuell: true, id, aktion, hinweis: `${id} muss manuell eingerichtet werden (Compose/Skript). Siehe Anleitung im RED-Sidecars-Panel.` });
  }
  const c = SIDECAR_CMDS[id];
  if (!c) return res.status(400).json({ error: `Unbekannter Dienst: ${id}` });

  // Vorab: Docker vorhanden?
  const dv = await docker(["--version"], 8000);
  if (dv.missing) return res.status(200).json({ ok: false, id, aktion, hinweis: "Docker nicht gefunden — bitte Docker Desktop installieren & starten." });

  const schritte = [];
  const lauf = async (args, timeoutMs, ignoreError) => {
    const r = await docker(args, timeoutMs);
    schritte.push({ cmd: ["docker", ...args].join(" "), code: r.code, out: (r.stdout || "").slice(0, 2000), err: (r.stderr || "").slice(0, 2000) });
    return ignoreError ? true : r.code === 0;
  };

  try {
    if (aktion === "install") {
      await lauf(["rm", "-f", c.container], CMD_TIMEOUT, true); // alten Container entfernen (Fehler egal)
      const ok = await lauf(c.run, PULL_TIMEOUT, false);        // zieht Image bei Bedarf + startet
      return res.json({ ok, id, aktion, port: c.port, schritte });
    }
    if (aktion === "start")   return res.json({ ok: await lauf(["start", c.container], CMD_TIMEOUT), id, aktion, schritte });
    if (aktion === "stop")    return res.json({ ok: await lauf(["stop", c.container], CMD_TIMEOUT), id, aktion, schritte });
    if (aktion === "restart") return res.json({ ok: await lauf(["restart", c.container], CMD_TIMEOUT), id, aktion, schritte });
  } catch (e) {
    return res.status(500).json({ ok: false, id, aktion, error: "Interner Fehler bei der Docker-Steuerung.", schritte });
  }
});

app.listen(PORT, () => {
  console.log(`🌉 RED Local AI Bridge läuft auf http://localhost:${PORT}`);
  console.log(`   → leitet weiter an Ollama: ${OLLAMA_URL}`);
  console.log(`   → erlaubte Webseiten: ${ALLOWED.join(", ") || "(keine)"}`);
  console.log(`   → Secret ${SECRET ? "aktiv" : "NICHT gesetzt (offen!)"}`);
  console.log(`   → Docker-Admin ${SECRET ? "aktiv (localhost + Secret)" : "AUS (kein RED_BRIDGE_SECRET)"}`);
});
