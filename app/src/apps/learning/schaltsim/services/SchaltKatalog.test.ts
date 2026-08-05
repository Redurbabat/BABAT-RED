import { describe, it, expect } from "vitest";
import {
  GRUPPEN_REIHENFOLGE,
  STUFEN,
  normalisiere,
  gruppenFortschritt,
  schwierigkeitsStatistik,
  sucheSchaltungen,
  filterSchaltungen,
  gruppenFortschrittDb,
} from "./SchaltKatalog";
import { ALLE_SCHALTUNGEN } from "./SchaltSimService";
import { createDefaultDB } from "../../../../database/schema";
import type { SchaltungDef } from "../data/typen";

/* ⚡ Schalt-Sim — Unit-Tests der reinen Katalog-Auswertung.
 * Erwartete Werte sorgfaeltig aus den Daten (schaltungen*.ts) abgeleitet:
 * basis = 8, haus = 11, gewerbe = 5  (gesamt 24, Welle L14);
 * Stufe 1 = 8, Stufe 2 = 10, Stufe 3 = 2. */

const ids = (list: SchaltungDef[]) => list.map((s) => s.id);
const gesamtDerGruppe = (g: SchaltungDef["gruppe"]) => ALLE_SCHALTUNGEN.filter((s) => s.gruppe === g).length;

describe("normalisiere", () => {
  it("faltet Umlaute/ß und trimmt/kollabiert Whitespace", () => {
    expect(normalisiere("  Dämmerung  ")).toBe("dammerung");
    expect(normalisiere("Grüße   ÖL")).toBe("grusse ol");
    expect(normalisiere("")).toBe("");
  });
});

describe("gruppenFortschritt", () => {
  it("liefert die Gruppen in stabiler Reihenfolge basis→haus→gewerbe", () => {
    const gf = gruppenFortschritt({});
    expect(gf.map((g) => g.gruppe)).toEqual(["basis", "haus", "gewerbe"]);
    expect(gf.map((g) => g.gruppe)).toEqual(GRUPPEN_REIHENFOLGE);
  });

  it("zaehlt bei leerem erkundet alles auf 0, gesamt = tatsaechliche Kataloggroesse je Gruppe", () => {
    const gf = gruppenFortschritt({});
    expect(gf[0]).toEqual({ gruppe: "basis", erkundet: 0, gesamt: gesamtDerGruppe("basis"), prozent: 0 });
    expect(gf[1].gesamt).toBe(gesamtDerGruppe("haus"));
    expect(gf[2].gesamt).toBe(gesamtDerGruppe("gewerbe"));
    // aus den Daten: 8 / 8 / 4
    expect(gf.map((g) => g.gesamt)).toEqual([8, 11, 5]);
  });

  it("zaehlt nur Katalog-IDs und rundet den Prozentwert korrekt", () => {
    // 3 von 8 basis erkundet -> 37.5 -> Math.round -> 38
    const gf = gruppenFortschritt({ ausschaltung: "2026-07-18", wechsel: "2026-07-18", kreuz: "2026-07-18" });
    const basis = gf.find((g) => g.gruppe === "basis")!;
    expect(basis.erkundet).toBe(3);
    expect(basis.prozent).toBe(38);
  });

  it("ignoriert unbekannte IDs im erkundet-Objekt", () => {
    const gf = gruppenFortschritt({ "gibt-es-nicht": "x" });
    expect(gf.every((g) => g.erkundet === 0)).toBe(true);
  });

  it("rechnet gemischte Gruppen unabhaengig", () => {
    const gf = gruppenFortschritt({ ausschaltung: "x", wechsel: "x", storen: "x" });
    expect(gf.find((g) => g.gruppe === "basis")!.erkundet).toBe(2);
    expect(gf.find((g) => g.gruppe === "basis")!.prozent).toBe(25); // 2/8
    expect(gf.find((g) => g.gruppe === "gewerbe")!.erkundet).toBe(1);
    expect(gf.find((g) => g.gruppe === "gewerbe")!.prozent).toBe(20); // 1/5
  });
});

describe("schwierigkeitsStatistik", () => {
  it("liefert Stufen 1..3 mit den Katalog-Gesamtzahlen 10/12/2", () => {
    const st = schwierigkeitsStatistik({});
    expect(st.map((s) => s.stufe)).toEqual(STUFEN);
    expect(st.map((s) => s.gesamt)).toEqual([10, 12, 2]);
    expect(st.every((s) => s.erkundet === 0)).toBe(true);
    // Summe der Gesamtzahlen = Kataloggroesse
    expect(st.reduce((a, s) => a + s.gesamt, 0)).toBe(ALLE_SCHALTUNGEN.length);
  });

  it("zaehlt erkundete Schaltungen der richtigen Stufe", () => {
    const st = schwierigkeitsStatistik({ sterndreieck: "x" });
    expect(st.find((s) => s.stufe === 3)!.erkundet).toBe(1);
    expect(st.find((s) => s.stufe === 1)!.erkundet).toBe(0);
  });
});

describe("sucheSchaltungen", () => {
  it("liefert bei leerer Suche den ganzen Katalog (Kopie, nicht dieselbe Referenz)", () => {
    const r = sucheSchaltungen("");
    expect(r).toHaveLength(ALLE_SCHALTUNGEN.length);
    expect(r).not.toBe(ALLE_SCHALTUNGEN);
    expect(sucheSchaltungen("   ")).toHaveLength(ALLE_SCHALTUNGEN.length);
  });

  it("findet ueber Titel/ID (boiler)", () => {
    expect(ids(sucheSchaltungen("boiler"))).toEqual(["boiler"]);
  });

  it("findet ueber den Merksatz/Was-Text (selbsthaltung — seit L14 auch die eigene Schaltung)", () => {
    expect(ids(sucheSchaltungen("selbsthaltung"))).toEqual(["sterndreieck", "selbsthaltung"]);
  });

  it("ist diakritik-tolerant (dammerung -> Dämmerungsschalter + Aussenlicht)", () => {
    expect(ids(sucheSchaltungen("dammerung"))).toEqual(["daemmerung", "aussenlicht"]);
  });

  it("liefert nichts fuer einen unbekannten Begriff", () => {
    expect(sucheSchaltungen("xyzzy-nichtvorhanden")).toEqual([]);
  });
});

describe("filterSchaltungen", () => {
  it("ohne Filter der ganze Katalog", () => {
    expect(filterSchaltungen()).toHaveLength(ALLE_SCHALTUNGEN.length);
    expect(filterSchaltungen({ gruppe: "alle", schwierigkeit: 0 })).toHaveLength(ALLE_SCHALTUNGEN.length);
  });

  it("filtert nach Gruppe", () => {
    expect(ids(filterSchaltungen({ gruppe: "gewerbe" }))).toEqual([
      "storen",
      "motorschutz",
      "sterndreieck",
      "wende",
      "selbsthaltung",
    ]);
  });

  it("filtert nach Schwierigkeit (Stufe 3)", () => {
    expect(ids(filterSchaltungen({ schwierigkeit: 3 }))).toEqual(["sterndreieck", "wende"]);
  });

  it("kombiniert Gruppe und Schwierigkeit (basis, Stufe 1)", () => {
    expect(ids(filterSchaltungen({ gruppe: "basis", schwierigkeit: 1 }))).toEqual([
      "ausschaltung",
      "wechsel",
      "pir",
      "sonnerie",
    ]);
  });

  it("kombiniert Suche mit Filter", () => {
    expect(ids(filterSchaltungen({ query: "boiler", gruppe: "haus" }))).toEqual(["boiler"]);
    expect(filterSchaltungen({ query: "boiler", gruppe: "gewerbe" })).toEqual([]);
  });

  it("nurOffen blendet erkundete aus", () => {
    const offen = filterSchaltungen({ nurOffen: true }, { ausschaltung: "x" });
    expect(offen).toHaveLength(ALLE_SCHALTUNGEN.length - 1);
    expect(ids(offen)).not.toContain("ausschaltung");
  });
});

describe("gruppenFortschrittDb", () => {
  it("liest aus einer frischen DB alles auf 0 mit stabilen Gesamtzahlen", () => {
    const gf = gruppenFortschrittDb(createDefaultDB());
    expect(gf.map((g) => g.gruppe)).toEqual(["basis", "haus", "gewerbe"]);
    expect(gf.every((g) => g.erkundet === 0)).toBe(true);
    expect(gf.map((g) => g.gesamt)).toEqual([8, 11, 5]);
  });
});
