import { describe, it, expect, beforeEach } from "vitest";
import {
  haertefallListe,
  haertefallUebersicht,
  toggleDrill,
  HAERTEFALL_SCHWELLE,
} from "./HaertefallService";
import { lex } from "./LexisService";
import { createDefaultDB } from "../../../../database/schema";
import type { DB, LexisWort } from "../../../../database/schema";
import { ros } from "../../../brain/wissen/services/WissenService";

/* 🔥 RED LEXIS — HaertefallService Unit-Tests.
 *
 * Reine Funktionen mit festem "heute" ("2026-06-15"), damit die
 * Fälligkeits-Erwartungen stabil bleiben. Die Score-Erwartungen stammen aus
 * wortSchwierigkeit (ThemenEmpfehlungService):
 *   geübt: round( clamp01((2.6-ef)/1.3)*55 + clamp01((5-wdh)/5)*35 + (fällig?10:0) )
 *   nie geübt: 50 (bzw. 70 mit drill).
 * Belegte Score-Werte der Testwörter:
 *   a: wdh 1, ef 1.3, fällig   -> 55 + 28 + 10 = 93
 *   b: wdh 0, ef 1.5, n.fällig -> 46.54 + 35    = 82 (gerundet)
 *   c: nie geübt, drill        -> 70
 *   d: wdh 8, ef 2.6, n.fällig -> 0
 *   e: nie geübt               -> 50
 */

const HEUTE = "2026-06-15";

function mkWort(id: string, over: Partial<LexisWort> = {}): LexisWort {
  return {
    id, wort: id, uebers: id + "-de", art: "substantiv", niveau: "A1",
    thema: "Alltag", bsp: "", bspUebers: "", favorit: false, notiz: "",
    quelle: "eigen", ...over,
  };
}

const WOERTER = [
  mkWort("a", { srsWdh: 1, srsEf: 1.3, srsFaellig: "2000-01-01" }), // 93
  mkWort("b", { srsWdh: 0, srsEf: 1.5, srsFaellig: "2999-12-31" }), // 82
  mkWort("c", { drill: true }),                                     // 70
  mkWort("d", { srsWdh: 8, srsEf: 2.6, srsFaellig: "2999-12-31" }), // 0
  mkWort("e"),                                                      // 50
];

/* ============================================================ */
describe("haertefallListe (rein, festes Datum)", () => {
  it("nimmt nur Wörter ab der Schwelle und sortiert nach Score absteigend", () => {
    const r = haertefallListe(WOERTER, HEUTE);
    expect(r.map((x) => x.wort.id)).toEqual(["a", "b", "c"]);
    expect(r.map((x) => x.score)).toEqual([93, 82, 70]);
  });

  it("die Schwelle liegt bei 60 und lässt neutrale (50) sowie leichte (0) draußen", () => {
    expect(HAERTEFALL_SCHWELLE).toBe(60);
    const ids = haertefallListe(WOERTER, HEUTE).map((x) => x.wort.id);
    expect(ids).not.toContain("d"); // 0
    expect(ids).not.toContain("e"); // 50
  });

  it("respektiert eine höhere minScore-Schwelle", () => {
    const r = haertefallListe(WOERTER, HEUTE, { minScore: 80 });
    expect(r.map((x) => x.wort.id)).toEqual(["a", "b"]);
  });

  it("respektiert das Maximum", () => {
    expect(haertefallListe(WOERTER, HEUTE, { max: 2 }).map((x) => x.wort.id)).toEqual(["a", "b"]);
  });

  it("sortiert bei gleichem Score alphabetisch nach Wort", () => {
    const r = haertefallListe([
      mkWort("z", { wort: "zebra", drill: true }), // 70
      mkWort("a2", { wort: "apfel", drill: true }), // 70
    ], HEUTE);
    expect(r.map((x) => x.wort.wort)).toEqual(["apfel", "zebra"]);
  });

  it("liefert für eine leere Liste ein leeres Array", () => {
    expect(haertefallListe([], HEUTE)).toEqual([]);
  });
});

/* ============================================================ */
describe("haertefallUebersicht (rein, festes Datum)", () => {
  it("zählt Gesamt/Sehr-hart/Markiert und mittelt den Score", () => {
    // gesamt: a,b,c = 3; sehrHart (>=75): a,b = 2; markiert (drill): c = 1;
    // schnitt: round((93+82+70)/3) = round(81.67) = 82
    expect(haertefallUebersicht(WOERTER, HEUTE)).toEqual({
      gesamt: 3, sehrHart: 2, markiert: 1, schnitt: 82,
    });
  });

  it("liefert für eine leere Liste lauter Nullen", () => {
    expect(haertefallUebersicht([], HEUTE)).toEqual({
      gesamt: 0, sehrHart: 0, markiert: 0, schnitt: 0,
    });
  });
});

/* ============================================================ */
function makeDb(woerter: LexisWort[] = [], code = "kurmanci"): DB {
  const db = createDefaultDB();
  ros(db).lexis = {
    aktiv: code, tagesziel: 10,
    sprachen: { [code]: { code, woerter, streak: 0, letzterLerntag: "", xp: 0, alphabetGelernt: [] } },
  };
  return db;
}

beforeEach(() => localStorage.clear());

describe("toggleDrill (Mutator gegen createDefaultDB)", () => {
  it("kippt das drill-Flag hin und her", () => {
    const woerter = [mkWort("w1")];
    const db = makeDb(woerter);
    expect(woerter[0].drill).toBeUndefined();
    toggleDrill("w1")(db);
    expect(woerter[0].drill).toBe(true);
    toggleDrill("w1")(db);
    expect(woerter[0].drill).toBe(false);
  });

  it("ist bei unbekannter Wort-id ein No-Op (wirft nicht)", () => {
    const db = makeDb([mkWort("w1")]);
    expect(() => toggleDrill("gibts-nicht")(db)).not.toThrow();
    expect(lex(db).sprachen["kurmanci"].woerter[0].drill).toBeUndefined();
  });
});
