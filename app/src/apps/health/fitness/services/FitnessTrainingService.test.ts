import { describe, it, expect } from "vitest";
import type { DB } from "../../../../database/schema";
import { fitnessState } from "./FitnessState";
import {
  zuletztTrainiert, planVorschlag, persoenlicheRekorde, trainingsTagHinweis,
  belegteTrainingstage, naechsterWochentag, trainingInKalender, trainingAusKalender,
  TRAINING_EVENT_PREFIX,
} from "./FitnessTrainingService";
import { planUebungIds, TRAININGSPLAENE } from "../../gym/data/trainingsplaene";

const REF = "2026-07-25"; // Samstag
const TS = "2026-07-25T10:00:00.000Z";

const baueDb = () =>
  ({ kalender: [], kategorien: [], redOs: { gym: { logs: [] } } }) as unknown as DB;

const log = (datum: string, uebungId: string, gewicht: number, wdh: number, saetze = 3) =>
  ({ id: `${datum}_${uebungId}`, datum, uebungId, gewicht, wdh, saetze });

describe("FitnessTrainingService — Ableitungen", () => {
  it("zuletztTrainiert: letzter Log-Tag + Abstand; null ohne Logs", () => {
    const db = baueDb();
    expect(zuletztTrainiert(db, REF)).toBeNull();
    db.redOs!.gym!.logs.push(log("2026-07-20", "bankdruecken", 80, 5), log("2026-07-23", "kniebeuge", 100, 5));
    expect(zuletztTrainiert(db, REF)).toEqual({ datum: "2026-07-23", vorTagen: 2 });
  });

  it("planVorschlag rotiert: nach einem Push-Tag kommt der nächste Plan", () => {
    const db = baueDb();
    expect(planVorschlag(db).id).toBe(TRAININGSPLAENE[0].id); // ohne Logs: erster Plan
    // Kompletten Push-Tag loggen (alle 5 Übungen → eindeutiger Treffer-Sieger)
    const push = TRAININGSPLAENE.find((p) => p.id === "push")!;
    for (const u of planUebungIds(push)) db.redOs!.gym!.logs.push(log("2026-07-23", u, 50, 8));
    const idx = TRAININGSPLAENE.findIndex((p) => p.id === "push");
    expect(planVorschlag(db).id).toBe(TRAININGSPLAENE[(idx + 1) % TRAININGSPLAENE.length].id);
  });

  it("planVorschlag bei Doppeleinheit (Push+Pull am selben Tag): nächste ist Legs", () => {
    const db = baueDb();
    const push = TRAININGSPLAENE.find((p) => p.id === "push")!;
    const pull = TRAININGSPLAENE.find((p) => p.id === "pull")!;
    for (const u of [...planUebungIds(push), ...planUebungIds(pull)]) {
      db.redOs!.gym!.logs.push(log("2026-07-23", u, 50, 8));
    }
    const pullIdx = TRAININGSPLAENE.findIndex((p) => p.id === "pull");
    expect(planVorschlag(db).id).toBe(TRAININGSPLAENE[(pullIdx + 1) % TRAININGSPLAENE.length].id);
  });

  it("Körpergewichts-Rekord = meiste Wiederholungen (nicht der neueste Log)", () => {
    const db = baueDb();
    db.redOs!.gym!.logs.push(
      log("2026-07-01", "klimmzug", 0, 15), // echter Rekord
      log("2026-07-20", "klimmzug", 0, 8), // schwächerer, aber neuerer Tag
    );
    const r = persoenlicheRekorde(db, 5).find((x) => x.uebungId === "klimmzug")!;
    expect(r.wdh).toBe(15);
    expect(r.datum).toBe("2026-07-01");
  });

  it("persoenlicheRekorde: bester Satz je Übung, sortiert nach ≈1RM", () => {
    const db = baueDb();
    db.redOs!.gym!.logs.push(
      log("2026-07-01", "bankdruecken", 80, 5),
      log("2026-07-20", "bankdruecken", 90, 3), // besser (1RM 99)
      log("2026-07-10", "kniebeuge", 120, 5), // 1RM 140
      log("2026-07-05", "klimmzug", 0, 12), // Körpergewicht
    );
    const r = persoenlicheRekorde(db, 5);
    expect(r[0].uebungId).toBe("kniebeuge");
    expect(r[1].uebungId).toBe("bankdruecken");
    expect(r[1].gewicht).toBe(90);
    expect(r.find((x) => x.uebungId === "klimmzug")?.einRm).toBe(0); // Körpergewicht: nach Wdh
  });

  it("trainingsTagHinweis: erkennt heutigen Trainingstag + Makro-Stand gegen das Seed-Ziel", () => {
    const db = baueDb();
    const f0 = fitnessState(db);
    f0.mealEntries.push({
      id: "e1", createdAt: TS, updatedAt: TS, sourceType: "manual",
      date: REF, proteinG: 120, khG: 0, fettG: 0, kcal: 2000, quelle: "frei",
    } as never);
    db.redOs!.gym!.logs.push(log(REF, "bankdruecken", 80, 5));
    const h = trainingsTagHinweis(db, fitnessState(db), REF)!;
    expect(h.istTrainingstag).toBe(true);
    expect(h.proteinIst).toBe(120);
    expect(h.proteinZiel).toBe(200); // Seed
    expect(h.kcalZiel).toBe(4000);
  });
});

describe("FitnessTrainingService — Kalender-Brücke", () => {
  it("naechsterWochentag ab Samstag 25.07.: Mo → 27.07., Sa → heute", () => {
    expect(naechsterWochentag(1, REF)).toBe("2026-07-27");
    expect(naechsterWochentag(6, REF)).toBe("2026-07-25");
  });

  it("trainingInKalender legt je Wochentag EIN weekly-Event ohne Enddatum an, dedupliziert", () => {
    const db = baueDb();
    trainingInKalender([1, 4], REF)(db); // Mo + Do
    expect(db.kalender).toHaveLength(2);
    const mo = db.kalender.find((e) => e.id === `${TRAINING_EVENT_PREFIX}2026-07-27`)!;
    expect(mo.title).toContain("Training (Montag)");
    expect(mo.recur).toBe("weekly");
    expect(mo.recurUntil).toBe(""); // unbefristet
    expect(belegteTrainingstage(db)).toEqual(new Set([1, 4]));
    // erneut + Duplikat in der Auswahl → keine Doppel
    trainingInKalender([1, 1, 4], "2026-08-10")(db);
    expect(db.kalender).toHaveLength(2);
    expect(db.kategorien.map((k) => k.name)).toContain("🏋️ Training");
  });

  it("Dedup übersteht Nutzer-Verschiebung (Wochentag aus der Id); trainingAusKalender entfernt", () => {
    const db = baueDb();
    trainingInKalender([1], REF)(db);
    db.kalender[0].date = "2026-07-28"; // Nutzer schiebt Montags-Training auf Dienstag
    expect(belegteTrainingstage(db)).toEqual(new Set([1])); // Slot bleibt Montag
    trainingAusKalender(1)(db);
    expect(db.kalender).toHaveLength(0);
  });
});
