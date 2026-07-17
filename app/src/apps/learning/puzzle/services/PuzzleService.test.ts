import { describe, it, expect, beforeEach } from "vitest";
import {
  createDefaultDB,
  createDefaultRedOs,
  type DB,
  type WissenNotiz,
  type Flashcard,
  type Fach,
} from "../../../../database/schema";
import { kaputteWikilinks, verwaisteKarten, baueDiagnose } from "./PuzzleService";

/* Deterministische Unit-Tests der reinen Diagnose-Funktionen des RED Puzzle.
 * Alle Funktionen lesen nur aus der DB (kein Zufall, nichts wird verandert).
 * localStorage kommt aus happy-dom; DB wird ueber createDefaultDB() aufgebaut. */

beforeEach(() => {
  localStorage.clear();
});

const NOW = new Date().toISOString();
const ALT = "2000-01-01T00:00:00.000Z"; // klar aelter als 90 Tage

let idc = 0;
function mkNotiz(titel: string, inhalt = "", extra: Partial<WissenNotiz> = {}): WissenNotiz {
  idc += 1;
  return {
    id: `n${idc}`,
    titel,
    inhalt,
    ordner: "inbox",
    favorit: false,
    vorlage: false,
    erstellt: NOW,
    geaendert: NOW,
    ...extra,
  };
}

/** DB mit den gegebenen Notizen im RedOs-Zustand. */
function mitNotizen(notizen: WissenNotiz[]): DB {
  const db = createDefaultDB();
  db.redOs = createDefaultRedOs();
  db.redOs.notizen = notizen;
  return db;
}

// ============================================================
describe("kaputteWikilinks", () => {
  it("meldet nur Links, die auf keine existierende Notiz zeigen", () => {
    const db = mitNotizen([
      mkNotiz("Alpha", "Link zu [[Beta]] und [[Gamma]]"),
      mkNotiz("Beta", "kein Link"),
    ]);
    expect(kaputteWikilinks(db)).toEqual([{ quelle: "Alpha", ziel: "Gamma" }]);
  });

  it("loest gross/klein und [[Ziel|Alias]] auf existierende Notizen auf", () => {
    const db = mitNotizen([
      mkNotiz("Ziel", "inhalt"),
      mkNotiz("Quelle", "[[ziel]] und [[Ziel|Alias]]"),
    ]);
    expect(kaputteWikilinks(db)).toEqual([]);
  });

  it("ignoriert Vorlagen als Quelle und als Ziel", () => {
    const db = mitNotizen([
      mkNotiz("Quelle", "[[Schablone]]"),
      mkNotiz("Schablone", "template body", { vorlage: true }),
      mkNotiz("Vorlage X", "[[Nirgends]]", { vorlage: true }),
    ]);
    // Ziel Schablone ist Vorlage -> aus der Menge echter Notizen raus -> Link kaputt.
    // Der Vorlagen-Quelltext [[Nirgends]] wird gar nicht erst geprueft.
    expect(kaputteWikilinks(db)).toEqual([{ quelle: "Quelle", ziel: "Schablone" }]);
  });

  it("liefert bei leerer DB eine leere Liste", () => {
    expect(kaputteWikilinks(createDefaultDB())).toEqual([]);
  });
});

// ============================================================
describe("verwaisteKarten", () => {
  it("erkennt leere Seiten und fehlende Faecher, leer hat Vorrang", () => {
    const db = createDefaultDB();
    db.faecher = [{ id: "f1" } as Fach];
    db.flashcards = [
      { id: "c1", fachId: "f1", front: "vorne", back: "hinten" } as Flashcard, // ok
      { id: "c2", fachId: "f1", front: "   ", back: "x" } as Flashcard, // leer
      { id: "c3", fachId: "fX", front: "frage", back: "antwort" } as Flashcard, // kein Fach
      { id: "c4", fachId: "", front: "", back: "" } as Flashcard, // leer + kein Fach -> leer
    ];
    expect(verwaisteKarten(db)).toEqual([
      { front: "(leer)", grund: "leere Vorder-/Rückseite" },
      { front: "frage", grund: "kein gültiges Fach" },
      { front: "(leer)", grund: "leere Vorder-/Rückseite" },
    ]);
  });

  it("meldet nichts bei durchweg gueltigen Karten", () => {
    const db = createDefaultDB();
    db.faecher = [{ id: "f1" } as Fach];
    db.flashcards = [{ id: "c1", fachId: "f1", front: "vorne", back: "hinten" } as Flashcard];
    expect(verwaisteKarten(db)).toEqual([]);
  });

  it("liefert bei leerer DB eine leere Liste", () => {
    expect(verwaisteKarten(createDefaultDB())).toEqual([]);
  });
});

// ============================================================
describe("baueDiagnose", () => {
  it("meldet bei leerer DB volle Gesundheit", () => {
    const d = baueDiagnose(createDefaultDB());
    expect(d.befunde).toEqual([]);
    expect(d.gesamt).toBe(0);
    expect(d.geprueft).toBe(0);
    expect(d.gesundheit).toBe(100);
  });

  it("erkennt doppelte Notizen (gleicher Titel)", () => {
    const db = mitNotizen([mkNotiz("Doppelt"), mkNotiz("Doppelt")]);
    const d = baueDiagnose(db);
    expect(d.befunde).toHaveLength(1);
    const b = d.befunde[0];
    expect(b.kategorie).toBe("duplikat");
    expect(b.schwere).toBe(2);
    expect(b.anzahl).toBe(1);
    expect(b.zielTab).toBe("wissen");
    expect(b.titel).toBe("1 doppelte Notiz");
    expect(b.beispiele).toEqual(["Doppelt"]);
    expect(d.gesamt).toBe(1);
    expect(d.geprueft).toBe(2);
    expect(d.gesundheit).toBe(98); // 100 - 2*1
  });

  it("erkennt einen kaputten Link mit Singular-Titel", () => {
    const db = mitNotizen([mkNotiz("Solo", "[[Weg]]")]);
    const d = baueDiagnose(db);
    expect(d.befunde).toHaveLength(1);
    const b = d.befunde[0];
    expect(b.kategorie).toBe("kaputt");
    expect(b.schwere).toBe(2);
    expect(b.anzahl).toBe(1);
    expect(b.titel).toBe("1 kaputter Link");
    expect(b.beispiele).toEqual(["Solo → [[Weg]]"]);
    expect(d.gesundheit).toBe(98);
  });

  it("meldet Waisen erst ab 3 isolierten Notizen (2 -> kein Befund)", () => {
    const db = mitNotizen([mkNotiz("A"), mkNotiz("B")]);
    const d = baueDiagnose(db);
    expect(d.befunde).toEqual([]);
    expect(d.gesundheit).toBe(100);
  });

  it("meldet einen Waisen-Befund ab 3 isolierten Notizen", () => {
    const db = mitNotizen([mkNotiz("A"), mkNotiz("B"), mkNotiz("C")]);
    const d = baueDiagnose(db);
    expect(d.befunde).toHaveLength(1);
    const b = d.befunde[0];
    expect(b.kategorie).toBe("waise");
    expect(b.schwere).toBe(1);
    expect(b.anzahl).toBe(3);
    expect(b.titel).toBe("3 verwaiste Notizen");
    expect(b.beispiele).toEqual(["A", "B", "C"]);
    expect(d.geprueft).toBe(3);
    expect(d.gesamt).toBe(3);
    expect(d.gesundheit).toBe(97); // 100 - 1*3
  });

  it("erkennt Karten mit Problem und zeigt auf den Flashcards-Tab", () => {
    const db = createDefaultDB();
    db.flashcards = [{ id: "c1", fachId: "f1", front: "", back: "x" } as Flashcard];
    const d = baueDiagnose(db);
    expect(d.befunde).toHaveLength(1);
    const b = d.befunde[0];
    expect(b.kategorie).toBe("karte");
    expect(b.schwere).toBe(2);
    expect(b.anzahl).toBe(1);
    expect(b.zielTab).toBe("flashcards");
    expect(b.titel).toBe("1 Karte mit Problem");
    expect(b.beispiele).toEqual(["(leer) — leere Vorder-/Rückseite"]);
    expect(d.geprueft).toBe(1);
    expect(d.gesundheit).toBe(98);
  });

  it("meldet veraltete Notizen erst ab 3 (2 -> kein Befund)", () => {
    const db = mitNotizen([
      mkNotiz("Alt1", "[[Alt2]]", { geaendert: ALT }),
      mkNotiz("Alt2", "[[Alt1]]", { geaendert: ALT }),
    ]);
    const d = baueDiagnose(db);
    expect(d.befunde).toEqual([]);
    expect(d.gesundheit).toBe(100);
  });

  it("meldet 3 veraltete, verbundene Notizen ohne Waisen-Fehlalarm", () => {
    const db = mitNotizen([
      mkNotiz("Alt1", "[[Alt2]]", { geaendert: ALT }),
      mkNotiz("Alt2", "[[Alt1]]", { geaendert: ALT }),
      mkNotiz("Alt3", "[[Alt1]]", { geaendert: ALT }),
    ]);
    const d = baueDiagnose(db);
    expect(d.befunde).toHaveLength(1);
    const b = d.befunde[0];
    expect(b.kategorie).toBe("veraltet");
    expect(b.schwere).toBe(1);
    expect(b.anzahl).toBe(3);
    expect(b.titel).toBe("3 lange nicht berührte Notizen");
    expect(b.beispiele).toEqual(["Alt1", "Alt2", "Alt3"]);
    expect(d.gesundheit).toBe(97);
  });

  it("sortiert Befunde nach Schwere und rechnet Gesundheit korrekt", () => {
    const db = mitNotizen([mkNotiz("Insel1"), mkNotiz("Insel2"), mkNotiz("Insel3")]);
    db.flashcards = [{ id: "c1", fachId: "f1", front: "", back: "" } as Flashcard]; // leer -> karte
    const d = baueDiagnose(db);
    expect(d.befunde).toHaveLength(2);
    // karte (Schwere 2) muss vor waise (Schwere 1) stehen, obwohl waise zuerst eingefuegt wird.
    expect(d.befunde.map((b) => b.kategorie)).toEqual(["karte", "waise"]);
    expect(d.gesamt).toBe(4); // 1 Karte + 3 Waisen
    expect(d.geprueft).toBe(4); // 3 Notizen + 1 Karte
    expect(d.gesundheit).toBe(95); // 100 - (2*1 + 1*3)
  });

  it("deckelt die Strafe pro Befund bei 10 (min(anzahl, 10))", () => {
    const links = Array.from({ length: 11 }, (_, i) => `[[G${i + 1}]]`).join(" ");
    const db = mitNotizen([mkNotiz("Vielfach", links)]);
    const d = baueDiagnose(db);
    expect(d.befunde).toHaveLength(1);
    const b = d.befunde[0];
    expect(b.kategorie).toBe("kaputt");
    expect(b.anzahl).toBe(11);
    expect(b.titel).toBe("11 kaputte Links");
    expect(b.beispiele).toEqual([
      "Vielfach → [[G1]]",
      "Vielfach → [[G2]]",
      "Vielfach → [[G3]]",
    ]);
    expect(d.gesamt).toBe(11);
    expect(d.gesundheit).toBe(80); // 100 - 2*min(11,10)
  });
});
