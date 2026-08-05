import { describe, expect, it } from "vitest";
import {
  addMonate,
  addTage,
  alter,
  arbeitstage,
  naechsterGeburtstag,
  tageZwischen,
  wochentag,
} from "./DatumService";

describe("addTage", () => {
  it("addiert über Monatsgrenze", () => {
    expect(addTage("2026-01-31", 1)).toBe("2026-02-01");
  });
  it("subtrahiert Tage", () => {
    expect(addTage("2026-03-01", -1)).toBe("2026-02-28");
  });
  it("0 Tage bleibt gleich", () => {
    expect(addTage("2026-07-22", 0)).toBe("2026-07-22");
  });
  it("ungültiges Datum -> leer", () => {
    expect(addTage("kaputt", 1)).toBe("");
    expect(addTage("2026-02-31", 1)).toBe("");
  });
  it("NaN Tage -> leer", () => {
    expect(addTage("2026-07-22", NaN)).toBe("");
  });
});

describe("addMonate", () => {
  it("klemmt Monatsende (31.01 + 1 -> 28.02)", () => {
    expect(addMonate("2026-01-31", 1)).toBe("2026-02-28");
  });
  it("Schaltjahr 29.02", () => {
    expect(addMonate("2024-01-31", 1)).toBe("2024-02-29");
  });
  it("Jahreswechsel", () => {
    expect(addMonate("2026-12-15", 1)).toBe("2027-01-15");
  });
  it("negative Monate", () => {
    expect(addMonate("2026-03-31", -1)).toBe("2026-02-28");
  });
  it("ungültig -> leer", () => {
    expect(addMonate("nope", 1)).toBe("");
    expect(addMonate("2026-07-22", NaN)).toBe("");
  });
});

describe("wochentag", () => {
  it("liefert deutschen Wochentag", () => {
    expect(wochentag("2026-07-22")).toBe("Mittwoch");
  });
  it("Sonntag", () => {
    expect(wochentag("2026-07-26")).toBe("Sonntag");
  });
  it("ungültig -> leer", () => {
    expect(wochentag("xx")).toBe("");
  });
});

describe("tageZwischen", () => {
  it("positive Differenz", () => {
    expect(tageZwischen("2026-01-01", "2026-01-08")).toBe(7);
  });
  it("negative Differenz", () => {
    expect(tageZwischen("2026-01-08", "2026-01-01")).toBe(-7);
  });
  it("gleich -> 0", () => {
    expect(tageZwischen("2026-01-01", "2026-01-01")).toBe(0);
  });
  it("ungültig -> NaN", () => {
    expect(tageZwischen("x", "2026-01-01")).toBeNaN();
  });
});

describe("arbeitstage", () => {
  it("Mo–Fr = 5", () => {
    expect(arbeitstage("2026-07-20", "2026-07-24")).toBe(5);
  });
  it("volle Woche inkl. Wochenende = 5", () => {
    expect(arbeitstage("2026-07-20", "2026-07-26")).toBe(5);
  });
  it("einzelner Werktag inklusiv", () => {
    expect(arbeitstage("2026-07-22", "2026-07-22")).toBe(1);
  });
  it("einzelnes Wochenende = 0", () => {
    expect(arbeitstage("2026-07-25", "2026-07-26")).toBe(0);
  });
  it("a > b -> 0", () => {
    expect(arbeitstage("2026-07-24", "2026-07-20")).toBe(0);
  });
  it("ungültig -> NaN", () => {
    expect(arbeitstage("x", "2026-07-24")).toBeNaN();
  });
});

describe("alter", () => {
  it("exakter Geburtstag", () => {
    expect(alter("2000-07-22", "2026-07-22")).toEqual({ jahre: 26, monate: 0, tage: 0 });
  });
  it("Monate und Tage", () => {
    expect(alter("2000-01-15", "2026-07-22")).toEqual({ jahre: 26, monate: 6, tage: 7 });
  });
  it("Tag-Unterlauf (Borgen aus Vormonat)", () => {
    expect(alter("2000-06-20", "2026-07-05")).toEqual({ jahre: 26, monate: 0, tage: 15 });
  });
  it("geb > heute -> null", () => {
    expect(alter("2030-01-01", "2026-07-22")).toBeNull();
  });
  it("ungültig -> null", () => {
    expect(alter("x", "2026-07-22")).toBeNull();
  });
});

describe("naechsterGeburtstag", () => {
  it("Geburtstag heute -> 0 Tage", () => {
    expect(naechsterGeburtstag("2000-07-22", "2026-07-22")).toEqual({
      datum: "2026-07-22",
      inTagen: 0,
    });
  });
  it("später im Jahr", () => {
    expect(naechsterGeburtstag("2000-12-24", "2026-07-22")).toEqual({
      datum: "2026-12-24",
      inTagen: 155,
    });
  });
  it("bereits vorbei -> nächstes Jahr", () => {
    const r = naechsterGeburtstag("2000-01-01", "2026-07-22");
    expect(r.datum).toBe("2027-01-01");
    expect(r.inTagen).toBeGreaterThan(0);
  });
  it("29.02 in Nicht-Schaltjahr -> 28.02", () => {
    expect(naechsterGeburtstag("2000-02-29", "2026-01-01").datum).toBe("2026-02-28");
  });
  it("ungültig -> leer/NaN", () => {
    const r = naechsterGeburtstag("x", "2026-07-22");
    expect(r.datum).toBe("");
    expect(r.inTagen).toBeNaN();
  });
});
