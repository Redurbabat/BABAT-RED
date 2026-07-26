import { describe, it, expect } from "vitest";
import type { DB } from "../../../../database/schema";
import { fitnessState } from "./FitnessState";
import {
  addVorrat, verbrauche, korrigiere, entferneVorrat,
  vorratListe, findeVorrat, vorratInEinheit,
  reserviere, gibFrei, reservierteMenge, verfuegbarInEinheit,
} from "./FitnessVorratService";

const leereDb = () => ({}) as unknown as DB;
const TS = "2026-07-25T10:00:00.000Z";

describe("FitnessVorratService", () => {
  it("addVorrat legt Posten + Transaktion an, gleiche Zutat/Einheit stockt auf", () => {
    const db = leereDb();
    addVorrat({ name: "Reis", menge: 1000, einheit: "g" }, TS)(db);
    addVorrat({ name: "reis", menge: 500, einheit: "g" }, TS)(db); // case-insensitiv, aufstocken
    const f = fitnessState(db);
    expect(vorratListe(f)).toHaveLength(1);
    expect(findeVorrat(f, "Reis", "g")?.mengeVorhanden).toBe(1500);
    expect(f.pantryTransactions).toHaveLength(2);
    expect(f.pantryTransactions.every((t) => t.grund === "einkauf" && t.delta > 0)).toBe(true);
  });

  it("verbrauche reduziert, aber nie unter 0", () => {
    const db = leereDb();
    addVorrat({ name: "Milch", menge: 1000, einheit: "ml" }, TS)(db);
    const id = fitnessState(db).pantryItems[0].id;
    verbrauche(id, 300, TS)(db);
    expect(findeVorrat(fitnessState(db), "Milch", "ml")?.mengeVorhanden).toBe(700);
    verbrauche(id, 9999, TS)(db); // mehr als vorhanden
    expect(findeVorrat(fitnessState(db), "Milch", "ml")?.mengeVorhanden).toBe(0);
    const tx = fitnessState(db).pantryTransactions.filter((t) => t.grund === "verbrauch");
    expect(tx.every((t) => t.delta < 0)).toBe(true);
  });

  it("korrigiere setzt exakten Wert (Delta-Transaktion)", () => {
    const db = leereDb();
    addVorrat({ name: "Eier", menge: 10, einheit: "Stk" }, TS)(db);
    const id = fitnessState(db).pantryItems[0].id;
    korrigiere(id, 6, TS)(db);
    expect(findeVorrat(fitnessState(db), "Eier", "Stk")?.mengeVorhanden).toBe(6);
    const korr = fitnessState(db).pantryTransactions.find((t) => t.grund === "korrektur");
    expect(korr?.delta).toBe(-4);
  });

  it("vorratInEinheit rechnet kompatible Einheiten um, inkompatible zählen nicht", () => {
    const db = leereDb();
    addVorrat({ name: "Reis", menge: 500, einheit: "g" }, TS)(db);
    const f = fitnessState(db);
    expect(vorratInEinheit(f, "Reis", "g")).toBe(500);
    expect(vorratInEinheit(f, "Reis", "kg")).toBe(0.5); // g → kg
    expect(vorratInEinheit(f, "Reis", "ml")).toBe(0); // inkompatibel
    expect(vorratInEinheit(f, "Nudeln", "g")).toBe(0); // nicht vorhanden
  });

  it("entferneVorrat löscht Posten + seine Transaktionen", () => {
    const db = leereDb();
    addVorrat({ name: "Reis", menge: 1000, einheit: "g" }, TS)(db);
    const id = fitnessState(db).pantryItems[0].id;
    entferneVorrat(id)(db);
    const f = fitnessState(db);
    expect(f.pantryItems).toHaveLength(0);
    expect(f.pantryTransactions.filter((t) => t.pantryItemId === id)).toHaveLength(0);
  });
});

describe("FitnessVorratService — Reservierungen (Welle 8.2)", () => {
  const TS2 = "2026-07-25T10:00:00.000Z";
  it("reserviere blockt Vorrat: verfuegbar sinkt, gibFrei stellt ihn wieder her", () => {
    const db = leereDb();
    addVorrat({ name: "Reis", menge: 1000, einheit: "g" }, TS2)(db);
    let f = fitnessState(db);
    const item = f.pantryItems[0];
    reserviere(item.id, 600, "meal-prep", "2026-07-26", TS2)(db);
    f = fitnessState(db);
    expect(reservierteMenge(f, item.id)).toBe(600);
    expect(verfuegbarInEinheit(f, "Reis", "g")).toBe(400);
    expect(vorratInEinheit(f, "Reis", "g")).toBe(1000); // Bestand selbst unverändert
    expect(f.pantryReservations[0].grund).toBe("meal-prep");
    gibFrei(item.id, TS2)(db);
    f = fitnessState(db);
    expect(verfuegbarInEinheit(f, "Reis", "g")).toBe(1000);
    expect(f.pantryReservations[0].status).toBe("freigegeben"); // Historie bleibt
  });

  it("Reservierung nie unter 0 verfügbar; ungültige Mengen sind No-ops", () => {
    const db = leereDb();
    addVorrat({ name: "Milch", menge: 500, einheit: "ml" }, TS2)(db);
    let f = fitnessState(db);
    const item = f.pantryItems[0];
    reserviere(item.id, 800, "manual", undefined, TS2)(db); // mehr als da ist
    f = fitnessState(db);
    expect(verfuegbarInEinheit(f, "Milch", "ml")).toBe(0); // geklemmt, nicht negativ
    reserviere(item.id, -5, "manual", undefined, TS2)(db);
    reserviere("gibtsnicht", 10, "manual", undefined, TS2)(db);
    expect(fitnessState(db).pantryReservations).toHaveLength(1);
  });
});
