import { describe, it, expect, beforeEach } from "vitest";
import {
  QUOTE_SCHWELLE,
  leseAdaptivAn,
  setzeAdaptivAn,
  leseAdaptivStand,
  schreibeAdaptivStand,
  erfolgsQuote,
  adaptivEmpfehlung,
} from "./AdaptiveRateService";
import type { AdaptivStand } from "./AdaptiveRateService";
import { createDefaultDB } from "../../../../database/schema";
import type { DB } from "../../../../database/schema";
import { ros } from "../../../brain/wissen/services/WissenService";
import { iso } from "../../../../utils/date";

/* 📉 RED Lexis Adaptive Neue-Wörter-Rate — Unit-Tests.
 * localStorage-Zustand (An-Schalter + letzter Stand) über happy-dom, vor
 * jedem Test geleert. Ableitungen (erfolgsQuote/adaptivEmpfehlung) gegen eine
 * frische createDefaultDB() mit in-place gesetzter aktiver Sprache.
 *
 * Erwartete Werte / Konstanten aus dem Quellcode:
 *   - QUOTE_SCHWELLE = 0.6, FENSTER_TAGE = 7, MIN_BEWERTUNGEN = 10, MIN_ZIEL = 3.
 *   - erfolgsQuote: Fenster = letzte 7 Tage; < 10 Bewertungen → null;
 *     quote = clamp((bewertungen − fehlerImFenster) / bewertungen, 0..1).
 *   - adaptivEmpfehlung: empfohlen = max(3, round(tagesziel*0.6));
 *     senken = quote < 0.6 UND empfohlen < tagesziel.
 * Alle Bewertungen/Fehler liegen auf HEUTE → kein Tagesgrenzen-Rauschen.
 */

const STAND_KEY = "redOs.lexisAdaptivStand"; // aus dem Quellcode
const heute = () => iso(new Date());

function makeDb(
  verlauf: Record<string, number>,
  fehler: { wortId: string; datum: string }[] = [],
  tagesziel = 10,
  aktiv = "kurmanci",
): DB {
  const db = createDefaultDB();
  ros(db).lexis = {
    aktiv, tagesziel,
    sprachen: {
      [aktiv]: {
        code: aktiv, woerter: [], streak: 0, letzterLerntag: "", xp: 0,
        alphabetGelernt: [], lernVerlauf: verlauf, fehler,
      },
    },
  };
  return db;
}

const fehlerHeute = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ wortId: "w" + i, datum: heute() }));

beforeEach(() => localStorage.clear());

/* ============================================================ */
describe("Konstante", () => {
  it("QUOTE_SCHWELLE ist 0.6", () => {
    expect(QUOTE_SCHWELLE).toBe(0.6);
  });
});

/* ============================================================ */
describe("leseAdaptivAn / setzeAdaptivAn (localStorage)", () => {
  it("Standard ist AUS", () => {
    expect(leseAdaptivAn()).toBe(false);
  });

  it("Einschalten und Ausschalten wirken", () => {
    setzeAdaptivAn(true);
    expect(leseAdaptivAn()).toBe(true);
    setzeAdaptivAn(false);
    expect(leseAdaptivAn()).toBe(false);
  });
});

/* ============================================================ */
describe("leseAdaptivStand / schreibeAdaptivStand (localStorage)", () => {
  it("ohne Eintrag null", () => {
    expect(leseAdaptivStand()).toBeNull();
  });

  it("Roundtrip liefert das gespeicherte Objekt", () => {
    const stand: AdaptivStand = { datum: "2026-07-17", von: 10, auf: 6, quote: 0.42 };
    schreibeAdaptivStand(stand);
    expect(leseAdaptivStand()).toEqual(stand);
  });

  it("beschädigtes JSON ergibt null (kein Wurf)", () => {
    localStorage.setItem(STAND_KEY, "{kaputt");
    expect(leseAdaptivStand()).toBeNull();
  });
});

/* ============================================================ */
describe("erfolgsQuote", () => {
  it("ohne aktive Sprache (frische DB) → null", () => {
    expect(erfolgsQuote(createDefaultDB())).toBeNull();
  });

  it("zu wenige Bewertungen (< 10) → null", () => {
    const db = makeDb({ [heute()]: 5 });
    expect(erfolgsQuote(db)).toBeNull();
  });

  it("genau 10 Bewertungen, keine Fehler → Quote 1", () => {
    const db = makeDb({ [heute()]: 10 });
    const r = erfolgsQuote(db)!;
    expect(r.bewertungen).toBe(10);
    expect(r.fehler).toBe(0);
    expect(r.quote).toBe(1);
  });

  it("Fehler im Fenster senken die Quote", () => {
    const db = makeDb({ [heute()]: 20 }, fehlerHeute(4));
    const r = erfolgsQuote(db)!;
    expect(r.bewertungen).toBe(20);
    expect(r.fehler).toBe(4);
    expect(r.quote).toBeCloseTo(0.8, 10);
  });

  it("Fehler außerhalb des 7-Tage-Fensters zählen nicht", () => {
    const db = makeDb(
      { [heute()]: 10 },
      [{ wortId: "alt", datum: "2000-01-01" }],
    );
    const r = erfolgsQuote(db)!;
    expect(r.fehler).toBe(0);
    expect(r.quote).toBe(1);
  });
});

/* ============================================================ */
describe("adaptivEmpfehlung", () => {
  it("null bei zu wenig Daten", () => {
    expect(adaptivEmpfehlung(createDefaultDB())).toBeNull();
  });

  it("hohe Quote → nicht senken (empfohlen = round(tagesziel*0.6))", () => {
    const db = makeDb({ [heute()]: 10 }, [], 10);
    const e = adaptivEmpfehlung(db)!;
    expect(e.quote).toBe(1);
    expect(e.tagesziel).toBe(10);
    expect(e.empfohlen).toBe(6);
    expect(e.senken).toBe(false);
  });

  it("niedrige Quote unter Schwelle → senken (empfohlen < tagesziel)", () => {
    const db = makeDb({ [heute()]: 10 }, fehlerHeute(6), 10);
    const e = adaptivEmpfehlung(db)!;
    expect(e.quote).toBeCloseTo(0.4, 10);
    expect(e.empfohlen).toBe(6);
    expect(e.senken).toBe(true);
  });

  it("niedrige Quote, aber empfohlen nicht unter dem kleinen Tagesziel → nicht senken", () => {
    // tagesziel 3 → empfohlen = max(3, round(1.8)) = 3, also 3 < 3 = false
    const db = makeDb({ [heute()]: 10 }, fehlerHeute(6), 3);
    const e = adaptivEmpfehlung(db)!;
    expect(e.quote).toBeCloseTo(0.4, 10);
    expect(e.empfohlen).toBe(3);
    expect(e.senken).toBe(false);
  });
});
