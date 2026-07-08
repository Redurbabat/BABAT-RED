import type { DB } from "../../../../database/schema";
import { kiConfig } from "../../agenten/services/OllamaService";
import { sidecarConfig } from "../../../tools/sidecars/services/SidecarService";

/* ============================================================
 * 🩺 Degraded-State (Odysseus-Idee #12, clean-room TS).
 * Jede Fähigkeit meldet ehrlich ihren Zustand statt „Fehler":
 * available · degraded · offline · misconfigured · blocked.
 * Synchron ableitbar aus der Konfiguration (kein Netz nötig);
 * „offline" wird optional durch echte Health-Checks bestätigt.
 * ============================================================ */

export type HealthStatus = "available" | "degraded" | "offline" | "misconfigured" | "blocked";

export interface CapabilityHealth {
  id: string;
  label: string;
  status: HealthStatus;
  detail: string;
}

const LABELS: Record<HealthStatus, string> = {
  available: "🟢 verfügbar",
  degraded: "🟡 eingeschränkt",
  offline: "🔴 offline",
  misconfigured: "🟠 nicht eingerichtet",
  blocked: "⛔ gesperrt",
};

export function statusLabel(s: HealthStatus): string {
  return LABELS[s];
}

/** Synchrone Zustandsableitung je Fähigkeit aus der Konfiguration. */
export function capabilityHealth(db: DB): CapabilityHealth[] {
  const ki = kiConfig(db);
  const kiEingerichtet =
    ki.provider === "ollama" ? !!ki.url :
    ki.provider === "anthropic" ? !!ki.key :
    !!ki.url && !!ki.key;

  const research = sidecarConfig(db, "crawl4ai");
  const worker = sidecarConfig(db, "openhands");
  const web = sidecarConfig(db, "browseruse");

  const sidecarStatus = (cfg: { url?: string; enabled?: boolean }): HealthStatus =>
    !cfg.url ? "misconfigured" : cfg.enabled === false ? "blocked" : "degraded"; // degraded bis Health-Check „available"

  return [
    { id: "ki", label: "KI-Modell", status: kiEingerichtet ? "degraded" : "misconfigured",
      detail: kiEingerichtet ? `${ki.provider} · ${ki.model || "?"} (Verbindung testen für 🟢)` : "Kein KI-Anbieter eingerichtet" },
    { id: "research", label: "Deep Research (Crawl4AI)", status: sidecarStatus(research),
      detail: research.url ? "Sidecar konfiguriert — Health prüfen" : "Kein Sidecar — lokale Daten/Memory bleiben nutzbar" },
    { id: "webagent", label: "Web-Agent (Browser Use)", status: sidecarStatus(web),
      detail: web.url ? "Sidecar konfiguriert — Health prüfen" : "Kein Sidecar — Web-Aktionen nicht verfügbar" },
    { id: "worker", label: "Worker (OpenHands)", status: sidecarStatus(worker),
      detail: worker.url ? "Sidecar konfiguriert — Health prüfen" : "Kein Worker — echte Tests/Builds laufen nicht" },
  ];
}

/** Gesamt-Ampel: schlechtester Zustand gewinnt (für Kurz-Badge). */
export function gesamtHealth(db: DB): HealthStatus {
  const rang: HealthStatus[] = ["offline", "blocked", "misconfigured", "degraded", "available"];
  const stati = capabilityHealth(db).map((c) => c.status);
  for (const s of rang) if (stati.includes(s)) return s;
  return "available";
}
