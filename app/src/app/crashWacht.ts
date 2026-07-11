/* ============================================================
 * 🛟 Crash-Recovery-Wächter (Team Control #53). Ein einfacher
 * Heartbeat: beim Start wird ein „läuft"-Flag gesetzt und bei
 * sauberem Verlassen (pagehide / Tab versteckt) wieder gelöscht.
 * Ist das Flag beim nächsten Start noch gesetzt, wurde die letzte
 * Sitzung vermutlich unerwartet beendet — RED zeigt dann einen
 * ruhigen Hinweis (Daten sind local-first sicher). Rein lokal.
 * ============================================================ */

const LIEF = "redOs.lief";
const ABSTURZ = "redOs.letzterAbsturz";

let gestartet = false;

/** Einmalig beim App-Boot aufrufen (idempotent). */
export function starteCrashWacht() {
  if (gestartet || typeof window === "undefined") return;
  gestartet = true;
  try {
    if (localStorage.getItem(LIEF) === "1") {
      // Vorige Sitzung hat nicht sauber beendet.
      localStorage.setItem(ABSTURZ, new Date().toISOString());
    }
    localStorage.setItem(LIEF, "1");
  } catch { /* egal */ }

  const sauber = () => { try { localStorage.setItem(LIEF, "0"); } catch { /* egal */ } };
  const wiederAktiv = () => { try { localStorage.setItem(LIEF, "1"); } catch { /* egal */ } };
  window.addEventListener("pagehide", sauber);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") sauber(); else wiederAktiv();
  });
}

/** ISO-Zeit des letzten unerwarteten Endes, oder null. */
export function warAbsturz(): string | null {
  try { return localStorage.getItem(ABSTURZ); } catch { return null; }
}

/** Hinweis wegklicken. */
export function quittiereAbsturz() {
  try { localStorage.removeItem(ABSTURZ); } catch { /* egal */ }
}
