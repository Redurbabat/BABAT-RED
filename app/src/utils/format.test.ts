import { describe, expect, it } from "vitest";
import { formatDate, formatDateTime, formatNumber, formatUnit } from "./format";

describe("RED Formatierung", () => {
  it("formatiert Zahlen und Einheiten mit de-CH", () => {
    expect(formatNumber(1234.5)).toMatch(/1['’]234/);
    expect(formatUnit(12.5, "km")).toContain("km");
  });

  it("formatiert Datum und Zeit zentral", () => {
    expect(formatDate("2026-08-01T12:00:00")).toMatch(/01\.08\.2026/);
    expect(formatDateTime("2026-08-01T12:34:00")).toContain("12:34");
  });
});
