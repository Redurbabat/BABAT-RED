import { describe, expect, it } from "vitest";
import { createDefaultDB, type DB, type RedOs } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { addGymLog } from "./GymService";
import {
  heutigesTraining,
  naechstesTraining,
  rotationVor,
  ruhetagEmpfohlen,
  STANDARD_ROTATION,
  tageSeitLetztemTraining,
  wochenZiel,
} from "./GymRotationService";

function db(patch?: (d: DB) => void): DB {
  const d = createDefaultDB();
  if (!d.redOs) d.redOs = {} as RedOs;
  patch?.(d);
  return d;
}

function vorTagen(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return iso(d);
}

function logAm(d: DB, datum: string) {
  addGymLog("kniebeuge", 60, 8, 1)(d);
  const logs = d.redOs!.gym!.logs;
  logs[logs.length - 1].datum = datum;
}

describe("GymRotationService (Welle G4) — datumsfrei", () => {
  it("startet in einer leeren DB bei Pull A und kennt die nächste Einheit", () => {
    const d = db();
    expect(heutigesTraining(d).id).toBe("red-pull-a");
    expect(naechstesTraining(d).id).toBe("red-push-a");
    expect(naechstesTraining(d, 2).id).toBe("red-legs");
  });

  it("rückt NUR per rotationVor vor und läuft am Array-Ende rund", () => {
    const d = db();
    for (let i = 0; i < STANDARD_ROTATION.length; i++) rotationVor()(d);
    // kompletter Durchgang → wieder am Anfang
    expect(heutigesTraining(d).id).toBe("red-pull-a");
    rotationVor()(d);
    expect(heutigesTraining(d).id).toBe("red-push-a");
  });

  it("heilt eine kaputte Position (999 / NaN) in den gültigen Bereich", () => {
    const d = db((x) => {
      x.redOs!.gym = { logs: [], rotation: { reihenfolge: [...STANDARD_ROTATION], position: 999 } };
    });
    expect(STANDARD_ROTATION).toContain(heutigesTraining(d).id);
    const d2 = db((x) => {
      x.redOs!.gym = { logs: [], rotation: { reihenfolge: [...STANDARD_ROTATION], position: Number.NaN } };
    });
    expect(heutigesTraining(d2).id).toBe("red-pull-a");
  });

  it("fällt bei unbekannten Plan-IDs in der Reihenfolge auf den Standard zurück", () => {
    const d = db((x) => {
      x.redOs!.gym = { logs: [], rotation: { reihenfolge: ["geloeschter-plan"], position: 0 } };
    });
    expect(heutigesTraining(d).id).toBe("red-pull-a");
  });

  it("5 Tage Pause ändern die anstehende Einheit NICHT (datumsfrei)", () => {
    const d = db();
    rotationVor()(d); // Pull A abgeschlossen → Push A steht an
    logAm(d, vorTagen(5)); // letztes Training vor 5 Tagen
    expect(heutigesTraining(d).id).toBe("red-push-a");
    expect(tageSeitLetztemTraining(d)).toBe(5);
  });

  it("tageSeitLetztemTraining: null ohne Logs, 0 bei heutigem Training", () => {
    expect(tageSeitLetztemTraining(db())).toBeNull();
    const d = db();
    logAm(d, vorTagen(0));
    expect(tageSeitLetztemTraining(d)).toBe(0);
  });

  it("ruhetagEmpfohlen: drei Trainingstage in Folge → true, mit Lücke → false", () => {
    const d = db();
    for (const n of [0, 1, 2]) logAm(d, vorTagen(n));
    expect(ruhetagEmpfohlen(d)).toBe(true);
    const d2 = db();
    for (const n of [0, 2, 3]) logAm(d2, vorTagen(n)); // gestern frei
    expect(ruhetagEmpfohlen(d2)).toBe(false);
  });

  it("wochenZiel: Default 5, gespeicherter Wert gewinnt, Unsinn wird geheilt", () => {
    expect(wochenZiel(db())).toBe(5);
    const d = db((x) => { x.redOs!.gym = { logs: [], wochenZiel: 4 }; });
    expect(wochenZiel(d)).toBe(4);
    const d2 = db((x) => { x.redOs!.gym = { logs: [], wochenZiel: -3 }; });
    expect(wochenZiel(d2)).toBe(5);
  });
});
