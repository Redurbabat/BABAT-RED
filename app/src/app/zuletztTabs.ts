import type { TabId } from "./redOsSpaces";

/* 🕘 „Zuletzt besucht" (500er-Liste #6) — merkt die letzten Tabs
 * geräte-lokal (localStorage, kein DB-Rauschen). App.tsx ruft
 * merkeTabBesuch bei jedem Tab-Wechsel; das Dashboard-Widget liest. */

const KEY = "redOs.zuletztTabs";
const MAX = 8;

export function merkeTabBesuch(tab: TabId): void {
  if (tab === "dashboard") return; // Heim zählt nicht als „Besuch"
  try {
    const liste = leseZuletztTabs().filter((t) => t !== tab);
    liste.unshift(tab);
    localStorage.setItem(KEY, JSON.stringify(liste.slice(0, MAX)));
  } catch { /* voll/privat — Feature ist optional */ }
}

export function leseZuletztTabs(): TabId[] {
  try {
    const roh = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(roh) ? (roh.filter((t) => typeof t === "string") as TabId[]) : [];
  } catch {
    return [];
  }
}
