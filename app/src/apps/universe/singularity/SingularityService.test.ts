import { describe, it, expect } from "vitest";
import { singularityLage } from "./SingularityService";
import { createDefaultDB, createDefaultRedOs } from "../../../database/schema";
import type { DB } from "../../../database/schema";

/* RED Singularity fasst Life Score, alle Space-Status und die Agenten zu EINER
 * Lage zusammen. Da es viele Services aggregiert, sichern die Tests die
 * strukturellen Invarianten (kein Crash, Kappe 5, prio-Sortierung, Fallback). */

function db(): DB {
  const d = createDefaultDB();
  d.redOs = createDefaultRedOs();
  return d;
}

describe("singularityLage", () => {
  it("liefert eine wohlgeformte Lage ohne zu crashen", () => {
    const l = singularityLage(db());
    expect(Array.isArray(l.status)).toBe(true);
    expect(Array.isArray(l.vorschlaege)).toBe(true);
    expect(typeof l.dringend).toBe("number");
    expect(l.dringend).toBeGreaterThanOrEqual(0);
  });

  it("kappt Vorschläge auf 5 und sortiert nach Priorität", () => {
    const l = singularityLage(db());
    expect(l.vorschlaege.length).toBeLessThanOrEqual(5);
    for (let i = 1; i < l.vorschlaege.length; i++) {
      expect(l.vorschlaege[i - 1].prio).toBeLessThanOrEqual(l.vorschlaege[i].prio);
    }
  });

  it("liefert immer mindestens einen Vorschlag (Fallback)", () => {
    const l = singularityLage(db());
    expect(l.vorschlaege.length).toBeGreaterThanOrEqual(1);
    expect(l.vorschlaege[0].tab).toBeTruthy();
  });

  it("hält dringend im Einklang mit den dringlichen Status", () => {
    const l = singularityLage(db());
    expect(l.dringend).toBe(l.status.filter((s) => s.dringlich).length);
  });
});
