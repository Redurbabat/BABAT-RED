import { describe, it, expect } from "vitest";
import { createDefaultDB } from "../../../../database/schema";
import type { DB } from "../../../../database/schema";
import type { Lektion, LektionBlock } from "../data/lektionen";
import { LEKTIONEN } from "../data/lektionen";
import {
  erledigteBloecke,
  istErledigt,
  lektionFortschritt,
  markiereErledigt,
  loescheErledigt,
  findeKarte,
  uebeTutorKarte,
  tutorGesamt,
} from "./TutorService";

/* ============================================================
 * 🎓 RED Tutor — TutorService: Fortschritt & Karten-Übernahme.
 * Mutatoren geben (db)=>void zurück; auf frischer DB anwenden und
 * Effekt prüfen. Erwartete Werte aus dem Quellcode abgeleitet.
 * ============================================================ */

const anwenden = (mut: (db: DB) => void, db: DB): DB => {
  mut(db);
  return db;
};

/** Minimale Lektion nur mit Text-Blöcken → testet den Fallback-Zweig
 * (relevant.length === 0 → basis = alle Block-IDs). */
function textLektion(bloecke: LektionBlock[]): Lektion {
  return { id: "test-text-lektion", titel: "Test", icon: "🧪", thema: "Test", dauer: 1, bloecke };
}

describe("erledigteBloecke / istErledigt — frische DB", () => {
  it("liefert leere Liste und false, wenn nichts markiert ist", () => {
    const db = createDefaultDB();
    expect(erledigteBloecke(db, "lernen-grundlagen")).toEqual([]);
    expect(istErledigt(db, "lernen-grundlagen", "k1")).toBe(false);
  });
});

describe("markiereErledigt / loescheErledigt — Mutatoren", () => {
  it("markiert einen Block (idempotent) und macht ihn wieder rückgängig", () => {
    const db = createDefaultDB();

    anwenden(markiereErledigt("lernen-grundlagen", "k1"), db);
    expect(erledigteBloecke(db, "lernen-grundlagen")).toEqual(["k1"]);
    expect(istErledigt(db, "lernen-grundlagen", "k1")).toBe(true);

    // idempotent: gleicher Block erneut → kein Duplikat
    anwenden(markiereErledigt("lernen-grundlagen", "k1"), db);
    expect(erledigteBloecke(db, "lernen-grundlagen")).toEqual(["k1"]);

    // weiterer Block wird additiv angehängt
    anwenden(markiereErledigt("lernen-grundlagen", "k2"), db);
    expect(erledigteBloecke(db, "lernen-grundlagen")).toEqual(["k1", "k2"]);

    // Rücknahme entfernt genau den einen Block
    anwenden(loescheErledigt("lernen-grundlagen", "k1"), db);
    expect(erledigteBloecke(db, "lernen-grundlagen")).toEqual(["k2"]);
    expect(istErledigt(db, "lernen-grundlagen", "k1")).toBe(false);
    expect(istErledigt(db, "lernen-grundlagen", "k2")).toBe(true);
  });

  it("trennt Fortschritt je Lektion", () => {
    const db = createDefaultDB();
    anwenden(markiereErledigt("lektion-a", "b1"), db);
    anwenden(markiereErledigt("lektion-b", "b1"), db);
    expect(erledigteBloecke(db, "lektion-a")).toEqual(["b1"]);
    expect(erledigteBloecke(db, "lektion-b")).toEqual(["b1"]);
    // loeschen in A lässt B unberührt
    anwenden(loescheErledigt("lektion-a", "b1"), db);
    expect(erledigteBloecke(db, "lektion-a")).toEqual([]);
    expect(erledigteBloecke(db, "lektion-b")).toEqual(["b1"]);
  });
});

describe("lektionFortschritt — nur aktive Blöcke (Karte/Quiz) zählen", () => {
  // LEKTIONEN[0] = "lernen-grundlagen": t1(text), k1(karte), k2(karte), q1(quiz)
  const lek = LEKTIONEN[0];
  const aktiveIds = lek.bloecke.filter((b) => b.typ !== "text").map((b) => b.id);

  it("frische DB → 0/3, 0 %, nicht fertig", () => {
    const db = createDefaultDB();
    const f = lektionFortschritt(db, lek);
    expect(f.gesamt).toBe(aktiveIds.length); // 3 aktive Blöcke
    expect(f.erledigt).toBe(0);
    expect(f.prozent).toBe(0);
    expect(f.fertig).toBe(false);
  });

  it("ein aktiver Block markiert → 1/3, gerundet 33 %, nicht fertig", () => {
    const db = createDefaultDB();
    anwenden(markiereErledigt(lek.id, aktiveIds[0]), db);
    const f = lektionFortschritt(db, lek);
    expect(f.erledigt).toBe(1);
    expect(f.gesamt).toBe(3);
    expect(f.prozent).toBe(33); // Math.round(1/3*100)
    expect(f.fertig).toBe(false);
  });

  it("markierter Text-Block zählt NICHT zur Quote", () => {
    const db = createDefaultDB();
    anwenden(markiereErledigt(lek.id, "t1"), db); // t1 ist ein Text-Block
    const f = lektionFortschritt(db, lek);
    expect(f.erledigt).toBe(0);
    expect(f.prozent).toBe(0);
    expect(f.fertig).toBe(false);
  });

  it("alle aktiven Blöcke markiert → 100 %, fertig", () => {
    const db = createDefaultDB();
    for (const id of aktiveIds) anwenden(markiereErledigt(lek.id, id), db);
    const f = lektionFortschritt(db, lek);
    expect(f.erledigt).toBe(3);
    expect(f.gesamt).toBe(3);
    expect(f.prozent).toBe(100);
    expect(f.fertig).toBe(true);
  });

  it("Fallback: Lektion nur mit Text-Blöcken zählt alle Blöcke", () => {
    const db = createDefaultDB();
    const lekT = textLektion([
      { typ: "text", id: "t1", md: "a" },
      { typ: "text", id: "t2", md: "b" },
    ]);
    expect(lektionFortschritt(db, lekT)).toEqual({ erledigt: 0, gesamt: 2, prozent: 0, fertig: false });

    anwenden(markiereErledigt(lekT.id, "t1"), db);
    expect(lektionFortschritt(db, lekT)).toEqual({ erledigt: 1, gesamt: 2, prozent: 50, fertig: false });

    anwenden(markiereErledigt(lekT.id, "t2"), db);
    expect(lektionFortschritt(db, lekT)).toEqual({ erledigt: 2, gesamt: 2, prozent: 100, fertig: true });
  });
});

describe("findeKarte — Karte per Vorder-/Rückseite finden", () => {
  it("undefined auf frischer DB, gefunden nach Anlage", () => {
    const db = createDefaultDB();
    expect(findeKarte(db, "Frage", "Antwort")).toBeUndefined();

    db.flashcards.push({ id: "c1", fachId: "f1", front: "Frage", back: "Antwort" });
    const gefunden = findeKarte(db, "Frage", "Antwort");
    expect(gefunden?.id).toBe("c1");

    // beide Seiten müssen passen
    expect(findeKarte(db, "Frage", "Falsch")).toBeUndefined();
    expect(findeKarte(db, "Falsch", "Antwort")).toBeUndefined();
  });
});

describe("tutorGesamt — Übersicht über alle Lektionen", () => {
  it("frische DB → 0 fertige, gesamt = Anzahl LEKTIONEN", () => {
    const db = createDefaultDB();
    expect(tutorGesamt(db)).toEqual({ fertige: 0, gesamt: LEKTIONEN.length });
  });

  it("eine komplett erledigte Lektion → fertige = 1", () => {
    const db = createDefaultDB();
    const lek = LEKTIONEN[0];
    for (const b of lek.bloecke) {
      if (b.typ !== "text") anwenden(markiereErledigt(lek.id, b.id), db);
    }
    expect(lektionFortschritt(db, lek).fertig).toBe(true);
    const g = tutorGesamt(db);
    expect(g.fertige).toBe(1);
    expect(g.gesamt).toBe(LEKTIONEN.length);
  });
});

describe("uebeTutorKarte — Karte ins Recall-System übernehmen + bewerten", () => {
  const lek = textLektion([{ typ: "text", id: "t1", md: "x" }]);
  const karteBlock = { typ: "karte", id: "kx", front: "Testfrage", back: "Testantwort" } as const;

  it("legt Tutor-Fach + Karte an, schreibt FSRS-Felder und markiert den Block", () => {
    const db = createDefaultDB();
    anwenden(uebeTutorKarte(lek, karteBlock, 2), db); // 2 = „Gut"

    // Tutor-Fach angelegt
    const fach = (db.faecher || []).find((f) => f.id === "tutor");
    expect(fach).toBeDefined();
    expect(fach?.name).toBe("RED Tutor");

    // Karte angelegt (Fach „tutor", passende Seiten)
    const karte = findeKarte(db, "Testfrage", "Testantwort");
    expect(karte).toBeDefined();
    expect(karte?.fachId).toBe("tutor");

    // FSRS-Felder gesetzt (deterministische Invarianten)
    expect(karte?.fsrsWdh).toBe(1); // erste Wiederholung
    expect(typeof karte?.fsrsS).toBe("number");
    expect(karte!.fsrsS!).toBeGreaterThan(0);
    expect(karte!.fsrsD!).toBeGreaterThanOrEqual(1);
    expect(karte!.fsrsD!).toBeLessThanOrEqual(10);
    expect(karte?.fsrsFaellig).toMatch(/^\d{4}-\d{2}-\d{2}$/);

    // Block als erledigt vermerkt
    expect(istErledigt(db, lek.id, "kx")).toBe(true);
  });

  it("Bewertung Nochmal (0) hält die Karte heute fällig und dupliziert die Karte nicht", () => {
    const db = createDefaultDB();
    anwenden(uebeTutorKarte(lek, karteBlock, 0), db);
    const nachErst = (db.flashcards || []).filter((k) => k.front === "Testfrage").length;
    expect(nachErst).toBe(1);

    // „Nochmal" → fsrsFaellig = heute (lokales ISO-Datum)
    const heute = new Date();
    const heuteIso = `${heute.getFullYear()}-${String(heute.getMonth() + 1).padStart(2, "0")}-${String(heute.getDate()).padStart(2, "0")}`;
    expect(findeKarte(db, "Testfrage", "Testantwort")?.fsrsFaellig).toBe(heuteIso);

    // erneutes Üben nutzt dieselbe Karte (kein Duplikat), zählt Wiederholung hoch
    anwenden(uebeTutorKarte(lek, karteBlock, 2), db);
    const nachZweit = (db.flashcards || []).filter((k) => k.front === "Testfrage").length;
    expect(nachZweit).toBe(1);
    expect(findeKarte(db, "Testfrage", "Testantwort")?.fsrsWdh).toBe(2);
  });
});
