import { describe, it, expect } from "vitest";
import {
  neuesSpiel,
  istBust,
  wirf,
  gewinner,
  checkoutMoeglich,
} from "./DartService";

describe("neuesSpiel", () => {
  it("setzt rest = start für beide Spieler", () => {
    const spiel = neuesSpiel(501, "A", "B");
    expect(spiel.rest1).toBe(501);
    expect(spiel.rest2).toBe(501);
    expect(spiel.p1).toBe("A");
    expect(spiel.p2).toBe("B");
    expect(spiel.historie).toEqual([]);
  });

  it("funktioniert auch mit 301", () => {
    const spiel = neuesSpiel(301, "Anna", "Ben");
    expect(spiel.start).toBe(301);
    expect(spiel.rest1).toBe(301);
    expect(spiel.rest2).toBe(301);
  });
});

describe("istBust", () => {
  it("true bei Überwerfen (rest-punkte < 0)", () => {
    expect(istBust(50, 60)).toBe(true);
  });

  it("true wenn Rest 1 übrig bliebe (nicht auscheckbar)", () => {
    expect(istBust(50, 49)).toBe(true);
  });

  it("false bei genau ausgecheckt", () => {
    expect(istBust(50, 50)).toBe(false);
  });

  it("false bei normalem gültigem Wurf", () => {
    expect(istBust(501, 60)).toBe(false);
  });

  it("true bei negativen Punkten", () => {
    expect(istBust(100, -5)).toBe(true);
  });

  it("true bei NaN-Punkten", () => {
    expect(istBust(100, Number.NaN)).toBe(true);
  });
});

describe("wirf", () => {
  it("zieht gültige Punkte vom Rest ab und ergänzt Historie", () => {
    const spiel = wirf(neuesSpiel(501, "A", "B"), 1, 60);
    expect(spiel.rest1).toBe(441);
    expect(spiel.rest2).toBe(501);
    expect(spiel.historie).toEqual([{ spieler: 1, punkte: 60 }]);
  });

  it("lässt bei Bust den Rest unverändert, Historie-Eintrag mit 0", () => {
    const start = neuesSpiel(50, "A", "B");
    const spiel = wirf(start, 1, 60);
    expect(spiel.rest1).toBe(50);
    expect(spiel.historie).toEqual([{ spieler: 1, punkte: 0 }]);
  });

  it("behandelt Spieler 2 korrekt", () => {
    const spiel = wirf(neuesSpiel(301, "A", "B"), 2, 40);
    expect(spiel.rest2).toBe(261);
    expect(spiel.rest1).toBe(301);
  });

  it("mutiert das Eingabespiel nicht", () => {
    const start = neuesSpiel(501, "A", "B");
    wirf(start, 1, 60);
    expect(start.rest1).toBe(501);
    expect(start.historie).toEqual([]);
  });
});

describe("gewinner", () => {
  it("liefert Spielername bei Rest genau 0", () => {
    let spiel = neuesSpiel(60, "Anna", "Ben");
    spiel = wirf(spiel, 1, 60);
    expect(gewinner(spiel)).toBe("Anna");
  });

  it("liefert null solange niemand bei 0 ist", () => {
    const spiel = wirf(neuesSpiel(501, "A", "B"), 1, 60);
    expect(gewinner(spiel)).toBeNull();
  });

  it("liefert Spieler 2 bei dessen Rest 0", () => {
    let spiel = neuesSpiel(40, "A", "B");
    spiel = wirf(spiel, 2, 40);
    expect(gewinner(spiel)).toBe("B");
  });
});

describe("checkoutMoeglich", () => {
  it("true bei 170 (höchster Checkout)", () => {
    expect(checkoutMoeglich(170)).toBe(true);
  });

  it("false bei 169 (No-Checkout)", () => {
    expect(checkoutMoeglich(169)).toBe(false);
  });

  it("false bei bekannten No-Checkouts", () => {
    expect(checkoutMoeglich(168)).toBe(false);
    expect(checkoutMoeglich(166)).toBe(false);
    expect(checkoutMoeglich(159)).toBe(false);
  });

  it("false ausserhalb 2..170", () => {
    expect(checkoutMoeglich(1)).toBe(false);
    expect(checkoutMoeglich(171)).toBe(false);
  });

  it("true bei normalem Rest", () => {
    expect(checkoutMoeglich(40)).toBe(true);
    expect(checkoutMoeglich(2)).toBe(true);
  });
});
