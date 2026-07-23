import { useSyncExternalStore } from "react";
import type { TabId } from "../app/redOsSpaces";

/* ============================================================
 * 🎯 RED Fokus-Profil — Instagram-artiges Profil-Umschalten.
 * Ein Anzeige-Modus (KEIN zweiter Datenbestand): ist er aktiv, zeigt
 * die App NUR vier Bereiche — Kalender · Notizen · Lernen · Gym — und
 * blendet alles andere komplett aus (auch Navigation dorthin wird
 * blockiert). Dieselben Daten, nur gefiltert. Umschalten per Geste am
 * Profil (Doppel-Tipp / langes Halten) oder Knopf im Profil-Menü.
 * Muster: settings/redSound.ts (Store + useSyncExternalStore, gerätelokal).
 * ============================================================ */

export interface ProfilItem { tab: TabId; label: string; icon: string; }

/** Die vier Bereiche des Fokus-Profils (Nutzer-Wahl: „Lernen" = Übersicht). */
export const PROFIL_ITEMS: ProfilItem[] = [
  { tab: "kalender", label: "Kalender", icon: "📅" },
  { tab: "notizen", label: "Notizen", icon: "📝" },
  { tab: "learning", label: "Lernen", icon: "🎓" },
  { tab: "gym", label: "Gym", icon: "🏋️" },
];

const PROFIL_TABS = new Set<TabId>(PROFIL_ITEMS.map((i) => i.tab));

/** Erster Bereich, auf den beim Einschalten gesprungen wird. */
export const PROFIL_START: TabId = "kalender";

/** Ist dieser Tab im Fokus-Profil erlaubt? */
export function imProfil(tab: TabId): boolean {
  return PROFIL_TABS.has(tab);
}

const KEY = "redOs.fokusProfil";

function lese(): boolean {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

let aktuell: boolean = lese();
const listeners = new Set<() => void>();

export function getFokusProfil(): boolean {
  return aktuell;
}

export function setFokusProfil(an: boolean) {
  aktuell = an;
  try { localStorage.setItem(KEY, an ? "1" : "0"); } catch { /* Session-only */ }
  listeners.forEach((l) => l());
}

export function toggleFokusProfil(): boolean {
  setFokusProfil(!aktuell);
  return aktuell;
}

export function useFokusProfil(): boolean {
  return useSyncExternalStore(
    (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    getFokusProfil,
    getFokusProfil,
  );
}
