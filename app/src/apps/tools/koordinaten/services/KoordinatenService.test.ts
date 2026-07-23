import { describe, expect, it } from "vitest";
import { ddZuDms, distanzKm, dmsZuDd, fmt } from "./KoordinatenService";

describe("dmsZuDd", () => {
  it("rechnet 47°33'0\" N in 47.55 um", () => {
    expect(dmsZuDd(47, 33, 0, "N")).toBeCloseTo(47.55, 5);
  });
  it("macht West-Richtung negativ", () => {
    expect(dmsZuDd(8, 0, 0, "W")).toBeCloseTo(-8, 5);
  });
  it("macht Süd-Richtung negativ", () => {
    expect(dmsZuDd(10, 30, 0, "S")).toBeCloseTo(-10.5, 5);
  });
  it("gibt NaN bei ungültiger Eingabe", () => {
    expect(dmsZuDd(NaN, 0, 0, "N")).toBeNaN();
  });
});

describe("ddZuDms", () => {
  it("formatiert 47.55 als Grad/Minute mit N", () => {
    const s = ddZuDms(47.55, true);
    expect(s.startsWith("47°33'")).toBe(true);
    expect(s.endsWith("N")).toBe(true);
  });
  it("nutzt S bei negativer Breite", () => {
    expect(ddZuDms(-10.5, true).endsWith("S")).toBe(true);
  });
  it("nutzt W bei negativer Länge", () => {
    expect(ddZuDms(-8, false).endsWith("W")).toBe(true);
  });
  it("nutzt E bei positiver Länge", () => {
    expect(ddZuDms(8.5417, false).endsWith("E")).toBe(true);
  });
  it("gibt Strich bei ungültiger Eingabe", () => {
    expect(ddZuDms(NaN, true)).toBe("–");
  });
});

describe("distanzKm", () => {
  it("misst Zürich–Bern mit rund 95 km", () => {
    expect(distanzKm(47.3769, 8.5417, 46.9481, 7.4474)).toBeCloseTo(95, 0);
  });
  it("gibt 0 bei identischen Punkten", () => {
    expect(distanzKm(47, 8, 47, 8)).toBeCloseTo(0, 5);
  });
  it("gibt NaN bei ungültiger Eingabe", () => {
    expect(distanzKm(NaN, 8, 47, 8)).toBeNaN();
  });
});

describe("fmt", () => {
  it("formatiert mit Standard-Nachkommastellen", () => {
    expect(fmt(95.123)).toBe("95.12");
  });
  it("respektiert die gewünschte Genauigkeit", () => {
    expect(fmt(95.126, 1)).toBe("95.1");
  });
  it("gibt Strich bei ungültiger Zahl", () => {
    expect(fmt(NaN)).toBe("–");
  });
});
