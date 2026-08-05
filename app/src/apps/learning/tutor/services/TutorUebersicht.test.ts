import { describe, it, expect } from "vitest";
import { createDefaultDB } from "../../../../database/schema";
import type { DB } from "../../../../database/schema";
import type { Lektion } from "../data/lektionen";
import { LEKTIONEN } from "../data/lektionen";
import { markiereErledigt } from "./TutorService";
import {
  lektionStatus,
  alleThemen,
  lektionenNachThema,
  filtereLektionen,
  naechsteEmpfohlene,
  tutorKennzahlen,
  themenFortschritt,
} from "./TutorUebersicht";

/* ============================================================
 * 🎓 RED Tutor — TutorUebersicht: reine Ableitungen.
 * Erwartete Werte unabhängig aus LEKTIONEN abgeleitet (Referenz-
 * Rechnung) + konkrete Anker. Fortschritt via markiereErledigt.
 * ============================================================ */

const anwenden = (mut: (db: DB) => void, db: DB): DB => {
  mut(db);
  return db;
};

/** Aktive (nicht-Text-) Block-IDs einer Lektion. */
const aktiveIds = (l: Lektion) => l.bloecke.filter((b) => b.typ !== "text").map((b) => b.id);

/** Eine Lektion komplett abschließen (alle aktiven Blöcke markieren). */
function schliesseAb(db: DB, l: Lektion) {
  for (const id of aktiveIds(l)) anwenden(markiereErledigt(l.id, id), db);
}

describe("lektionStatus — offen/angefangen/fertig", () => {
  it("frische DB → alle Lektionen offen", () => {
    const db = createDefaultDB();
    for (const l of LEKTIONEN) expect(lektionStatus(db, l)).toBe("offen");
  });

  it("ein aktiver Block markiert → angefangen, alle → fertig", () => {
    const db = createDefaultDB();
    const l = LEKTIONEN[0];
    anwenden(markiereErledigt(l.id, aktiveIds(l)[0]), db);
    expect(lektionStatus(db, l)).toBe("angefangen");
    schliesseAb(db, l);
    expect(lektionStatus(db, l)).toBe("fertig");
  });
});

describe("alleThemen — dedupliziert & sortiert", () => {
  it("entspricht der deutsch-sortierten Menge der Katalog-Themen", () => {
    const erwartet = [...new Set(LEKTIONEN.map((l) => l.thema))].sort((a, b) => a.localeCompare(b, "de"));
    expect(alleThemen()).toEqual(erwartet);
  });

  it("ist sortiert, duplikatfrei und enthält bekannte Themen", () => {
    const themen = alleThemen();
    // duplikatfrei
    expect(themen.length).toBe(new Set(themen).size);
    // aufsteigend sortiert (de)
    const sortiert = [...themen].sort((a, b) => a.localeCompare(b, "de"));
    expect(themen).toEqual(sortiert);
    // konkrete Anker aus dem Katalog (Welle L9: + Beruf/Digital)
    expect(themen).toContain("Elektriker");
    expect(themen).toContain("Sprache");
    expect(themen).toContain("Beruf");
    expect(themen).toContain("Digital");
  });
});

describe("lektionenNachThema — Filter nach Thema", () => {
  it("'alle' und leer liefern den gesamten Katalog (Kopie)", () => {
    expect(lektionenNachThema("alle").length).toBe(LEKTIONEN.length);
    expect(lektionenNachThema("").length).toBe(LEKTIONEN.length);
    // Kopie, kein Alias auf das Original-Array
    expect(lektionenNachThema("alle")).not.toBe(LEKTIONEN);
  });

  it("Thema 'Elektriker' liefert genau die Elektriker-Lektionen", () => {
    const erwartet = LEKTIONEN.filter((l) => l.thema === "Elektriker");
    const gefiltert = lektionenNachThema("Elektriker");
    expect(gefiltert.map((l) => l.id)).toEqual(erwartet.map((l) => l.id));
    expect(gefiltert.every((l) => l.thema === "Elektriker")).toBe(true);
  });

  it("unbekanntes Thema liefert leere Liste", () => {
    expect(lektionenNachThema("Astrophysik")).toEqual([]);
  });
});

describe("filtereLektionen — Thema + Status kombiniert", () => {
  it("ohne Filter → gesamter Katalog", () => {
    const db = createDefaultDB();
    expect(filtereLektionen(db).length).toBe(LEKTIONEN.length);
    expect(filtereLektionen(db, { thema: "alle", status: "alle" }).length).toBe(LEKTIONEN.length);
  });

  it("Status 'fertig' auf frischer DB → leer; 'offen' → alle", () => {
    const db = createDefaultDB();
    expect(filtereLektionen(db, { status: "fertig" })).toEqual([]);
    expect(filtereLektionen(db, { status: "offen" }).length).toBe(LEKTIONEN.length);
  });

  it("Thema + Status: nur die abgeschlossene Elektriker-Lektion", () => {
    const db = createDefaultDB();
    const elektro = LEKTIONEN.filter((l) => l.thema === "Elektriker");
    schliesseAb(db, elektro[0]);
    const fertigElektro = filtereLektionen(db, { thema: "Elektriker", status: "fertig" });
    expect(fertigElektro.map((l) => l.id)).toEqual([elektro[0].id]);
    // die andere Elektriker-Lektion ist noch offen
    const offenElektro = filtereLektionen(db, { thema: "Elektriker", status: "offen" });
    expect(offenElektro.map((l) => l.id)).toEqual(elektro.slice(1).map((l) => l.id));
  });
});

describe("naechsteEmpfohlene — Empfehlungslogik", () => {
  it("frische DB → erste offene Lektion in Katalog-Reihenfolge", () => {
    const db = createDefaultDB();
    expect(naechsteEmpfohlene(db)?.id).toBe(LEKTIONEN[0].id);
  });

  it("angefangene Lektion wird gegenüber offenen bevorzugt", () => {
    const db = createDefaultDB();
    const l = LEKTIONEN[1];
    anwenden(markiereErledigt(l.id, aktiveIds(l)[0]), db);
    expect(naechsteEmpfohlene(db)?.id).toBe(l.id);
  });

  it("bei mehreren angefangenen gewinnt der höhere Fortschritt", () => {
    const db = createDefaultDB();
    // Lektion mit 3 aktiven Blöcken → 1 markiert = 33 %
    const dreiBlock = LEKTIONEN.find((l) => aktiveIds(l).length === 3)!;
    // Lektion mit 2 aktiven Blöcken → 1 markiert = 50 %
    const zweiBlock = LEKTIONEN.find((l) => aktiveIds(l).length === 2)!;
    anwenden(markiereErledigt(dreiBlock.id, aktiveIds(dreiBlock)[0]), db);
    anwenden(markiereErledigt(zweiBlock.id, aktiveIds(zweiBlock)[0]), db);
    expect(naechsteEmpfohlene(db)?.id).toBe(zweiBlock.id); // 50 % > 33 %
  });

  it("alle Lektionen fertig → null", () => {
    const db = createDefaultDB();
    for (const l of LEKTIONEN) schliesseAb(db, l);
    expect(naechsteEmpfohlene(db)).toBeNull();
  });
});

describe("tutorKennzahlen — Gesamtübersicht", () => {
  // Referenz-Rechnung unabhängig vom Service
  const refUebungen = LEKTIONEN.reduce((s, l) => s + aktiveIds(l).length, 0);
  const refThemen = new Set(LEKTIONEN.map((l) => l.thema)).size;

  it("frische DB → alles offen, 0 % Übungen", () => {
    const db = createDefaultDB();
    const k = tutorKennzahlen(db);
    expect(k.lektionen).toBe(LEKTIONEN.length);
    expect(k.offene).toBe(LEKTIONEN.length);
    expect(k.angefangene).toBe(0);
    expect(k.fertige).toBe(0);
    expect(k.uebungenGesamt).toBe(refUebungen);
    expect(k.uebungenErledigt).toBe(0);
    expect(k.prozent).toBe(0);
    expect(k.themen).toBe(refThemen);
  });

  it("eine abgeschlossene + eine angefangene Lektion → Verteilung stimmt", () => {
    const db = createDefaultDB();
    const fertig = LEKTIONEN[0];
    const teil = LEKTIONEN[2];
    schliesseAb(db, fertig);
    anwenden(markiereErledigt(teil.id, aktiveIds(teil)[0]), db);

    const k = tutorKennzahlen(db);
    expect(k.fertige).toBe(1);
    expect(k.angefangene).toBe(1);
    expect(k.offene).toBe(LEKTIONEN.length - 2);
    expect(k.uebungenErledigt).toBe(aktiveIds(fertig).length + 1);
    expect(k.uebungenGesamt).toBe(refUebungen);
    expect(k.prozent).toBe(Math.round((k.uebungenErledigt / refUebungen) * 100));
  });
});

describe("themenFortschritt — Fortschritt je Thema", () => {
  it("hat einen Eintrag je Thema (sortiert) mit 0 % auf frischer DB", () => {
    const db = createDefaultDB();
    const tf = themenFortschritt(db);
    expect(tf.map((t) => t.thema)).toEqual(alleThemen());
    for (const t of tf) {
      expect(t.prozent).toBe(0);
      expect(t.fertige).toBe(0);
      expect(t.lektionen).toBeGreaterThan(0);
    }
  });

  it("abgeschlossene Elektriker-Lektion hebt das Thema Elektriker an", () => {
    const db = createDefaultDB();
    const elektro = LEKTIONEN.filter((l) => l.thema === "Elektriker");
    schliesseAb(db, elektro[0]);
    const eintrag = themenFortschritt(db).find((t) => t.thema === "Elektriker")!;
    expect(eintrag.lektionen).toBe(elektro.length);
    expect(eintrag.fertige).toBe(1);
    expect(eintrag.prozent).toBeGreaterThan(0);
    expect(eintrag.prozent).toBeLessThan(100); // nur eine von mehreren fertig
  });
});
