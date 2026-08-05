import { useSyncExternalStore } from "react";
import type { TabId } from "../app/redOsSpaces";

/* ============================================================
 * 🕘 RED App-Verlauf — zuletzt als App geöffnete Bereiche.
 * Speist die „Zuletzt genutzt"-Reihe im App-Umschalter (schneller
 * Wiedereinstieg). Gerätelokal (localStorage `redOs.appVerlauf`),
 * neueste zuerst, dedupliziert, gekappt. Muster: settings/redSound.ts.
 * ============================================================ */

const KEY = "redOs.appVerlauf";
const CAP = 8;

function lese(): TabId[] {
  try {
    const arr = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(arr) ? arr.filter((x): x is TabId => typeof x === "string").slice(0, CAP) : [];
  } catch {
    return [];
  }
}

let aktuell: TabId[] = lese();
const listeners = new Set<() => void>();

export function getAppVerlauf(): TabId[] {
  return aktuell;
}

/** Einen als App geöffneten Bereich merken (neueste zuerst, dedupliziert). */
export function merkeApp(tab: TabId) {
  aktuell = [tab, ...aktuell.filter((t) => t !== tab)].slice(0, CAP);
  try { localStorage.setItem(KEY, JSON.stringify(aktuell)); } catch { /* Session-only */ }
  listeners.forEach((l) => l());
}

export function useAppVerlauf(): TabId[] {
  return useSyncExternalStore(
    (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    getAppVerlauf,
    getAppVerlauf,
  );
}
