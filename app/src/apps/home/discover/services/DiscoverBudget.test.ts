import { describe, expect, it } from "vitest";
import { baueEntdeckungen } from "./DiscoverService";
import { dbStore } from "../../../../database/store";
import type { DB } from "../../../../database/schema";

/* Budget-Insight in RED Discover: feuert nur, wenn der Nutzer ein Budget gesetzt hat,
 * und meldet Überschreitung im laufenden Monat. Deterministisch (fester heute-String). */

const HEUTE = "2026-03-10";

function mitBudget(budget: Record<string, number>, eintraege: unknown[]): DB {
  const base = dbStore.getSnapshot();
  return {
    ...base,
    redOs: { ...base.redOs, budgets: budget },
    finanzen: { ...base.finanzen, eintraege },
  } as unknown as DB;
}

describe("baueEntdeckungen — Budget-Insight", () => {
  it("meldet überschrittenes Budget im laufenden Monat", () => {
    const db = mitBudget({ Essen: 100 }, [
      { id: "a", typ: "aus", betrag: 130, date: "2026-03-04", kat: "Essen", note: "", quelle: "" },
    ]);
    const ins = baueEntdeckungen(db, HEUTE);
    const b = ins.find((e) => e.titel.includes("Budget überschritten"));
    expect(b).toBeTruthy();
    expect(b!.detail).toContain("Essen");
  });

  it("feuert NICHT ohne gesetztes Budget", () => {
    const db = mitBudget({}, [
      { id: "a", typ: "aus", betrag: 130, date: "2026-03-04", kat: "Essen", note: "", quelle: "" },
    ]);
    const ins = baueEntdeckungen(db, HEUTE);
    expect(ins.some((e) => e.titel.includes("Budget"))).toBe(false);
  });
});
