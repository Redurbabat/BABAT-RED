import { describe, expect, it } from "vitest";
import { createDefaultDB, type DB, type TradeEintrag } from "../../../../database/schema";
import { ros } from "../../../brain/wissen/services/WissenService";
import { equityVerlauf, tradePnl } from "./TradingJournalService";

/* Welle B: Equity-Kurve — kumulierte P&L geschlossener Trades,
 * nach Ausstiegsdatum aufsteigend (Liste ist unshift-neueste-zuerst!). */

function trade(id: string, patch?: Partial<TradeEintrag>): TradeEintrag {
  return {
    id, symbol: id.toUpperCase(), richtung: "long", einstieg: 100, ausstieg: null,
    menge: 1, datum: "2026-07-01", datumAusstieg: "", grund: "", lektion: "", ...patch,
  };
}

function dbMit(trades: TradeEintrag[]): DB {
  const d = createDefaultDB();
  ros(d).trades = trades;
  return d;
}

describe("equityVerlauf", () => {
  it("sortiert nach Ausstiegsdatum aufsteigend (Liste kommt neueste-zuerst)", () => {
    // unshift-Ordnung: der zuletzt geschlossene Trade steht vorn
    const d = dbMit([
      trade("c", { ausstieg: 130, datumAusstieg: "2026-07-30" }),
      trade("b", { ausstieg: 90, datumAusstieg: "2026-07-20" }),
      trade("a", { ausstieg: 110, datumAusstieg: "2026-07-10" }),
    ]);
    expect(equityVerlauf(d).map((p) => p.datum)).toEqual(["2026-07-10", "2026-07-20", "2026-07-30"]);
  });

  it("kumuliert die P&L-Summe korrekt", () => {
    const d = dbMit([
      trade("a", { ausstieg: 110, datumAusstieg: "2026-07-10" }), // +10
      trade("b", { ausstieg: 90, datumAusstieg: "2026-07-20" }),  // -10
      trade("c", { ausstieg: 130, datumAusstieg: "2026-07-30" }), // +30
    ]);
    expect(equityVerlauf(d).map((p) => p.equity)).toEqual([10, 0, 30]);
  });

  it("ignoriert offene Trades", () => {
    const d = dbMit([
      trade("offen"),
      trade("zu", { ausstieg: 120, datumAusstieg: "2026-07-15" }),
    ]);
    const kurve = equityVerlauf(d);
    expect(kurve).toHaveLength(1);
    expect(kurve[0].symbol).toBe("ZU");
  });

  it("rechnet Short-Trades richtig (Einstieg über Ausstieg = Gewinn)", () => {
    const s = trade("s", { richtung: "short", einstieg: 200, ausstieg: 150, menge: 2, datumAusstieg: "2026-07-05" });
    expect(tradePnl(s)).toBe(100);
    const d = dbMit([s, trade("l", { ausstieg: 110, datumAusstieg: "2026-07-06" })]);
    expect(equityVerlauf(d).map((p) => p.equity)).toEqual([100, 110]);
  });

  it("fällt bei leerem Ausstiegsdatum auf das Einstiegsdatum zurück", () => {
    const d = dbMit([trade("x", { ausstieg: 105, datum: "2026-07-03" })]);
    expect(equityVerlauf(d)[0].datum).toBe("2026-07-03");
  });

  it("liefert leer bei weniger als einem geschlossenen Trade", () => {
    expect(equityVerlauf(createDefaultDB())).toEqual([]);
    expect(equityVerlauf(dbMit([trade("offen")]))).toEqual([]);
  });
});
