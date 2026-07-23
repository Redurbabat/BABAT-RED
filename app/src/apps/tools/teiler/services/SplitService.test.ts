import { describe, expect, it } from "vitest";
import { berechneSalden, settleUp, zusammenfassung, type Person, type Ausgabe } from "./SplitService";

const P: Person[] = [{ id: "a", name: "Anna" }, { id: "b", name: "Ben" }, { id: "c", name: "Cem" }];

describe("SplitService", () => {
  it("gleiche Aufteilung: einer zahlt 90 für drei", () => {
    const aus: Ausgabe[] = [{ id: "1", titel: "Pizza", betrag: 90, zahlerId: "a", beteiligte: [] }];
    const s = berechneSalden(P, aus);
    expect(s.find((x) => x.name === "Anna")!.saldo).toBe(60);   // 90 bezahlt − 30 Anteil
    expect(s.find((x) => x.name === "Ben")!.saldo).toBe(-30);
    expect(s.find((x) => x.name === "Cem")!.saldo).toBe(-30);
  });

  it("Restrappen werden verteilt (100/3)", () => {
    const aus: Ausgabe[] = [{ id: "1", titel: "Taxi", betrag: 100, zahlerId: "a", beteiligte: [] }];
    const s = berechneSalden(P, aus);
    const summeAnteile = s.reduce((acc, x) => acc + x.anteil, 0);
    expect(summeAnteile).toBeCloseTo(100, 5); // kein Rappen verloren
    expect(s.map((x) => x.anteil).sort()).toEqual([33.33, 33.33, 33.34]);
  });

  it("nur bestimmte Beteiligte", () => {
    const aus: Ausgabe[] = [{ id: "1", titel: "Kino", betrag: 40, zahlerId: "a", beteiligte: ["a", "b"] }];
    const s = berechneSalden(P, aus);
    expect(s.find((x) => x.name === "Cem")!.anteil).toBe(0); // nicht beteiligt
    expect(s.find((x) => x.name === "Ben")!.saldo).toBe(-20);
  });

  it("settleUp: minimale Zahlungen, Salden gehen auf 0", () => {
    const aus: Ausgabe[] = [{ id: "1", titel: "Pizza", betrag: 90, zahlerId: "a", beteiligte: [] }];
    const z = settleUp(berechneSalden(P, aus));
    expect(z.length).toBe(2); // Ben→Anna, Cem→Anna
    expect(z.every((x) => x.an === "Anna")).toBe(true);
    expect(z.reduce((acc, x) => acc + x.betrag, 0)).toBe(60);
  });

  it("settleUp mehrere Zahler → wenige Transaktionen", () => {
    const aus: Ausgabe[] = [
      { id: "1", titel: "A zahlt", betrag: 60, zahlerId: "a", beteiligte: [] }, // je 20
      { id: "2", titel: "B zahlt", betrag: 30, zahlerId: "b", beteiligte: [] }, // je 10
    ];
    const s = berechneSalden(P, aus);
    // Anna +40, Ben 0, Cem −30 ... plus zweite: Anna 60−30=+30? rechnen wir per Test-Invariante
    const z = settleUp(s);
    // Alle Zahlungen zusammen decken die Schuld von Cem (−30)
    expect(z.reduce((acc, x) => acc + x.betrag, 0)).toBeCloseTo(30, 5);
    expect(z.every((x) => x.von === "Cem")).toBe(true);
  });

  it("zusammenfassung: Gesamt und Pro-Kopf", () => {
    const aus: Ausgabe[] = [{ id: "1", titel: "x", betrag: 90, zahlerId: "a", beteiligte: [] }];
    expect(zusammenfassung(P, aus)).toEqual({ gesamt: 90, proKopf: 30 });
  });
});
