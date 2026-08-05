import { describe, it, expect } from "vitest";
import { parseBulk, parseCloze, importiereKarten, stelleWerkstattFach } from "./WerkstattService";
import { createDefaultDB } from "../../../../database/schema";

describe("parseBulk", () => {
  it("erkennt die vier Trennformate", () => {
    const r = parseBulk("Katze | cat\nHund - dog\nMaus: mouse\n- Vogel: bird");
    expect(r).toEqual([
      { front: "Katze", back: "cat" },
      { front: "Hund", back: "dog" },
      { front: "Maus", back: "mouse" },
      { front: "Vogel", back: "bird" },
    ]);
  });
  it("ignoriert Zeilen ohne Trenner und Leerzeilen", () => {
    expect(parseBulk("nureinwort\n\n   ")).toEqual([]);
  });
  it("behält weitere Doppelpunkte in der Rückseite", () => {
    expect(parseBulk("Begriff: Teil A: Teil B")).toEqual([{ front: "Begriff", back: "Teil A: Teil B" }]);
  });
});

describe("parseCloze", () => {
  it("ersetzt {{Lücken}} vorne und sammelt sie hinten", () => {
    expect(parseCloze("Die {{Katze}} ist {{schwarz}}")).toEqual({ front: "Die _____ ist _____", back: "Katze, schwarz" });
  });
  it("ohne Lücke → null", () => {
    expect(parseCloze("Kein Cloze hier")).toBeNull();
  });
});

describe("importiereKarten", () => {
  it("schreibt Karten duplikatsicher", () => {
    const db = createDefaultDB();
    importiereKarten([{ front: "a", back: "1" }, { front: "b", back: "2" }], "f1")(db);
    expect(db.flashcards.length).toBe(2);
    importiereKarten([{ front: "a", back: "1" }, { front: "c", back: "3" }], "f1")(db); // a=Duplikat
    expect(db.flashcards.length).toBe(3);
    expect(db.flashcards.filter((k) => k.front === "a").length).toBe(1);
  });
});

describe("stelleWerkstattFach", () => {
  it("legt das Werkstatt-Fach idempotent an", () => {
    const db = createDefaultDB();
    expect(stelleWerkstattFach(db)).toBe("werkstatt");
    expect(db.faecher.filter((f) => f.id === "werkstatt").length).toBe(1);
    stelleWerkstattFach(db);
    expect(db.faecher.filter((f) => f.id === "werkstatt").length).toBe(1);
  });
});
