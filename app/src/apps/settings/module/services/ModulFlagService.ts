import type { TabId } from "../../../../app/redOsSpaces";
import {
  featureForTab,
  featureRegistry,
  type FeatureVisibility,
} from "../../../../kernel/registry/featureRegistry";

const KEY = "redOs.moduleVisibility.v3";
const LEGACY_KEY = "redOs.moduleFlags";
export const MODULE_VISIBILITY_EVENT = "red-module-flags";

type VisibilityRecord = Partial<Record<TabId, FeatureVisibility>>;

function isVisibility(value: unknown): value is FeatureVisibility {
  return value === "visible" || value === "searchOnly" || value === "disabled";
}

function readStored(): VisibilityRecord {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return Object.fromEntries(
      Object.entries(parsed).filter(([, value]) => isVisibility(value)),
    ) as VisibilityRecord;
  } catch {
    return {};
  }
}

function readLegacy(): VisibilityRecord {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(LEGACY_KEY) ?? "{}");
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return Object.fromEntries(
      Object.entries(parsed)
        .filter(([, value]) => value === false)
        .map(([tab]) => [tab, "searchOnly"]),
    ) as VisibilityRecord;
  } catch {
    return {};
  }
}

function read(): VisibilityRecord {
  const current = readStored();
  if (Object.keys(current).length > 0) return current;
  const migrated = readLegacy();
  if (Object.keys(migrated).length > 0) {
    try { localStorage.setItem(KEY, JSON.stringify(migrated)); } catch { /* optional device preference */ }
  }
  return migrated;
}

function write(record: VisibilityRecord): void {
  localStorage.setItem(KEY, JSON.stringify(record));
  if (typeof window !== "undefined") window.dispatchEvent(new Event(MODULE_VISIBILITY_EVENT));
}

export function moduleVisibility(tab: TabId): FeatureVisibility {
  const feature = featureForTab(tab);
  if (feature?.core) return "visible";
  return read()[tab] ?? feature?.defaultVisibility ?? "visible";
}

export function setModuleVisibility(tab: TabId, visibility: FeatureVisibility): boolean {
  const feature = featureForTab(tab);
  if (feature?.core && visibility !== "visible") return false;
  const record = read();
  if (visibility === feature?.defaultVisibility || (!feature && visibility === "visible")) delete record[tab];
  else record[tab] = visibility;
  try {
    write(record);
    return true;
  } catch {
    return false;
  }
}

export function moduleVisibleInNavigation(tab: TabId): boolean {
  return moduleVisibility(tab) === "visible";
}

export function moduleVisibleInSearch(tab: TabId, includeDisabled = false): boolean {
  return includeDisabled || moduleVisibility(tab) !== "disabled";
}

export function isCoreModule(tab: TabId): boolean {
  return !!featureForTab(tab)?.core;
}

export function resetModuleVisibility(): boolean {
  try {
    localStorage.removeItem(KEY);
    localStorage.removeItem(LEGACY_KEY);
    if (typeof window !== "undefined") window.dispatchEvent(new Event(MODULE_VISIBILITY_EVENT));
    return true;
  } catch {
    return false;
  }
}

export function moduleVisibilityCounts(): Record<FeatureVisibility, number> {
  return featureRegistry.reduce<Record<FeatureVisibility, number>>((counts, feature) => {
    counts[moduleVisibility(feature.legacyTab)] += 1;
    return counts;
  }, { visible: 0, searchOnly: 0, disabled: 0 });
}

// Compatibility API for legacy navigation callers during the Registry V3 cutover.
export const modulSichtbar = moduleVisibleInNavigation;
export const istGeschuetzt = isCoreModule;
export function setzeModulSichtbar(tab: TabId, sichtbar: boolean): void {
  setModuleVisibility(tab, sichtbar ? "visible" : "searchOnly");
}
export function alleFlagsZuruecksetzen(): void { resetModuleVisibility(); }
export function anzahlAusgeblendet(): number {
  const counts = moduleVisibilityCounts();
  return counts.searchOnly + counts.disabled;
}
