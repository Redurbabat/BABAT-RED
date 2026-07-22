import { describe, expect, it } from "vitest";
import {
  parseHex, rgbZuHex, rgbZuHsl, hslZuRgb, kontrast, kontrastBewertung,
  aufhellen, abdunkeln, komplement, palette, zufallsFarbe,
} from "./ColorService";

describe("ColorService", () => {
  it("parseHex akzeptiert #rgb, #rrggbb, ohne #; lehnt Müll ab", () => {
    expect(parseHex("#fff")).toEqual({ r: 255, g: 255, b: 255 });
    expect(parseHex("ff8800")).toEqual({ r: 255, g: 136, b: 0 });
    expect(parseHex("#12345")).toBeNull();
    expect(parseHex("xyz")).toBeNull();
  });

  it("rgbZuHex klemmt und formatiert", () => {
    expect(rgbZuHex({ r: 255, g: 136, b: 0 })).toBe("#ff8800");
    expect(rgbZuHex({ r: 300, g: -5, b: 0 })).toBe("#ff0000");
  });

  it("RGB↔HSL Rundreise für Primärfarben", () => {
    expect(rgbZuHsl({ r: 255, g: 0, b: 0 })).toEqual({ h: 0, s: 100, l: 50 });
    expect(hslZuRgb({ h: 120, s: 100, l: 50 })).toEqual({ r: 0, g: 255, b: 0 });
    expect(rgbZuHsl({ r: 255, g: 255, b: 255 }).l).toBe(100);
  });

  it("kontrast Schwarz/Weiss = 21, ungültig = null", () => {
    expect(kontrast("#000000", "#ffffff")).toBe(21);
    expect(kontrast("#fff", "#fff")).toBe(1);
    expect(kontrast("xyz", "#fff")).toBeNull();
  });

  it("kontrastBewertung Schwellen", () => {
    const b = kontrastBewertung(21);
    expect(b.normalAAA).toBe(true);
    expect(kontrastBewertung(3).normalAA).toBe(false);
    expect(kontrastBewertung(3).grossAA).toBe(true);
  });

  it("aufhellen/abdunkeln verschieben die Helligkeit", () => {
    expect(rgbZuHsl(parseHex(aufhellen("#808080", 20)!)!).l).toBeGreaterThan(50);
    expect(rgbZuHsl(parseHex(abdunkeln("#808080", 20)!)!).l).toBeLessThan(50);
    expect(aufhellen("xyz", 10)).toBeNull();
  });

  it("komplement dreht den Farbton um 180°", () => {
    // Rot (h=0) → Cyan (h=180)
    expect(rgbZuHsl(parseHex(komplement("#ff0000")!)!).h).toBe(180);
  });

  it("palette liefert die richtige Anzahl", () => {
    expect(palette("#ff0000", "komplementaer")).toHaveLength(2);
    expect(palette("#ff0000", "analog")).toHaveLength(3);
    expect(palette("#ff0000", "triade")).toHaveLength(3);
    expect(palette("#ff0000", "monochrom")).toHaveLength(5);
    expect(palette("xyz", "analog")).toBeNull();
  });

  it("zufallsFarbe liefert gültiges HEX", () => {
    expect(zufallsFarbe(() => 0.5)).toMatch(/^#[0-9a-f]{6}$/);
  });
});
