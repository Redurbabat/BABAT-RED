/* ============================================================
 * 🩺 RED Fehler-Log (Blueprint ARCH-016) — zentrale Fehlerbehandlung.
 * Fängt window.onerror + unhandledrejection und hält die letzten 50
 * Einträge in localStorage (eigener Key, NICHT in der DB — Fehler
 * dürfen das Nutzer-Backup nicht aufblähen). Rein lokal, ohne KI.
 * ============================================================ */

const KEY = "redOs.fehlerLog";
const CAP = 50;

export interface FehlerEintrag {
  zeit: string;      // ISO
  art: "error" | "promise";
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
}
