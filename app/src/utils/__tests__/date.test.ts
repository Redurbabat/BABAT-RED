import { describe, expect, it } from "vitest";
import { iso } from "../date";

/* iso() ist per Leit-Kommentar die EINE Quelle der LOKALEN Tagesgrenze —
 * genau die Bug-Klasse des UTC/Lokal-Audits (2026-07-09). */
describe("iso — lokale Tagesgrenze", () => {
  it("formatiert ein lokales Datum als YYYY-MM-DD", () => {
    expect(iso(new Date(2026, 6, 10))).toBe("2026-07-10");
  });
  it("bleibt am selben lokalen Tag kurz nach Mitternacht (UTC-Falle)", () => {
    expect(iso(new Date(2026, 0, 1, 0, 30))).toBe("2026-01-01");
  });
  it("bleibt am selben lokalen Tag kurz vor Mitternacht", () => {
    expect(iso(new Date(2026, 11, 31, 23, 30))).toBe("2026-12-31");
  });
  it("polstert Monat und Tag zweistellig", () => {
    expect(iso(new Date(2026, 2, 5))).toBe("2026-03-05");
  });
});
