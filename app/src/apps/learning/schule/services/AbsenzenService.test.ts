import { describe, it, expect } from "vitest";
import {
  addAbsenz, deleteAbsenz, alleAbsenzen, absenzenGesamt, absenzenProFach,
  absenzenProMonat, letzteAbsenzen,
} from "./AbsenzenService";
import { createDefaultDB, type Fach } from "../../../../database/schema";

let seq = 0;
function fach(name: string, absenzen: { id: string; datum: string; grund?: string }[] = []): Fach {
  return { id: "f" + seq++, name, color: "#888", semesterId: "s", noten: [], summary: "", wunschnote: "", zeugnisziel: "", zeugnisAnzahl: 3, absenzen };
}

describe("addAbsenz / deleteAbsenz", () => {
  it("legt die Liste selbstheilend an und trägt ein", () => {
    const db = createDefaultDB();
    db.faecher = [{ ...fach("Mathe"), absenzen: undefined as never }]; // kein absenzen-Feld
    const fId = db.faecher[0].id;
    addAbsenz(fId, "2026-07-10", "Krank")(db);
    expect(db.faecher[0].absenzen!.length).toBe(1);
    expect(db.faecher[0].absenzen![0].grund).toBe("Krank");
  });
  it("leerer Grund wird weggelassen", () => {
    const db = createDefaultDB();
    db.faecher = [fach("Bio")];
    addAbsenz(db.faecher[0].id, "2026-07-11", "   ")(db);
    expect(db.faecher[0].absenzen![0].grund).toBeUndefined();
  });
  it("löscht gezielt", () => {
    const db = createDefaultDB();
    db.faecher = [fach("Mathe")];
    addAbsenz(db.faecher[0].id, "2026-07-10")(db);
    addAbsenz(db.faecher[0].id, "2026-07-12")(db);
    const id = db.faecher[0].absenzen![0].id;
    deleteAbsenz(db.faecher[0].id, id)(db);
    expect(db.faecher[0].absenzen!.map((a) => a.datum)).toEqual(["2026-07-12"]);
  });
});

describe("Auswertungen", () => {
  const faecher = [
    fach("Mathe", [{ id: "a1", datum: "2026-06-05" }, { id: "a2", datum: "2026-07-10" }]),
    fach("Deutsch", [{ id: "a3", datum: "2026-07-12" }]),
    fach("Bio", []),
  ];

  it("alleAbsenzen flach mit Fachname", () => {
    expect(alleAbsenzen(faecher).length).toBe(3);
    expect(alleAbsenzen(faecher).every((a) => a.fachName)).toBe(true);
  });
  it("absenzenGesamt zählt alles", () => {
    expect(absenzenGesamt(faecher)).toBe(3);
  });
  it("absenzenProFach absteigend, ohne leere", () => {
    const r = absenzenProFach(faecher);
    expect(r.map((x) => x.name)).toEqual(["Mathe", "Deutsch"]);
    expect(r[0].anzahl).toBe(2);
  });
  it("absenzenProMonat chronologisch", () => {
    expect(absenzenProMonat(faecher)).toEqual([{ monat: "2026-06", anzahl: 1 }, { monat: "2026-07", anzahl: 2 }]);
  });
  it("letzteAbsenzen nach Datum absteigend", () => {
    expect(letzteAbsenzen(faecher, 2).map((a) => a.datum)).toEqual(["2026-07-12", "2026-07-10"]);
  });
});

describe("Edge-Cases", () => {
  it("addAbsenz auf unbekanntes Fach ist ein No-Op", () => {
    const db = createDefaultDB();
    db.faecher = [fach("Mathe")];
    expect(() => addAbsenz("fehlt", "2026-07-10")(db)).not.toThrow();
    expect(absenzenGesamt(db.faecher)).toBe(0);
  });
  it("absenzenProFach bricht Gleichstand alphabetisch nach Name", () => {
    const faecher = [
      fach("Zebra", [{ id: "z1", datum: "2026-07-01" }]),
      fach("Alpha", [{ id: "a1", datum: "2026-07-01" }]),
    ];
    expect(absenzenProFach(faecher).map((x) => x.name)).toEqual(["Alpha", "Zebra"]);
  });
  it("absenzenProMonat überspringt Absenzen ohne Datum", () => {
    const faecher = [fach("Mathe", [{ id: "a1", datum: "" }, { id: "a2", datum: "2026-07-10" }])];
    expect(absenzenProMonat(faecher)).toEqual([{ monat: "2026-07", anzahl: 1 }]);
  });
  it("letzteAbsenzen bleibt stabil, wenn ein Datum fehlt (datierte zuerst)", () => {
    const faecher = [fach("Mathe", [{ id: "a1", datum: "" }, { id: "a2", datum: "2026-07-10" }])];
    const r = letzteAbsenzen(faecher, 5);
    expect(r.length).toBe(2);
    expect(r[0].datum).toBe("2026-07-10");
  });
  it("alleAbsenzen / absenzenGesamt kommen mit fehlendem absenzen-Feld klar", () => {
    const f = { ...fach("Mathe"), absenzen: undefined as never };
    expect(alleAbsenzen([f])).toEqual([]);
    expect(absenzenGesamt([f])).toBe(0);
  });
  it("deleteAbsenz auf Fach ohne Absenzen bzw. unbekanntes Fach ist ein No-Op", () => {
    const db = createDefaultDB();
    db.faecher = [{ ...fach("Mathe"), absenzen: undefined as never }];
    expect(() => deleteAbsenz(db.faecher[0].id, "x")(db)).not.toThrow();
    expect(() => deleteAbsenz("fehlt", "x")(db)).not.toThrow();
  });
});
