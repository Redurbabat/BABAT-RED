import { describe, it, expect, beforeEach } from "vitest";
import {
  alleSammlungen,
  woerterInSammlung,
  wortZuSammlung,
  wortAusSammlung,
} from "./SammlungenService";
import { createDefaultDB } from "../../../../database/schema";
import type { DB, LexisWort } from "../../../../database/schema";
import { ros } from "../../../brain/wissen/services/WissenService";

/* 🗂 RED Lexis Sammlungen — Unit-Tests.
 * Reine Funktionen (alleSammlungen/woerterInSammlung) + Wort-Mutatoren
 * (wortZuSammlung/wortAusSammlung) gegen eine frische createDefaultDB()
 * mit einer in-place gesetzten aktiven Sprache (kurmanci).
 *
 * Erwartete Werte aus dem Quellcode:
 *   - alleSammlungen: distinkte Namen, absteigend nach Wortzahl, bei
 *     Gleichstand aufsteigend per localeCompare.
 *   - norm(name) = name.trim(); leere Namen werden ignoriert.
 *   - Mutatoren finden das Wort über lexSprache(db, code) — hier die aktive
 *     Sprache; unbekannte id / leerer Name = No-Op.
 */

function mkWort(id: string, sammlungen?: string[]): LexisWort {
  return {
    id, wort: id, uebers: id, art: "substantiv", niveau: "A1", thema: "t",
    bsp: "", bspUebers: "", favorit: false, notiz: "", quelle: "eigen",
    ...(sammlungen ? { sammlungen } : {}),
  };
}

/** Frische DB mit den Wörtern als aktive Sprache (kurmanci). Gibt die
 * gleiche Wort-Referenz zurück, die die Mutatoren in-place ändern. */
function makeDb(woerter: LexisWort[], code = "kurmanci"): DB {
  const db = createDefaultDB();
  ros(db).lexis = {
    aktiv: code, tagesziel: 10,
    sprachen: {
      [code]: { code, woerter, streak: 0, letzterLerntag: "", xp: 0, alphabetGelernt: [] },
    },
  };
  return db;
}

beforeEach(() => localStorage.clear());

/* ============================================================ */
describe("alleSammlungen", () => {
  it("leere Wortliste ergibt keine Sammlungen", () => {
    expect(alleSammlungen([])).toEqual([]);
  });

  it("sortiert nach Häufigkeit absteigend, bei Gleichstand alphabetisch", () => {
    const woerter = [
      mkWort("a", ["Reise", "Arbeit"]),
      mkWort("b", ["Reise"]),
      mkWort("c", ["Reise", "Ziel"]),
      mkWort("d"), // ohne sammlungen → ignoriert
    ];
    // Reise=3, Arbeit=1, Ziel=1 → Arbeit vor Ziel (A < Z)
    expect(alleSammlungen(woerter)).toEqual(["Reise", "Arbeit", "Ziel"]);
  });

  it("liefert jeden Namen nur einmal (distinkt)", () => {
    const woerter = [mkWort("a", ["X", "X"]), mkWort("b", ["X"])];
    expect(alleSammlungen(woerter)).toEqual(["X"]);
  });
});

/* ============================================================ */
describe("woerterInSammlung", () => {
  const woerter = [
    mkWort("a", ["Reise", "Arbeit"]),
    mkWort("b", ["Reise"]),
    mkWort("c", ["Ziel"]),
    mkWort("d"),
  ];

  it("gibt alle Wörter der Sammlung zurück", () => {
    expect(woerterInSammlung(woerter, "Reise").map((x) => x.id)).toEqual(["a", "b"]);
    expect(woerterInSammlung(woerter, "Arbeit").map((x) => x.id)).toEqual(["a"]);
  });

  it("unbekannte Sammlung ergibt leere Liste", () => {
    expect(woerterInSammlung(woerter, "Gibtsnicht")).toEqual([]);
    expect(woerterInSammlung([], "Reise")).toEqual([]);
  });
});

/* ============================================================ */
describe("wortZuSammlung (Mutator)", () => {
  it("fügt einem Wort eine Sammlung hinzu", () => {
    const woerter = [mkWort("w1")];
    const db = makeDb(woerter);
    wortZuSammlung("w1", "Prüfung")(db);
    expect(woerter[0].sammlungen).toEqual(["Prüfung"]);
  });

  it("ist duplikatsicher", () => {
    const woerter = [mkWort("w1")];
    const db = makeDb(woerter);
    wortZuSammlung("w1", "Prüfung")(db);
    wortZuSammlung("w1", "Prüfung")(db);
    expect(woerter[0].sammlungen).toEqual(["Prüfung"]);
  });

  it("trimmt den Namen", () => {
    const woerter = [mkWort("w1")];
    const db = makeDb(woerter);
    wortZuSammlung("w1", "  Reise  ")(db);
    expect(woerter[0].sammlungen).toEqual(["Reise"]);
  });

  it("leerer/whitespace Name ist ein No-Op", () => {
    const woerter = [mkWort("w1")];
    const db = makeDb(woerter);
    wortZuSammlung("w1", "   ")(db);
    expect(woerter[0].sammlungen).toBeUndefined();
  });

  it("unbekannte Wort-id ändert nichts und wirft nicht", () => {
    const woerter = [mkWort("w1")];
    const db = makeDb(woerter);
    expect(() => wortZuSammlung("gibt-es-nicht", "X")(db)).not.toThrow();
    expect(woerter[0].sammlungen).toBeUndefined();
  });
});

/* ============================================================ */
describe("wortAusSammlung (Mutator)", () => {
  it("entfernt genau die genannte Sammlung", () => {
    const woerter = [mkWort("w1", ["A", "B"])];
    const db = makeDb(woerter);
    wortAusSammlung("w1", "A")(db);
    expect(woerter[0].sammlungen).toEqual(["B"]);
  });

  it("Entfernen einer Nicht-Mitglied-Sammlung lässt die Liste unverändert", () => {
    const woerter = [mkWort("w1", ["A", "B"])];
    const db = makeDb(woerter);
    wortAusSammlung("w1", "C")(db);
    expect(woerter[0].sammlungen).toEqual(["A", "B"]);
  });

  it("Wort ohne sammlungen ist ein No-Op (wirft nicht)", () => {
    const woerter = [mkWort("w1")];
    const db = makeDb(woerter);
    expect(() => wortAusSammlung("w1", "A")(db)).not.toThrow();
    expect(woerter[0].sammlungen).toBeUndefined();
  });

  it("unbekannte Wort-id wirft nicht", () => {
    const woerter = [mkWort("w1", ["A"])];
    const db = makeDb(woerter);
    expect(() => wortAusSammlung("nope", "A")(db)).not.toThrow();
    expect(woerter[0].sammlungen).toEqual(["A"]);
  });
});
