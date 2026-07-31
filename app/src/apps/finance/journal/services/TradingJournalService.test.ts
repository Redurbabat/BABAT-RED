import { describe, expect, it } from "vitest";
import type { TradeEintrag } from "../../../../database/schema";
import { tradePnl, equityKurve } from "./TradingJournalService";

function t(over: Partial<TradeEintrag>): TradeEintrag {
  return { id: "x", symbol: "AAPL", richtung: "long", einstieg: 100, ausstieg: 110, menge: 1, datum: "2026-07-01", datumAusstieg: "2026-07-02", grund: "", lektion: "", ...over };
}

describe("TradingJournalService", () => {
  describe("tradePnl", () => {
    it("long: (Ausstieg − Einstieg) × Menge", () => {
      expect(tradePnl(t({ richtung: "long", einstieg: 100, ausstieg: 110, menge: 2 }))).toBe(20);
    });
    it("short: (Einstieg − Ausstieg) × Menge", () => {
      expect(tradePnl(t({ richtung: "short", einstieg: 100, ausstieg: 90, menge: 2 }))).toBe(20);
    });
    it("offener Trade → null", () => {
      expect(tradePnl(t({ ausstieg: null }))).toBeNull();
    });
  });

  it("equityKurve: kumuliert P&L, offene übersprungen", () => {
    expect(equityKurve([
      t({ richtung: "long", einstieg: 100, ausstieg: 110, menge: 1 }),
      t({ ausstieg: null }),
      t({ richtung: "short", einstieg: 100, ausstieg: 90, menge: 2 }),
      t({ richtung: "long", einstieg: 100, ausstieg: 95, menge: 1 }),
    ])).toEqual([
      { i: 1, kumuliert: 10 },
      { i: 2, kumuliert: 30 },
      { i: 3, kumuliert: 25 },
    ]);
    expect(equityKurve([])).toEqual([]);
  });
});
