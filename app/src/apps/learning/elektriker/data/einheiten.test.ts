import { describe, it, expect } from "vitest";
import {
  konvertiere, formatZahl, naechsterQuerschnitt,
  KATEGORIEN, QUERSCHNITT_REIHE, findeKategorie, findeEinheit,
} from "./einheiten";

describe("konvertiere — Strom", () => {
  it("500 mA = 0.5 A", () => {
    expect(konvertiere("strom", 500, "mA", "A")).toBeCloseTo(0.5, 9);
  });
  it("2 A = 2000 mA", () => {
    expect(konvertiere("strom", 2, "A", "mA")).toBeCloseTo(2000, 6);
  });
  it("1500 A = 1.5 kA", () => {
    expect(konvertiere("strom", 1500, "A", "kA")).toBeCloseTo(1.5, 9);
  });
  it("30 mA = 30000 µA (FI-Auslösestrom)", () => {
    expect(konvertiere("strom", 30, "mA", "uA")).toBeCloseTo(30000, 6);
  });
});

describe("konvertiere — Spannung", () => {
  it("0.4 kV = 400 V", () => {
    expect(konvertiere("spannung", 0.4, "kV", "V")).toBeCloseTo(400, 6);
  });
  it("230 V = 230000 mV", () => {
    expect(konvertiere("spannung", 230, "V", "mV")).toBeCloseTo(230000, 3);
  });
});

describe("konvertiere — Leistung", () => {
  it("2 kW = 2000 W", () => {
    expect(konvertiere("leistung", 2, "kW", "W")).toBeCloseTo(2000, 6);
  });
  it("1500 W = 1.5 kW", () => {
    expect(konvertiere("leistung", 1500, "W", "kW")).toBeCloseTo(1.5, 9);
  });
});

describe("konvertiere — Energie", () => {
  it("1 kWh = 3600000 J", () => {
    expect(konvertiere("energie", 1, "kWh", "J")).toBeCloseTo(3600000, 3);
  });
  it("1 kWh = 1000 Wh", () => {
    expect(konvertiere("energie", 1, "kWh", "Wh")).toBeCloseTo(1000, 6);
  });
  it("3600 Ws = 1 Wh", () => {
    expect(konvertiere("energie", 3600, "Ws", "Wh")).toBeCloseTo(1, 9);
  });
  it("Ws und J sind identisch: 3600 J = 1 Wh", () => {
    expect(konvertiere("energie", 3600, "J", "Wh")).toBeCloseTo(1, 9);
  });
  it("1 Wh = 3600 J", () => {
    expect(konvertiere("energie", 1, "Wh", "J")).toBeCloseTo(3600, 6);
  });
});

describe("konvertiere — ungültige Eingaben", () => {
  it("unbekannte Kategorie → null", () => {
    expect(konvertiere("nichtda", 5, "A", "A")).toBeNull();
  });
  it("unbekannte Einheit → null", () => {
    expect(konvertiere("strom", 500, "mA", "xyz")).toBeNull();
  });
  it("NaN-Wert → null", () => {
    expect(konvertiere("strom", NaN, "A", "mA")).toBeNull();
  });
  it("nicht-endlicher Wert (Infinity) → null", () => {
    expect(konvertiere("strom", Infinity, "A", "mA")).toBeNull();
    expect(konvertiere("strom", -Infinity, "A", "mA")).toBeNull();
  });
  it("gleiche Einheit ergibt den Wert selbst", () => {
    expect(konvertiere("strom", 42, "A", "A")).toBeCloseTo(42, 9);
  });
});

describe("formatZahl", () => {
  it("kürzt überflüssige Nullen", () => {
    expect(formatZahl(0.5)).toBe("0.5");
    expect(formatZahl(1.5)).toBe("1.5");
    expect(formatZahl(2000)).toBe("2000");
    expect(formatZahl(3600000)).toBe("3600000");
  });
  it("rundet auf 6 signifikante Stellen", () => {
    expect(formatZahl(1 / 3)).toBe("0.333333");
  });
  it("0 bleibt 0", () => {
    expect(formatZahl(0)).toBe("0");
  });
  it("nicht-endliche Werte → Gedankenstrich", () => {
    expect(formatZahl(NaN)).toBe("–");
    expect(formatZahl(Infinity)).toBe("–");
  });
});

describe("naechsterQuerschnitt", () => {
  it("2.5 mm² ist bereits Normwert", () => {
    const r = naechsterQuerschnitt(2.5)!;
    expect(r.aufrunden).toBe(2.5);
    expect(r.istNorm).toBe(true);
    expect(r.ueberMax).toBe(false);
  });
  it("3 mm² wird auf 4 mm² aufgerundet", () => {
    const r = naechsterQuerschnitt(3)!;
    expect(r.aufrunden).toBe(4);
    expect(r.istNorm).toBe(false);
    expect(r.ueberMax).toBe(false);
  });
  it("2.4 mm² wird auf 2.5 mm² aufgerundet", () => {
    expect(naechsterQuerschnitt(2.4)!.aufrunden).toBe(2.5);
  });
  it("kleinster Normwert 0.5 mm²", () => {
    const r = naechsterQuerschnitt(0.5)!;
    expect(r.aufrunden).toBe(0.5);
    expect(r.istNorm).toBe(true);
  });
  it("Wert über der Reihe → größter Normwert + ueberMax", () => {
    const r = naechsterQuerschnitt(500)!;
    expect(r.aufrunden).toBe(300);
    expect(r.ueberMax).toBe(true);
  });
  it("exakt der größte Normwert (300 mm²) ist Norm, nicht ueberMax", () => {
    const r = naechsterQuerschnitt(300)!;
    expect(r.aufrunden).toBe(300);
    expect(r.istNorm).toBe(true);
    expect(r.ueberMax).toBe(false);
  });
  it("nicht-positive/ungültige Werte → null", () => {
    expect(naechsterQuerschnitt(0)).toBeNull();
    expect(naechsterQuerschnitt(-2)).toBeNull();
    expect(naechsterQuerschnitt(NaN)).toBeNull();
    expect(naechsterQuerschnitt(Infinity)).toBeNull();
  });
});

describe("Datenintegrität", () => {
  it("jede Kategorie hat eine gültige Basiseinheit unter ihren Einheiten", () => {
    for (const k of KATEGORIEN) {
      expect(findeEinheit(k, k.basis)).toBeDefined();
      expect(findeKategorie(k.id)).toBe(k);
    }
  });
  it("die Basiseinheit jeder Kategorie hat Faktor 1", () => {
    for (const k of KATEGORIEN) {
      expect(findeEinheit(k, k.basis)!.faktor).toBe(1);
    }
  });
  it("Querschnittsreihe ist streng aufsteigend", () => {
    for (let i = 1; i < QUERSCHNITT_REIHE.length; i++) {
      expect(QUERSCHNITT_REIHE[i]).toBeGreaterThan(QUERSCHNITT_REIHE[i - 1]);
    }
  });
});
