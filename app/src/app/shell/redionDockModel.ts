import { QUIET_AREAS, type QuietAreaId } from "./quietAreas";

/* One routing source: the registered Quiet Areas. No duplicated destination
 * list in the dock or a separate history from the app's existing router. */
export const MAX_DOCK_DESTINATIONS = 5;
export const DOCK_UPWARD_THRESHOLD_PX = 20;

export function dockDestinations(areaId: QuietAreaId) {
  const area = QUIET_AREAS.find((item) => item.id === areaId);
  return area?.entries.slice(0, MAX_DOCK_DESTINATIONS) ?? [];
}

/** Tap and hold are not a menu gesture; sideways travel belongs to TabBar. */
export function isUpwardDockGesture(dx: number, dy: number): boolean {
  return dy < -DOCK_UPWARD_THRESHOLD_PX && -dy > Math.abs(dx) * 0.85;
}
