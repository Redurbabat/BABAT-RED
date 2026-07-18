import type { DB } from "../../../../database/schema";
import { leseRedOs } from "../../../brain/wissen/services/WissenService";
import { sidecarConfig } from "./SidecarService";

/* ============================================================
 * 🐳 RED Sidecar-Installer (Client-Seite)
 * ------------------------------------------------------------
 * Der Browser kann keine Shell/Docker ausführen. Diese Schicht spricht
 * mit der lokalen RED Bridge (local-ai-bridge, dieselbe wie für Ollama),
 * die um sichere /admin/*-Endpunkte erweitert wurde. RED schickt NUR
 * { id, aktion } — nie rohe Befehle. Die Bridge kennt eine feste
 * Kommando-Map und führt ausschliesslich vordefinierte docker-Befehle aus
 * (localhost-only, Secret-Pflicht).
 *
 * Vier Dienste laufen automatisch (crawl4ai/stirling/openwebui/langflow),
 * der Rest ist bewusst `manual-required` (Compose/eigenes Setup).
 * ============================================================ */

/** UI-Statusmodell (aus dem Auftrag). */
export type InstallStatus =
  | "offline"          // kein Container / nicht erreichbar
  | "installing"       // Image wird gezogen / Container gebaut
  | "starting"         // Container startet gerade
  | "healthy"          // läuft UND Health-Check grün
  | "unhealthy"        // läuft, aber Health-Check rot
  | "manual-required"  // muss manuell eingerichtet werden
  | "error";           // Fehler bei der Steuerung

export interface InstallInfo {
  auto: boolean;             // automatisch installierbar?
  port?: number;
  manualAnleitung?: string;  // exakte Schritte für manual-required
  powershell?: string[];     // Copy-&-Paste-Befehle (Windows-kompatibel)
  healthPfade: string[];     // mehrere Kandidaten-Pfade für den Health-Check
}

/* Single Source of Truth für die UI: welcher Dienst wie eingerichtet wird. */
export const SIDECAR_INSTALL: Record<string, InstallInfo> = {
  crawl4ai: {
    auto: true, port: 11235,
    healthPfade: ["/health", "/docs", "/openapi.json", "/"],
    powershell: [
      "docker rm -f crawl4ai",
      'docker run -d --name crawl4ai -p 11235:11235 unclecode/crawl4ai:latest /bin/bash -c "chmod +x /app/entrypoint.sh && python -m playwright install chromium && /app/entrypoint.sh"',
    ],
  },
  stirling: {
    auto: true, port: 8080,
    healthPfade: ["/api/v1/info/status", "/", "/actuator/health"],
    powershell: ["docker run -d --name stirling-pdf -p 8080:8080 stirlingtools/stirling-pdf:latest"],
  },
  openwebui: {
    auto: true, port: 3000,
    healthPfade: ["/health", "/", "/api/version"],
    powershell: ["docker run -d --name open-webui -p 3000:8080 ghcr.io/open-webui/open-webui:main"],
  },
  langflow: {
    auto: true, port: 7860,
    healthPfade: ["/health", "/api/v1/version", "/"],
    powershell: ["docker run -d --name langflow -p 7860:7860 langflowai/langflow:latest"],
  },
  browseruse: {
    auto: false, port: 8000,
    healthPfade: ["/health", "/docs", "/"],
    manualAnleitung: "Browser Use ist eine Bibliothek — betreibe sie als Worker-Service (FastAPI). Beispiel: `uv add browser-use`, dann einen kleinen HTTP-Wrapper mit /run und /health starten. ANONYMIZED_TELEMETRY=false setzen.",
  },
  dify: {
    auto: false, port: 5001,
    healthPfade: ["/health", "/console/api/version", "/"],
    manualAnleitung: "Dify per Docker-Compose: `git clone https://github.com/langgenius/dify && cd dify/docker && cp .env.example .env && docker compose up -d`. Danach URL http://localhost:5001 in RED eintragen.",
  },
  coolify: {
    auto: false,
    healthPfade: ["/api/v1/health", "/api/health", "/"],
    manualAnleitung: "Coolify per Installer: `curl -fsSL https://cdn.coollabs.io/coolify/install.sh | bash` (Linux-Host/VPS). Danach die Coolify-URL + API-Token in RED eintragen.",
  },
  maxun: {
    auto: false, port: 8080,
    healthPfade: ["/api/health", "/health", "/"],
    manualAnleitung: "Maxun per Docker-Compose laut Projekt-Doku self-hosten (AGPL-3.0 beachten). Danach Robot-Runs über die API/SDK — URL + Token in RED eintragen.",
  },
  openhands: {
    auto: false, port: 3000,
    healthPfade: ["/health", "/api/health", "/"],
    manualAnleitung: "OpenHands in geschützter Docker-Sandbox betreiben (Projekt-Doku). RED nutzt es nur als Worker für echte Tests/Builds — URL + Token in RED eintragen.",
  },
  supabase: {
    auto: false, port: 54321,
    healthPfade: ["/rest/v1/", "/health", "/"],
    manualAnleitung: "Supabase per Docker-Compose: `git clone https://github.com/supabase/supabase && cd supabase/docker && cp .env.example .env && docker compose up -d`. NIE Default-Secrets in Produktion. Nur als Sync-Layer.",
  },
  odysseus: {
    auto: false, port: 8600,
    healthPfade: ["/health", "/docs", "/"],
    manualAnleitung: "Odysseus selbst hosten (FastAPI/Docker, AGPL-3.0 — als separater Dienst, keinen Code kopieren). RED dockt nur an /research, /models, /memory an. URL + Token in RED eintragen.",
  },
};

export function installInfo(id: string): InstallInfo | undefined {
  return SIDECAR_INSTALL[id];
}
export function istAuto(id: string): boolean {
  return SIDECAR_INSTALL[id]?.auto === true;
}

/* ===== Bridge-Admin-Zugriff (dieselbe Bridge wie Ollama) ===== */
export interface BridgeAdmin { url: string; secret: string; }

export function bridgeAdmin(db: DB): BridgeAdmin {
  const r = leseRedOs(db);
  // Standard: die Ollama-Bridge (Nutzer zeigt ollamaUrl auf http://localhost:8787).
  const url = (r.ollamaUrl || "http://localhost:8787").replace(/\/$/, "");
  return { url, secret: r.ollamaSecret || "" };
}

function adminHeaders(a: BridgeAdmin, json = false): Record<string, string> {
  const h: Record<string, string> = {};
  if (json) h["Content-Type"] = "application/json";
  if (a.secret) h["x-red-secret"] = a.secret;
  return h;
}

async function adminFetch(a: BridgeAdmin, pfad: string, init?: RequestInit & { json?: unknown; timeoutMs?: number }): Promise<Response> {
  const hasJson = init && "json" in init && init.json !== undefined;
  const timeout = init?.timeoutMs ?? 20000;
  let res: Response;
  try {
    res = await fetch(`${a.url}${pfad}`, {
      ...init,
      headers: { ...adminHeaders(a, hasJson), ...(init?.headers as Record<string, string> | undefined) },
      body: hasJson ? JSON.stringify(init.json) : init?.body,
      signal: AbortSignal.timeout(timeout),
    });
  } catch {
    throw new Error("Bridge nicht erreichbar. Läuft die RED Bridge (local-ai-bridge, Port 8787)? Ist RED_BRIDGE_SECRET gesetzt?");
  }
  if (res.status === 403) {
    const t = await res.json().catch(() => ({}));
    throw new Error((t as { error?: string }).error || "Admin-Zugriff abgelehnt (Secret gesetzt? Nur localhost?).");
  }
  return res;
}

/* ===== Diagnose & Status ===== */
export interface DockerDiagnose {
  zustand: "ok" | "docker-fehlt" | "docker-daemon-aus" | "wsl-fehlt";
  version?: string;
  hinweis?: string;
}
export async function dockerDiagnose(db: DB): Promise<DockerDiagnose> {
  const res = await adminFetch(bridgeAdmin(db), "/admin/docker", { timeoutMs: 12000 });
  return (await res.json()) as DockerDiagnose;
}

export interface ContainerStatus {
  vorhanden?: boolean;
  laeuft?: boolean;
  state?: string;
  statusText?: string;
  port?: number;
  manuell?: boolean;
}
export interface StatusAntwort {
  dockerFehlt: boolean;
  dienste: Record<string, ContainerStatus>;
}
export async function statusAlle(db: DB): Promise<StatusAntwort> {
  const res = await adminFetch(bridgeAdmin(db), "/admin/sidecars/status", { timeoutMs: 15000 });
  return (await res.json()) as StatusAntwort;
}

export interface AktionAntwort {
  ok: boolean;
  id: string;
  aktion: string;
  manuell?: boolean;
  hinweis?: string;
  port?: number;
  schritte?: { cmd: string; code: number; out: string; err: string }[];
}
type Aktion = "install" | "start" | "stop" | "restart";
async function aktion(db: DB, id: string, akt: Aktion): Promise<AktionAntwort> {
  const timeout = akt === "install" ? 600000 : 30000; // install kann Image ziehen
  const res = await adminFetch(bridgeAdmin(db), `/admin/sidecars/${akt}`, { method: "POST", json: { id }, timeoutMs: timeout });
  return (await res.json()) as AktionAntwort;
}
export const installiere = (db: DB, id: string) => aktion(db, id, "install");
export const starte = (db: DB, id: string) => aktion(db, id, "start");
export const stoppe = (db: DB, id: string) => aktion(db, id, "stop");
export const neustart = (db: DB, id: string) => aktion(db, id, "restart");

export async function logs(db: DB, id: string, tail = 100): Promise<{ ok: boolean; logs?: string; hinweis?: string }> {
  const res = await adminFetch(bridgeAdmin(db), `/admin/sidecars/logs?id=${encodeURIComponent(id)}&tail=${tail}`, { timeoutMs: 15000 });
  return (await res.json()) as { ok: boolean; logs?: string; hinweis?: string };
}

/* ===== Mehrpfadiger Health-Check =====
 * Ergänzt sidecarHealth: probiert die bekannten Kandidaten-Pfade der Reihe nach.
 * Gibt true zurück, sobald ein Pfad eine 2xx/3xx-Antwort liefert. Nutzt die
 * unter redOs.sidecars konfigurierte URL (Nutzer-Host), nicht die Bridge. */
export async function mehrpfadigeHealth(db: DB, id: string): Promise<boolean> {
  const cfg = sidecarConfig(db, id);
  const info = SIDECAR_INSTALL[id];
  if (!cfg.url || !info) return false;
  // Kill-Switch gilt auch für den mehrpfadigen Health-Check: kein Fetch, kein Token
  // an einen ausgeschalteten Dienst (Konsistenz mit sidecarFetch/sidecarHealth, Welle 7).
  if (cfg.enabled === false) return false;
  const base = cfg.url.replace(/\/$/, "");
  for (const pfad of info.healthPfade) {
    try {
      const res = await fetch(`${base}${pfad}`, {
        headers: cfg.token ? { Authorization: `Bearer ${cfg.token}` } : undefined,
        signal: AbortSignal.timeout(3500),
      });
      // 2xx/3xx = erreichbar; 401/403 = da, aber Auth → auch „erreichbar".
      if (res.ok || (res.status >= 300 && res.status < 400) || res.status === 401 || res.status === 403) return true;
    } catch {
      // nächsten Pfad versuchen
    }
  }
  return false;
}

/** Aggregierter UI-Status aus Container-Zustand + Health-Check. */
export async function ermittleStatus(db: DB, id: string, container?: ContainerStatus): Promise<InstallStatus> {
  const info = SIDECAR_INSTALL[id];
  if (!info) return "error";
  if (!info.auto) return "manual-required";
  const c = container;
  if (!c || !c.vorhanden) return "offline";
  if (!c.laeuft) return "offline";
  // läuft laut Docker → Health prüfen
  const gesund = await mehrpfadigeHealth(db, id);
  return gesund ? "healthy" : "unhealthy";
}
