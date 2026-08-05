import { describe, it, expect } from "vitest";
import type { LexisSprache, LexisWort } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { wochenBericht, naechsteWiederholung } from "./sprachreportHelfer";

/* Unit-Tests fuer die abgeleiteten Sprachreport-Kennzahlen. */

const TAG = 86400000;
// Fixes "heute": Mittwoch, 15. Juli 2026 (deterministisch fuer Wochentags-Mapping).
const FIX = new Date(2026, 6, 15, 12, 0, 0);
// Tages-Schluessel fuer `off` Tage vor FIX (gleiche iso()-Basis wie der Helfer).
const key = (off: number): string => iso(new Date(FIX.getTime() - off * TAG));

function sprMit(verlauf: Record<string, number>): LexisSprache {
  return { code: "kurmanci", woerter: [], streak: 0, letzterLerntag: "", xp: 0, alphabetGelernt: [], lernVerlauf: verlauf };
}

function mkWort(id: string, srsFaellig?: string): LexisWort {
  return {
    id, wort: id, uebers: id, art: "substantiv", niveau: "A1", thema: "Test",
    bsp: "", bspUebers: "", favorit: false, notiz: "", quelle: "eigen",
    ...(srsFaellig ? { srsFaellig } : {}),
  };
}

/* ============================================================ */
describe("wochenBericht", () => {
  it("undefinierte Sprache: 7 Nulltage, Richtung gleich, kein bester Tag", () => {
    const b = wochenBericht(undefined, FIX);
    expect(b.tage).toHaveLength(7);
    expect(b.tage.every((t) => t.anzahl === 0)).toBe(true);
    expect(b.dieseWoche).toBe(0);
    expect(b.vorwoche).toBe(0);
    expect(b.differenz).toBe(0);
    expect(b.richtung).toBe("gleich");
    expect(b.aktiveTage).toBe(0);
    expect(b.besterTag).toBeNull();
    expect(b.maxTag).toBe(0);
    // heute steht am Ende und ist korrekt markiert
    expect(b.tage[6]).toEqual({ datum: "2026-07-15", kurz: "Mi", anzahl: 0, istHeute: true });
    expect(b.tage[0].istHeute).toBe(false);
  });

  it("summiert die Woche, ordnet alt->heute und findet den staerksten Tag", () => {
    // diese Woche: heute(0)=3, Mo(2)=5, So(3)=2, Do(6)=1  -> Summe 11
    // Vorwoche: Mi(7)=4, Sa(10)=2 -> Summe 6 ; ausserhalb: 40 Tage her = 99 (ignoriert)
    const b = wochenBericht(sprMit({
      [key(0)]: 3, [key(2)]: 5, [key(3)]: 2, [key(6)]: 1,
      [key(7)]: 4, [key(10)]: 2, [key(40)]: 99,
    }), FIX);
    expect(b.tage).toHaveLength(7);
    expect(b.tage[0]).toEqual({ datum: "2026-07-09", kurz: "Do", anzahl: 1, istHeute: false });
    expect(b.tage[3]).toEqual({ datum: "2026-07-12", kurz: "So", anzahl: 2, istHeute: false });
    expect(b.tage[4]).toEqual({ datum: "2026-07-13", kurz: "Mo", anzahl: 5, istHeute: false });
    expect(b.tage[6]).toEqual({ datum: "2026-07-15", kurz: "Mi", anzahl: 3, istHeute: true });
    expect(b.dieseWoche).toBe(11);
    expect(b.vorwoche).toBe(6);
    expect(b.differenz).toBe(5);
    expect(b.richtung).toBe("hoch");
    expect(b.aktiveTage).toBe(4);
    expect(b.besterTag).toEqual({ datum: "2026-07-13", kurz: "Mo", anzahl: 5, istHeute: false });
    expect(b.maxTag).toBe(5);
  });

  it("Richtung runter, wenn die Vorwoche staerker war", () => {
    const b = wochenBericht(sprMit({ [key(1)]: 2, [key(8)]: 9 }), FIX);
    expect(b.dieseWoche).toBe(2);
    expect(b.vorwoche).toBe(9);
    expect(b.differenz).toBe(-7);
    expect(b.richtung).toBe("runter");
  });

  it("bei Gleichstand der Tages-Anzahl gewinnt der fruehere Tag als bester Tag", () => {
    // Mo(2)=4 und Mi/heute(0)=4 -> frueherer (Mo) ist bester Tag
    const b = wochenBericht(sprMit({ [key(0)]: 4, [key(2)]: 4 }), FIX);
    expect(b.maxTag).toBe(4);
    expect(b.besterTag?.datum).toBe("2026-07-13");
    expect(b.besterTag?.kurz).toBe("Mo");
    expect(b.richtung).toBe("hoch"); // dieseWoche 8 vs Vorwoche 0
  });
});

/* ============================================================ */
describe("naechsteWiederholung", () => {
  it("null, wenn keine zukuenftige Faelligkeit vorliegt", () => {
    // heute faellig, ueberfaellig und nie geuebt zaehlen nicht als "naechste"
    const woerter = [mkWort("a", "2026-07-15"), mkWort("b", "2026-07-10"), mkWort("c")];
    expect(naechsteWiederholung(woerter, FIX)).toBeNull();
    expect(naechsteWiederholung([], FIX)).toBeNull();
  });

  it("findet die fruehste Zukunfts-Faelligkeit und zaehlt die Woerter dieses Tages", () => {
    const woerter = [
      mkWort("a", "2026-07-15"), // heute -> ignoriert
      mkWort("b", "2026-07-18"),
      mkWort("c", "2026-07-18"),
      mkWort("d", "2026-07-20"),
      mkWort("e"),               // nie geuebt -> ignoriert
    ];
    expect(naechsteWiederholung(woerter, FIX)).toEqual({ datum: "2026-07-18", anzahl: 2, inTagen: 3 });
  });

  it("inTagen ist 1 fuer die morgige Faelligkeit", () => {
    const r = naechsteWiederholung([mkWort("a", "2026-07-16")], FIX);
    expect(r).toEqual({ datum: "2026-07-16", anzahl: 1, inTagen: 1 });
  });
});
