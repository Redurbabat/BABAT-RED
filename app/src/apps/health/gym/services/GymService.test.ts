import { describe, expect, it } from "vitest";
import { createDefaultDB, type DB, type RedOs } from "../../../../database/schema";
import { addGymLog, gymInPlace, leseGym, leseGymLogs, loescheGymLog } from "./GymService";

function db(patch?: (d: DB) => void): DB {
  const d = createDefaultDB();
  if (!d.redOs) d.redOs = {} as RedOs;
  patch?.(d);
  return d;
}

describe("GymService — Selbstheilung (G1)", () => {
  it("liest aus einer leeren DB ohne gym-Teilbaum leere Logs", () => {
    const d = db();
    expect(leseGymLogs(d)).toEqual([]);
    expect(leseGym(d).logs).toEqual([]);
  });

  it("heilt kaputte logs, ohne rotation/wochenZiel zu verwerfen", () => {
    const d = db((x) => {
      // korruptes Backup: logs ist kein Array, Rotation aber gültig
      x.redOs!.gym = { logs: "kaputt", rotation: { reihenfolge: ["red-legs"], position: 0 }, wochenZiel: 5 } as never;
    });
    const gym = gymInPlace(d);
    expect(gym.logs).toEqual([]);
    expect(gym.rotation?.reihenfolge).toEqual(["red-legs"]);
    expect(gym.wochenZiel).toBe(5);
  });

  it("legt den Teilbaum beim ersten Log selbst an und klemmt Werte", () => {
    const d = db();
    addGymLog("kniebeuge", -10, 0.4, 0)(d);
    const logs = leseGymLogs(d);
    expect(logs).toHaveLength(1);
    expect(logs[0].gewicht).toBe(0); // negativ → Körpergewicht
    expect(logs[0].wdh).toBe(1);
    expect(logs[0].saetze).toBe(1);
  });

  it("nimmt sessionId/planId additiv mit und lässt Alt-Logs unangetastet", () => {
    const d = db();
    addGymLog("kniebeuge", 60, 8, 1)(d); // Alt-Stil ohne Session
    addGymLog("kniebeuge", 60, 8, 1, { sessionId: "s1", planId: "red-legs" })(d);
    const [alt, neu] = leseGymLogs(d);
    expect(alt.sessionId).toBeUndefined();
    expect(neu.sessionId).toBe("s1");
    expect(neu.planId).toBe("red-legs");
  });

  it("löscht gezielt einen Eintrag", () => {
    const d = db();
    addGymLog("kniebeuge", 60, 8, 3)(d);
    const id = leseGymLogs(d)[0].id;
    loescheGymLog(id)(d);
    expect(leseGymLogs(d)).toHaveLength(0);
  });
});
