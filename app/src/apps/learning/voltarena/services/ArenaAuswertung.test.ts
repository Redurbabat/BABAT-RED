import { describe, it, expect } from "vitest";
import { arenaProModus, besterLauf, lieblingsModus, arenaGesamt } from "./ArenaAuswertung";
import type { ArenaLauf } from "./ArenaVerlauf";

/* 📊 Volt-Arena — Unit-Tests der reinen Auswertungs-Ableitungen.
 * Erwartungswerte per Hand aus der Logik in ArenaAuswertung.ts abgeleitet.
 * Nur ASCII-Anfuehrungszeichen. Verlauf ist juengster-zuerst (wie leseArenaVerlauf). */

function L(modus: ArenaLauf["modus"], punkte: number, richtig: number, falsch: number): ArenaLauf {
  return { modus, punkte, richtig, falsch, zeit: "2026-07-18T10:00:00.000Z" };
}

describe("arenaProModus", () => {
  it("liefert eine leere Liste fuer einen leeren Verlauf", () => {
    expect(arenaProModus([])).toEqual([]);
  });

  it("gruppiert je Modus und sortiert nach Anzahl Laeufe, dann Bestwert", () => {
    const laeufe = [
      L("blitz", 120, 8, 2), // juengster
      L("blitz", 80, 5, 3),
      L("runner", 300, 2, 1),
      L("boss", 4, 6, 1),
    ];
    expect(arenaProModus(laeufe)).toEqual([
      { modus: "blitz", laeufe: 2, bestPunkte: 120, richtig: 13, falsch: 5, quote: 72 }, // round(13/18*100)
      { modus: "runner", laeufe: 1, bestPunkte: 300, richtig: 2, falsch: 1, quote: 67 }, // round(2/3*100)
      { modus: "boss", laeufe: 1, bestPunkte: 4, richtig: 6, falsch: 1, quote: 86 },     // round(6/7*100)
    ]);
  });

  it("setzt quote auf null, wenn im Modus keine Fragen beantwortet wurden", () => {
    expect(arenaProModus([L("runner", 50, 0, 0)])).toEqual([
      { modus: "runner", laeufe: 1, bestPunkte: 50, richtig: 0, falsch: 0, quote: null },
    ]);
  });
});

describe("besterLauf", () => {
  it("gibt null zurueck fuer einen leeren Verlauf", () => {
    expect(besterLauf([])).toBeNull();
  });

  it("waehlt den punktbesten Lauf; bei Gleichstand den juengsten (ersten im Verlauf)", () => {
    const laeufe = [
      L("runner", 300, 2, 1), // juengster mit 300
      L("boss", 300, 6, 1),   // ebenfalls 300, aelter
      L("blitz", 120, 8, 2),
    ];
    const best = besterLauf(laeufe);
    expect(best?.modus).toBe("runner");
    expect(best?.punkte).toBe(300);
  });
});

describe("lieblingsModus", () => {
  it("gibt null zurueck fuer einen leeren Verlauf", () => {
    expect(lieblingsModus([])).toBeNull();
  });

  it("waehlt den meistgespielten Modus", () => {
    const laeufe = [L("blitz", 120, 8, 2), L("blitz", 80, 5, 3), L("runner", 300, 2, 1)];
    expect(lieblingsModus(laeufe)).toBe("blitz");
  });

  it("bei Gleichstand der Laeufe entscheidet die hoehere Gesamtpunktzahl", () => {
    const laeufe = [L("runner", 300, 2, 1), L("boss", 50, 6, 1)];
    expect(lieblingsModus(laeufe)).toBe("runner");
  });
});

describe("arenaGesamt", () => {
  it("liefert Nullen und quote null fuer einen leeren Verlauf", () => {
    expect(arenaGesamt([])).toEqual({ laeufe: 0, richtig: 0, falsch: 0, quote: null, bestPunkte: 0 });
  });

  it("summiert Laeufe, richtig/falsch, Bestwert und rundet die Quote", () => {
    const laeufe = [L("blitz", 120, 8, 2), L("runner", 300, 2, 1)];
    expect(arenaGesamt(laeufe)).toEqual({
      laeufe: 2,
      richtig: 10,
      falsch: 3,
      quote: 77, // round(10/13*100) = round(76.92)
      bestPunkte: 300,
    });
  });
});
