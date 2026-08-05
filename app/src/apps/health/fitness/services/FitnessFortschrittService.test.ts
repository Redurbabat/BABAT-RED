import { describe, it, expect } from "vitest";
import type { DB } from "../../../../database/schema";
import type { MealEntry } from "../models/fitness";
import { fitnessState } from "./FitnessState";
import {
  tageZurueck, gewichtFenster, gewichtKennzahlen, kcalProTag, makroErreichung,
  trainingsWochen, masseEintragen, masseEntfernen, masseStand,
  setzeCheckin, checkinFuer, checkinTrend,
} from "./FitnessFortschrittService";

const REF = "2026-07-25";
const TS = "2026-07-25T10:00:00.000Z";

function baueDb(): DB {
  return {
    gesundheit: { gewicht: [], wasser: [], gewichtZiel: 80 },
    redOs: { gym: { logs: [] } },
  } as unknown as DB;
}

function essen(datum: string, kcal: number): MealEntry {
  return {
    id: `e_${datum}_${kcal}`, createdAt: TS, updatedAt: TS, sourceType: "manual",
    date: datum, proteinG: 0, khG: 0, fettG: 0, kcal, quelle: "frei",
  } as MealEntry;
}

describe("FitnessFortschrittService — Fenster & Gewicht", () => {
  it("tageZurueck rechnet lokal und über Monatsgrenzen", () => {
    expect(tageZurueck(0, REF)).toBe("2026-07-25");
    expect(tageZurueck(6, REF)).toBe("2026-07-19");
    expect(tageZurueck(30, "2026-08-05")).toBe("2026-07-06");
  });

  it("gewichtFenster filtert aufs rollierende Fenster, Kennzahlen stimmen", () => {
    const db = baueDb();
    db.gesundheit.gewicht.push(
      { id: "g1", date: "2026-06-01", kg: 90 }, // außerhalb 30 T
      { id: "g2", date: "2026-07-01", kg: 88 },
      { id: "g3", date: "2026-07-20", kg: 86 },
      { id: "g4", date: "2026-07-25", kg: 85 },
    );
    expect(gewichtFenster(db, 30, REF).map((p) => p.datum)).toEqual(["2026-07-01", "2026-07-20", "2026-07-25"]);
    const k = gewichtKennzahlen(db, REF);
    expect(k.aktuell).toBe(85);
    expect(k.schnitt7).toBe(85.5); // 86 + 85
    expect(k.schnitt30).toBe(86.3); // (88+86+85)/3
    expect(k.delta30).toBe(-3); // 85 − 88
    expect(k.ziel).toBe(80);
  });

  it("zukunftsdatierte Einträge bleiben draußen (Tippfehler-Datum)", () => {
    const db = baueDb();
    db.gesundheit.gewicht.push(
      { id: "g1", date: "2026-07-20", kg: 86 },
      { id: "g2", date: "2027-07-25", kg: 70 }, // Jahr vertippt → Zukunft
    );
    expect(gewichtFenster(db, 30, REF).map((p) => p.datum)).toEqual(["2026-07-20"]);
    const k = gewichtKennzahlen(db, REF);
    expect(k.aktuell).toBe(86); // nicht der Zukunfts-Wert
    expect(k.schnitt30).toBe(86);
  });

  it("Mehrfach-Wiegungen am selben Tag zählen für Schnitt/Trend nur einmal (letzter Wert)", () => {
    const db = baueDb();
    db.gesundheit.gewicht.push(
      { id: "g1", date: "2026-07-24", kg: 88 },
      { id: "g2", date: "2026-07-25", kg: 90 }, // Morgen-Wiegung
      { id: "g3", date: "2026-07-25", kg: 86 }, // Abend-Wiegung (zählt)
    );
    const k = gewichtKennzahlen(db, REF);
    expect(k.schnitt7).toBe(87); // (88 + 86) / 2 — nicht (88+90+86)/3
    expect(k.delta30).toBe(-2); // 86 − 88, keine Intraday-Differenz
  });

  it("gewichtKennzahlen ohne Einträge: alles null außer Ziel", () => {
    const k = gewichtKennzahlen(baueDb(), REF);
    expect(k.aktuell).toBeNull();
    expect(k.schnitt7).toBeNull();
    expect(k.delta30).toBeNull();
    expect(k.ziel).toBe(80);
  });
});

describe("FitnessFortschrittService — Kalorien-Erreichung", () => {
  it("kcalProTag füllt das Fenster inkl. 0-Tagen, makroErreichung rechnet gegen das Seed-Ziel", () => {
    const db = baueDb();
    const f = fitnessState(db);
    f.mealEntries.push(essen("2026-07-25", 2000), essen("2026-07-25", 2000), essen("2026-07-23", 3600));
    const serie = kcalProTag(f, 7, REF);
    expect(serie).toHaveLength(7);
    expect(serie[6]).toEqual({ datum: "2026-07-25", kcal: 4000 }); // Tages-Summe
    expect(serie[0].kcal).toBe(0); // 19.07. ohne Log
    const m = makroErreichung(f, 7, REF);
    expect(m.zielKcal).toBe(4000); // Seed-Ziel
    expect(m.geloggteTage).toBe(2);
    expect(m.quoteProzent).toBe(95); // Ø(4000, 3600)=3800 → 95 %
  });

  it("ohne Logs: quoteProzent null", () => {
    const f = fitnessState(baueDb());
    expect(makroErreichung(f, 7, REF).quoteProzent).toBeNull();
  });

  it("ein Tag mit ausschließlich 0-kcal-Logs gilt als geloggt", () => {
    const f = fitnessState(baueDb());
    f.mealEntries.push(essen("2026-07-24", 0)); // z. B. Wasser/Kaffee
    const m = makroErreichung(f, 7, REF);
    expect(m.geloggteTage).toBe(1);
    expect(m.quoteProzent).toBe(0);
  });
});

describe("FitnessFortschrittService — Training & Maße", () => {
  it("trainingsWochen bucketed in 7-Tage-Blöcke (Volumen = kg×wdh×sätze)", () => {
    const db = baueDb();
    db.redOs!.gym!.logs.push(
      { id: "l1", datum: "2026-07-25", uebungId: "bank", gewicht: 80, wdh: 5, saetze: 3 }, // diese Woche: 1200
      { id: "l2", datum: "2026-07-24", uebungId: "kniebeuge", gewicht: 100, wdh: 5, saetze: 2 }, // +1000
      { id: "l3", datum: "2026-07-15", uebungId: "bank", gewicht: 80, wdh: 5, saetze: 3 }, // −1 Woche
    );
    const w = trainingsWochen(db, 4, REF);
    expect(w).toHaveLength(4);
    expect(w[3]).toEqual({ label: "diese Wo.", volumenKg: 2200, einheiten: 2 });
    expect(w[2].volumenKg).toBe(1200);
    expect(w[0].volumenKg).toBe(0);
  });

  it("Maße: erfassen (cm/%), Stand mit Δ, entfernen; ungültige Werte = No-op", () => {
    const db = baueDb();
    masseEintragen("taille", 92, "2026-07-01", TS)(db);
    masseEintragen("taille", 90.5, "2026-07-25", TS)(db);
    masseEintragen("kfa", 18, "2026-07-25", TS)(db);
    masseEintragen("brust", 0, "2026-07-25", TS)(db); // ungültig
    masseEintragen("brust", NaN, "2026-07-25", TS)(db); // ungültig
    const f = fitnessState(db);
    expect(f.bodyMeasurements).toHaveLength(3);
    const stand = masseStand(f);
    const taille = stand.find((m) => m.typ === "taille")!;
    expect(taille.wert).toBe(90.5);
    expect(taille.delta).toBe(-1.5);
    expect(taille.einheit).toBe("cm");
    const kfa = stand.find((m) => m.typ === "kfa")!;
    expect(kfa.wert).toBe(18);
    expect(kfa.einheit).toBe("%");
    expect(kfa.delta).toBeNull();
    masseEntfernen(taille.id)(db);
    expect(masseStand(fitnessState(db)).find((m) => m.typ === "taille")!.wert).toBe(92);
  });

  it("masseStand crasht nicht bei teilkorrupten Restore-Einträgen (Sanitizer heilt)", () => {
    const db = baueDb();
    const f = fitnessState(db);
    // korrupter Eintrag ohne date/createdAt/wert (z. B. abgebrochener Fremd-Import)
    f.bodyMeasurements.push({ typ: "taille", wertCm: 90 } as never, { typ: "taille" } as never);
    const geheilt = fitnessState(db); // vervollstaendigeFitnessInPlace läuft erneut
    const stand = masseStand(geheilt);
    const taille = stand.find((m) => m.typ === "taille");
    expect(taille?.wert).toBe(90); // wert-loser Eintrag übersprungen, kein Crash
    expect(geheilt.bodyMeasurements.every((m) => typeof m.date === "string")).toBe(true);
    expect(geheilt.bodyMeasurements.every((m) => typeof m.createdAt === "string")).toBe(true);
  });
});

describe("FitnessFortschrittService — Daily Check-in (Welle 9.1)", () => {
  it("setzeCheckin upsertet pro Tag, klemmt 1–5; checkinTrend liefert das Fenster aufsteigend", () => {
    const db = baueDb();
    setzeCheckin(4, 9, "2026-07-24", TS)(db); // 9 → geklemmt auf 5
    setzeCheckin(2, 3, "2026-07-25", TS)(db);
    setzeCheckin(5, 4, "2026-07-25", TS)(db); // Upsert am selben Tag
    const f = fitnessState(db);
    expect(f.dailyCheckins).toHaveLength(2);
    expect(checkinFuer(f, "2026-07-25")).toMatchObject({ stimmung: 5, energie: 4 });
    expect(checkinFuer(f, "2026-07-24")).toMatchObject({ stimmung: 4, energie: 5 });
    const trend = checkinTrend(f, 7, REF);
    expect(trend.map((c) => c.date)).toEqual(["2026-07-24", "2026-07-25"]);
  });
});
