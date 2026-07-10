import type { TabId } from "./redOsSpaces";

/* 🕘 „Zuletzt besucht" (500er-Liste #6) — merkt die letzten Tabs
 * geräte-lokal (localStorage, kein DB-Rauschen). App.tsx ruft
 * merkeTabBesuch bei jedem Tab-Wechsel; das Dashboard-Widget liest. */

const KEY = "redOs.zuletztTabs";
const MAX = 8;

/* 🔵 „Neu hier?"-Punkt (500er #33): dauerhafte Menge ALLER je geöffneten
 * Tabs (ohne Kappe — nur Tab-IDs, winzig). Die Shell zeigt an nie
 * geöffneten Modulen einen Punkt. */
const BESUCHT_KEY = "redOs.besuchteTabs";

export function leseBesuchte(): Set<string> {
  try {
    const roh = JSON.parse(localStorage.getItem(BESUCHT_KEY) ?? "null");
    // Erststart: mit den „zuletzt"-Tabs vorbefüllen, damit Bestandsnutzer
    // nicht überall Punkte sehen.
    return new Set(Array.isArray(roh) ? roh : leseZuletztTabs());
  } catch {
    return new Set();
  }
}

export function wurdeBesucht(tab: TabId): boolean {
  return leseBesuchte().has(tab);
}

export function merkeTabBesuch(tab: TabId): void {
  try {
    const besucht = leseBesuchte();
    if (!besucht.has(tab)) {
      besucht.add(tab);
      localStorage.setItem(BESUCHT_KEY, JSON.stringify([...besucht]));
    }
  } catch { /* voll/privat — Feature ist optional */ }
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
