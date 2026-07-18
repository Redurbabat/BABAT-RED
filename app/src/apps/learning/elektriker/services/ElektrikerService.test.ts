import { describe, it, expect } from "vitest";
import {
  elDB, themaDone, quizFalsch, bumpBerechnung, bumpSchaltung, fragenPool, buildPruefung,
  merkeFehler, schwachThemen, buildSchwachstellenPruefung, themaKarten, neueThemaKarten,
  fuegeThemaKartenHinzu, pruefungAbschliessen, statistik, tippDesTages,
} from "./ElektrikerService";
import { EL_THEMEN } from "../data/elektrikerData";
import { createDefaultDB, type Elektriker } from "../../../../database/schema";

const T0 = EL_THEMEN[0];

describe("elDB", () => {
  it("heilt selbst auf einer frischen DB", () => {
    const db = createDefaultDB();
    const d = elDB(db);
    expect(d.xp).toBe(0);
    expect(Array.isArray(d.fehler)).toBe(true);
    expect(db.elektriker).toBe(d);
  });
});

describe("themaDone", () => {
  it("markiert Fortschritt, addiert Lernzeit, startet Streak", () => {
    const db = createDefaultDB();
    themaDone(T0.id)(db);
    const d = elDB(db);
    expect(d.fortschritt[T0.id]).toBeDefined();
    expect(d.lernzeit).toBe(15);
    expect(d.streak).toBe(1);
  });
  it("ist idempotent (kein zweiter Lernzeit-Bump)", () => {
    const db = createDefaultDB();
    themaDone(T0.id)(db);
    themaDone(T0.id)(db);
    expect(elDB(db).lernzeit).toBe(15);
  });
});

describe("quizFalsch / merkeFehler / schwachThemen", () => {
  it("quizFalsch protokolliert einen Fehler für ein gültiges Thema", () => {
    const db = createDefaultDB();
    quizFalsch(T0.id)(db);
    expect(elDB(db).fehler.length).toBe(1);
    expect(elDB(db).fehler[0].thema).toBe(T0.titel);
  });
  it("quizFalsch bei unbekanntem Thema → No-Op", () => {
    const db = createDefaultDB();
    quizFalsch("gibtsnicht")(db);
    expect(elDB(db).fehler.length).toBe(0);
  });
  it("schwachThemen zählt und sortiert absteigend", () => {
    const db = createDefaultDB();
    merkeFehler("Ohm", "f1")(db);
    merkeFehler("Ohm", "f2")(db);
    merkeFehler("Leistung", "f3")(db);
    const r = schwachThemen(elDB(db));
    expect(r[0]).toEqual(["Ohm", 2]);
    expect(r[1]).toEqual(["Leistung", 1]);
  });
});

describe("bumpBerechnung / bumpSchaltung", () => {
  it("erhöhen die Zähler", () => {
    const db = createDefaultDB();
    bumpBerechnung()(db);
    bumpBerechnung()(db);
    bumpSchaltung()(db);
    expect(elDB(db).berechnungen).toBe(2);
    expect(elDB(db).schaltungen).toBe(1);
  });
});

describe("fragenPool / buildPruefung", () => {
  it("fragenPool ist nicht leer und liefert vollständige Fragen", () => {
    const pool = fragenPool();
    expect(pool.length).toBeGreaterThan(10);
    expect(pool.every((f) => f.frage && f.antworten.length >= 2 && f.thema && f.ico)).toBe(true);
  });
  it("buildPruefung liefert count Fragen aus dem Pool (geklemmt)", () => {
    const p = buildPruefung(5);
    expect(p.length).toBe(5);
    const poolFragen = new Set(fragenPool().map((f) => f.frage));
    expect(p.every((f) => poolFragen.has(f.frage))).toBe(true);
  });
});

describe("buildSchwachstellenPruefung", () => {
  it("stellt Fragen aus Fehler-Themen nach vorne", () => {
    const d: Elektriker = { ...elDB(createDefaultDB()), fehler: [{ datum: "2026-07-18", thema: T0.titel, frage: "x" }] };
    const p = buildSchwachstellenPruefung(d, 5);
    expect(p.length).toBeGreaterThan(0);
    expect(p[0].thema).toBe(T0.titel);
  });
});

describe("themaKarten / neueThemaKarten / fuegeThemaKartenHinzu", () => {
  it("erzeugt Karten aus einem Thema", () => {
    const karten = themaKarten(T0.id);
    expect(karten.length).toBeGreaterThan(0);
    expect(karten.every((k) => k.front && k.back)).toBe(true);
  });
  it("unbekanntes Thema → []", () => {
    expect(themaKarten("gibtsnicht")).toEqual([]);
  });
  it("neueThemaKarten dedupliziert gegen vorhandene Karten; fuegeThemaKartenHinzu legt an", () => {
    const db = createDefaultDB();
    const vorher = themaKarten(T0.id).length;
    fuegeThemaKartenHinzu(T0.id)(db);
    expect(db.flashcards.length).toBe(vorher);
    expect(neueThemaKarten(db, T0.id).length).toBe(0); // jetzt alle vorhanden
    fuegeThemaKartenHinzu(T0.id)(db); // zweiter Aufruf legt nichts Neues an
    expect(db.flashcards.length).toBe(vorher);
  });
});

describe("pruefungAbschliessen / statistik", () => {
  it("protokolliert eine Prüfung und addiert Lernzeit", () => {
    const db = createDefaultDB();
    pruefungAbschliessen("blitz", 8, 10)(db);
    const d = elDB(db);
    expect(d.pruefungen.length).toBe(1);
    expect(d.pruefungen[0].richtig).toBe(8);
    expect(d.lernzeit).toBe(15); // round(10 * 1.5)
  });
  it("statistik aggregiert einen Stand", () => {
    const db = createDefaultDB();
    themaDone(T0.id)(db);
    const s = statistik(elDB(db));
    expect(typeof s).toBe("object");
  });
});

describe("tippDesTages", () => {
  it("liefert einen nicht-leeren, deterministischen Tipp", () => {
    expect(tippDesTages().length).toBeGreaterThan(0);
    expect(tippDesTages()).toBe(tippDesTages());
  });
});
