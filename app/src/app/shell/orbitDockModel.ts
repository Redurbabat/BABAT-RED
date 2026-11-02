import type { TabId } from "../redOsSpaces";
import { QUIET_AREAS } from "./quietAreas";

/** Only registered navigation routes may enter the persisted dock state. */
export const ORBIT_PIN_STORAGE_KEY = "redOs.orbitDock.pins.v1";
export const ORBIT_PIN_LIMIT = 6;
export const ORBIT_DEFAULT_PINS: readonly TabId[] = ["kalender", "notizen", "finanzen"];

export const ORBIT_SHORTCUTS = QUIET_AREAS.flatMap((area) =>
  area.entries.map((entry) => ({ ...entry, areaId: area.id })),
);

const validRoutes = new Set(ORBIT_SHORTCUTS.map((entry) => entry.tab));

export function cleanOrbitPins(value: unknown): TabId[] {
  if (!Array.isArray(value)) return [...ORBIT_DEFAULT_PINS];
  const result: TabId[] = [];
  for (const item of value) {
    if (typeof item === "string" && validRoutes.has(item as TabId) && !result.includes(item as TabId)) {
      result.push(item as TabId);
      if (result.length === ORBIT_PIN_LIMIT) break;
    }
  }
  return result;
}

export function toggleOrbitPin(current: readonly TabId[], tab: TabId): TabId[] {
  if (!validRoutes.has(tab)) return [...current];
  return current.includes(tab) ? current.filter((item) => item !== tab)
    : cleanOrbitPins([...current, tab]);
}

export function reorderOrbitPin(current: readonly TabId[], from: TabId, to: TabId): TabId[] {
  const start = current.indexOf(from);
  const end = current.indexOf(to);
  if (start < 0 || end < 0 || start === end) return [...current];
  const reordered = [...current];
  reordered.splice(start, 1);
  reordered.splice(end, 0, from);
  return reordered;
}

/** Keep desktop and iPhone web docks on the same local preference. */
export function readOrbitPins(): TabId[] {
  try {
    const saved = localStorage.getItem(ORBIT_PIN_STORAGE_KEY);
    return saved === null ? [...ORBIT_DEFAULT_PINS] : cleanOrbitPins(JSON.parse(saved));
  } catch { return [...ORBIT_DEFAULT_PINS]; }
}
