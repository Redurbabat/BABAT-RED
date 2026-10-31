import { describe, expect, it, vi } from "vitest";
import { iso, weekday } from "../date";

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

describe("weekday — lokale Kalendertage", () => {
  it("bleibt westlich von UTC beim angegebenen Montag", () => {
    vi.stubEnv("TZ", "America/New_York");
    try {
      expect(new Date("2026-07-27T00:00:00").getTimezoneOffset()).toBeGreaterThan(0);
      expect(weekday("2026-07-27")).toBe("Montag");
    } finally { vi.unstubAllEnvs(); }
  });
  it.each(["", "kaputt", "2026-02-30", "2026-13-01", "2026-00-10"])("zeigt keinen erfundenen Wochentag für %j", datum => {
    expect(weekday(datum)).toBe("");
  });
  it("behält Zeitstempel als Zeitstempel bei", () => {
    const value = "2026-07-27T12:00:00+02:00";
    expect(weekday(value)).toBe(new Date(value).toLocaleDateString("de-CH", { weekday: "long" }));
  });
});
