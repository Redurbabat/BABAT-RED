import type { TabId } from "../app/redOsSpaces";

/* ============================================================
 * ⭐ RED Favoriten (100er-Liste #7) — bis zu 8 Lieblings-Module
 * als Schnellzugriff-Reihe in der Shell, Domänen-übergreifend.
 * Geräte-Einstellung (localStorage, Muster ModulFlags); Änderung
 * feuert "red-favoriten" fürs Live-Update.
 * ============================================================ */

const KEY = "redOs.favoriten";
const MAX = 8;

export function leseFavoriten(): TabId[] {
  try {
    const arr = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(arr) ? arr.slice(0, MAX) : [];
  } catch {
    return [];
  }
}

export function istFavorit(tab: TabId): boolean {
  return leseFavoriten().includes(tab);
}

/** Favorit per Drag&Drop VOR einen Ziel-Favoriten einsortieren (500er #37). */
export function ordneFavorit(tab: TabId, zielTab: TabId): void {
  if (tab === zielTab) return;
  const arr = leseFavoriten();
  const von = arr.indexOf(tab);
  if (von < 0) return;
  arr.splice(von, 1);
  const ziel = arr.indexOf(zielTab);
  if (ziel < 0) arr.push(tab);
  else arr.splice(ziel, 0, tab);
  try { localStorage.setItem(KEY, JSON.stringify(arr)); } catch { /* egal */ }
  window.dispatchEvent(new Event("red-favoriten"));
}

/** Toggle; gibt false zurück, wenn das Limit (8) erreicht ist. */
export function toggleFavorit(tab: TabId): boolean {
  const arr = leseFavoriten();
  const i = arr.indexOf(tab);
  if (i >= 0) arr.splice(i, 1);
  else {
    if (arr.length >= MAX) return false;
    arr.push(tab);
  }
  try { localStorage.setItem(KEY, JSON.stringify(arr)); } catch { /* egal */ }
  window.dispatchEvent(new Event("red-favoriten"));
  return true;
}
