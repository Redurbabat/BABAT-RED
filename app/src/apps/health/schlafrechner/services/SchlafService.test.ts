import { describe, it, expect } from "vitest";
import {
  parseUhr,
  formatUhr,
  weckzeiten,
  schlafenGehen,
  ZYKLUS_MIN,
  EINSCHLAF_DEFAULT_MIN,
} from "./SchlafService";

describe("parseUhr", () => {
  it("liest gültige Uhrzeit als Minuten", () => {
    expect(parseUhr("23:00")).toBe(1380);
    expect(parseUhr("00:00")).toBe(0);
    expect(parseUhr("07:30")).toBe(450);
    expect(parseUhr("23:59")).toBe(1439);
  });

  it("akzeptiert einstellige Stunden", () => {
    expect(parseUhr("7:05")).toBe(425);
  });

  it("trimmt Leerzeichen", () => {
    expect(parseUhr("  08:15  ")).toBe(495);
  });

  it("gibt null bei ungültiger Eingabe", () => {
    expect(parseUhr("")).toBeNull();
    expect(parseUhr("24:00")).toBeNull();
    expect(parseUhr("12:60")).toBeNull();
    expect(parseUhr("-1:00")).toBeNull();
    expect(parseUhr("abc")).toBeNull();
    expect(parseUhr("1200")).toBeNull();
    expect(parseUhr("12:5")).toBeNull();
  });
});

describe("formatUhr", () => {
  it("formatiert Minuten als HH:MM", () => {
    expect(formatUhr(1380)).toBe("23:00");
    expect(formatUhr(0)).toBe("00:00");
    expect(formatUhr(450)).toBe("07:30");
  });

  it("rechnet modulo 1440", () => {
    expect(formatUhr(1470)).toBe("00:30");
    expect(formatUhr(1440)).toBe("00:00");
  });

  it("behandelt negative Minuten korrekt", () => {
    expect(formatUhr(-135)).toBe("21:45");
    expect(formatUhr(-45)).toBe("23:15");
  });

  it("rundet Nachkommastellen", () => {
    expect(formatUhr(60.4)).toBe("01:00");
  });
});

describe("weckzeiten", () => {
  it("berechnet Zeiten nach 4, 5, 6 Zyklen aufsteigend", () => {
    const w = weckzeiten("23:00", 15);
    expect(w).toEqual(["05:15", "06:45", "08:15"]);
    expect(w[0]).toBe("05:15");
  });

  it("nutzt Standard-Einschlafdauer", () => {
    expect(weckzeiten("23:00")).toEqual(weckzeiten("23:00", EINSCHLAF_DEFAULT_MIN));
  });

  it("gibt [] bei ungültiger Uhrzeit", () => {
    expect(weckzeiten("25:00", 15)).toEqual([]);
    expect(weckzeiten("", 15)).toEqual([]);
  });

  it("mutiert Eingaben nicht (reine Funktion)", () => {
    const uhr = "22:00";
    weckzeiten(uhr, 15);
    expect(uhr).toBe("22:00");
  });
});

describe("schlafenGehen", () => {
  it("berechnet Bett-Zeiten für 6, 5, 4 Zyklen absteigend", () => {
    const s = schlafenGehen("07:00", 15);
    expect(s).toEqual(["21:45", "23:15", "00:45"]);
    expect(s).toContain("21:45");
  });

  it("nutzt Standard-Einschlafdauer", () => {
    expect(schlafenGehen("07:00")).toEqual(schlafenGehen("07:00", EINSCHLAF_DEFAULT_MIN));
  });

  it("gibt [] bei ungültiger Uhrzeit", () => {
    expect(schlafenGehen("99:99", 15)).toEqual([]);
    expect(schlafenGehen("", 15)).toEqual([]);
  });
});

describe("Konstanten", () => {
  it("Zyklus 90 Minuten, Einschlafdauer 15 Minuten", () => {
    expect(ZYKLUS_MIN).toBe(90);
    expect(EINSCHLAF_DEFAULT_MIN).toBe(15);
  });
});
