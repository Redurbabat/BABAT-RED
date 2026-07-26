import { describe, it, expect } from "vitest";
import type { DB } from "../../../../database/schema";
import { leseGymLogs, addGymLog, loescheGymLog, verlaufFuer, bestwert, gymWochenStatistik } from "./GymService";

/* Erste direkte GymService-Abdeckung (Welle G1): Log-CRUD, Verlauf,
 * Bestwert (inkl. Körpergewichts-Fix) und Wochenstatistik. */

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
    const db = leereDb();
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
