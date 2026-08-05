import { describe, expect, it } from "vitest";
import {
  basen, ausBasis, inWorten, istPrim, primfaktoren, primfaktorenText, teiler, ggT, kgV,
} from "./ZahlenService";

describe("ZahlenService", () => {
  it("basen: 255 → bin/okt/hex", () => {
    expect(basen(255)).toEqual({ dez: "255", bin: "11111111", okt: "377", hex: "FF" });
    expect(basen(-1)).toBeNull();
    expect(basen(1.5)).toBeNull();
  });

  it("ausBasis: Hex/Bin nach Dezimal, Müll → null", () => {
    expect(ausBasis("FF", 16)).toBe(255);
    expect(ausBasis("1010", 2)).toBe(10);
    expect(ausBasis("2", 2)).toBeNull();   // 2 ist keine Binärziffer
    expect(ausBasis("xyz", 16)).toBeNull();
  });

  it("inWorten deutsch", () => {
    expect(inWorten(0)).toBe("null");
    expect(inWorten(21)).toBe("einundzwanzig");
    expect(inWorten(101)).toBe("einhunderteins");
    expect(inWorten(1234)).toBe("eintausendzweihundertvierunddreissig");
    expect(inWorten(1_000_000)).toBe("eine Million");
  });

  it("istPrim erkennt Primzahlen", () => {
    expect(istPrim(2)).toBe(true);
    expect(istPrim(97)).toBe(true);
    expect(istPrim(1)).toBe(false);
    expect(istPrim(100)).toBe(false);
    expect(istPrim(561)).toBe(false); // Carmichael-Zahl, trotzdem zusammengesetzt
  });

  it("primfaktoren + Text", () => {
    expect(primfaktoren(360)).toEqual([2, 2, 2, 3, 3, 5]);
    expect(primfaktorenText(360)).toBe("2³ · 3² · 5");
    expect(primfaktoren(97)).toEqual([97]);
  });

  it("teiler aufsteigend", () => {
    expect(teiler(28)).toEqual([1, 2, 4, 7, 14, 28]);
    expect(teiler(1)).toEqual([1]);
  });

  it("ggT und kgV", () => {
    expect(ggT(12, 18)).toBe(6);
    expect(kgV(4, 6)).toBe(12);
    expect(kgV(0, 5)).toBe(0);
  });
});
