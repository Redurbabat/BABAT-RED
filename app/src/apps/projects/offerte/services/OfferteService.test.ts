import { describe, it, expect } from "vitest";
import {
  zeilensumme,
  zwischensumme,
  mwstBetrag,
  brutto,
  positionHinzu,
  positionEntferne,
  positionAendere,
  chf,
  type Position,
} from "./OfferteService";

function pos(over: Partial<Position> = {}): Position {
  return { id: "a", bezeichnung: "X", menge: 1, einzelpreis: 1, ...over };
}

describe("zeilensumme", () => {
  it("multipliziert Menge und Einzelpreis", () => {
    expect(zeilensumme(pos({ menge: 3, einzelpreis: 10 }))).toBe(30);
  });

  it("gibt 0 bei NaN-Menge", () => {
    expect(zeilensumme(pos({ menge: NaN, einzelpreis: 10 }))).toBe(0);
  });

  it("gibt 0 bei negativer Zeilensumme", () => {
    expect(zeilensumme(pos({ menge: -2, einzelpreis: 10 }))).toBe(0);
  });
});

describe("zwischensumme", () => {
  it("summiert zwei Positionen", () => {
    const liste = [
      pos({ id: "1", menge: 2, einzelpreis: 5 }),
      pos({ id: "2", menge: 3, einzelpreis: 10 }),
    ];
    expect(zwischensumme(liste)).toBe(40);
  });

  it("gibt 0 bei leerer Liste", () => {
    expect(zwischensumme([])).toBe(0);
  });
});

describe("mwstBetrag", () => {
  it("berechnet 8.1% von 100", () => {
    expect(mwstBetrag(100, 8.1)).toBeCloseTo(8.1, 10);
  });
});

describe("brutto", () => {
  it("addiert MwSt zum Netto", () => {
    expect(brutto(100, 8.1)).toBeCloseTo(108.1, 10);
  });
});

describe("positionHinzu", () => {
  it("fügt eine Position hinzu ohne das Original zu mutieren", () => {
    const start: Position[] = [];
    const neu = positionHinzu(start, { bezeichnung: "Arbeit", menge: 2, einzelpreis: 50 }, "p1");
    expect(neu).toHaveLength(1);
    expect(start).toHaveLength(0);
    expect(neu[0]).toMatchObject({ id: "p1", bezeichnung: "Arbeit", menge: 2, einzelpreis: 50 });
  });
});

describe("positionEntferne", () => {
  it("entfernt rein und lässt das Original unberührt", () => {
    const liste = [pos({ id: "1" }), pos({ id: "2" })];
    const neu = positionEntferne(liste, "1");
    expect(neu).toHaveLength(1);
    expect(neu[0].id).toBe("2");
    expect(liste).toHaveLength(2);
  });

  it("gibt unveränderte Länge bei unbekannter Id", () => {
    const liste = [pos({ id: "1" })];
    expect(positionEntferne(liste, "999")).toHaveLength(1);
  });
});

describe("positionAendere", () => {
  it("ändert nur die passende Position", () => {
    const liste = [pos({ id: "1", menge: 1 }), pos({ id: "2", menge: 1 })];
    const neu = positionAendere(liste, "2", { menge: 5 });
    expect(neu[0].menge).toBe(1);
    expect(neu[1].menge).toBe(5);
    expect(liste[1].menge).toBe(1);
  });
});

describe("chf", () => {
  it("formatiert mit zwei Nachkommastellen", () => {
    expect(chf(1234.5)).toMatch(/1.234.50/);
  });

  it("behandelt NaN als 0", () => {
    expect(chf(NaN)).toMatch(/0.00/);
  });
});

import { alsText } from "./OfferteService";
describe("alsText", () => {
  it("formatiert Titel, Kunde, Positionen und Summen", () => {
    const t = alsText({ kunde: "Muster AG", titel: "Küche", satz: 8.1, positionen: [{ id: "p", bezeichnung: "Arbeit", menge: 2, einzelpreis: 100 }] });
    expect(t).toContain("Offerte: Küche");
    expect(t).toContain("Kunde: Muster AG");
    expect(t).toContain("Arbeit: 2 × CHF 100.00 = CHF 200.00");
    expect(t).toContain("Total: CHF 216.20");
  });
  it("kommt ohne Titel/Kunde/Positionen klar", () => {
    const t = alsText({ kunde: "", titel: "", satz: 8.1, positionen: [] });
    expect(t).toContain("Offerte");
    expect(t).toContain("(keine Positionen)");
    expect(t).not.toContain("Kunde:");
  });
});
