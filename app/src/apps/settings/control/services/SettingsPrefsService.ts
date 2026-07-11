/* ============================================================
 * ⭐ RED Settings — Personalisierung der Einstellungs-Seite selbst
 * (Team Control #10/#28). Favoriten-Einstellungen + eigene
 * Kategorie-Reihenfolge, rein lokal in localStorage (nicht in der
 * DB — geräte-lokale UI-Vorliebe, gehört nicht ins Nutzer-Backup).
 * ============================================================ */

const FAV_KEY = "redOs.settingsFav";
const ORDER_KEY = "redOs.settingsKatOrder";

/* ---------- #10 Favoriten ---------- */
export function leseFavs(): string[] {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch { return []; }
}

/** Favorit umschalten, gibt die neue Liste zurück. */
export function toggleFav(key: string): string[] {
  const cur = leseFavs();
  const next = cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key];
  try { localStorage.setItem(FAV_KEY, JSON.stringify(next)); } catch { /* egal */ }
  return next;
}

/* ---------- #28 Kategorie-Reihenfolge ---------- */
export function leseKatOrder(): string[] | null {
  try {
    const raw = localStorage.getItem(ORDER_KEY);
    const arr = raw ? JSON.parse(raw) : null;
    return Array.isArray(arr) ? arr : null;
  } catch { return null; }
}

export function setzeKatOrder(ids: string[]) {
  try { localStorage.setItem(ORDER_KEY, JSON.stringify(ids)); } catch { /* egal */ }
}

export function resetKatOrder() {
  try { localStorage.removeItem(ORDER_KEY); } catch { /* egal */ }
}

/** Wendet eine gespeicherte Reihenfolge an: bekannte IDs zuerst (in
 * Wunsch-Reihenfolge), neue/unbekannte hinten dran (selbstheilend). */
export function ordne<T extends { id: string }>(kats: T[], order: string[] | null): T[] {
  if (!order || !order.length) return kats;
  const idx = new Map(order.map((id, i) => [id, i] as const));
  return [...kats].sort((a, b) => (idx.get(a.id) ?? 999) - (idx.get(b.id) ?? 999));
}
