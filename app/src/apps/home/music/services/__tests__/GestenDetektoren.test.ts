import { describe, expect, it } from "vitest";
import { KlatschDetektor, PfeifDetektor, SchuettelDetektor } from "../GestenDetektoren";

/* Synthetische Sensor-Sequenzen — die Erkennungs-Mathematik muss deterministisch
 * feuern (und NICHT feuern), unabhängig von Web-APIs. */

describe("KlatschDetektor", () => {
  it("erkennt Doppel-Klatschen im 120–700-ms-Fenster", () => {
    const d = new KlatschDetektor(2);
    expect(d.schritt(0.5, 1000)).toBe(false); // 1. Klatschen
    expect(d.schritt(0.02, 1100)).toBe(false); // Stille dazwischen (Flanke zurücksetzen)
    expect(d.schritt(0.5, 1300)).toBe(true); // 2. Klatschen nach 300 ms → 👏👏
  });
  it("ignoriert zu schnelle Doppel-Transienten (< 120 ms = ein Geräusch)", () => {
    const d = new KlatschDetektor(2);
    d.schritt(0.5, 1000);
    d.schritt(0.02, 1030);
    expect(d.schritt(0.5, 1080)).toBe(false);
  });
  it("ignoriert zu weit auseinanderliegende Klatscher (> 700 ms)", () => {
    const d = new KlatschDetektor(2);
    d.schritt(0.5, 1000);
    d.schritt(0.02, 1500);
    expect(d.schritt(0.5, 2000)).toBe(false);
  });
  it("Dauerlärm (keine Flanke) löst nicht aus", () => {
    const d = new KlatschDetektor(2);
    expect(d.schritt(0.6, 1000)).toBe(false);
    expect(d.schritt(0.6, 1200)).toBe(false); // bleibt laut → keine neue Flanke
    expect(d.schritt(0.6, 1400)).toBe(false);
  });
  it("Refraktärzeit: nach einer Auslösung 1,2 s Ruhe", () => {
    const d = new KlatschDetektor(2);
    d.schritt(0.5, 1000); d.schritt(0.02, 1100);
    expect(d.schritt(0.5, 1300)).toBe(true);
    d.schritt(0.02, 1400);
    d.schritt(0.5, 1600); d.schritt(0.02, 1700);
    expect(d.schritt(0.5, 1900)).toBe(false); // noch in der Refraktärzeit
  });
  it("leise Geräusche unter der Schwelle zählen nicht", () => {
    const d = new KlatschDetektor(1); // streng
    d.schritt(0.25, 1000); // unter 0.22*1.35
    d.schritt(0.02, 1100);
    expect(d.schritt(0.25, 1300)).toBe(false);
  });
});

describe("PfeifDetektor", () => {
  const spektrum = (peakBin: number, peakWert: number, grund: number, laenge = 128) => {
    const s = new Array(laenge).fill(grund);
    s[peakBin] = peakWert;
    return s;
  };
  const BIN_HZ = 93.75; // 48 kHz / 2 / 256 … hier: 128 Bins à ~94 Hz ⇒ Band 900–3200 Hz = Bins 10–34
  it("erkennt anhaltendes, dominantes Pfeifen (≥ 350 ms)", () => {
    const d = new PfeifDetektor(2);
    expect(d.schritt(spektrum(20, 220, 8), BIN_HZ, 1000)).toBe(false); // Start
    expect(d.schritt(spektrum(20, 220, 8), BIN_HZ, 1200)).toBe(false); // hält an…
    expect(d.schritt(spektrum(20, 220, 8), BIN_HZ, 1400)).toBe(true); // ≥ 350 ms → 🎵
  });
  it("kurzes Piepsen löst nicht aus", () => {
    const d = new PfeifDetektor(2);
    d.schritt(spektrum(20, 220, 8), BIN_HZ, 1000);
    expect(d.schritt(spektrum(20, 4, 4), BIN_HZ, 1200)).toBe(false); // abgerissen
    expect(d.schritt(spektrum(20, 220, 8), BIN_HZ, 1400)).toBe(false); // zählt neu
  });
  it("breitbandiger Lärm (nicht dominant) löst nicht aus", () => {
    const d = new PfeifDetektor(2);
    const laut = new Array(128).fill(180); // alles laut → Peak/Mittel ≈ 1
    d.schritt(laut, BIN_HZ, 1000);
    d.schritt(laut, BIN_HZ, 1400);
    expect(d.schritt(laut, BIN_HZ, 1800)).toBe(false);
  });
  it("Ton außerhalb des Pfeif-Bands (z. B. 200 Hz Brummen) löst nicht aus", () => {
    const d = new PfeifDetektor(2);
    d.schritt(spektrum(2, 220, 8), BIN_HZ, 1000);
    d.schritt(spektrum(2, 220, 8), BIN_HZ, 1400);
    expect(d.schritt(spektrum(2, 220, 8), BIN_HZ, 1800)).toBe(false);
  });
});

describe("SchuettelDetektor", () => {
  it("3 Spitzen in 1,2 s = geschüttelt", () => {
    const d = new SchuettelDetektor(2);
    expect(d.schritt(18, 1000)).toBe(false);
    d.schritt(2, 1100);
    expect(d.schritt(18, 1200)).toBe(false);
    d.schritt(2, 1300);
    expect(d.schritt(18, 1400)).toBe(true); // 📳
  });
  it("2 Spitzen reichen nicht; alte Spitzen verfallen", () => {
    const d = new SchuettelDetektor(2);
    d.schritt(18, 1000); d.schritt(2, 1100);
    d.schritt(18, 1200); d.schritt(2, 1300);
    // dritte Spitze erst nach > 1,2 s seit der ersten → Fenster leer gelaufen
    expect(d.schritt(18, 2600)).toBe(false);
  });
  it("sanfte Bewegung unter der Schwelle zählt nicht", () => {
    const d = new SchuettelDetektor(2);
    d.schritt(8, 1000); d.schritt(2, 1100);
    d.schritt(8, 1200); d.schritt(2, 1300);
    expect(d.schritt(8, 1400)).toBe(false);
  });
});
