import { describe, expect, it } from "vitest";
import { leuchtdichte, tinteAuf, verhaeltnis, zuRgb } from "./kontrast";

describe("Lesbare Tinte auf einer Fläche", () => {
  it("liest die drei üblichen Schreibweisen", () => {
    expect(zuRgb("#fff")).toEqual([255, 255, 255]);
    expect(zuRgb("#7686a2")).toEqual([118, 134, 162]);
    expect(zuRgb("rgb(118, 134, 162)")).toEqual([118, 134, 162]);
    expect(zuRgb("var(--irgendwas)")).toBeNull();
  });

  it("wählt Dunkel, wo Weiss durchfallen würde", () => {
    // gemessen: Weiss auf #7686a2 ergibt 3,68 : 1 — unter AA
    expect(tinteAuf("#7686a2")).toBe("#101012");
    expect(tinteAuf("#8fa5ae")).toBe("#101012");
    expect(tinteAuf("#fbbf24")).toBe("#101012");
    expect(tinteAuf("#34d399")).toBe("#101012");
  });

  it("wählt Weiss auf dunklen Flächen", () => {
    expect(tinteAuf("#101012")).toBe("#ffffff");
    expect(tinteAuf("#5b3ce0")).toBe("#ffffff");
    expect(tinteAuf("#8f2d38")).toBe("#ffffff");
  });

  it("erreicht mit der gewählten Tinte überall mindestens AA für grosse Schrift", () => {
    const flaechen = ["#7686a2", "#8fa5ae", "#e0404d", "#fbbf24", "#34d399", "#5b3ce0", "#f08b95", "#101012"];
    for (const flaeche of flaechen) {
      const rgb = zuRgb(flaeche)!;
      const tinte = zuRgb(tinteAuf(flaeche))!;
      const wert = verhaeltnis(leuchtdichte(...rgb), leuchtdichte(...tinte));
      expect(wert, `${flaeche} -> ${tinteAuf(flaeche)}`).toBeGreaterThanOrEqual(3);
    }
  });

  it("fällt bei unlesbarer Eingabe auf Weiss zurück — den bisherigen Wert", () => {
    expect(tinteAuf("")).toBe("#ffffff");
    expect(tinteAuf("currentColor")).toBe("#ffffff");
  });
});
