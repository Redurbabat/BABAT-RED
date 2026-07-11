import { describe, it, expect } from "vitest";
import { merkmaleAusSpektrum, klassifiziere, artenTipp, type KlangMerkmale } from "../KlangKlassifikator";
import { schaetzeBpm } from "../BpmSchaetzer";

/** Hilfs-Frame mit Standardwerten. */
function frame(teil: Partial<KlangMerkmale>): KlangMerkmale {
  return { energie: 0.3, zentroidHz: 1000, hochAnteil: 0.3, bassAnteil: 0.2, tonig: 0.4, fluss: 0.3, ...teil };
}

describe("klassifiziere", () => {
  it("praktisch kein Pegel → Stille", () => {
    const erg = klassifiziere([frame({ energie: 0.005 }), frame({ energie: 0.01 })]);
    expect(erg.typ).toBe("stille");
  });
  it("hoch, tonal, stark moduliert, kein Bass → Vogel", () => {
    const frames = Array.from({ length: 8 }, () =>
      frame({ energie: 0.25, zentroidHz: 4200, hochAnteil: 0.85, bassAnteil: 0.02, tonig: 0.9, fluss: 0.8 }));
    const erg = klassifiziere(frames);
    expect(erg.typ).toBe("vogel");
    expect(erg.konfidenz).toBeGreaterThan(0.3);
  });
  it("bassig, gleichmäßig, breit → Musik", () => {
    const frames = Array.from({ length: 8 }, () =>
      frame({ energie: 0.5, zentroidHz: 900, hochAnteil: 0.25, bassAnteil: 0.55, tonig: 0.35, fluss: 0.3 }));
    expect(klassifiziere(frames).typ).toBe("musik");
  });
  it("mittlerer Schwerpunkt mit starken Pausen → Sprache", () => {
    const frames = [0.5, 0.05, 0.45, 0.08, 0.5, 0.06, 0.4, 0.05].map((e) =>
      frame({ energie: e, zentroidHz: 800, hochAnteil: 0.15, bassAnteil: 0.2, tonig: 0.5, fluss: 0.4 }));
    expect(klassifiziere(frames).typ).toBe("sprache");
  });
  it("breitbandig, untonal, statisch → Lärm", () => {
    const frames = Array.from({ length: 8 }, () =>
      frame({ energie: 0.3, zentroidHz: 3000, hochAnteil: 0.5, bassAnteil: 0.25, tonig: 0.05, fluss: 0.05 }));
    expect(klassifiziere(frames).typ).toBe("laerm");
  });
});

describe("merkmaleAusSpektrum", () => {
  it("Hochton-Peak → hoher Zentroid + Hochanteil + tonal", () => {
    const bins = new Uint8Array(128);
    bins[100] = 250; // schmaler Peak weit oben (bei 48 kHz / fft 256 ≈ 18,7 kHz? nein: 100*187,5 Hz)
    const m = merkmaleAusSpektrum(bins, 48000, 256);
    expect(m.zentroidHz).toBeGreaterThan(10000);
    expect(m.hochAnteil).toBeCloseTo(1, 1);
    expect(m.tonig).toBeGreaterThan(0.8);
  });
  it("Fluss misst die Änderung zum Vorframe", () => {
    const a = new Uint8Array(64).fill(0);
    const b = new Uint8Array(64).fill(200);
    expect(merkmaleAusSpektrum(b, 48000, 128, a).fluss).toBeGreaterThan(0.9);
    expect(merkmaleAusSpektrum(b, 48000, 128, b).fluss).toBe(0);
  });
});

describe("artenTipp", () => {
  it("tiefes Gurren → Ringeltaube dabei", () => {
    expect(artenTipp(500, 0.2).map((a) => a.name)).toContain("Ringeltaube");
  });
  it("hohes Trillern → hochfrequente Arten, max 3", () => {
    const tipps = artenTipp(5000, 0.8);
    expect(tipps.length).toBeLessThanOrEqual(3);
    expect(tipps.every((a) => a.maxHz * 1.2 >= 5000)).toBe(true);
  });
});

describe("schaetzeBpm", () => {
  it("120-BPM-Puls bei 30 fps → ≈120", () => {
    const fps = 30;
    const huelle: number[] = [];
    for (let i = 0; i < fps * 8; i++) huelle.push(i % (fps / 2) === 0 ? 1 : 0.1); // alle 0,5 s ein Schlag
    const erg = schaetzeBpm(huelle, fps);
    expect(erg).not.toBeNull();
    expect(Math.abs(erg!.bpm - 120)).toBeLessThanOrEqual(4);
  });
  it("konstantes Signal → null", () => {
    expect(schaetzeBpm(new Array(300).fill(0.5), 30)).toBeNull();
  });
  it("zu kurzes Material → null", () => {
    expect(schaetzeBpm([1, 0, 1, 0], 30)).toBeNull();
  });
});
