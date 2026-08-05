import { describe, it, expect } from "vitest";
import type { DB } from "../../../../database/schema";
import { fitnessState } from "./FitnessState";
import {
  prepZeileFuer, naechsterPrepTag, fuerTageAus, aufgabenAus, sessionIdFuer, sessionLabel,
  starteSession, toggleAufgabe, entferneSession, fortschritt, aufgabenVon, letzteOffeneSession,
  prepInKalender, neuePrepSlots, kommendeSlots, PREP_EVENT_PREFIX,
} from "./FitnessMealPrepService";
import { MEAL_PREP, PLAN_META } from "../../ernaehrung/data/ernaehrungsplan";

const leereDb = () => ({ kalender: [], kategorien: [] }) as unknown as DB;
const TS = "2026-07-25T10:00:00.000Z";

// Plan-Start 2026-07-23 = DONNERSTAG = Zyklustag 1 → So 26.07. = ZT 4, Mi 29.07. = ZT 7,
// So 02.08. = ZT 11, Mi 05.08. = ZT 14. Die Zeile eines Prep-Tags richtet sich nach den
// ZYKLUSTAGEN der Folgetage (nicht nach dem Excel-Wochentag-Label).
describe("FitnessMealPrepService — Zeilen & Termine", () => {
  it("prepZeileFuer: nur So/Mi, Zeile = Spanne des Folgetags", () => {
    expect(prepZeileFuer("2026-07-25")).toBeNull(); // Samstag
    expect(prepZeileFuer("2026-07-26")?.fuerTage).toBe("Zyklustage 5–7"); // So, morgen = ZT 5
    expect(prepZeileFuer("2026-07-29")?.fuerTage).toBe("Zyklustage 8–11"); // Mi, morgen = ZT 8
    expect(prepZeileFuer("2026-08-02")?.fuerTage).toBe("Zyklustage 12–14"); // So, morgen = ZT 12
    expect(prepZeileFuer("2026-08-05")?.fuerTage).toBe("Zyklustage 1–4"); // Mi, morgen = ZT 1
  });

  it("prepZeileFuer außerhalb des Plan-Zeitraums: null (kein Prep vor Start/nach Ende)", () => {
    expect(prepZeileFuer("2026-07-19")).toBeNull(); // Sonntag VOR Plan-Start
    expect(prepZeileFuer("2027-01-03")).toBeNull(); // Sonntag NACH Plan-Ende
  });

  it("naechsterPrepTag findet den nächsten So/Mi (heute zählt mit); nach Plan-Ende null", () => {
    expect(naechsterPrepTag("2026-07-25")?.datum).toBe("2026-07-26");
    expect(naechsterPrepTag("2026-07-26")?.datum).toBe("2026-07-26"); // heute selbst
    expect(naechsterPrepTag("2026-07-27")?.datum).toBe("2026-07-29");
    expect(naechsterPrepTag("2027-01-01")).toBeNull();
  });

  it("fuerTageAus: Folgetage genau innerhalb der Zeilen-Spanne — lückenlos, ohne Doppel", () => {
    const so = prepZeileFuer("2026-07-26")!;
    const mi = prepZeileFuer("2026-07-29")!;
    expect(fuerTageAus("2026-07-26", so)).toEqual(["2026-07-27", "2026-07-28", "2026-07-29"]); // ZT 5–7
    expect(fuerTageAus("2026-07-29", mi)).toEqual(["2026-07-30", "2026-07-31", "2026-08-01", "2026-08-02"]); // ZT 8–11
    // Kette: So-Fenster endet, wo das Mi-Fenster beginnt (kein Tag doppelt, keiner fehlt)
    const alle = [...fuerTageAus("2026-07-26", so), ...fuerTageAus("2026-07-29", mi)];
    expect(new Set(alle).size).toBe(alle.length);
    expect(alle).toContain("2026-07-30"); // Donnerstag genau 1×
    expect(alle).toContain("2026-08-02"); // Sonntag abgedeckt
  });

  it("fuerTageAus klemmt ans Plan-Ende", () => {
    const zeile = prepZeileFuer("2026-12-30")!; // letzter Prep-Mittwoch
    expect(fuerTageAus("2026-12-30", zeile)).toEqual(["2026-12-31"]); // 2027 abgeschnitten
  });

  it("aufgabenAus: KH/Protein/Gemüse + Ablauf-Sätze, „—“ wird übersprungen", () => {
    const a = aufgabenAus(MEAL_PREP[0]);
    expect(a[0]).toContain("🍚 KH:");
    expect(a[1]).toContain("🍗 Protein:");
    expect(a[2]).toContain("🥦 Gemüse/Obst:");
    expect(a.length).toBe(5); // + 2 Ablauf-Sätze
    const t = aufgabenAus(MEAL_PREP[4]); // „Täglich": KH/Protein = „—"
    expect(t.some((x) => x.includes("—"))).toBe(false);
  });

  it("sessionLabel nennt realen Wochentag + gekochte Zyklustage", () => {
    expect(sessionLabel("2026-07-26", prepZeileFuer("2026-07-26")!)).toBe("Sonntag · Zyklustage 5–7");
  });
});

describe("FitnessMealPrepService — Sessions", () => {
  it("starteSession legt Session + Aufgaben an (idempotent), fuerTage = Zeilen-Spanne", () => {
    const db = leereDb();
    starteSession("2026-07-26", TS)(db);
    starteSession("2026-07-26", TS)(db); // idempotent
    const f = fitnessState(db);
    expect(f.mealPrepSessions).toHaveLength(1);
    const s = f.mealPrepSessions[0];
    expect(s.id).toBe(sessionIdFuer("2026-07-26"));
    expect(s.zeitpunkt).toBe("Sonntag · Zyklustage 5–7");
    expect(s.fuerTage).toEqual(["2026-07-27", "2026-07-28", "2026-07-29"]);
    expect(aufgabenVon(f, s.id)).toHaveLength(5);
    expect(fortschritt(f, s.id)).toEqual({ done: 0, total: 5, prozent: 0 });
  });

  it("starteSession an einem Nicht-Prep-Tag oder außerhalb des Plans ist ein No-op", () => {
    const db = leereDb();
    starteSession("2026-07-25", TS)(db); // Samstag
    starteSession("2027-01-03", TS)(db); // Sonntag nach Plan-Ende
    expect(fitnessState(db).mealPrepSessions).toHaveLength(0);
  });

  it("toggleAufgabe hakt ab; alle erledigt → Session abgeschlossen (und zurück)", () => {
    const db = leereDb();
    starteSession("2026-07-29", TS)(db);
    let f = fitnessState(db);
    const sid = sessionIdFuer("2026-07-29");
    const tasks = aufgabenVon(f, sid);
    for (const t of tasks) toggleAufgabe(t.id, TS)(db);
    f = fitnessState(db);
    expect(fortschritt(f, sid).prozent).toBe(100);
    expect(f.mealPrepSessions[0].abgeschlossen).toBe(true);
    toggleAufgabe(tasks[0].id, TS)(db); // eine wieder öffnen
    expect(fitnessState(db).mealPrepSessions[0].abgeschlossen).toBe(false);
  });

  it("letzteOffeneSession liefert die jüngste unfertige Session (ältere bleibt bedienbar)", () => {
    const db = leereDb();
    starteSession("2026-07-26", TS)(db);
    starteSession("2026-07-29", TS)(db);
    let f = fitnessState(db);
    expect(letzteOffeneSession(f)?.id).toBe(sessionIdFuer("2026-07-29"));
    for (const t of aufgabenVon(f, sessionIdFuer("2026-07-29"))) toggleAufgabe(t.id, TS)(db);
    f = fitnessState(db);
    expect(letzteOffeneSession(f)?.id).toBe(sessionIdFuer("2026-07-26")); // 29er fertig → 26er
  });

  it("entferneSession räumt Session UND Aufgaben weg", () => {
    const db = leereDb();
    starteSession("2026-07-26", TS)(db);
    entferneSession(sessionIdFuer("2026-07-26"))(db);
    const f = fitnessState(db);
    expect(f.mealPrepSessions).toHaveLength(0);
    expect(f.mealPrepTasks).toHaveLength(0);
  });
});

describe("FitnessMealPrepService — Kalender-Brücke", () => {
  it("kommendeSlots liefert die nächsten So+Mi; nach Plan-Ende leer", () => {
    const slots = kommendeSlots("2026-07-25");
    expect(slots.map((s) => s.datum).sort()).toEqual(["2026-07-26", "2026-07-29"]);
    expect(kommendeSlots("2027-01-01")).toHaveLength(0);
  });

  it("prepInKalender legt je Wochentag EIN weekly-Event an, dedupliziert übers Prefix", () => {
    const db = leereDb();
    expect(neuePrepSlots(db, "2026-07-25")).toHaveLength(2);
    prepInKalender("2026-07-25")(db);
    expect(db.kalender).toHaveLength(2);
    const ev = db.kalender.find((e) => e.id === `${PREP_EVENT_PREFIX}2026-07-26`)!;
    expect(ev.title).toContain("Meal Prep (Sonntag)");
    expect(ev.recur).toBe("weekly");
    expect(ev.recurUntil).toBe(PLAN_META.ende);
    expect(ev.note).toContain("Zyklustage 5–7"); // diese Woche …
    expect(ev.note).toContain("Zyklustage 12–14"); // … und die alternierende
    expect(db.kategorien.map((k) => k.name)).toContain("🍽 Ernährung");
    // erneut (auch eine Woche später) → keine Doppel
    prepInKalender("2026-08-01")(db);
    expect(db.kalender).toHaveLength(2);
    expect(neuePrepSlots(db, "2026-08-01")).toHaveLength(0);
  });

  it("nach Plan-Ende entstehen KEINE Geister-Events (date > recurUntil)", () => {
    const db = leereDb();
    prepInKalender("2027-01-01")(db);
    expect(db.kalender).toHaveLength(0);
  });

  it("Dedup übersteht Nutzer-Verschiebung: Wochentag kommt aus der Event-Id", () => {
    const db = leereDb();
    prepInKalender("2026-07-25")(db);
    const so = db.kalender.find((e) => e.id === `${PREP_EVENT_PREFIX}2026-07-26`)!;
    so.date = "2026-07-27"; // Nutzer schiebt den Sonntags-Prep auf Montag
    expect(neuePrepSlots(db, "2026-07-30")).toHaveLength(0); // Slot bleibt belegt
    prepInKalender("2026-07-30")(db);
    expect(db.kalender).toHaveLength(2); // kein Doppel-Sonntag
  });

  it("nutzt eine vorhandene 🍽-Ernährung-Kategorie statt eine neue anzulegen", () => {
    const db = leereDb();
    db.kategorien.push({ id: "kx", name: "🍽 Ernährung", color: "#dd7f6e" });
    prepInKalender("2026-07-25")(db);
    expect(db.kategorien).toHaveLength(1);
    expect(db.kalender.every((e) => e.catId === "kx")).toBe(true);
  });
});
