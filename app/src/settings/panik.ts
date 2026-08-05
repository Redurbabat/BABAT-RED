/* ============================================================
 * 🚨 Panik-Taste (500er #441) — Privates SOFORT sperren, ein Klick.
 *
 * Sperrt rein lokal und ohne Datenzugriff:
 *  - Intima-Session-Gate (sessionStorage) wird gelöscht → Alters-Gate greift wieder
 *  - Tresor: hält eine gemountete Ansicht den Master-Key im Speicher, lässt
 *    sie ihn auf das PANIK_EVENT hin fallen (Listener in PasswortView)
 *  - Intima-Ansicht sperrt sich über denselben Listener selbst
 * Die aufrufende Stelle (Befehlspalette) navigiert danach aufs Dashboard.
 * ============================================================ */
export const PANIK_EVENT = "red-panik";

export function panikSperren(): void {
  try { sessionStorage.removeItem("redOs.intima.unlocked"); } catch { /* egal */ }
  if (typeof window !== "undefined") window.dispatchEvent(new Event(PANIK_EVENT));
}
