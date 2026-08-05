import { describe, it, expect } from "vitest";
import { arenaRang, spielFazit, erfolge, RANG_STUFEN } from "./ArenaAuswertung";
import type { ArenaStand } from "./ArenaService";

describe("arenaRang", () => {
  it("frischer Stand (Welle 0) ist Neuling, naechster Rang Lehrling bei Welle 1", () => {
    const r = arenaRang(0);
    expect(r.stufe).toBe(0);
    expect(r.titel).toBe("Neuling");
    expect(r.emoji).toBe("🌱");
    expect(r.aktuelleWelle).toBe(0);
    expect(r.naechsterTitel).toBe("Lehrling");
    expect(r.naechsteWelle).toBe(1);
    expect(r.fortschritt).toBe(0);
  });

  it("genau auf einer Schwelle: Welle 5 ist Veteran mit Fortschritt 0 zum naechsten", () => {
    const r = arenaRang(5);
    expect(r.titel).toBe("Veteran");
    expect(r.stufe).toBe(3);
    expect(r.naechsterTitel).toBe("Meister");
    expect(r.naechsteWelle).toBe(8);
    expect(r.fortschritt).toBe(0);
  });

  it("zwischen Schwellen: Welle 6 ist Veteran mit Fortschritt (6-5)/(8-5)=1/3", () => {
    const r = arenaRang(6);
    expect(r.titel).toBe("Veteran");
    expect(r.fortschritt).toBeCloseTo(1 / 3, 6);
  });

  it("hoechster Rang: Welle 18+ ist Legende ohne naechsten Rang, Fortschritt 1", () => {
    const r = arenaRang(25);
    expect(r.titel).toBe("Legende");
    expect(r.stufe).toBe(6);
    expect(r.naechsterTitel).toBeNull();
    expect(r.naechsteWelle).toBeNull();
    expect(r.fortschritt).toBe(1);
  });

  it("negative/ungueltige Eingabe faellt auf Neuling zurueck", () => {
    expect(arenaRang(-3).titel).toBe("Neuling");
    expect(arenaRang(NaN).titel).toBe("Neuling");
  });

  it("RANG_STUFEN sind streng aufsteigend nach Welle", () => {
    for (let i = 1; i < RANG_STUFEN.length; i++) {
      expect(RANG_STUFEN[i].welle).toBeGreaterThan(RANG_STUFEN[i - 1].welle);
    }
  });
});

describe("spielFazit", () => {
  it("neuer Rekord: Score 120 > alter Highscore 100, Welle 5 => 3 Sterne", () => {
    const f = spielFazit(120, 5, 100);
    expect(f.rekord).toBe(true);
    expect(f.sterne).toBe(3);
    expect(f.note).toBe("Neuer Highscore!");
    expect(f.tipp).toBe("Nimm Bosse zuerst ins Visier — sie geben 60 Punkte statt 10.");
  });

  it("kein Rekord, sehr fruehe Welle 1 => 1 Stern, Bewegungs-Tipp", () => {
    const f = spielFazit(50, 1, 100);
    expect(f.rekord).toBe(false);
    expect(f.sterne).toBe(1);
    expect(f.note).toBe("Weiter üben!");
    expect(f.tipp).toBe("Bleib in Bewegung — stehende Ziele werden schnell umzingelt.");
  });

  it("hohe Welle 10 => 4 Sterne und Wissens-Tor-Tipp", () => {
    const f = spielFazit(900, 10, 300);
    expect(f.rekord).toBe(true);
    expect(f.sterne).toBe(4);
    expect(f.tipp).toBe("Beantworte die Wissens-Tore richtig: das heilt voll und verstärkt deine Schüsse.");
  });

  it("gleicher Score wie Highscore ist KEIN Rekord (echt groesser noetig)", () => {
    const f = spielFazit(100, 6, 100);
    expect(f.rekord).toBe(false);
    expect(f.note).toBe("Solide gespielt.");
  });

  it("Welle 12+ ergibt 5 Sterne", () => {
    expect(spielFazit(2000, 12, 0).sterne).toBe(5);
    expect(spielFazit(2000, 20, 0).sterne).toBe(5);
  });
});

describe("erfolge", () => {
  const leer: ArenaStand = { highscore: 0, letzterScore: 0, gespielt: 0, besteWelle: 0 };

  it("leerer Stand: sechs Abzeichen, keines erreicht", () => {
    const e = erfolge(leer);
    expect(e).toHaveLength(6);
    expect(e.every((x) => !x.erreicht)).toBe(true);
  });

  it("Highscore 120, 1 Runde, beste Welle 5: genau drei Abzeichen erreicht", () => {
    const stand: ArenaStand = { highscore: 120, letzterScore: 120, gespielt: 1, besteWelle: 5 };
    const erreicht = erfolge(stand).filter((x) => x.erreicht).map((x) => x.text);
    expect(erreicht).toEqual([
      "Erste Runde gespielt",
      "100 Punkte erreicht",
      "Welle 5 überstanden",
    ]);
  });

  it("Profi-Stand: alle sechs Abzeichen erreicht", () => {
    const stand: ArenaStand = { highscore: 600, letzterScore: 600, gespielt: 10, besteWelle: 10 };
    expect(erfolge(stand).every((x) => x.erreicht)).toBe(true);
  });
});
