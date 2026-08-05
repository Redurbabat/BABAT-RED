import type { TabId } from "../app/redOsSpaces";
import { alleTabsMitMeta, domainHome, domainVonTab } from "../registry/navigationRegistry";

/* Letzte interne Seite je Bereichs-App. Gespeichert wird nur eine bekannte
 * Tab-ID pro Domaene; private Einstiege werden nie automatisch geoeffnet. */

const KEY = "redOs.appLetzteSeite";
const PRIVATE_EINSTIEGE = new Set<TabId>(["passwort", "intima", "wohlprivat"]);

function leseAlle(): Record<string, string> {
  try {
    const roh: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return roh && typeof roh === "object" && !Array.isArray(roh)
      ? roh as Record<string, string>
      : {};
  } catch {
    return {};
  }
}

/** Merkt die letzte unkritische interne Seite der zugehoerigen Domaene. */
export function merkeLetzteBereichsSeite(tab: TabId): void {
  if (PRIVATE_EINSTIEGE.has(tab) || !alleTabsMitMeta()[tab]) return;
  const domain = domainVonTab(tab);
  const aktuell = leseAlle();
  aktuell[domain.id] = tab;
  try { localStorage.setItem(KEY, JSON.stringify(aktuell)); } catch { /* Session-only */ }
}

/** Gibt eine gueltige Seite derselben Domaene oder deren sicheren App-Start zurueck. */
export function leseLetzteBereichsSeite(bereichTab: TabId): TabId {
  const domain = domainVonTab(bereichTab);
  const fallback = domainHome(domain);
  const kandidat = leseAlle()[domain.id] as TabId | undefined;
  if (!kandidat || PRIVATE_EINSTIEGE.has(kandidat) || !alleTabsMitMeta()[kandidat]) return fallback;
  return domainVonTab(kandidat).id === domain.id ? kandidat : fallback;
}
