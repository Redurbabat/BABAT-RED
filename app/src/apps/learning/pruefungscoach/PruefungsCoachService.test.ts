import { describe, it, expect } from "vitest";
import { createDefaultDB } from "../../../database/schema";
import type { DB, Fach, PruefungEintrag, Flashcard } from "../../../database/schema";
import { coachPruefungen } from "./PruefungsCoachService";

/* Fixer Bezugstag: 18. Juli 2026 (lokal konstruiert → iso() liest dieselben
 * lokalen Komponenten, daher zeitzonen-stabil "2026-07-18"). */
const JETZT = new Date(2026, 6, 18);

function mkFach(id: string, name: string): Fach {
  return { id, name, color: "#e0404d", semesterId: "s1", noten: [], summary: "", wunschnote: "", zeugnisziel: "", zeugnisAnzahl: 0 };
}

function mkPruefung(id: string, fachId: string, titel: string, date: string, gew: number): PruefungEintrag {
  return { id, fachId, titel, date, gew };
}

function mkCard(id: string, fachId: string, srsFaellig?: string): Flashcard {
  return { id, fachId, front: "F", back: "B", ...(srsFaellig ? { srsFaellig } : {}) };
}

function baueDb(): DB {
  const db = createDefaultDB();
  db.faecher = [mkFach("f1", "Mathe"), mkFach("f2", "Physik")];
  db.pruefungen = [
    mkPruefung("A", "f1", "Vergangen", "2026-07-16", 1), // < heute → gefiltert
    mkPruefung("B", "f1", "Mathe heute", "2026-07-18", 2), // == heute → inTagen 0
    mkPruefung("C", "f2", "Physik bald", "2026-07-20", 1), // inTagen 2
    mkPruefung("D", "f1", "Mathe spaeter", "2026-07-25", 3), // inTagen 7
    mkPruefung("E", "f3", "Fachlos", "2026-07-24", 1), // inTagen 6, Fach fehlt
  ];
  db.flashcards = [
    mkCard("m1", "f1"), // kein srsFaellig → faellig
    mkCard("m2", "f1", "2026-07-10"), // < heute → faellig
    mkCard("m3", "f1", "2026-07-30"), // > heute → nicht faellig
    mkCard("m4", "f1", "2026-07-18"), // == heute → faellig
    mkCard("p1", "f2"), // faellig
    mkCard("x1", "fX"), // fremdes Fach → nirgends gezaehlt
  ];
  return db;
}

const res = coachPruefungen(baueDb(), JETZT);
const byId = (id: string) => res.find((p) => p.id === id)!;

describe("coachPruefungen", () => {
  it("liefert nur kommende Pruefungen (Vergangenes gefiltert)", () => {
    expect(res).toHaveLength(4);
    expect(res.some((p) => p.id === "A")).toBe(false);
  });

  it("Pruefung am heutigen Tag bleibt drin (>= heute)", () => {
    expect(res.some((p) => p.id === "B")).toBe(true);
  });

  it("sortiert nach Datum aufsteigend", () => {
    expect(res.map((p) => p.id)).toEqual(["B", "C", "E", "D"]);
    expect(res.map((p) => p.date)).toEqual(["2026-07-18", "2026-07-20", "2026-07-24", "2026-07-25"]);
  });

  it("berechnet inTagen als exakte Tagesdifferenz", () => {
    expect(byId("B").inTagen).toBe(0);
    expect(byId("C").inTagen).toBe(2);
    expect(byId("E").inTagen).toBe(6);
    expect(byId("D").inTagen).toBe(7);
  });

  it("loest fachName aus faecher auf, Fallback 'Fach'", () => {
    expect(byId("B").fachName).toBe("Mathe");
    expect(byId("D").fachName).toBe("Mathe");
    expect(byId("C").fachName).toBe("Physik");
    expect(byId("E").fachName).toBe("Fach"); // fachId "f3" nicht vorhanden
  });

  it("zaehlt kartenGesamt/kartenFaellig je Fach (srsFaellig <= heute = faellig)", () => {
    // f1: m1(kein),m2(<),m3(>),m4(==) → 4 gesamt, 3 faellig
    expect(byId("B").kartenGesamt).toBe(4);
    expect(byId("B").kartenFaellig).toBe(3);
    // f2: p1 → 1/1
    expect(byId("C").kartenGesamt).toBe(1);
    expect(byId("C").kartenFaellig).toBe(1);
    // f3: keine Karten → 0/0
    expect(byId("E").kartenGesamt).toBe(0);
    expect(byId("E").kartenFaellig).toBe(0);
  });

  it("berechnet proTag = ceil(gesamt / max(1, inTagen)), 0 ohne Karten", () => {
    expect(byId("B").proTag).toBe(4); // ceil(4/1)  (inTagen 0 → tage 1)
    expect(byId("C").proTag).toBe(1); // ceil(1/2)
    expect(byId("D").proTag).toBe(1); // ceil(4/7)
    expect(byId("E").proTag).toBe(0); // keine Karten
  });

  it("stuft Dringlichkeit nach inTagen (<=2 rot, <=6 gelb, sonst gruen)", () => {
    expect(byId("B").dringlichkeit).toBe("rot"); // 0
    expect(byId("C").dringlichkeit).toBe("rot"); // 2
    expect(byId("E").dringlichkeit).toBe("gelb"); // 6
    expect(byId("D").dringlichkeit).toBe("gruen"); // 7
  });

  it("reicht titel und gew unveraendert durch", () => {
    expect(byId("B").titel).toBe("Mathe heute");
    expect(byId("B").gew).toBe(2);
    expect(byId("D").gew).toBe(3);
  });

  it("Plan am Prueftag: nur die 'Heute'-Zeile", () => {
    expect(byId("B").plan).toEqual(["🔴 Heute ist die Prüfung — nur noch kurz alles überfliegen, dann Ruhe bewahren."]);
  });

  it("Plan mit Karten (inTagen 2): Karten-Zeile + Letzter-Tag + Schlaf, keine Halbzeit", () => {
    const plan = byId("C").plan;
    expect(plan).toHaveLength(3);
    expect(plan[0]).toBe("📇 Täglich ~1 Karte(n) wiederholen (1 gesamt auf 2 Tage).");
    expect(plan.some((z) => z.startsWith("🔁"))).toBe(true);
    expect(plan.some((z) => z.startsWith("😴"))).toBe(true);
    expect(plan.some((z) => z.startsWith("📚"))).toBe(false); // inTagen < 5
  });

  it("Plan ohne Karten (inTagen 6): Hinweis-Zeile + Halbzeit + Letzter-Tag + Schlaf", () => {
    const plan = byId("E").plan;
    expect(plan).toHaveLength(4);
    expect(plan[0]).toBe("📝 Noch keine Lernkarten für dieses Fach — leg welche an (Tipp: Auto-Karten aus deinen Notizen!), dann plane ich dir die Wiederholung.");
    expect(plan.some((z) => z.startsWith("📚"))).toBe(true); // inTagen >= 5
  });

  it("Plan mit Karten und langem Vorlauf (inTagen 7): Karten-Zeile nennt gesamt und Tage", () => {
    const plan = byId("D").plan;
    expect(plan).toHaveLength(4);
    expect(plan[0]).toBe("📇 Täglich ~1 Karte(n) wiederholen (4 gesamt auf 7 Tage).");
  });

  it("leere DB → leeres Ergebnis", () => {
    expect(coachPruefungen(createDefaultDB(), JETZT)).toEqual([]);
  });
});
