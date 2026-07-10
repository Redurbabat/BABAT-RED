/* ============================================================
 * 🩺 RED Fehler-Log (Blueprint ARCH-016) — zentrale Fehlerbehandlung.
 * Fängt window.onerror + unhandledrejection und hält die letzten 50
 * Einträge in localStorage (eigener Key, NICHT in der DB — Fehler
 * dürfen das Nutzer-Backup nicht aufblähen). Rein lokal, ohne KI.
 * ============================================================ */

const KEY = "redOs.fehlerLog";
const CAP = 50;
const WARN_KEY = "redOs.fehlerLogKonsole";

export interface FehlerEintrag {
  zeit: string;      // ISO
  art: "error" | "promise" | "konsole";
  text: string;
  quelle?: string;   // Datei:Zeile
}

export function leseFehlerLog(): FehlerEintrag[] {
  try {
    const raw = localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function schreibe(eintrag: FehlerEintrag) {
  try {
    const arr = leseFehlerLog();
    arr.unshift(eintrag);
    localStorage.setItem(KEY, JSON.stringify(arr.slice(0, CAP)));
  } catch { /* Speicher voll → Fehler-Log ist verzichtbar */ }
}

export function leereFehlerLog() {
  try { localStorage.removeItem(KEY); } catch { /* egal */ }
}

let installiert = false;

/** Einmalig beim App-Boot aufrufen (idempotent). */
export function installiereFehlerFang() {
  if (installiert || typeof window === "undefined") return;
  installiert = true;
  window.addEventListener("error", (e) => {
    schreibe({
      zeit: new Date().toISOString(),
      art: "error",
      text: String(e.message ?? e.error ?? "Unbekannter Fehler").slice(0, 400),
      quelle: e.filename ? `${e.filename.split("/").pop()}:${e.lineno}` : undefined,
    });
  });
  window.addEventListener("unhandledrejection", (e) => {
    const r = e.reason;
    schreibe({
      zeit: new Date().toISOString(),
      art: "promise",
      text: String(r instanceof Error ? r.message : r).slice(0, 400),
    });
  });
  installiereKonsolenFang();
}

/* ===== 500er #466: console.error/warn-Sammler (Opt-in-Schalter) ===== */

export function konsolenFangAn(): boolean {
  try { return localStorage.getItem(WARN_KEY) === "1"; } catch { return false; }
}

/** Schalter im Fehler-Log-Panel — wirkt sofort (idempotenter Wrap). */
export function setzeKonsolenFang(an: boolean) {
  try { localStorage.setItem(WARN_KEY, an ? "1" : "0"); } catch { /* egal */ }
  if (an) installiereKonsolenFang();
}

let konsoleGewrappt = false;

function installiereKonsolenFang() {
  if (konsoleGewrappt || typeof window === "undefined" || !konsolenFangAn()) return;
  konsoleGewrappt = true;
  for (const stufe of ["error", "warn"] as const) {
    const original = console[stufe].bind(console);
    console[stufe] = (...args: unknown[]) => {
      original(...args);
      // Schalter wird zur Laufzeit geprüft — Aus-Schalten wirkt ohne Reload.
      if (!konsolenFangAn()) return;
      schreibe({
        zeit: new Date().toISOString(),
        art: "konsole",
        text: `[${stufe}] ${args.map((a) => {
          if (a instanceof Error) return a.message;
          if (typeof a === "string") return a;
          try { return JSON.stringify(a); } catch { return String(a); } // zirkulär → String
        }).join(" ").slice(0, 400)}`,
      });
    };
  }
}
