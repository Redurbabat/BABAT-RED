import type { DB, KalenderEvent } from "../../../../database/schema";

/** These optional settings keep the old PR's keys compatible without `any`. */
function bekannteIds(db: DB, werte: unknown, max: number): string[] {
  if (!Array.isArray(werte)) return [];
  const vorhanden = new Set(db.kalender.map(event => event.id));
  return [...new Set(werte.filter((id): id is string => typeof id === "string" && vorhanden.has(id)))].slice(0, max);
}
export function kalenderPins(db: DB): string[] { return bekannteIds(db, db.settings.kalenderGepinnt, 50); }
export function letzteKalenderTermine(db: DB): KalenderEvent[] {
  const byId = new Map(db.kalender.map(event => [event.id, event]));
  return bekannteIds(db, db.settings.kalenderZuletztGeoeffnet, 8).map(id => byId.get(id)!);
}
export function pinToggle(id: string) {
  return (db: DB) => {
    if (!db.kalender.some(event => event.id === id)) return;
    const bisher = kalenderPins(db);
    db.settings.kalenderGepinnt = bisher.includes(id) ? bisher.filter(key => key !== id) : [...bisher, id].slice(-50);
  };
}
export function vermerkeKalenderGeoeffnet(id: string) {
  return (db: DB) => {
    if (!db.kalender.some(event => event.id === id)) return;
    const bisher = bekannteIds(db, db.settings.kalenderZuletztGeoeffnet, 8);
    db.settings.kalenderZuletztGeoeffnet = [id, ...bisher.filter(key => key !== id)].slice(0, 8);
  };
}
export function sortiereMitPinsZuerst<T extends { id: string }>(events: T[], pins: string[]): T[] {
  const set = new Set(pins);
  return [...events.filter(event => set.has(event.id)), ...events.filter(event => !set.has(event.id))];
}
