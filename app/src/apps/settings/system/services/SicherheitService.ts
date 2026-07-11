import type { DB } from "../../../../database/schema";
import type { TabId } from "../../../../app/redOsSpaces";
import type { Ampel } from "./SystemDiagnose";

/* ============================================================
 * 🛡 RED System — Sicherheit, Datenschutz & Verbindungen
 * (Team Control #84/#85/#58). Rein lesend, ohne KI. Sagt in
 * ruhiger Sprache, wie sicher die App eingestellt ist, was wo
 * liegt (und was IMMER privat bleibt) und welche externen
 * Dienste konfiguriert + erreichbar sind.
 * ============================================================ */

/* ---------- #85 Sicherheits-Check ---------- */
export interface SicherheitsPunkt { label: string; ampel: Ampel; tipp: string; tab?: TabId; jumpKat?: string }

export function sicherheitsCheck(db: DB): SicherheitsPunkt[] {
  const punkte: SicherheitsPunkt[] = [];

  // App-Sperre (Auto-Lock)
  const lock = db.settings?.autoLockMin ?? 0;
  punkte.push(lock > 0
    ? { label: "Auto-Sperre", ampel: "gruen", tipp: `Sperrt nach ${lock} Min Inaktivität.` }
    : { label: "Auto-Sperre", ampel: "gelb", tipp: "Aus — für unterwegs eine Auto-Sperre setzen.", tab: "kontrolle", jumpKat: "sicherheit" });

  // Passwort-Tresor eingerichtet?
  const tresor = !!db.settings?.passwordVault;
  punkte.push(tresor
    ? { label: "Passwort-Tresor", ampel: "gruen", tipp: "Eingerichtet & E2E-verschlüsselt." }
    : { label: "Passwort-Tresor", ampel: "gelb", tipp: "Noch nicht eingerichtet — für Geheimnisse empfohlen.", tab: "passwort" });

  // Backup-Alter
  const lb = db.settings?.lastBackup;
  const alter = lb ? (Date.now() - Date.parse(lb)) / 86_400_000 : Infinity;
  punkte.push(!Number.isFinite(alter)
    ? { label: "Backup", ampel: "rot", tipp: "Noch nie gesichert — jetzt ein Backup machen.", tab: "kontrolle", jumpKat: "daten" }
    : alter >= 7
      ? { label: "Backup", ampel: "gelb", tipp: `Letztes Backup vor ${Math.round(alter)} Tagen.`, tab: "kontrolle", jumpKat: "daten" }
      : { label: "Backup", ampel: "gruen", tipp: "Aktuell (jünger als 7 Tage)." });

  // Externer KI-Zugriff (Consent)
  const aiExtern = db.redOs?.consent?.aiExtern === true;
  punkte.push(aiExtern
    ? { label: "Externe KI", ampel: "gelb", tipp: "Cloud-KI ist erlaubt — Tresor/Tagebuch/Intima bleiben trotzdem privat.", tab: "kontrolle", jumpKat: "ai" }
    : { label: "Externe KI", ampel: "gruen", tipp: "Kein externer KI-Zugriff freigegeben." });

  return punkte;
}

/* ---------- #84 Datenschutz-Status ---------- */
export interface DatenschutzStatus { lokal: string[]; backup: string[]; privat: string[] }

export function datenschutzStatus(): DatenschutzStatus {
  return {
    lokal: [
      "Alle Daten liegen nur in deinem Browser (localStorage/IndexedDB).",
      "Kein Server, kein Konto nötig — nichts wird automatisch hochgeladen.",
    ],
    backup: [
      "Notizen, Finanzen, Lernkarten, Kalender u. v. m. sind im JSON-Backup enthalten.",
      "Cloud-Backup ist optional und Ende-zu-Ende-verschlüsselt (nur Chiffrat).",
    ],
    privat: [
      "🔐 Passwort-Tresor — verschlüsselt, nie im KI-Datenpaket.",
      "📔 Tagebuch — bleibt lokal, nie an eine KI.",
      "❤️‍🔥 Intima — privat, aus jedem Export ausgeschlossen.",
      "🔑 API-Schlüssel & Tokens — nur lokal, Datenpaket-tabu.",
    ],
  };
}

/* ---------- #58 API-/Dienst-Status ---------- */
export interface Endpunkt { id: string; label: string; url: string }

export function apiEndpunkte(db: DB): Endpunkt[] {
  const r = db.redOs;
  const out: Endpunkt[] = [];
  if (!r) return out;
  // KI-Anbieter (nur der aktive, mit gesetzter URL)
  const prov = r.kiProvider ?? "ollama";
  if (prov === "ollama" && r.ollamaUrl) out.push({ id: "ki", label: "🧠 KI (Ollama/Bridge)", url: r.ollamaUrl });
  if (prov === "openai" && r.openaiUrl) out.push({ id: "ki", label: "🧠 KI (Cloud)", url: r.openaiUrl });
  if (prov === "anthropic" && r.anthropicUrl) out.push({ id: "ki", label: "🧠 KI (Claude)", url: r.anthropicUrl });
  // Sidecars (nur mit URL)
  for (const [id, cfg] of Object.entries(r.sidecars ?? {})) {
    if (cfg?.url) out.push({ id: `sc-${id}`, label: `🔌 ${id}`, url: cfg.url });
  }
  return out;
}

export type Erreichbar = "ok" | "fehler" | "test";

/** Browser-only Reachability: no-cors-Fetch mit Timeout. Opake Antwort = erreichbar,
 * Netzfehler/Timeout = nicht erreichbar. Unterscheidet NICHT CORS von echtem Fehler —
 * ehrlich als „erreichbar/nicht erreichbar" gelabelt. */
export async function testeErreichbar(url: string, timeoutMs = 4000): Promise<Erreichbar> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    await fetch(url, { method: "GET", mode: "no-cors", signal: ctrl.signal });
    return "ok";
  } catch {
    return "fehler";
  } finally {
    clearTimeout(t);
  }
}
