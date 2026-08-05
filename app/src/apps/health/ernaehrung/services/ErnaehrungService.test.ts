import { describe, it, expect } from "vitest";
import { PLAN_META, ZYKLUS, EINKAUF_A, EINKAUF_B } from "../data/ernaehrungsplan";
import {
  zyklusTag, tageDiff, plusTage, imPlan, istWocheA, einkaufFuer, wocheAb, alleTageBisEnde, tageBisEnde, hauptmahlzeiten, finisher, tagFuer,
} from "./ErnaehrungService";

describe("ErnaehrungService", () => {
  it("Zyklustag: Start = Tag 1, fortlaufend mod 14", () => {
    expect(zyklusTag(PLAN_META.start)).toBe(1);
    expect(zyklusTag(plusTage(PLAN_META.start, 1))).toBe(2);
    expect(zyklusTag(plusTage(PLAN_META.start, 13))).toBe(14);
    expect(zyklusTag(plusTage(PLAN_META.start, 14))).toBe(1); // Zyklus wiederholt
    expect(zyklusTag(plusTage(PLAN_META.start, 28))).toBe(1);
  });

  it("tageDiff/plusTage sind konsistent (lokal)", () => {
    expect(tageDiff("2026-07-23", "2026-07-31")).toBe(8);
    expect(plusTage("2026-12-31", 0)).toBe("2026-12-31");
    expect(tageDiff(PLAN_META.start, PLAN_META.ende)).toBe(161); // 23.07 → 31.12
  });

  it("imPlan Grenzen inklusiv", () => {
    expect(imPlan(PLAN_META.start)).toBe(true);
    expect(imPlan(PLAN_META.ende)).toBe(true);
    expect(imPlan("2026-07-22")).toBe(false);
    expect(imPlan("2027-01-01")).toBe(false);
  });

  it("Woche A = Tag 1–7, B = 8–14; passende Einkaufsliste", () => {
    expect(istWocheA(1)).toBe(true);
    expect(istWocheA(7)).toBe(true);
    expect(istWocheA(8)).toBe(false);
    expect(einkaufFuer(PLAN_META.start).woche).toBe("A");
    expect(einkaufFuer(PLAN_META.start).positionen).toBe(EINKAUF_A);
    expect(einkaufFuer(plusTage(PLAN_META.start, 7)).woche).toBe("B");
    expect(einkaufFuer(plusTage(PLAN_META.start, 7)).positionen).toBe(EINKAUF_B);
  });

  it("Zyklus-Daten: 14 Tage, je 5 Mahlzeiten (4 + Finisher), ~4000 kcal", () => {
    expect(ZYKLUS).toHaveLength(14);
    for (const t of ZYKLUS) {
      expect(hauptmahlzeiten(t)).toHaveLength(4);
      expect(finisher(t)).toBeDefined();
      expect(t.summe.kcal).toBeGreaterThan(3900);
      expect(t.summe.kcal).toBeLessThan(4100);
      expect(t.summe.protein).toBeGreaterThan(195);
    }
  });

  it("wocheAb liefert bis 7 Plan-Tage, tageBisEnde zählt inkl. heute", () => {
    const w = wocheAb(PLAN_META.start);
    expect(w.length).toBe(7);
    expect(w[0].datum).toBe(PLAN_META.start);
    // ab Ende: nur der letzte Tag
    expect(wocheAb(PLAN_META.ende).length).toBe(1);
    expect(tageBisEnde(PLAN_META.ende)).toBe(1);
    expect(tageBisEnde(PLAN_META.start)).toBe(162);
  });

  it("alleTageBisEnde deckt lückenlos bis 31.12. ab", () => {
    const alle = alleTageBisEnde(PLAN_META.start);
    expect(alle[0].datum).toBe(PLAN_META.start);
    expect(alle[alle.length - 1].datum).toBe(PLAN_META.ende);
    expect(alle.length).toBe(162);
  });

  it("tagFuer verknüpft Datum → Zyklustag-Datensatz", () => {
    expect(tagFuer(PLAN_META.start).tag).toBe(1);
    expect(tagFuer(plusTage(PLAN_META.start, 4)).tag).toBe(5);
  });
});
