import { describe, expect, it } from "vitest";
import { calcStreak } from "../services/GewohnheitenService";
import { iso } from "../../../../utils/date";

/* Die EINE tolerante Streak-Logik (Audit 2026-07-09: heute offen → ab gestern). */

function tagVor(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return iso(d);
}

describe("calcStreak", () => {
  it("ohne Checks = 0", () => {
    expect(calcStreak({ checks: [], tage: undefined })).toBe(0);
  });

  it("heute noch offen → Streak zählt tolerant ab gestern", () => {
    expect(calcStreak({ checks: [tagVor(1), tagVor(2)], tage: undefined })).toBe(2);
  });

  it("heute erledigt → heute zählt mit", () => {
    expect(calcStreak({ checks: [tagVor(0), tagVor(1), tagVor(2)], tage: undefined })).toBe(3);
  });

  it("Lücke vorgestern bricht den Streak", () => {
    expect(calcStreak({ checks: [tagVor(0), tagVor(1), tagVor(3)], tage: undefined })).toBe(2);
  });
});
