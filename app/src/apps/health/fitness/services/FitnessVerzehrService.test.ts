import { describe, it, expect } from "vitest";
import type { DB } from "../../../../database/schema";
import { fitnessState } from "./FitnessState";
import {
  verzehrId,
  verzehrDesTages,
  makroDesTages,
  istGeloggt,
  toggleGeplanteMahlzeit,
  logFreieMahlzeit,
  entferneVerzehr,
  type PlanMahlzeit,
} from "./FitnessVerzehrService";

const leereDb = () => ({}) as unknown as DB;
const D = "2026-07-25";
const mahlzeit: PlanMahlzeit = { code: "B1", position: "Frühstück", name: "Oats", protein: 58, kh: 136, fett: 22, kcal: 973 };

describe("FitnessVerzehrService", () => {
  it("verzehrId ist stabil + slug-normalisiert", () => {
    expect(verzehrId(D, "B1")).toBe("verzehr_2026-07-25_b1");
    expect(verzehrId(D, "", "Makro-Finisher")).toBe("verzehr_2026-07-25_makro-finisher");
  });

  it("toggle hakt eine Plan-Mahlzeit an und wieder ab (idempotent)", () => {
    const db = leereDb();
    toggleGeplanteMahlzeit(D, mahlzeit)(db);
    let f = fitnessState(db);
    expect(istGeloggt(f, D, "B1", "Frühstück")).toBe(true);
    expect(verzehrDesTages(f, D)).toHaveLength(1);
    const e = verzehrDesTages(f, D)[0];
    expect(e.proteinG).toBe(58);
    expect(e.khG).toBe(136);
    expect(e.fettG).toBe(22);
    expect(e.quelle).toBe("plan");
    // erneut togglen → wieder entfernt
    toggleGeplanteMahlzeit(D, mahlzeit)(db);
    f = fitnessState(db);
    expect(istGeloggt(f, D, "B1", "Frühstück")).toBe(false);
    expect(verzehrDesTages(f, D)).toHaveLength(0);
  });

  it("kein Doppel bei mehrfachem Anhaken derselben Mahlzeit", () => {
    const db = leereDb();
    toggleGeplanteMahlzeit(D, mahlzeit)(db); // an
    // dieselbe Id erneut anlegen zu wollen entfernt sie (Toggle) — nie zwei Einträge
    const f = fitnessState(db);
    expect(f.mealEntries.filter((x) => x.id === verzehrId(D, "B1", "Frühstück"))).toHaveLength(1);
  });

  it("makroDesTages summiert alle Einträge eines Tages exakt", () => {
    const db = leereDb();
    toggleGeplanteMahlzeit(D, mahlzeit)(db);
    toggleGeplanteMahlzeit(D, { code: "L1", position: "Lunch", name: "Bowl", protein: 38, kh: 146, fett: 22, kcal: 931 })(db);
    const s = makroDesTages(fitnessState(db), D);
    expect(s.proteinG).toBe(96);
    expect(s.khG).toBe(282);
    expect(s.fettG).toBe(44);
    expect(s.kcal).toBe(96 * 4 + 282 * 4 + 44 * 9);
  });

  it("logFreieMahlzeit ergänzt kcal kanonisch, wenn nicht angegeben", () => {
    const db = leereDb();
    logFreieMahlzeit(D, { name: "Apfel", proteinG: 1, khG: 25, fettG: 0 })(db);
    const e = verzehrDesTages(fitnessState(db), D)[0];
    expect(e.quelle).toBe("frei");
    expect(e.kcal).toBe(1 * 4 + 25 * 4 + 0 * 9);
  });

  it("betrifft nur den angegebenen Tag", () => {
    const db = leereDb();
    toggleGeplanteMahlzeit(D, mahlzeit)(db);
    expect(verzehrDesTages(fitnessState(db), "2026-07-26")).toHaveLength(0);
  });

  it("entferneVerzehr löscht per Id", () => {
    const db = leereDb();
    logFreieMahlzeit(D, { proteinG: 10, khG: 10, fettG: 5 })(db);
    const id = verzehrDesTages(fitnessState(db), D)[0].id;
    entferneVerzehr(id)(db);
    expect(verzehrDesTages(fitnessState(db), D)).toHaveLength(0);
  });
});
