/* ============================================================
 * ⭐ Musik-Favoriten — Lieblings-Skalen/Akkorde (localStorage, klein).
 * Reiner Zustand für den Schnellzugriff im Theorie-Panel.
 * ============================================================ */

const KEY = "redOs.musikFavoriten";
const CAP = 20;

export interface MusikFavorit { art: "skala" | "akkord"; grund: string; id: string }

function schluessel(f: MusikFavorit): string { return `${f.art}:${f.grund}:${f.id}`; }

export function favoriten(): MusikFavorit[] {
  try { const v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v : []; }
  catch { return []; }
}

export function istFavorit(f: MusikFavorit): boolean {
  return favoriten().some((x) => schluessel(x) === schluessel(f));
}

/** An-/abwählen; gibt die neue Favoritenliste zurück. */
export function toggleFavorit(f: MusikFavorit): MusikFavorit[] {
  const k = schluessel(f);
  const vorhanden = favoriten();
  const liste = vorhanden.some((x) => schluessel(x) === k)
    ? vorhanden.filter((x) => schluessel(x) !== k)
    : [f, ...vorhanden].slice(0, CAP);
  try { localStorage.setItem(KEY, JSON.stringify(liste)); } catch { /* egal */ }
  return liste;
}
