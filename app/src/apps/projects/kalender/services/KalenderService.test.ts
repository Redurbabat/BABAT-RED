import { describe, expect, it } from "vitest";
import { holidaysForYear, holidaysInRange, jahresDatum } from "./KalenderService";

describe("KalenderService", () => {
  it("liefert die zentralen Schweizer Feiertage", () => {
    const holidays = holidaysForYear(2026);

    expect(holidays).toEqual(expect.arrayContaining([
      expect.objectContaining({ title: "Berchtoldstag", date: "2026-01-02" }),
      expect.objectContaining({ title: "Bundesfeier", date: "2026-08-01" }),
      expect.objectContaining({ title: "Stephanstag", date: "2026-12-26" }),
    ]));
    expect(holidays.some((holiday) => holiday.title.includes("dt. Einheit"))).toBe(false);
  });

  it("berechnet die beweglichen Feiertage fuer 2026 korrekt", () => {
    const holidays = holidaysForYear(2026);
    const dateOf = (title: string) => holidays.find((holiday) => holiday.title === title)?.date;

    expect(dateOf("Karfreitag")).toBe("2026-04-03");
    expect(dateOf("Ostermontag")).toBe("2026-04-06");
    expect(dateOf("Auffahrt")).toBe("2026-05-14");
    expect(dateOf("Pfingstmontag")).toBe("2026-05-25");
  });

  it("filtert Bereiche und behandelt den 29. Februar stabil", () => {
    expect(holidaysInRange("2026-08-01", "2026-08-01")).toHaveLength(1);
    expect(jahresDatum("2024-02-29", 2025)).toBe("2025-02-28");
  });
});
