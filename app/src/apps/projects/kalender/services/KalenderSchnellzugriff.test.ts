import { describe, expect, it } from "vitest";
import type { DB, KalenderEvent } from "../../../../database/schema";
import { kalenderPins, letzteKalenderTermine, pinToggle, sortiereMitPinsZuerst, vermerkeKalenderGeoeffnet } from "./KalenderSchnellzugriff";

const database = (): DB => ({ kalender: Array.from({ length: 12 }, (_, i) => ({ id: `e${i}` } as KalenderEvent)), settings: {} } as DB);

describe("Schnellzugriff auf vorhandene Kalenderdaten", () => {
  it("liest alte optionale Settings-Schlüssel defensiv, ohne sie beim Lesen zu verändern", () => {
    const db = database();
    db.settings.kalenderGepinnt = ["e1", "missing", "e1", 42] as unknown as string[];
    const before = structuredClone(db);
    expect(kalenderPins(db)).toEqual(["e1"]);
    expect(db).toEqual(before);
  });
  it("pinnt nur eigene vorhandene Termine und löscht dabei keinen Termin", () => {
    const db = database(), before = structuredClone(db.kalender);
    pinToggle("e1")(db); pinToggle("foreign")(db);
    expect(kalenderPins(db)).toEqual(["e1"]);
    pinToggle("e1")(db);
    expect(kalenderPins(db)).toEqual([]);
    expect(db.kalender).toEqual(before);
  });
  it("bewahrt eine stabile Reihenfolge innerhalb angehefteter und übriger Termine", () => {
    const events = [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "b" }];
    expect(sortiereMitPinsZuerst(events, ["b"])).toEqual([events[1], events[3], events[0], events[2]]);
    expect(events.map(event => event.id)).toEqual(["a", "b", "c", "b"]);
  });
  it("begrenzt zuletzt geöffnet auf acht echte IDs und verschiebt Wiederbesuche nach vorn", () => {
    const db = database();
    for (const event of db.kalender) vermerkeKalenderGeoeffnet(event.id)(db);
    expect(letzteKalenderTermine(db).map(e => e.id)).toEqual(["e11", "e10", "e9", "e8", "e7", "e6", "e5", "e4"]);
    vermerkeKalenderGeoeffnet("e7")(db); vermerkeKalenderGeoeffnet("foreign")(db);
    expect(letzteKalenderTermine(db).map(e => e.id)).toEqual(["e7", "e11", "e10", "e9", "e8", "e6", "e5", "e4"]);
    db.kalender = db.kalender.filter(e => e.id !== "e7");
    expect(letzteKalenderTermine(db)).toHaveLength(7);
  });
});
