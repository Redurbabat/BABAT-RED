import { describe, expect, it } from "vitest";
import {
  ATEM_MUSTER, musterVonId, aktivePhasen, zyklusSekunden, gesamtSekunden, mmss, skalaZiel,
} from "./AtemService";

describe("AtemService", () => {
  it("alle Muster haben Phasen und positive Sekunden", () => {
    for (const m of ATEM_MUSTER) {
      expect(aktivePhasen(m).length).toBeGreaterThan(0);
      expect(zyklusSekunden(m)).toBeGreaterThan(0);
      expect(m.standardZyklen).toBeGreaterThan(0);
    }
    expect(new Set(ATEM_MUSTER.map((m) => m.id)).size).toBe(ATEM_MUSTER.length);
  });

  it("Box-Atmung = 16 s/Zyklus", () => {
    expect(zyklusSekunden(musterVonId("box"))).toBe(16);
    expect(gesamtSekunden(musterVonId("box"), 6)).toBe(96);
  });

  it("4-7-8 = 19 s/Zyklus", () => {
    expect(zyklusSekunden(musterVonId("478"))).toBe(19);
  });

  it("musterVonId fällt auf das erste Muster zurück", () => {
    expect(musterVonId("gibtsnicht").id).toBe(ATEM_MUSTER[0].id);
  });

  it("aktivePhasen entfernt 0-Sekunden-Phasen", () => {
    expect(aktivePhasen({ id: "x", name: "", beschreibung: "", standardZyklen: 1, phasen: [{ art: "ein", sekunden: 4 }, { art: "haltenVoll", sekunden: 0 }, { art: "aus", sekunden: 4 }] }))
      .toHaveLength(2);
  });

  it("mmss formatiert", () => {
    expect(mmss(96)).toBe("01:36");
    expect(mmss(0)).toBe("00:00");
  });

  it("skalaZiel: ein/voll = 1, aus/leer = 0", () => {
    expect(skalaZiel("ein")).toBe(1);
    expect(skalaZiel("haltenVoll")).toBe(1);
    expect(skalaZiel("aus")).toBe(0);
    expect(skalaZiel("haltenLeer")).toBe(0);
  });
});
