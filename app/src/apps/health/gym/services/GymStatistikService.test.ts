import { describe, expect, it } from "vitest";
import { createDefaultDB, type DB, type GymLog, type RedOs } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import {
  einheitenProWoche,
  gewichtPlateauHinweis,
  gewichtVerlauf,
  trainingsHeatmap,
  volumenProGruppe,
} from "./GymStatistikService";
import { aktuellesKoerpergewicht } from "./GymService";

const HEUTE = new Date("2026-07-22T12:00:00"); // Mittwoch

function log(patch: Partial<GymLog>): GymLog {
  return { id: Math.random().toString(36).slice(2), datum: "2026-07-20", uebungId: "kniebeuge", gewicht: 60, wdh: 10, saetze: 1, ...patch };
}

function db(logs: GymLog[], patch?: (d: DB) => void): DB {
  const d = createDefaultDB();
  if (!d.redOs) d.redOs = {} as RedOs;
  d.redOs.gym = { logs };
  patch?.(d);
  return d;
}

describe("GymStatistikService (Welle G8)", () => {
  it("einheitenProWoche: sessionId zählt einmal, Alt-Logs je Datum einmal", () => {
    const d = db([
      log({ datum: "2026-07-20", sessionId: "s1" }),
      log({ datum: "2026-07-20", sessionId: "s1" }),
      log({ datum: "2026-07-21", sessionId: "s2" }),
      log({ datum: "2026-07-13" }), // Vorwoche, Alt-Log ohne Session
      log({ datum: "2026-07-13" }),
    ]);
    const wochen = einheitenProWoche(d, 12, HEUTE);
    expect(wochen).toHaveLength(12);
    expect(wochen[11].einheiten).toBe(2); // aktuelle Woche: s1 + s2
    expect(wochen[10].einheiten).toBe(1); // Vorwoche: 1 Datum
    expect(wochen[0].einheiten).toBe(0);
  });

  it("volumenProGruppe: gruppiert nach Muskelgruppe, Körpergewicht zählt mit koerperKg", () => {
    const d = db([
      log({ datum: iso(HEUTE), uebungId: "kniebeuge", gewicht: 100, wdh: 10 }), // Beine 1000
      log({ datum: iso(HEUTE), uebungId: "klimmzug", gewicht: 0, wdh: 10 }),    // Körpergewicht
    ]);
    const ohne = volumenProGruppe(d, 7, 0, HEUTE);
    const beine = ohne.find((g) => g.gruppe.includes("Bein") || g.gruppe === "Quadrizeps");
    expect(beine?.volumen).toBe(1000);
    const mit = volumenProGruppe(d, 7, 70, HEUTE);
    const zug = mit.find((g) => g.gruppe === "Rücken" || g.gruppe === "Latissimus");
    expect(zug?.volumen).toBe(700); // 70 kg × 10
  });

  it("gewichtVerlauf: gleitendes 7-Tage-Mittel glättet den Ausreißer", () => {
    const d = db([], (x) => {
      x.gesundheit.gewicht = [
        { id: "g1", date: "2026-07-18", kg: 64 },
        { id: "g2", date: "2026-07-20", kg: 66 },
        { id: "g3", date: "2026-07-22", kg: 62 },
      ];
    });
    const punkte = gewichtVerlauf(d, 90, HEUTE);
    expect(punkte).toHaveLength(3);
    expect(punkte[2].kg).toBe(62);
    expect(punkte[2].mittel).toBe(64); // (64+66+62)/3
  });

  it("trainingsHeatmap: level steigt mit Satz-Zahl, Fenster-Länge stimmt", () => {
    const heute = iso(HEUTE);
    const d = db([
      log({ datum: heute }), log({ datum: heute }), log({ datum: heute }),
      log({ datum: heute }), log({ datum: heute }), log({ datum: heute }), // 6 Sätze → Level 2
    ]);
    const tage = trainingsHeatmap(d, 84, HEUTE);
    expect(tage).toHaveLength(84);
    expect(tage[83].date).toBe(heute);
    expect(tage[83].level).toBe(2);
    expect(tage[0].level).toBe(0);
  });

  it("gewichtPlateauHinweis: flaches Mittel + Aufbau-Ziel → Kalorien-Hinweis, sonst null", () => {
    const messreihe = (kgAlt: number, kgNeu: number) => db([], (x) => {
      x.gesundheit.gewichtZiel = 68;
      x.gesundheit.gewicht = [
        { id: "g1", date: "2026-07-01", kg: kgAlt },
        { id: "g2", date: "2026-07-05", kg: kgAlt },
        { id: "g3", date: "2026-07-08", kg: kgAlt },
        { id: "g4", date: "2026-07-19", kg: kgNeu },
        { id: "g5", date: "2026-07-22", kg: kgNeu },
      ];
    });
    // zwei Wochen flach bei 63 kg, Ziel 68 → Hinweis nennt Kalorien
    expect(gewichtPlateauHinweis(messreihe(63, 63), HEUTE)).toContain("Kalorien erhöhen");
    // klarer Aufwärtstrend → kein Hinweis
    expect(gewichtPlateauHinweis(messreihe(62, 63.5), HEUTE)).toBeNull();
    // ohne Ziel → kein Hinweis
    const ohneZiel = messreihe(63, 63);
    ohneZiel.gesundheit.gewichtZiel = null;
    expect(gewichtPlateauHinweis(ohneZiel, HEUTE)).toBeNull();
  });

  it("aktuellesKoerpergewicht: jüngste Messung gewinnt, leere Liste → 0", () => {
    expect(aktuellesKoerpergewicht(db([]))).toBe(0);
    const d = db([], (x) => {
      x.gesundheit.gewicht = [
        { id: "g1", date: "2026-07-01", kg: 61 },
        { id: "g2", date: "2026-07-20", kg: 63.5 },
      ];
    });
    expect(aktuellesKoerpergewicht(d)).toBe(63.5);
  });
});
