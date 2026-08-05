import { describe, expect, it } from "vitest";
import { createDefaultDB, type DB, type RedOs } from "../database/schema";
import { iso } from "../utils/date";
import { baueTrends } from "./tagesTrends";

const HEUTE = "2026-07-21";
function vorTagen(n: number): string { const d = new Date(`${HEUTE}T00:00:00`); d.setDate(d.getDate() - n); return iso(d); }
function db(patch: (d: DB) => void): DB {
  const d = createDefaultDB();
  if (!d.redOs) d.redOs = {} as RedOs;
  patch(d);
  return d;
}

describe("baueTrends (Welle 4)", () => {
  it("frische DB liefert keine Trends", () => {
    expect(baueTrends(createDefaultDB(), HEUTE)).toHaveLength(0);
  });

  it("💧 Wasser-Schnitt über 7 Tage", () => {
    const d = db((x) => {
      x.gesundheit.wasser = [{ date: HEUTE, ml: 2000 }, { date: vorTagen(1), ml: 1000 }];
    });
    const t = baueTrends(d, HEUTE).find((x) => x.icon === "💧");
    expect(t).toBeTruthy();
    // (2000+1000)/7 = 428.57 → gerundet 429 ml/Tag
    expect(t!.titel).toContain("429");
  });

  it("✅ Gewohnheiten-Quote zählt nur aktive Tage", () => {
    const d = db((x) => {
      // tägliche Gewohnheit, an 3 der letzten 7 Tage erfüllt
      x.gewohnheiten = [{ id: "g1", name: "Lesen", ico: "📖", checks: [HEUTE, vorTagen(1), vorTagen(2)] }];
    });
    const t = baueTrends(d, HEUTE).find((x) => x.icon === "✅");
    expect(t).toBeTruthy();
    expect(t!.detail).toContain("3/7");
  });

  it("💰 Ausgaben-Vergleich mit Vorwoche", () => {
    const d = db((x) => {
      x.finanzen.eintraege = [
        { id: "a", betrag: 100, typ: "aus", kat: "", date: HEUTE, note: "", quelle: "" },
        { id: "b", betrag: 50, typ: "aus", kat: "", date: vorTagen(9), note: "", quelle: "" },
      ];
    });
    const t = baueTrends(d, HEUTE).find((x) => x.icon === "💰");
    expect(t).toBeTruthy();
    expect(t!.titel).toContain("100");
    expect(t!.detail).toContain("100%"); // 100 vs 50 = +100%
  });

  it("🎯 Ziel-Ø nur über offene Ziele", () => {
    const d = db((x) => {
      x.ziele = [
        { id: "z1", txt: "A", kat: "", frist: null, pct: 40, milestones: [], done: false, date: HEUTE },
        { id: "z2", txt: "B", kat: "", frist: null, pct: 80, milestones: [], done: false, date: HEUTE },
        { id: "z3", txt: "C", kat: "", frist: null, pct: 100, milestones: [], done: true, date: HEUTE },
      ];
    });
    const t = baueTrends(d, HEUTE).find((x) => x.icon === "🎯");
    expect(t!.titel).toContain("60%"); // (40+80)/2
  });
});
