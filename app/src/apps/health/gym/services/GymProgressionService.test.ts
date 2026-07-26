import { describe, expect, it } from "vitest";
import { createDefaultDB, type DB, type GymLog, type RedOs } from "../../../../database/schema";
import { TRAININGSPLAENE } from "../data/trainingsplaene";
import { naechsteLast } from "./GymProgressionService";

const PLAN = TRAININGSPLAENE.find((p) => p.id === "red-pull-a")!; // klimmzug 4×6-10, rudern_lh 3×8-10

function db(logs: Partial<GymLog>[]): DB {
  const d = createDefaultDB();
  if (!d.redOs) d.redOs = {} as RedOs;
  d.redOs.gym = {
    logs: logs.map((l, i) => ({
      id: `l${i}`, datum: "2026-07-24", uebungId: "rudern_lh", gewicht: 50, wdh: 10, saetze: 1, sessionId: "s1", ...l,
    })),
  };
  return d;
}

describe("GymProgressionService (Welle G6)", () => {
  it("erste Session überhaupt → kein Gewichtsvorschlag, ehrlicher Grund", () => {
    const v = naechsteLast(db([]), PLAN, "rudern_lh");
    expect(v.gewicht).toBe(0);
    expect(v.grund).toContain("Erste Session");
  });

  it("alle Sätze am oberen Ende (wdhBis 10) → +2,5 kg", () => {
    const v = naechsteLast(db([{ wdh: 10 }, { wdh: 10 }, { wdh: 11 }]), PLAN, "rudern_lh");
    expect(v.gewicht).toBe(52.5);
    expect(v.grund).toContain("+2.5 kg");
  });

  it("ein Satz unter dem Ziel → gleiches Gewicht", () => {
    const v = naechsteLast(db([{ wdh: 10 }, { wdh: 9 }, { wdh: 10 }]), PLAN, "rudern_lh");
    expect(v.gewicht).toBe(50);
    expect(v.grund).toContain("Gleiches Gewicht");
  });

  it("nur die JÜNGSTE Session zählt (ältere Session mit Bestwerten ignoriert)", () => {
    const v = naechsteLast(
      db([
        { datum: "2026-07-25", sessionId: "s2", wdh: 8, gewicht: 45 },
        { datum: "2026-07-25", sessionId: "s2", wdh: 8, gewicht: 45 },
        { datum: "2026-07-20", sessionId: "s1", wdh: 10, gewicht: 50 },
      ]),
      PLAN,
      "rudern_lh",
    );
    expect(v.gewicht).toBe(45);
  });

  it("Körpergewichts-Übung: Bereich voll → +1 Wdh statt Gewicht", () => {
    const v = naechsteLast(db([{ uebungId: "klimmzug", gewicht: 0, wdh: 10 }, { uebungId: "klimmzug", gewicht: 0, wdh: 12 }]), PLAN, "klimmzug");
    expect(v.gewicht).toBe(0);
    expect(v.wdh).toBe(13);
  });

  it("Körpergewichts-Übung: Bereich nicht voll → beste Wdh halten", () => {
    const v = naechsteLast(db([{ uebungId: "klimmzug", gewicht: 0, wdh: 8 }, { uebungId: "klimmzug", gewicht: 0, wdh: 6 }]), PLAN, "klimmzug");
    expect(v.wdh).toBe(8);
  });

  it("Alt-Logs ohne sessionId: Datum gruppiert die Session", () => {
    const v = naechsteLast(
      db([
        { sessionId: undefined, datum: "2026-07-24", wdh: 10 },
        { sessionId: undefined, datum: "2026-07-24", wdh: 10 },
        { sessionId: undefined, datum: "2026-07-20", wdh: 6, gewicht: 47.5 },
      ]),
      PLAN,
      "rudern_lh",
    );
    expect(v.gewicht).toBe(52.5);
  });
});
