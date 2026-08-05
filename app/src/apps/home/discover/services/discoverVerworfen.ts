import { iso } from "../../../../utils/date";

/* ============================================================
 * ✨ Verworfene Insights (Welle 12) — der Nutzer kann eine Tages-Entdeckung
 * ausblenden, wenn sie gerade nicht relevant ist. Rein geräte-lokal und NUR
 * für heute: am nächsten Tag sind alle wieder da (Insights sind ohnehin
 * tagesabhängig). Kein DB-/Backup-Eintrag.
 * ============================================================ */

const KEY = "redOs.discoverVerworfen";
export const VERWORFEN_EVENT = "red-discover-verworfen";

/** Stabiler Schlüssel je Insight (Typ + Titel identifizieren es eindeutig genug). */
export function insightKey(typ: string, titel: string): string {
  return `${typ}::${titel}`;
}

function lese(heute: string): Set<string> {
  try {
    const roh = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    if (roh && roh.tag === heute && Array.isArray(roh.keys)) return new Set(roh.keys as string[]);
  } catch { /* leer */ }
  return new Set();
}

/** Heute verworfene Insight-Keys. */
export function leseVerworfen(heute = iso(new Date())): Set<string> {
  return lese(heute);
}

/** Einen Insight für heute ausblenden. */
export function verwerfe(typ: string, titel: string, heute = iso(new Date())): void {
  const set = lese(heute);
  set.add(insightKey(typ, titel));
  try { localStorage.setItem(KEY, JSON.stringify({ tag: heute, keys: [...set] })); } catch { /* voll */ }
  if (typeof window !== "undefined") window.dispatchEvent(new Event(VERWORFEN_EVENT));
}
