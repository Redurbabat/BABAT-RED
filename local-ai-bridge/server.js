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
const express = require("express");

/* --- winziger .env-Loader (ohne Zusatz-Abhängigkeit) --- */
(() => {
  const envPath = path.join(__dirname, ".env");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (m && process.env[m[1]] === undefined) {
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
})();

const PORT = parseInt(process.env.PORT || "8787", 10);
const OLLAMA_URL = (process.env.OLLAMA_URL || "http://localhost:11434").replace(/\/$/, "");
const SECRET = process.env.RED_BRIDGE_SECRET || "";
const ALLOWED = (process.env.ALLOWED_ORIGIN || "https://babat-red.vercel.app,http://localhost:5173")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const app = express();
app.use(express.json({ limit: "4mb" }));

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

app.listen(PORT, () => {
  console.log(`🌉 RED Local AI Bridge läuft auf http://localhost:${PORT}`);
  console.log(`   → leitet weiter an Ollama: ${OLLAMA_URL}`);
  console.log(`   → erlaubte Webseiten: ${ALLOWED.join(", ") || "(keine)"}`);
  console.log(`   → Secret ${SECRET ? "aktiv" : "NICHT gesetzt (offen!)"}`);
});
