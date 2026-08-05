import { describe, it, expect, beforeEach } from "vitest";
import { tapTempo, tapGenauigkeit, metronomTaktart, metronomUnterteilung, klemmUnterteilung, tempoName, swingOffset, metronomAkzent, metronomLautstaerke, metronomGroove, metronomBpm, metronomPresets, speicherePreset, loeschePreset, wendePresetAn, metronomStatus } from "../Metronom";

describe("tapTempo", () => {
  it("gleichmäßige Taps alle 500 ms → 120 BPM", () => {
    expect(tapTempo([0, 500, 1000, 1500])).toBe(120);
  });
  it("zu wenige Taps → null", () => {
    expect(tapTempo([0, 500])).toBeNull();
  });
  it("unplausible Abstände (zu schnell) werden verworfen", () => {
    expect(tapTempo([0, 50, 100, 150])).toBeNull();
  });
  it("klemmt auf 40–220 BPM", () => {
    expect(tapTempo([0, 260, 520, 780])).toBeLessThanOrEqual(220);
    expect(tapTempo([0, 1900, 3800, 5700])).toBeGreaterThanOrEqual(40);
  });
});

describe("tapGenauigkeit", () => {
  it("misst den Abstand zum nächsten Beat", () => {
    expect(tapGenauigkeit(1030, [500, 1000, 1500])).toBe(30);
    expect(tapGenauigkeit(1490, [500, 1000, 1500])).toBe(10);
  });
  it("ohne Beats → null", () => {
    expect(tapGenauigkeit(100, [])).toBeNull();
  });
});

describe("metronomTaktart", () => {
  it("setzt die Taktart und den Schlagzähler zurück", () => {
    metronomTaktart(3);
    expect(metronomStatus().taktart).toBe(3);
    expect(metronomStatus().schlag).toBe(0);
  });
  it("klemmt auf 2–12 Schläge", () => {
    metronomTaktart(1);
    expect(metronomStatus().taktart).toBe(2);
    metronomTaktart(99);
    expect(metronomStatus().taktart).toBe(12);
  });
});

describe("metronomUnterteilung", () => {
  it("klemmUnterteilung auf 1–4", () => {
    expect(klemmUnterteilung(0)).toBe(1);
    expect(klemmUnterteilung(3)).toBe(3);
    expect(klemmUnterteilung(9)).toBe(4);
  });
  it("setzt den Status", () => {
    metronomUnterteilung(2);
    expect(metronomStatus().unterteilung).toBe(2);
  });
});

describe("tempoName", () => {
  it("ordnet BPM den italienischen Bezeichnungen zu", () => {
    expect(tempoName(50)).toBe("Largo");
    expect(tempoName(90)).toBe("Andante");
    expect(tempoName(140)).toBe("Allegro");
    expect(tempoName(180)).toBe("Presto");
    expect(tempoName(210)).toBe("Prestissimo");
  });
});

describe("Akzent, Lautstärke & Groove", () => {
  it("Akzent an/aus setzt den Status", () => {
    metronomAkzent(false);
    expect(metronomStatus().akzent).toBe(false);
    metronomAkzent(true);
    expect(metronomStatus().akzent).toBe(true);
  });
  it("Lautstärke wird auf 0…1 geklemmt", () => {
    metronomLautstaerke(2);
    expect(metronomStatus().lautstaerke).toBe(1);
    metronomLautstaerke(-1);
    expect(metronomStatus().lautstaerke).toBe(0);
  });
  it("Groove-Preset setzt Taktart/Unterteilung/Swing", () => {
    metronomGroove("shuffle");
    expect(metronomStatus().taktart).toBe(4);
    expect(metronomStatus().unterteilung).toBe(2);
    expect(metronomStatus().swing).toBeGreaterThan(0);
  });
});

describe("Metronom-Presets", () => {
  beforeEach(() => localStorage.clear());
  it("speichert aktuelle Einstellung, wendet an, löscht", () => {
    metronomBpm(140); metronomTaktart(3);
    speicherePreset("Walzer schnell");
    const p = metronomPresets()[0];
    expect(p.name).toBe("Walzer schnell");
    expect(p.bpm).toBe(140);
    expect(p.taktart).toBe(3);
    metronomBpm(90); // ändern
    wendePresetAn(p);
    expect(metronomStatus().bpm).toBe(140);
    expect(loeschePreset("Walzer schnell")).toEqual([]);
  });
});

describe("swingOffset", () => {
  it("verzögert nur die Off-Beat-Achtel", () => {
    // proSchlag = 0.5s, swing 0.4 → Off-Beat (u=1) verschoben
    expect(swingOffset(1, 2, 0.5, 0.4)).toBeCloseTo(0.1, 5); // (0.5/2)*0.4
    expect(swingOffset(0, 2, 0.5, 0.4)).toBe(0); // On-Beat unverändert
  });
  it("kein Swing bei Nicht-Achtel-Unterteilung oder swing=0", () => {
    expect(swingOffset(1, 3, 0.5, 0.4)).toBe(0); // Triole
    expect(swingOffset(1, 2, 0.5, 0)).toBe(0);
  });
});
