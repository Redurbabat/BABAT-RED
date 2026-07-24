import { useSyncExternalStore } from "react";
import type { TabId } from "../app/redOsSpaces";
import { APP_FAVORITEN } from "./appModus";

/* ============================================================
 * ⭐ RED App-Favoriten — die „Deine Apps"-Schnellwahl im App-Umschalter,
 * vom Nutzer selbst bestimmbar (Stern an jedem Bereich). Gerätelokal
 * (localStorage `redOs.appFavoriten`). Standard = die 4 aus appModus.
 * Muster: settings/redSound.ts (Store + useSyncExternalStore).
 * ============================================================ */

const KEY = "redOs.appFavoriten";
const MAX = 12;
const STANDARD: TabId[] = APP_FAVORITEN.map((i) => i.tab);

function lese(): TabId[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === null) return [...STANDARD];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((x): x is TabId => typeof x === "string").slice(0, MAX) : [...STANDARD];
  } catch {
    return [...STANDARD];
  }
}

let aktuell: TabId[] = lese();
const listeners = new Set<() => void>();

export function getAppFavoriten(): TabId[] {
  return aktuell;
}

export function istAppFavorit(tab: TabId): boolean {
  return aktuell.includes(tab);
}

/** Anheften/lösen. Gibt zurück, ob der Bereich DANACH angeheftet ist. */
export function toggleAppFavorit(tab: TabId): boolean {
  const drin = aktuell.includes(tab);
  if (drin) aktuell = aktuell.filter((t) => t !== tab);
  else if (aktuell.length < MAX) aktuell = [...aktuell, tab];
  else return false; // Cap erreicht → nicht angeheftet
  try { localStorage.setItem(KEY, JSON.stringify(aktuell)); } catch { /* Session-only */ }
  listeners.forEach((l) => l());
  return !drin;
}

export function useAppFavoriten(): TabId[] {
  return useSyncExternalStore(
    (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    getAppFavoriten,
    getAppFavoriten,
  );
}
