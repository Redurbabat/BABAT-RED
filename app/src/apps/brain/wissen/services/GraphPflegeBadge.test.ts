import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDefaultDB, createDefaultRedOs } from "../../../../database/schema";
import type { WissenNotiz } from "../../../../database/schema";
import * as pflege from "./GraphPflegeService";
import { badgeCacheLeeren, offeneVorschlaegeGecacht } from "./GraphPflegeBadge";
const note = (id: string): WissenNotiz => ({ id, titel: id, inhalt: "", erstellt: "2026-01-01", geaendert: "2026-01-01", vorlage: false, favorit: false, ordner: "inbox" });
function daten(anzahl = 9) {
  const db = createDefaultDB(); db.redOs = { ...createDefaultRedOs(), notizen: Array.from({ length: anzahl }, (_, i) => note(`Notiz ${i}`)) }; return db;
}
beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-10-31T12:00:00")); localStorage.removeItem("redOs.pflegeAbgelehnt"); badgeCacheLeeren(); });
afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });
describe("Graph-Pflege-Badge", () => {
  it("zählt alle Vorschläge statt einer versteckten Siebenerkappe und bleibt lesend", () => {
    const db = daten(), vorher = structuredClone(db);
    expect(offeneVorschlaegeGecacht(db)).toBe(9);
    expect(db).toEqual(vorher);
  });
  it("berechnet denselben Snapshot nicht bei jedem Render, neue Snapshots aber sofort", () => {
    const db = daten(); const scan = vi.spyOn(pflege, "baueVorschlaege");
    expect(offeneVorschlaegeGecacht(db)).toBe(9);
    expect(offeneVorschlaegeGecacht(db)).toBe(9);
    expect(scan).toHaveBeenCalledTimes(1);
    expect(offeneVorschlaegeGecacht(daten(1))).toBe(1);
    expect(scan).toHaveBeenCalledTimes(2);
    vi.advanceTimersByTime(30001);
    offeneVorschlaegeGecacht(db);
    expect(scan).toHaveBeenCalledTimes(3);
  });
  it("verwirft nach Ablehnen und explizitem Neu-Scan sofort den Cache", () => {
    const db = daten(1);
    expect(offeneVorschlaegeGecacht(db)).toBe(1);
    pflege.lehneVorschlagAb("waise:Notiz 0");
    expect(offeneVorschlaegeGecacht(db)).toBe(0);
    const event = vi.fn(); window.addEventListener("red-badges", event);
    badgeCacheLeeren();
    window.removeEventListener("red-badges", event);
    expect(event).toHaveBeenCalledOnce();
  });
  it("übersieht keine In-place-Änderung und scannt bei fachfremdem DB-Update nicht erneut", () => {
    const db = daten(2); const scan = vi.spyOn(pflege, "baueVorschlaege");
    expect(offeneVorschlaegeGecacht(db)).toBe(2);
    offeneVorschlaegeGecacht({ ...db, settings: { ...db.settings, fontSize: "18" } });
    expect(scan).toHaveBeenCalledTimes(1);
    db.redOs!.notizen[0].inhalt = "[[Notiz 1]]";
    expect(offeneVorschlaegeGecacht(db)).toBe(0);
    expect(scan).toHaveBeenCalledTimes(2);
    db.redOs!.notizen[0].vorlage = true;
    expect(offeneVorschlaegeGecacht(db)).toBe(1);
  });
});
