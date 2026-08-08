import type { DB } from "../../../../database/schema";
import { ros, leseRedOs } from "../../../brain/wissen/services/WissenService";

/* ============================================================
 * 🔌 RED Sidecar-Gateway — aus der Tiefenrecherche (17 S.): RED bleibt Browser-UI
 * + persönliche Logik; schwere Fremdprojekte laufen als ISOLIERTE Sidecars, die
 * der Nutzer SELBST hostet. RED „betreibt" nichts — es dockt nur an konfigurierte
 * Endpunkte an (Muster wie Ollama-Bridge / Anthropic-Adapter). Ein einheitliches
 * Gateway mit Healthcheck, Audit-Log, Token und Kill-Switch je Dienst.
 * Configs (URL/Token) leben unter redOs → Datenpaket-tabu.
 * ============================================================ */

export interface SidecarConfig {
  url?: string;
  token?: string;
  enabled?: boolean;
}
export interface SidecarsState {
  dienste: Record<string, SidecarConfig>;
  log: { zeit: string; id: string; ms: number; ok: boolean; note?: string }[];
}

/** Der zentrale Adapter-Vertrag aus dem Report (`red/services/sidecars/types.ts`). */
export interface RedSidecar<TReq, TRes> {
  id: string;
  health(): Promise<boolean>;
  execute(input: TReq): Promise<TRes>;
}

export type SidecarKind = "engine" | "platform";

export interface SidecarInfo {
  id: string;
  name: string;
  emoji: string;
  kind: SidecarKind;          // engine = direkt integriert; platform = nur andocken
  rolle: string;              // Best-Fit in RED
  standardUrl: string;
  healthPfad: string;         // Pfad für den Health-Check
  repo: string;
  lizenz: string;
  setup: string;              // Kurz-Migrationsbefehl aus dem Report
  warnung?: string;           // Lizenz-/Branding-Hinweis
}

/* Katalog der 10 analysierten Projekte (Reihenfolge = Report-Priorität). */
export const SIDECARS: SidecarInfo[] = [
  { id: "crawl4ai", name: "Crawl4AI", emoji: "🕸", kind: "engine", rolle: "RED Research — Web→Markdown (clean ingest)", standardUrl: "http://localhost:11235", healthPfad: "/health", repo: "unclecode/crawl4ai", lizenz: "Apache-2.0", setup: "pip install -U crawl4ai && crawl4ai-setup   # oder Docker (nur aktuelle Version, Auth an!)" },
  { id: "stirling", name: "Stirling-PDF", emoji: "📄", kind: "engine", rolle: "RED Docs — Merge/Split/OCR/Konvertieren", standardUrl: "http://localhost:8080", healthPfad: "/api/v1/info/status", repo: "Stirling-Tools/stirling-pdf", lizenz: "MIT", setup: "docker run -d -p 8080:8080 stirlingtools/stirling-pdf:latest" },
  { id: "whisper", name: "Whisper ASR", emoji: "🎙", kind: "engine", rolle: "RED Audio→Notiz — Sprache→Text (lokal, privat)", standardUrl: "http://localhost:9000", healthPfad: "/docs", repo: "ahmetoner/whisper-asr-webservice", lizenz: "MIT", setup: "docker run -d -p 9000:9000 -e ASR_MODEL=small onerahmet/openai-whisper-asr-webservice:latest" },
  { id: "comfyui", name: "ComfyUI", emoji: "🎬", kind: "engine", rolle: "RED Media Studio — Bild-/Medien-Generierung (lokal, GPU)", standardUrl: "http://127.0.0.1:8188", healthPfad: "/system_stats", repo: "comfyanonymous/ComfyUI", lizenz: "GPL-3.0", setup: "bash tools/comfyui/install.sh && node tools/comfyui/supervisor.mjs   # Installer + Watchdog liegen im Repo", warnung: "GPL-3.0 — als eigener Dienst betreiben, KEINEN Code kopieren. Start braucht --enable-cors-header (macht der Supervisor automatisch), sonst blockt der Browser." },
  { id: "browseruse", name: "Browser Use", emoji: "🌐", kind: "engine", rolle: "RED Browser — Web-Aktions-Agent", standardUrl: "http://localhost:8000", healthPfad: "/health", repo: "browser-use/browser-use", lizenz: "MIT", setup: "uv add browser-use   # als Worker-Service; ANONYMIZED_TELEMETRY=false" },
  { id: "openwebui", name: "Open WebUI", emoji: "🧠", kind: "platform", rolle: "RED AI Backbone (OpenAI-kompatibel → RED AI Provider)", standardUrl: "http://localhost:3000", healthPfad: "/health", repo: "open-webui/open-webui", lizenz: "Open-WebUI-Lizenz (Branding-Pflicht)", setup: "docker run -d -p 3000:8080 --name open-webui ghcr.io/open-webui/open-webui:main", warnung: "Branding-Pflicht für Teile des Codes — nur andocken, NICHT 1:1 rebranden." },
  { id: "langflow", name: "Langflow", emoji: "🔗", kind: "platform", rolle: "RED Workflow — visuelle Pipeline-Werkstatt", standardUrl: "http://localhost:7860", healthPfad: "/health", repo: "langflow-ai/langflow", lizenz: "MIT", setup: "make init && make backend && make frontend" },
  { id: "coolify", name: "Coolify", emoji: "🚀", kind: "platform", rolle: "RED Deploy / RED Ops — Admin-Plane", standardUrl: "http://localhost:8000", healthPfad: "/api/health", repo: "coollabsio/coolify", lizenz: "Apache-2.0", setup: "curl -fsSL https://cdn.coollabs.io/coolify/install.sh | bash" },
  { id: "openhands", name: "OpenHands", emoji: "🛠", kind: "platform", rolle: "RED Developer / RED Lab (geschützte Sandbox)", standardUrl: "http://localhost:3000", healthPfad: "/health", repo: "OpenHands/OpenHands", lizenz: "MIT (außer enterprise/)", setup: "npm install -g @openhands/agent-canvas && agent-canvas --backend-only   # nur Docker/Remote-Sandbox als Standard" },
  { id: "dify", name: "Dify", emoji: "⚙️", kind: "platform", rolle: "RED Workflow / RED AI Apps (nur bei Bedarf)", standardUrl: "http://localhost:5001", healthPfad: "/health", repo: "langgenius/dify", lizenz: "Dify OSS License (Zusatzbedingungen)", setup: "git clone https://github.com/langgenius/dify && cd dify/docker && cp .env.example .env && docker compose up -d", warnung: "Zusatzbedingungen zu Multi-Tenant & Frontend-Branding — nie blind rebranden." },
  { id: "supabase", name: "Supabase", emoji: "🗄", kind: "platform", rolle: "RED Auth/Sync/Realtime (NUR Sync-Layer, nicht kanonische Basis)", standardUrl: "http://localhost:54321", healthPfad: "/rest/v1/", repo: "supabase/supabase", lizenz: "Apache-2.0", setup: "git clone https://github.com/supabase/supabase && cd supabase/docker && cp .env.example .env && docker compose up -d", warnung: "Default-Config ist NICHT produktionssicher — nie Default-Secrets deployen; nur Sync/Collab, nicht die Wissensbasis." },
  { id: "maxun", name: "Maxun", emoji: "🔎", kind: "platform", rolle: "RED Data Ingest — strukturierte Extraktion (Robots)", standardUrl: "http://localhost:8080", healthPfad: "/api/health", repo: "getmaxun/maxun", lizenz: "AGPL-3.0", setup: "Docker/Self-Host laut Doku; danach RED ruft Robot-Runs via API/SDK", warnung: "AGPL-3.0 — bei modifiziertem Netzwerkdienst greifen Quellcode-Pflichten. NUR sauber getrennt andocken, KEINEN Code kopieren." },
  { id: "odysseus", name: "Odysseus", emoji: "🧭", kind: "platform", rolle: "RED Research/Models/Memory — Deep-Research-Loop, Modell-Empfehlung, Vektor-Suche (selbst gehostet)", standardUrl: "http://localhost:8600", healthPfad: "/health", repo: "pewdiepie-archdaemon/odysseus", lizenz: "AGPL-3.0", setup: "Selbst hosten (FastAPI/Docker) laut Doku; RED dockt NUR an /research, /models, /memory an — keine Shell/Datei-API.", warnung: "AGPL-3.0 — als separater Dienst betreiben, KEINEN Code ins Repo kopieren. Nur Admin-Konsole für dich selbst, nicht öffentlich exponieren." },
];

export function sidecarInfo(id: string): SidecarInfo | undefined {
  return SIDECARS.find((s) => s.id === id);
}

/* ===== Self-heal state (Muster autoState) ===== */
const LOG_CAP = 50;

export function sidecarsState(db: DB): SidecarsState {
  const r = ros(db);
  if (!r.sidecars) r.sidecars = {};
  if (!r.sidecarLog) r.sidecarLog = [];
  return { dienste: r.sidecars, log: r.sidecarLog };
}
export function leseSidecars(db: DB): SidecarsState {
  const r = leseRedOs(db);
  return { dienste: r.sidecars || {}, log: r.sidecarLog || [] };
}
export function sidecarConfig(db: DB, id: string): SidecarConfig {
  return leseRedOs(db).sidecars?.[id] || {};
}

/** Mutator: Config eines Dienstes setzen (URL/Token/enabled). */
export function setzeSidecar(id: string, patch: SidecarConfig) {
  return (db: DB) => {
    const s = sidecarsState(db);
    s.dienste[id] = { ...s.dienste[id], ...patch };
  };
}

/** Audit-Eintrag anhängen (rollierend, Cap). */
export function protokolliereSidecar(id: string, ms: number, ok: boolean, note?: string) {
  return (db: DB) => {
    const s = sidecarsState(db);
    s.log.unshift({ zeit: new Date().toISOString(), id, ms, ok, note });
    if (s.log.length > LOG_CAP) s.log.length = LOG_CAP;
  };
}

/* ===== Gateway-Fetch: einheitlicher Zugriff mit Token, Timeout, Fehlern ===== */
function headers(cfg: SidecarConfig, json = false): Record<string, string> {
  const h: Record<string, string> = {};
  if (json) h["Content-Type"] = "application/json";
  if (cfg.token) { h["Authorization"] = `Bearer ${cfg.token}`; h["x-red-token"] = cfg.token; }
  return h;
}

/** Basisaufruf gegen einen Sidecar. Kill-Switch: wirft, wenn enabled===false. */
export async function sidecarFetch(cfg: SidecarConfig, pfad: string, init?: RequestInit & { json?: unknown; timeoutMs?: number }): Promise<Response> {
  if (!cfg.url) throw new Error("Sidecar nicht verbunden — richte die URL im RED-Sidecars-Panel ein.");
  if (cfg.enabled === false) throw new Error("Sidecar ist ausgeschaltet (Kill-Switch). Im RED-Sidecars-Panel aktivieren.");
  const hasJson = init && "json" in init && init.json !== undefined;
  const timeout = init?.timeoutMs ?? 15000;
  let res: Response;
  try {
    res = await fetch(`${cfg.url.replace(/\/$/, "")}${pfad}`, {
      ...init,
      headers: { ...headers(cfg, hasJson), ...(init?.headers as Record<string, string> | undefined) },
      body: hasJson ? JSON.stringify(init.json) : init?.body,
      signal: AbortSignal.timeout(timeout),
    });
  } catch {
    throw new Error("Sidecar nicht erreichbar (läuft der Dienst? Internet/CORS?). Prüfe URL & Health im RED-Sidecars-Panel.");
  }
  if (!res.ok) {
    if (res.status === 401 || res.status === 403) throw new Error("Sidecar-Zugriff abgelehnt (Token prüfen).");
    const t = await res.text().catch(() => "");
    throw new Error(`Sidecar-Fehler ${res.status}${t ? ": " + t.slice(0, 140) : ""}`);
  }
  return res;
}

/** Health-Check eines Dienstes (protokolliert). */
export async function sidecarHealth(db: DB, id: string): Promise<boolean> {
  const cfg = sidecarConfig(db, id);
  const info = sidecarInfo(id);
  if (!cfg.url || !info) return false;
  // Kill-Switch gilt auch für Health-Checks: kein Fetch, kein Token an einen
  // ausgeschalteten Dienst (Konsistenz mit sidecarFetch).
  if (cfg.enabled === false) return false;
  const start = Date.now();
  let ok = false;
  try {
    const res = await fetch(`${cfg.url.replace(/\/$/, "")}${info.healthPfad}`, { headers: headers(cfg), signal: AbortSignal.timeout(4000) });
    ok = res.ok;
  } catch {
    ok = false;
  }
  const { dbStore } = await import("../../../../database/store");
  dbStore.update(protokolliereSidecar(id, Date.now() - start, ok, "health"));
  return ok;
}
