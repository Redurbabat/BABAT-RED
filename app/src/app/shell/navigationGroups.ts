import { domainRegistry, type DomainDefinition, type DomainId } from "../../kernel/registry/domainRegistry";

/* ============================================================
 * 🧭 Sichtbare Navigations-Gruppen
 *
 * Die technische Domänen-Struktur (Registry V3, 11 Produkt-Apps)
 * bleibt unverändert. Für die Sidebar werden diese elf Apps in
 * fünf verständliche Gruppen gebündelt, damit die Navigation nicht
 * wie eine Liste aus 200 Modulen wirkt.
 *
 * Kein Bereich verschwindet: jede Domäne steht in genau einer Gruppe.
 * ============================================================ */

export interface NavigationGroup {
  id: string;
  label: string;
  domainIds: readonly DomainId[];
}

export const NAVIGATION_GROUPS: readonly NavigationGroup[] = [
  { id: "start", label: "Start", domainIds: ["home"] },
  { id: "arbeit", label: "Arbeit", domainIds: ["time", "projects"] },
  { id: "leben", label: "Leben", domainIds: ["health", "finance"] },
  { id: "wissen", label: "Wissen", domainIds: ["knowledge", "files"] },
  { id: "system", label: "System", domainIds: ["ai", "tools", "universe", "system"] },
] as const;

export interface ResolvedNavigationGroup extends NavigationGroup {
  domains: readonly DomainDefinition[];
}

/** Gruppen mit aufgelösten Domänen — Reihenfolge ist die Anzeigereihenfolge. */
export function navigationGroups(): readonly ResolvedNavigationGroup[] {
  return NAVIGATION_GROUPS.map((group) => ({
    ...group,
    domains: group.domainIds.map((id) => domainRegistry[id]),
  }));
}

/** Zu welcher Gruppe gehört eine Domäne? (für aktive Zustände) */
export function groupForDomain(domainId: DomainId): NavigationGroup | undefined {
  return NAVIGATION_GROUPS.find((group) => group.domainIds.includes(domainId));
}
