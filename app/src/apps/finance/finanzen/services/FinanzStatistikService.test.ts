import { describe, expect, it } from "vitest";
import type { FinanzEintrag } from "../../../../database/schema";
import { jahresvergleich, verfuegbareJahre } from "./FinanzStatistikService";

function e(over: Partial<FinanzEintrag>): FinanzEintrag {
  return { id: "x", betrag: 0, typ: "aus", kat: "Essen", date: "2026-07-15", note: "", quelle: "", ...over };
}

describe("FinanzStatistikService", () => {
  it("jahresvergleich: 12 Monate, aktuell vs. Vorjahr (nur Ausgaben)", () => {
    const v = jahresvergleich([
      e({ typ: "aus", betrag: 100, date: "2026-03-10" }),
      e({ typ: "aus", betrag: 40, date: "2025-03-05" }),
      e({ typ: "ein", betrag: 999, date: "2026-03-01" }),
    ], 2026);
    expect(v).toHaveLength(12);
    expect(v.find((m) => m.monat === 3)).toEqual({ monat: 3, aktuell: 100, vorjahr: 40 });
    expect(v.find((m) => m.monat === 1)).toEqual({ monat: 1, aktuell: 0, vorjahr: 0 });
  });

  it("verfuegbareJahre: eindeutige Jahre, absteigend", () => {
    expect(verfuegbareJahre([
      e({ date: "2026-01-01" }),
      e({ date: "2024-12-31" }),
      e({ date: "2026-06-01" }),
    ])).toEqual([2026, 2024]);
    expect(verfuegbareJahre([])).toEqual([]);
  });
});
