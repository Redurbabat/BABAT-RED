import { describe, expect, it } from "vitest";
import { localDate, localDateStart, nextLocalDate, todayLocalDate } from "./dates";

describe("lokale Datumswerte", () => {
  it("parst YYYY-MM-DD als lokale und nicht als UTC-Grenze", () => {
    const date = localDateStart(localDate("2026-08-09"));
    expect(date.getFullYear()).toBe(2026);
    expect(date.getMonth()).toBe(7);
    expect(date.getDate()).toBe(9);
    expect(date.getHours()).toBe(0);
  });

  it("verwirft unmögliche Kalendertage", () => {
    expect(() => localDate("2026-02-30")).toThrow("Ungültiges lokales Datum");
  });

  it("berechnet den Folgetag über lokale Kalenderarithmetik", () => {
    expect(nextLocalDate(localDate("2026-12-31"))).toBe("2027-01-01");
    expect(todayLocalDate(new Date(2026, 7, 9, 23, 59))).toBe("2026-08-09");
  });
});
