import { describe, it, expect, beforeEach } from "vitest";
import {
  ALLE_SCHALTUNGEN,
  findeSchaltung,
  leseSchaltSim,
  elektroXp,
  markiereErkundet,
  markiereFehlerGeloest,
  merkeBestwert,
  speichereEigene,
  loescheEigene,
  eigeneAlsDef,
  fortschritt,
} from "./SchaltSimService";
import { createDefaultDB } from "../../../../database/schema";
import type { DB, SchaltSimEigene, SchaltSimState } from "../../../../database/schema";
import { ros } from "../../../brain/wissen/services/WissenService";
import { elDB } from "../../elektriker/services/ElektrikerService";
import { iso } from "../../../../utils/date";

/* ⚡ RED Schalt-Sim — Unit-Tests der State-/Verwaltungs-Schicht
 * (NICHT der Physik-Engine, die ist separat in SchaltSimEngine.test.ts).
 * Mutatoren (return (db)=>void) gegen eine frische createDefaultDB();
 * redOs.schaltsim + db.elektriker heilen sich selbst (ros/elDB).
 * Reine Auswahl-/Aggregations-Funktionen deterministisch geprüft. */

const HEUTE_S = iso(new Date()); // lokales YYYY-MM-DD, wie im Service verwendet

/** Frische DB mit gesetztem schaltsim-State (fuer Lese-Tests). */
function dbMit(state: Partial<SchaltSimState>): DB {
  const db = createDefaultDB();
  ros(db).schaltsim = {
    eigene: [],
    erkundet: {},
    fehlerGeloest: [],
    ...state,
  };
  return db;
}

beforeEach(() => localStorage.clear());

describe("ALLE_SCHALTUNGEN / findeSchaltung", () => {
  it("Katalog ist nicht leer und hat eindeutige IDs", () => {
    expect(ALLE_SCHALTUNGEN.length).toBeGreaterThan(0);
    const ids = ALLE_SCHALTUNGEN.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("findet eine vorhandene Schaltung anhand der ID", () => {
    const erste = ALLE_SCHALTUNGEN[0];
    expect(findeSchaltung(erste.id)).toBe(erste);
  });

  it("liefert undefined fuer eine unbekannte ID", () => {
    expect(findeSchaltung("gibt-es-nicht")).toBeUndefined();
  });
});

describe("leseSchaltSim", () => {
  it("liefert den Leer-Zustand fuer eine frische DB (kein redOs.schaltsim)", () => {
    const s = leseSchaltSim(createDefaultDB());
    expect(s).toEqual({ eigene: [], erkundet: {}, fehlerGeloest: [] });
  });

  it("gibt gesetzte Werte inkl. Bestwerte zurueck", () => {
    const db = dbMit({
      erkundet: { ausschaltung: "2026-07-18" },
      fehlerGeloest: ["fa1"],
      runnerBest: 42,
    });
    const s = leseSchaltSim(db);
    expect(s.erkundet).toEqual({ ausschaltung: "2026-07-18" });
    expect(s.fehlerGeloest).toEqual(["fa1"]);
    expect(s.runnerBest).toBe(42);
  });

  it("heilt fehlerhafte Feldtypen zu Leer-Struktur (defensive Lesart)", () => {
    const db = createDefaultDB();
    // absichtlich kaputt: Arrays/Objekt fehlen
    ros(db).schaltsim = { eigene: null, erkundet: null, fehlerGeloest: null } as unknown as SchaltSimState;
    const s = leseSchaltSim(db);
    expect(s.eigene).toEqual([]);
    expect(s.erkundet).toEqual({});
    expect(s.fehlerGeloest).toEqual([]);
  });
});

describe("elektroXp (Mutator)", () => {
  it("addiert gerundete XP, aber keine Lernzeit ohne Minuten", () => {
    const db = createDefaultDB();
    elektroXp(49.6)(db);
    const d = elDB(db);
    expect(d.xp).toBe(50); // Math.round(49.6)
    expect(d.lernzeit).toBe(0); // minuten default 0 -> kein Zuwachs
  });

  it("negatives punkte wird auf 0 geklemmt, Minuten werden addiert", () => {
    const db = createDefaultDB();
    elektroXp(-8, 10)(db);
    const d = elDB(db);
    expect(d.xp).toBe(0); // Math.max(0, round(-8))
    expect(d.lernzeit).toBe(10);
  });
});

describe("markiereErkundet (Mutator)", () => {
  it("stempelt die Schaltung mit heutigem Datum und vergibt XP/Lernzeit/Schaltungen", () => {
    const db = createDefaultDB();
    markiereErkundet("ausschaltung")(db);
    expect(leseSchaltSim(db).erkundet.ausschaltung).toBe(HEUTE_S);
    const d = elDB(db);
    expect(d.xp).toBe(15);
    expect(d.lernzeit).toBe(5);
    expect(d.schaltungen).toBe(1);
  });

  it("ist idempotent: zweiter Aufruf vergibt nichts erneut", () => {
    const db = createDefaultDB();
    markiereErkundet("ausschaltung")(db);
    markiereErkundet("ausschaltung")(db);
    const d = elDB(db);
    expect(d.xp).toBe(15);
    expect(d.schaltungen).toBe(1);
    expect(Object.keys(leseSchaltSim(db).erkundet)).toHaveLength(1);
  });
});

describe("markiereFehlerGeloest (Mutator)", () => {
  it("merkt die geloeste Aufgabe und vergibt XP/Lernzeit", () => {
    const db = createDefaultDB();
    markiereFehlerGeloest("fa_kurzschluss")(db);
    expect(leseSchaltSim(db).fehlerGeloest).toEqual(["fa_kurzschluss"]);
    const d = elDB(db);
    expect(d.xp).toBe(25);
    expect(d.lernzeit).toBe(5);
  });

  it("ist idempotent: gleiche Aufgabe wird nicht doppelt gezaehlt", () => {
    const db = createDefaultDB();
    markiereFehlerGeloest("fa_kurzschluss")(db);
    markiereFehlerGeloest("fa_kurzschluss")(db);
    expect(leseSchaltSim(db).fehlerGeloest).toHaveLength(1);
    expect(elDB(db).xp).toBe(25);
  });
});

describe("merkeBestwert (Mutator)", () => {
  it("setzt einen ersten Bestwert und verbessert ihn nur nach oben", () => {
    const db = createDefaultDB();
    merkeBestwert("runnerBest", 100)(db);
    expect(leseSchaltSim(db).runnerBest).toBe(100);

    merkeBestwert("runnerBest", 50)(db); // schlechter -> ignoriert
    expect(leseSchaltSim(db).runnerBest).toBe(100);

    merkeBestwert("runnerBest", 150)(db); // besser -> uebernommen
    expect(leseSchaltSim(db).runnerBest).toBe(150);
  });

  it("gleicher Wert bleibt unveraendert (>= Guard)", () => {
    const db = createDefaultDB();
    merkeBestwert("farbenBest", 30)(db);
    merkeBestwert("farbenBest", 30)(db);
    expect(leseSchaltSim(db).farbenBest).toBe(30);
  });
});

describe("speichereEigene / loescheEigene (Mutatoren)", () => {
  it("legt eine eigene Schaltung an, trimmt den Namen und vergibt 10 XP", () => {
    const db = createDefaultDB();
    speichereEigene("  Meine Wende  ", [], [])(db);
    const eigene = leseSchaltSim(db).eigene;
    expect(eigene).toHaveLength(1);
    expect(eigene[0].name).toBe("Meine Wende");
    expect(eigene[0].datum).toBe(HEUTE_S);
    expect(typeof eigene[0].id).toBe("string");
    expect(elDB(db).xp).toBe(10);
  });

  it("nutzt den Fallback-Namen bei leerer Eingabe", () => {
    const db = createDefaultDB();
    speichereEigene("   ", [], [])(db);
    expect(leseSchaltSim(db).eigene[0].name).toBe("Meine Schaltung");
  });

  it("stellt die neueste Schaltung nach vorne", () => {
    const db = createDefaultDB();
    speichereEigene("Alt", [], [])(db);
    speichereEigene("Neu", [], [])(db);
    const eigene = leseSchaltSim(db).eigene;
    expect(eigene.map((e) => e.name)).toEqual(["Neu", "Alt"]);
  });

  it("deckelt bei Cap 30 und verwirft die aelteste Schaltung", () => {
    const db = createDefaultDB();
    for (let i = 0; i < 31; i++) speichereEigene("s" + i, [], [])(db);
    const eigene = leseSchaltSim(db).eigene;
    expect(eigene).toHaveLength(30);
    expect(eigene[0].name).toBe("s30"); // neueste vorne
    expect(eigene.map((e) => e.name)).not.toContain("s0"); // aelteste verworfen
  });

  it("loescht eine eigene Schaltung anhand der ID", () => {
    const db = createDefaultDB();
    speichereEigene("Weg damit", [], [])(db);
    const id = leseSchaltSim(db).eigene[0].id;
    loescheEigene(id)(db);
    expect(leseSchaltSim(db).eigene).toHaveLength(0);
  });

  it("loescheEigene tut nichts bei unbekannter ID", () => {
    const db = createDefaultDB();
    speichereEigene("Bleibt", [], [])(db);
    loescheEigene("gibt-es-nicht")(db);
    expect(leseSchaltSim(db).eigene).toHaveLength(1);
  });
});

describe("eigeneAlsDef", () => {
  it("hebt bauteile/draehte zurueck in Engine-Arrays", () => {
    const e: SchaltSimEigene = {
      id: "x1",
      name: "Test",
      datum: "2026-07-18",
      bauteile: [{ id: "L", typ: "lampe" } as unknown as Record<string, unknown>],
      draehte: [{ von: "A", nach: "B" } as unknown as Record<string, unknown>],
    };
    const def = eigeneAlsDef(e);
    expect(def.bauteile).toHaveLength(1);
    expect(def.draehte).toHaveLength(1);
    expect((def.bauteile[0] as { id: string }).id).toBe("L");
  });
});

describe("fortschritt", () => {
  it("zaehlt fuer eine frische DB alles auf 0, gesamt = Kataloggroesse", () => {
    const f = fortschritt(createDefaultDB());
    expect(f.erkundet).toBe(0);
    expect(f.fehlerGeloest).toBe(0);
    expect(f.eigene).toBe(0);
    expect(f.gesamt).toBe(ALLE_SCHALTUNGEN.length);
  });

  it("spiegelt erkundete/geloeste/eigene Zaehlungen wider", () => {
    const db = dbMit({
      erkundet: { a: "2026-07-18", b: "2026-07-18" },
      fehlerGeloest: ["f1"],
      eigene: [
        { id: "e1", name: "E1", datum: "2026-07-18", bauteile: [], draehte: [] },
      ],
    });
    const f = fortschritt(db);
    expect(f.erkundet).toBe(2);
    expect(f.fehlerGeloest).toBe(1);
    expect(f.eigene).toBe(1);
    expect(f.gesamt).toBe(ALLE_SCHALTUNGEN.length);
  });
});

describe("leseSchaltSim projiziert blitzBest (Lernwerk-Fix)", () => {
  it("ein via merkeBestwert gesetzter blitzBest wird zurückgelesen", () => {
    const db = createDefaultDB();
    merkeBestwert("blitzBest", 42)(db);
    expect(leseSchaltSim(db).blitzBest).toBe(42);
  });
});
