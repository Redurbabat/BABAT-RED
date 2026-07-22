import { describe, it, expect } from "vitest";
import {
  summe,
  fuehrend,
  gewinner,
  rundeHinzu,
  letzteEntferne,
  neuesSpiel,
  type JassSpiel,
} from "./JassService";

describe("JassService", () => {
  it("summiert die Punkte eines Teams", () => {
    const runden = [
      { t1: 100, t2: 57 },
      { t1: 20, t2: 30 },
    ];
    expect(summe(runden, 1)).toBe(120);
    expect(summe(runden, 2)).toBe(87);
  });

  it("summe einer leeren Rundenliste ist 0", () => {
    expect(summe([], 1)).toBe(0);
  });

  it("fuehrend liefert 0 bei gleicher Punktzahl", () => {
    const spiel = neuesSpiel("A", "B", 1000);
    const mit = rundeHinzu(spiel, 50, 50);
    expect(fuehrend(mit)).toBe(0);
  });

  it("fuehrend erkennt das fuehrende Team", () => {
    const spiel = rundeHinzu(neuesSpiel("A", "B", 1000), 80, 20);
    expect(fuehrend(spiel)).toBe(1);
    const spiel2 = rundeHinzu(neuesSpiel("A", "B", 1000), 10, 90);
    expect(fuehrend(spiel2)).toBe(2);
  });

  it("gewinner nennt das Team, das das Ziel erreicht", () => {
    const spiel: JassSpiel = {
      team1: "Wir",
      team2: "Ihr",
      ziel: 100,
      runden: [{ t1: 120, t2: 30 }],
    };
    expect(gewinner(spiel)).toBe("Wir");
  });

  it("gewinner ist null, solange niemand das Ziel erreicht", () => {
    const spiel = rundeHinzu(neuesSpiel("Wir", "Ihr", 1000), 100, 200);
    expect(gewinner(spiel)).toBeNull();
  });

  it("gewinner bei beiderseits erreicht nimmt das Team mit mehr Punkten", () => {
    const spiel: JassSpiel = {
      team1: "Wir",
      team2: "Ihr",
      ziel: 100,
      runden: [{ t1: 150, t2: 110 }],
    };
    expect(gewinner(spiel)).toBe("Wir");
  });

  it("rundeHinzu setzt NaN auf 0", () => {
    const spiel = rundeHinzu(neuesSpiel("A", "B", 1000), Number.NaN, 40);
    expect(spiel.runden[0].t1).toBe(0);
    expect(spiel.runden[0].t2).toBe(40);
  });

  it("rundeHinzu setzt negative Werte auf 0", () => {
    const spiel = rundeHinzu(neuesSpiel("A", "B", 1000), -20, 40);
    expect(spiel.runden[0].t1).toBe(0);
  });

  it("letzteEntferne reduziert die Rundenzahl", () => {
    let spiel = neuesSpiel("A", "B", 1000);
    spiel = rundeHinzu(spiel, 10, 20);
    spiel = rundeHinzu(spiel, 30, 40);
    expect(spiel.runden).toHaveLength(2);
    const reduziert = letzteEntferne(spiel);
    expect(reduziert.runden).toHaveLength(1);
    expect(reduziert.runden[0]).toEqual({ t1: 10, t2: 20 });
  });

  it("letzteEntferne bei leerem Spiel bleibt leer", () => {
    const spiel = neuesSpiel("A", "B", 1000);
    expect(letzteEntferne(spiel).runden).toHaveLength(0);
  });

  it("neuesSpiel nutzt Defaults bei leeren Namen und ungueltigem Ziel", () => {
    const spiel = neuesSpiel("", "", 0);
    expect(spiel.team1).toBe("Wir");
    expect(spiel.team2).toBe("Ihr");
    expect(spiel.ziel).toBe(1000);
    expect(spiel.runden).toEqual([]);
  });

  it("rundeHinzu mutiert das Original nicht", () => {
    const spiel = neuesSpiel("A", "B", 1000);
    rundeHinzu(spiel, 10, 20);
    expect(spiel.runden).toHaveLength(0);
  });
});
