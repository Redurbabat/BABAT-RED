import { describe, it, expect } from "vitest";
import {
  workloadVorschau, masteryStufe, masteryVerteilung, recallProFach,
  oRecallAn, prognoseRetention, vergessenskurve, schwacheKarten, empfohleneTagesmenge,
} from "./RecallAnalytik";
import type { Flashcard } from "../../../../database/schema";

let seq = 0;
function karte(p: Partial<Flashcard> = {}): Flashcard {
  return { id: "k" + seq++, fachId: "m", front: "F", back: "B", ...p };
}
const HEUTE = new Date(2026, 6, 17, 12, 0, 0); // 2026-07-17 lokal

describe("workloadVorschau", () => {
  it("verteilt fällige Karten auf Tage, Überfällige & Nie-Geübte auf Tag 0", () => {
    const karten = [
      karte({ fsrsFaellig: "2026-07-10", fsrsS: 5, fsrsWdh: 1 }), // überfällig → Tag 0
      karte({}),                                                   // nie geübt → Tag 0
      karte({ fsrsFaellig: "2026-07-19", fsrsS: 5, fsrsWdh: 1 }), // Tag 2
      karte({ fsrsFaellig: "2026-07-25", fsrsS: 5, fsrsWdh: 1 }), // außerhalb Horizont
    ];
    const wl = workloadVorschau(karten, "2026-07-17", 7);
    expect(wl.length).toBe(7);
    expect(wl[0]).toEqual({ datum: "2026-07-17", faellig: 2 });
    expect(wl[2]).toEqual({ datum: "2026-07-19", faellig: 1 });
    expect(wl.reduce((s, d) => s + d.faellig, 0)).toBe(3); // 25.07 außerhalb
  });
  it("Horizont 0 wird auf mindestens einen Tag geklammert (leere Eingabe)", () => {
    const wl = workloadVorschau([], "2026-07-17", 0);
    expect(wl).toEqual([{ datum: "2026-07-17", faellig: 0 }]);
  });
});

describe("empfohleneTagesmenge", () => {
  it("verteilt Rückstand + Fällige gleichmäßig (Aufrundung)", () => {
    const karten = [
      karte({ fsrsFaellig: "2026-07-10", fsrsS: 5, fsrsWdh: 1 }), // überfällig → Tag 0
      karte({ fsrsFaellig: "2026-07-19", fsrsS: 5, fsrsWdh: 1 }),
      karte({ fsrsFaellig: "2026-07-20", fsrsS: 5, fsrsWdh: 1 }),
    ];
    // 3 Karten im 7-Tage-Horizont → ceil(3/7) = 1
    expect(empfohleneTagesmenge(karten, "2026-07-17", 7)).toBe(1);
  });
  it("keine fälligen → 0", () => {
    expect(empfohleneTagesmenge([karte({ fsrsFaellig: "2026-09-01", fsrsS: 5, fsrsWdh: 1 })], "2026-07-17", 7)).toBe(0);
  });
});

describe("masteryStufe / masteryVerteilung", () => {
  it("stuft nach effektiver Stabilität ein", () => {
    expect(masteryStufe(karte({}))).toBe("neu");
    expect(masteryStufe(karte({ fsrsS: 3, fsrsWdh: 1 }))).toBe("lernend");
    expect(masteryStufe(karte({ fsrsS: 10, fsrsWdh: 1 }))).toBe("jung");
    expect(masteryStufe(karte({ fsrsS: 50, fsrsWdh: 1 }))).toBe("reif");
    expect(masteryStufe(karte({ fsrsS: 200, fsrsWdh: 1 }))).toBe("gefestigt");
  });
  it("zählt je Stufe", () => {
    const v = masteryVerteilung([karte({}), karte({ fsrsS: 3, fsrsWdh: 1 }), karte({ fsrsS: 200, fsrsWdh: 1 })]);
    expect(v.neu).toBe(1); expect(v.lernend).toBe(1); expect(v.gefestigt).toBe(1); expect(v.reif).toBe(0);
  });
  it("trifft die exakten Stabilitäts-Grenzen (7 / 21 / 100)", () => {
    expect(masteryStufe(karte({ fsrsS: 6.99, fsrsWdh: 1 }))).toBe("lernend"); // < 7
    expect(masteryStufe(karte({ fsrsS: 7, fsrsWdh: 1 }))).toBe("jung");       // Grenze 7 → jung
    expect(masteryStufe(karte({ fsrsS: 21, fsrsWdh: 1 }))).toBe("reif");      // Grenze 21 → reif
    expect(masteryStufe(karte({ fsrsS: 100, fsrsWdh: 1 }))).toBe("gefestigt"); // Grenze 100 → gefestigt
  });
  it("stuft reine SM-2-Karten über das SM-2-Intervall ein (nicht als neu)", () => {
    // fsrs-Felder fehlen, aber srsWdh > 0 → effektiveStabilitaet = srsIntervall.
    expect(masteryStufe(karte({ srsWdh: 2, srsIntervall: 50 }))).toBe("reif");
    expect(masteryStufe(karte({ srsWdh: 1, srsIntervall: 4 }))).toBe("lernend");
  });
});

describe("recallProFach", () => {
  it("gruppiert je Fach, sortiert nach Fällig absteigend", () => {
    const karten = [
      karte({ fachId: "m", fsrsFaellig: "2026-07-10", fsrsS: 5, fsrsWdh: 1 }), // fällig
      karte({ fachId: "m", fsrsFaellig: "2026-07-30", fsrsS: 5, fsrsWdh: 1 }), // nicht fällig
      karte({ fachId: "d", fsrsFaellig: "2026-07-10", fsrsS: 5, fsrsWdh: 1 }), // fällig
    ];
    const r = recallProFach(karten, HEUTE);
    expect(r.map((x) => x.fachId)).toEqual(["m", "d"]); // m hat mehr… beide 1 fällig → Reihenfolge stabil
    expect(r.find((x) => x.fachId === "m")!.gesamt).toBe(2);
    expect(r.find((x) => x.fachId === "m")!.faellig).toBe(1);
    expect(r.every((x) => x.oRecall >= 0 && x.oRecall <= 100)).toBe(true);
  });
  it("leere Karten-Liste ergibt keine Fächer", () => {
    expect(recallProFach([], HEUTE)).toEqual([]);
  });
});

describe("oRecallAn / prognoseRetention", () => {
  it("keine geübten Karten → 0", () => {
    expect(oRecallAn([karte({})], HEUTE)).toBe(0);
  });
  it("Retention fällt über die Zeit ohne Wiederholung", () => {
    const karten = [karte({ fsrsFaellig: "2026-07-17", fsrsS: 10, fsrsWdh: 2 })];
    const p = prognoseRetention(karten, HEUTE, 14);
    expect(p.tage).toBe(14);
    expect(p.jetzt).toBeGreaterThan(p.spaeter);
    expect(p.jetzt).toBeLessThanOrEqual(100);
    expect(p.spaeter).toBeGreaterThanOrEqual(0);
  });
});

describe("vergessenskurve", () => {
  it("liefert tage+1 Punkte, monoton fallend", () => {
    const kurve = vergessenskurve(karte({ fsrsFaellig: "2026-07-17", fsrsS: 8, fsrsWdh: 2 }), 20, HEUTE);
    expect(kurve.length).toBe(21);
    expect(kurve[0].tag).toBe(0);
    expect(kurve[0].prozent).toBeGreaterThanOrEqual(kurve[20].prozent);
    for (let i = 1; i < kurve.length; i++) expect(kurve[i].prozent).toBeLessThanOrEqual(kurve[i - 1].prozent);
  });
});

describe("schwacheKarten", () => {
  it("liefert nur geübte unter der Schwelle, dringlichste zuerst", () => {
    const schwach = karte({ fsrsFaellig: "2026-06-01", fsrsS: 5, fsrsWdh: 2 }); // lange überfällig → niedriger Recall
    const stark = karte({ fsrsFaellig: "2026-07-17", fsrsS: 20, fsrsWdh: 2 });   // heute fällig → ~90 %
    const neu = karte({});                                                        // nie geübt → raus
    const r = schwacheKarten([stark, schwach, neu], HEUTE, 0.7);
    expect(r.map((x) => x.karte.id)).toEqual([schwach.id]);
    expect(r[0].recall).toBeLessThan(0.7);
  });
});
