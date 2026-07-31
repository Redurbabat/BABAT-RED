import { describe, expect, it } from "vitest";
import type { FinanzEintrag } from "../../../../database/schema";
import {
  computeTotals,
  kategorienAnalyse,
  fixVariabelSplit,
  monatsBericht,
  monatsTrend,
  verfuegbareMonate,
} from "./FinanzenService";

/* Erste Testabdeckung fürs Analytik-Herz (war fast ungetestet). Reine
 * Funktionen über FinanzEintrag[] → deterministisch. */
function e(over: Partial<FinanzEintrag>): FinanzEintrag {
  return { id: "x", betrag: 0, typ: "aus", kat: "Essen", date: "2026-07-15", note: "", quelle: "", ...over };
}

describe("FinanzenService", () => {
  it("computeTotals: Einnahmen/Ausgaben/Bilanz", () => {
    expect(computeTotals([
      e({ typ: "ein", betrag: 100 }),
      e({ typ: "aus", betrag: 30 }),
      e({ typ: "aus", betrag: 20 }),
    ])).toEqual({ einnahmen: 100, ausgaben: 50, bilanz: 50 });
  });

  describe("kategorienAnalyse", () => {
    const eintraege = [
      e({ typ: "aus", kat: "Essen", betrag: 60 }),
      e({ typ: "aus", kat: "Essen", betrag: 20 }),
      e({ typ: "aus", kat: "Auto", betrag: 20 }),
      e({ typ: "ein", kat: "Lohn", betrag: 500 }),
    ];
    it("summiert je Kategorie, nur Ausgaben, sortiert absteigend + Anteil %", () => {
      const a = kategorienAnalyse(eintraege);
      expect(a.map((k) => k.kat)).toEqual(["Essen", "Auto"]);
      expect(a[0]).toEqual({ kat: "Essen", summe: 80, anteil: 80 });
      expect(a[1]).toEqual({ kat: "Auto", summe: 20, anteil: 20 });
    });
    it("filtert nach Monats-Prefix", () => {
      const a = kategorienAnalyse([
        e({ typ: "aus", kat: "Essen", betrag: 10, date: "2026-06-01" }),
        e({ typ: "aus", kat: "Essen", betrag: 40, date: "2026-07-01" }),
      ], "2026-07");
      expect(a).toEqual([{ kat: "Essen", summe: 40, anteil: 100 }]);
    });
    it("leere Kategorie → 'Sonstiges'", () => {
      expect(kategorienAnalyse([e({ typ: "aus", kat: "", betrag: 5 })])[0].kat).toBe("Sonstiges");
    });
  });

  it("fixVariabelSplit: teilt nach markierten Fixkategorien im Monat", () => {
    expect(fixVariabelSplit([
      e({ typ: "aus", kat: "Miete", betrag: 1200, date: "2026-07-01" }),
      e({ typ: "aus", kat: "Essen", betrag: 300, date: "2026-07-05" }),
      e({ typ: "aus", kat: "Miete", betrag: 1200, date: "2026-06-01" }),
    ], { Miete: true }, "2026-07")).toEqual({ fix: 1200, variabel: 300 });
  });

  it("monatsBericht: Summen + größte Ausgabe + Top-Kategorien", () => {
    const b = monatsBericht([
      e({ typ: "ein", betrag: 500, date: "2026-07-01" }),
      e({ typ: "aus", kat: "Essen", betrag: 80, date: "2026-07-02" }),
      e({ typ: "aus", kat: "Auto", betrag: 120, date: "2026-07-03" }),
    ], "2026-07");
    expect(b.einnahmen).toBe(500);
    expect(b.ausgaben).toBe(200);
    expect(b.bilanz).toBe(300);
    expect(b.anzahl).toBe(3);
    expect(b.groessteAusgabe?.kat).toBe("Auto");
    expect(b.topKategorien[0].kat).toBe("Auto");
  });

  it("monatsTrend: n Punkte, ältester zuerst, aktueller Monat gezählt", () => {
    const heute = new Date();
    const mm = `${heute.getFullYear()}-${String(heute.getMonth() + 1).padStart(2, "0")}`;
    const t = monatsTrend([e({ typ: "aus", betrag: 50, date: `${mm}-15` })], 3);
    expect(t).toHaveLength(3);
    expect(t[2].monat).toBe(mm);
    expect(t[2].ausgaben).toBe(50);
    expect(t[0].ausgaben).toBe(0);
  });

  it("verfuegbareMonate: eindeutige YYYY-MM, absteigend", () => {
    expect(verfuegbareMonate([
      e({ date: "2026-07-15" }),
      e({ date: "2026-07-20" }),
      e({ date: "2026-05-01" }),
    ])).toEqual(["2026-07", "2026-05"]);
  });
});
