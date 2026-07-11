/* 📟 FPS-Overlay — Schalter-Helfer (Team Control #91/#92).
 * Getrennt von der Komponente, damit Fast-Refresh sauber bleibt. */

const KEY = "redOs.fpsOverlay";
export const FPS_OVERLAY_EVENT = "red-fps-overlay";

export function fpsOverlayAn(): boolean {
  try { return localStorage.getItem(KEY) === "1"; } catch { return false; }
}

/** Schalter setzen — wirkt sofort in der ganzen App (Event). */
export function setzeFpsOverlay(an: boolean) {
  try { localStorage.setItem(KEY, an ? "1" : "0"); } catch { /* egal */ }
  window.dispatchEvent(new CustomEvent(FPS_OVERLAY_EVENT, { detail: an }));
}
