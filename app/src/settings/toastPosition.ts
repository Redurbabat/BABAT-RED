/* 500er #489: Toast-Position (unten = Standard, oben wählbar) — eigene Datei,
 * damit Toast.tsx nur Komponenten exportiert (Fast-Refresh-Regel). */

export function toastPosition(): "unten" | "oben" {
  try { return localStorage.getItem("redOs.toastPosition") === "oben" ? "oben" : "unten"; } catch { return "unten"; }
}

export function setzeToastPosition(p: "unten" | "oben") {
  try { localStorage.setItem("redOs.toastPosition", p); } catch { /* Session-only */ }
}
