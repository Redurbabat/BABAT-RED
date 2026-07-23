import { useSyncExternalStore } from "react";
import type { TabId } from "../app/redOsSpaces";

/* ============================================================
 * 🪟 RED App-Modus — jeder Bereich als eigenständige App.
 * Ein Anzeige-Modus (KEIN zweiter Datenbestand): ist eine App aktiv,
 * zeigt RED NUR diesen einen Bereich vollflächig, blendet die gesamte
 * übrige Navigation aus und sperrt den Weg in andere Bereiche. Umschalten
 * über das Profil (App-Umschalter, Instagram-Account-Stil). „alle" =
 * der normale Vollmodus (alles zusammen), bleibt unverändert.
 * Muster: settings/redSound.ts (Store + useSyncExternalStore, gerätelokal).
 * ============================================================ */

export interface AppItem { tab: TabId; label: string; icon: string; }

/** Schnellwahl-Apps im Umschalter (Nutzer-Wahl: „Lernen" = Übersicht). */
export const APP_FAVORITEN: AppItem[] = [
  { tab: "kalender", label: "Kalender", icon: "📅" },
  { tab: "notizen", label: "Notizen", icon: "📝" },
  { tab: "learning", label: "Lernen", icon: "🎓" },
  { tab: "gym", label: "Gym", icon: "🏋️" },
];

/** Aktive App: "alle" = Vollmodus, sonst der Ziel-Tab der Einzel-App. */
export type AktiveApp = "alle" | TabId;

const KEY = "redOs.appModus";

function lese(): AktiveApp {
  try {
    const v = localStorage.getItem(KEY);
    return v && v !== "alle" ? (v as TabId) : "alle";
  } catch {
    return "alle";
  }
}

let aktuell: AktiveApp = lese();
const listeners = new Set<() => void>();

export function getAktiveApp(): AktiveApp {
  return aktuell;
}

export function imAppModus(): boolean {
  return aktuell !== "alle";
}

export function setAktiveApp(app: AktiveApp) {
  aktuell = app;
  try { localStorage.setItem(KEY, app); } catch { /* Session-only */ }
  listeners.forEach((l) => l());
}

export function useAktiveApp(): AktiveApp {
  return useSyncExternalStore(
    (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    getAktiveApp,
    getAktiveApp,
  );
}
