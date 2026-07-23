import { describe, expect, it, beforeEach } from "vitest";
import { createDefaultDB } from "../../../../database/schema";
import { neueBereichsSignale } from "./BereichsSignale";
import { sichtbareEntdeckungen } from "./DiscoverService";

/* Wächter der Intelligenz-Schicht: die neuen Bereiche (localStorage) müssen
 * als Signale in Discover/Dashboard/Mitarbeiter (= sichtbareEntdeckungen)
 * ankommen. baueEntdeckungen bleibt pure; hier lebt der localStorage-Pfad. */

const H = "2026-07-22";

describe("BereichsSignale-Integration", () => {
  beforeEach(() => { localStorage.clear(); });

  it("neueBereichsSignale erzeugt ein Countdown-Signal aus dem Store", () => {
    localStorage.setItem("redOs.countdowns", JSON.stringify([{ id: "1", titel: "Kundentermin", datum: H, emoji: "📞" }]));
    expect(neueBereichsSignale(H).some((s) => s.titel.includes("Kundentermin"))).toBe(true);
  });

  it("sichtbareEntdeckungen bündelt neue Bereichs-Signale ein", () => {
    localStorage.setItem("redOs.countdowns", JSON.stringify([{ id: "1", titel: "Kundentermin", datum: H, emoji: "📞" }]));
    const alle = sichtbareEntdeckungen(createDefaultDB(), H);
    expect(alle.some((s) => s.titel.includes("Kundentermin"))).toBe(true);
    // nach Priorität sortiert (kleiner zuerst)
    for (let i = 1; i < alle.length; i++) expect(alle[i].prio).toBeGreaterThanOrEqual(alle[i - 1].prio);
  });

  it("leere Stores werfen nicht und liefern ein Array", () => {
    expect(Array.isArray(neueBereichsSignale(H))).toBe(true);
  });
});
