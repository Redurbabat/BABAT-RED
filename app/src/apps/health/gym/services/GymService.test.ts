import { describe, expect, it } from "vitest";
import { createDefaultDB, type DB, type RedOs } from "../../../../database/schema";
import { addGymLog, bestwert, gymInPlace, gymWochenStatistik, leseGym, leseGymLogs, loescheGymLog, verlaufFuer } from "./GymService";

/* Direkte GymService-Abdeckung — Merge zweier paralleler Wellen:
 * team-codec G1 (Log-CRUD, Verlauf, Bestwert inkl. Körpergewichts-Fix,
 * Wochenstatistik) + GYM-AUFTRAG G1 (Selbstheilung mit Rotation). */

const leereDb = () => ({}) as unknown as DB;

function logDirekt(db: DB, datum: string, uebungId: string, gewicht: number, wdh: number, saetze = 1) {
  addGymLog(uebungId, gewicht, wdh, saetze)(db);
  const logs = leseGymLogs(db);
  // addGymLog stempelt immer "heute" — fürs Test-Szenario Datum überschreiben (in-place-Store).
  (db as unknown as { redOs: { gym: { logs: { id: string; datum: string }[] } } })
    .redOs.gym.logs.find((l) => l.id === logs[logs.length - 1].id)!.datum = datum;
}

describe("GymService — Logs & Bestwert", () => {
  it("addGymLog klemmt Werte, loescheGymLog entfernt gezielt", () => {
    const db = leereDb();
    addGymLog("bankdruecken", -5, 0.4, 0)(db);
    let logs = leseGymLogs(db);
    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({ gewicht: 0, wdh: 1, saetze: 1 });
    loescheGymLog(logs[0].id)(db);
    expect(leseGymLogs(db)).toHaveLength(0);
  });

  it("verlaufFuer filtert je Übung, neueste zuerst", () => {
    const db = leereDb();
    logDirekt(db, "2026-07-01", "kniebeuge", 100, 5);
    logDirekt(db, "2026-07-20", "kniebeuge", 110, 3);
    logDirekt(db, "2026-07-10", "bankdruecken", 80, 5);
    const v = verlaufFuer(db, "kniebeuge");
    expect(v.map((l) => l.datum)).toEqual(["2026-07-20", "2026-07-01"]);
  });

  it("bestwert: höchster Epley-1RM gewinnt (mit Gewicht)", () => {
    const db = leereDb();
    logDirekt(db, "2026-07-01", "kniebeuge", 120, 5); // 1RM 140
    logDirekt(db, "2026-07-20", "kniebeuge", 125, 1); // 1RM 125
    expect(bestwert(db, "kniebeuge")?.gewicht).toBe(120);
  });

  it("bestwert Körpergewicht (0 kg): meiste Wdh gewinnen — nicht der neueste Log", () => {
    const db = leereDb();
    logDirekt(db, "2026-07-01", "klimmzug", 0, 15); // echter Rekord
    logDirekt(db, "2026-07-20", "klimmzug", 0, 8); // neuer, schwächer
    const best = bestwert(db, "klimmzug")!;
    expect(best.wdh).toBe(15);
    expect(best.datum).toBe("2026-07-01");
  });

  it("gymWochenStatistik: nur die letzten 7 Tage, Einheiten = distinkte Tage", () => {
    // Volle Default-DB: die G10-Statistik liest db.gesundheit.gewicht (Körpergewichts-Volumen).
    const db = createDefaultDB();
    const heute = new Date();
    const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const vor = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); };
    logDirekt(db, iso(heute), "bankdruecken", 80, 5, 3); // Volumen 1200
    logDirekt(db, iso(heute), "kniebeuge", 100, 5, 2); // +1000, gleicher Tag
    logDirekt(db, vor(3), "kreuzheben", 120, 3, 2); // +720
    logDirekt(db, vor(10), "bankdruecken", 200, 5, 5); // außerhalb
    const s = gymWochenStatistik(db);
    expect(s.einheiten).toBe(2);
    expect(s.saetze).toBe(7);
    expect(s.volumen).toBe(2920);
  });
});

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
