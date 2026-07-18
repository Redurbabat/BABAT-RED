import { describe, it, expect, beforeEach } from "vitest";
import {
  tagesFortschritt,
  leseTagesziel,
  setzeLeseTagesziel,
  verbucheTagesWoerter,
  gelesenHeute,
  STANDARD_TAGESZIEL,
} from "./LeseZiel";

describe("tagesFortschritt (reine Ableitung)", () => {
  it("null gelesen → 0 Prozent, nicht erreicht, alles verbleibend", () => {
    expect(tagesFortschritt(0, 50)).toEqual({
      gelesen: 0, ziel: 50, prozent: 0, erreicht: false, verbleibend: 50,
    });
  });

  it("teilweise gelesen → gerundeter Prozentsatz und Rest", () => {
    // 30 / 50 = 60 %, noch 20 offen
    expect(tagesFortschritt(30, 50)).toEqual({
      gelesen: 30, ziel: 50, prozent: 60, erreicht: false, verbleibend: 20,
    });
  });

  it("genau erreicht → 100 Prozent, erreicht, nichts verbleibend", () => {
    expect(tagesFortschritt(50, 50)).toEqual({
      gelesen: 50, ziel: 50, prozent: 100, erreicht: true, verbleibend: 0,
    });
  });

  it("uebertroffen → Prozent auf 100 begrenzt, verbleibend bleibt 0", () => {
    expect(tagesFortschritt(75, 50)).toEqual({
      gelesen: 75, ziel: 50, prozent: 100, erreicht: true, verbleibend: 0,
    });
  });

  it("rundet den Prozentsatz kaufmaennisch", () => {
    // 1 / 3 = 33.33 → 33 ; 2 / 3 = 66.66 → 67
    expect(tagesFortschritt(1, 3).prozent).toBe(33);
    expect(tagesFortschritt(2, 3).prozent).toBe(67);
  });

  it("Ziel 0 → 0 Prozent, nie erreicht (keine Division durch Null)", () => {
    expect(tagesFortschritt(25, 0)).toEqual({
      gelesen: 25, ziel: 0, prozent: 0, erreicht: false, verbleibend: 0,
    });
  });

  it("erdet Unsinns-Eingaben (negativ / Kommazahl / NaN)", () => {
    expect(tagesFortschritt(-5, 50)).toEqual({
      gelesen: 0, ziel: 50, prozent: 0, erreicht: false, verbleibend: 50,
    });
    // Kommazahlen werden abgeschnitten: 30.9 → 30, 50.9 → 50
    expect(tagesFortschritt(30.9, 50.9)).toEqual({
      gelesen: 30, ziel: 50, prozent: 60, erreicht: false, verbleibend: 20,
    });
    expect(tagesFortschritt(Number.NaN, Number.NaN)).toEqual({
      gelesen: 0, ziel: 0, prozent: 0, erreicht: false, verbleibend: 0,
    });
  });
});

describe("leseTagesziel / setzeLeseTagesziel (geraete-lokal)", () => {
  beforeEach(() => localStorage.clear());

  it("ohne gesetztes Ziel → Standard 50", () => {
    expect(leseTagesziel()).toBe(STANDARD_TAGESZIEL);
    expect(STANDARD_TAGESZIEL).toBe(50);
  });

  it("setzen und wieder lesen ist verlustfrei", () => {
    setzeLeseTagesziel(120);
    expect(leseTagesziel()).toBe(120);
  });

  it("erdet zu kleine Werte beim Setzen auf mindestens 1", () => {
    setzeLeseTagesziel(0);
    expect(leseTagesziel()).toBe(1);
    setzeLeseTagesziel(-10);
    expect(leseTagesziel()).toBe(1);
  });

  it("faellt bei ungueltig gespeichertem Wert auf den Standard zurueck", () => {
    localStorage.setItem("redOs.leseTagesziel", "abc");
    expect(leseTagesziel()).toBe(STANDARD_TAGESZIEL);
    localStorage.setItem("redOs.leseTagesziel", "-5");
    expect(leseTagesziel()).toBe(STANDARD_TAGESZIEL);
  });
});

describe("verbucheTagesWoerter / gelesenHeute", () => {
  beforeEach(() => localStorage.clear());

  it("startet bei 0 und akkumuliert die gelesenen Woerter des Tages", () => {
    expect(gelesenHeute()).toBe(0);
    verbucheTagesWoerter("Hallo Welt hier");
    expect(gelesenHeute()).toBe(3);
    verbucheTagesWoerter("noch zwei");
    expect(gelesenHeute()).toBe(5);
  });

  it("ignoriert Text ohne Woerter", () => {
    verbucheTagesWoerter("   ,,, 123 ");
    expect(gelesenHeute()).toBe(0);
  });

  it("speist den heutigen Fortschritt in tagesFortschritt ein", () => {
    verbucheTagesWoerter("eins zwei drei vier");
    expect(tagesFortschritt(gelesenHeute(), 4)).toMatchObject({
      gelesen: 4, prozent: 100, erreicht: true,
    });
  });
});
