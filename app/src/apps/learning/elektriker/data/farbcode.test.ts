import { describe, it, expect } from "vitest";
import {
  farbcodeDecode, formatOhm, naechsterE12,
  ZIFFER_FARBEN, MULTI_FARBEN, TOLERANZ_FARBEN,
} from "./farbcode";

describe("farbcodeDecode (4 Ringe)", () => {
  it("gelb-violett-rot-gold → 4.7 kΩ ±5%", () => {
    const r = farbcodeDecode(["gelb", "violett", "rot", "gold"])!;
    expect(r.ohm).toBe(4700);
    expect(r.toleranz).toBe(5);
    expect(r.anzeige).toBe("4.7 kΩ ±5%");
    expect(r.baender).toBe(4);
    expect(r.min).toBeCloseTo(4465, 3);
    expect(r.max).toBeCloseTo(4935, 3);
  });
  it("braun-schwarz-rot-gold → 1 kΩ", () => {
    const r = farbcodeDecode(["braun", "schwarz", "rot", "gold"])!;
    expect(r.ohm).toBe(1000);
    expect(r.anzeige).toBe("1 kΩ ±5%");
  });
  it("braun-schwarz-schwarz-gold → 10 Ω", () => {
    const r = farbcodeDecode(["braun", "schwarz", "schwarz", "gold"])!;
    expect(r.ohm).toBe(10);
    expect(r.anzeige).toBe("10 Ω ±5%");
  });
});

describe("farbcodeDecode (5 Ringe)", () => {
  it("braun-schwarz-schwarz-rot-braun → 10 kΩ ±1%", () => {
    const r = farbcodeDecode(["braun", "schwarz", "schwarz", "rot", "braun"])!;
    expect(r.ohm).toBe(10000);
    expect(r.toleranz).toBe(1);
    expect(r.anzeige).toBe("10 kΩ ±1%");
    expect(r.baender).toBe(5);
  });
  it("rot-rot-schwarz-braun-braun → 2.2 kΩ ±1%", () => {
    const r = farbcodeDecode(["rot", "rot", "schwarz", "braun", "braun"])!;
    expect(r.ohm).toBe(2200);
    expect(r.anzeige).toBe("2.2 kΩ ±1%");
  });
});

describe("farbcodeDecode (Gold/Silber als Multiplikator, kleine Werte)", () => {
  it("braun-schwarz-gold-gold → 1 Ω ±5% (×0.1)", () => {
    const r = farbcodeDecode(["braun", "schwarz", "gold", "gold"])!;
    expect(r.ohm).toBeCloseTo(1, 9);
    expect(r.toleranz).toBe(5);
    expect(r.anzeige).toBe("1 Ω ±5%");
  });
  it("rot-schwarz-silber-silber → 0.2 Ω ±10% (×0.01)", () => {
    const r = farbcodeDecode(["rot", "schwarz", "silber", "silber"])!;
    expect(r.ohm).toBeCloseTo(0.2, 9);
    expect(r.toleranz).toBe(10);
    expect(r.anzeige).toBe("0.2 Ω ±10%");
  });
});

describe("farbcodeDecode ungültig", () => {
  it("falsche Ring-Anzahl → null", () => {
    expect(farbcodeDecode(["rot", "rot"])).toBeNull();
    expect(farbcodeDecode(["rot", "rot", "rot"])).toBeNull();
    expect(farbcodeDecode(["rot", "rot", "rot", "rot", "rot", "rot"])).toBeNull();
  });
  it("Gold als Ziffernring → null", () => {
    expect(farbcodeDecode(["gold", "rot", "rot", "gold"])).toBeNull();
  });
  it("Schwarz als Toleranzring → null (kein gültiger Toleranzwert)", () => {
    expect(farbcodeDecode(["braun", "schwarz", "rot", "schwarz"])).toBeNull();
  });
});

describe("formatOhm", () => {
  it("skaliert Präfixe korrekt", () => {
    expect(formatOhm(10)).toBe("10 Ω");
    expect(formatOhm(1000)).toBe("1 kΩ");
    expect(formatOhm(4700)).toBe("4.7 kΩ");
    expect(formatOhm(2200)).toBe("2.2 kΩ");
    expect(formatOhm(1e6)).toBe("1 MΩ");
    expect(formatOhm(1e9)).toBe("1 GΩ");
  });
});

describe("naechsterE12", () => {
  it("genormter Wert wird als E12 erkannt", () => {
    const r = naechsterE12(4700)!;
    expect(r.wert).toBeCloseTo(4700, 2);
    expect(r.istNorm).toBe(true);
    expect(r.anzeige).toBe("4.7 kΩ");
  });
  it("krummer Wert → nächster E12, nicht genormt", () => {
    const r = naechsterE12(4500)!;
    expect(r.wert).toBeCloseTo(4700, 2);
    expect(r.istNorm).toBe(false);
  });
  it("nicht-positive/ungültige Werte → null", () => {
    expect(naechsterE12(0)).toBeNull();
    expect(naechsterE12(-3)).toBeNull();
    expect(naechsterE12(NaN)).toBeNull();
    expect(naechsterE12(Infinity)).toBeNull();
  });
});

describe("Farb-Listen", () => {
  it("Ziffern-/Multiplikator-/Toleranz-Farben in korrekter Anzahl", () => {
    expect(ZIFFER_FARBEN.length).toBe(10);
    expect(MULTI_FARBEN.length).toBe(12);
    expect(TOLERANZ_FARBEN.length).toBe(8);
  });
  it("jede Ziffernfarbe ergibt einen dekodierbaren Widerstand", () => {
    for (const f of ZIFFER_FARBEN) {
      expect(farbcodeDecode([f.id, "schwarz", "schwarz", "gold"])).not.toBeNull();
    }
  });
});
