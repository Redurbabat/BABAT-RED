import type { TabId } from "../app/redOsSpaces";
import {
  DOMAINS,
  domainHome,
  domainVonTab,
  type NavDomain,
} from "../registry/navigationRegistry";

/** Ein sichtbarer RED-Bereich, der im Einzel-App-Modus gestartet werden kann. */
export interface BereichApp {
  id: string;
  label: string;
  shortLabel: string;
  tone: string;
  accent: string;
  homeTab: TabId;
}

function alsBereichApp(domain: NavDomain): BereichApp {
  return {
    id: domain.id,
    label: domain.label,
    shortLabel: domain.shortLabel,
    tone: domain.tone,
    accent: domain.accent,
    homeTab: domainHome(domain),
  };
}

/** Eine Quelle der Wahrheit für den Instagram-artigen Bereichswechsel. */
export const BEREICH_APPS: BereichApp[] = DOMAINS.map(alsBereichApp);

/** Alte Modul-Favoriten werden additiv auf die Startseite ihres Bereichs migriert. */
export function normalisiereBereichTab(tab: TabId): TabId {
  return domainHome(domainVonTab(tab));
}

export function bereichAppVonTab(tab: TabId): BereichApp {
  return alsBereichApp(domainVonTab(tab));
}

export function istTabInBereich(tab: TabId, bereichTab: TabId): boolean {
  return domainVonTab(tab).id === domainVonTab(bereichTab).id;
}
