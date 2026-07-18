import { describe, it, expect } from "vitest";
import {
  wortSchwierigkeit,
  analysiereThemen,
  themenScore,
  empfiehlThema,
} from "./ThemenEmpfehlungService";
import type { LexisWort } from "../../../../database/schema";

/* 🎯 RED LEXIS — ThemenEmpfehlungService Unit-Tests.
 *
 * Reine Funktionen, deshalb mit festem "heute" ("2026-06-15") getestet, damit
 * die Fälligkeits-Erwartungen unabhängig vom echten Tagesdatum stabil bleiben.
 * Erwartete Schwierigkeitswerte sind aus der Formel abgeleitet:
 *   geübt: score = clamp01((2.6-ef)/1.3)*55 + clamp01((5-wdh)/5)*35
 *          + (fällig ? 10 : 0), gerundet; drill hebt auf min. 75.
 *   nie geübt: 50 (bzw. 70 mit drill).
 */

const HEUTE = "2026-06-15";

function mkWort(id: string, over: Partial<LexisWort> = {}): LexisWort {
  return {
    id, wort: id, uebers: id + "-de", art: "substantiv", niveau: "A1",
    thema: "Alltag", bsp: "", bspUebers: "", favorit: false, notiz: "",
    quelle: "eigen", ...over,
  };
}

/* ============================================================ */
describe("wortSchwierigkeit (rein)", () => {
  it("nie geübte Wörter sind neutral (50), mit Drill-Flag 70", () => {
    expect(wortSchwierigkeit(mkWort("neu"), HEUTE)).toBe(50);
    expect(wortSchwierigkeit(mkWort("neu", { drill: true }), HEUTE)).toBe(70);
  });

  it("schwer + überfällig ergibt einen hohen Wert", () => {
    // efTeil=1*55=55, wdhTeil=0.8*35=28, +10 fällig = 93
    const w = mkWort("hart", { srsWdh: 1, srsEf: 1.3, srsFaellig: "2000-01-01" });
    expect(wortSchwierigkeit(w, HEUTE)).toBe(93);
  });

  it("leicht + gut gefestigt + nicht fällig ergibt 0", () => {
    // efTeil=0, wdhTeil=clamp01((5-8)/5)=0, nicht fällig = 0
    const w = mkWort("leicht", { srsWdh: 8, srsEf: 2.6, srsFaellig: "2999-12-31" });
    expect(wortSchwierigkeit(w, HEUTE)).toBe(0);
  });

  it("Drill-Flag hebt einen moderaten Wert auf mindestens 75", () => {
    // roher score ~18 (ef 2.5, wdh 3, nicht fällig) → Drill hebt auf 75
    const w = mkWort("drill", { srsWdh: 3, srsEf: 2.5, srsFaellig: "2999-12-31", drill: true });
    expect(wortSchwierigkeit(w, HEUTE)).toBe(75);
  });

  it("nimmt bei fehlendem EF den Standard 2.5 an", () => {
    // ef=2.5 → efTeil=(0.1/1.3)*55=4.2308; wdh 0 → 1*35=35; +10 fällig = 49.23 → 49
    const w = mkWort("x", { srsWdh: 0, srsFaellig: "2000-01-01" });
    expect(wortSchwierigkeit(w, HEUTE)).toBe(49);
  });
});

/* ============================================================ */
describe("analysiereThemen (rein, festes Datum)", () => {
  const woerter = [
    mkWort("a1", { thema: "Alltag" }),                                              // neu
    mkWort("a2", { thema: "Alltag", srsWdh: 1, srsEf: 1.3, srsFaellig: "2000-01-01" }), // geübt, fällig, schwer(93), nicht gemeistert
    mkWort("a3", { thema: "Alltag", srsWdh: 4, srsEf: 2.6, srsFaellig: "2999-12-31" }), // geübt, gemeistert, nicht fällig, leicht(7)
    mkWort("z1", { thema: "Zahlen" }),                                              // neu
  ];

  it("aggregiert je Thema Anzahl/Neu/Gemeistert/Fällig/Quote/Schwierigkeit", () => {
    const r = analysiereThemen(woerter, HEUTE);
    expect(r).toHaveLength(2);
    // nach Anzahl absteigend → Alltag zuerst
    expect(r[0]).toEqual({
      thema: "Alltag", anzahl: 3, neu: 1, gelernt: 2, gemeistert: 1,
      faellig: 1, quote: 33, schwierigkeit: 50, // Ø(93, 7) = 50
    });
    expect(r[1]).toEqual({
      thema: "Zahlen", anzahl: 1, neu: 1, gelernt: 0, gemeistert: 0,
      faellig: 0, quote: 0, schwierigkeit: 0,
    });
  });

  it("zählt neue Wörter NICHT als fällige Wiederholung", () => {
    const r = analysiereThemen([mkWort("n", { thema: "T" })], HEUTE);
    expect(r[0].faellig).toBe(0);
    expect(r[0].neu).toBe(1);
  });

  it("liefert für eine leere Wortliste ein leeres Array", () => {
    expect(analysiereThemen([], HEUTE)).toEqual([]);
  });
});

/* ============================================================ */
describe("themenScore (rein)", () => {
  it("gewichtet fällige Wiederholungen am stärksten", () => {
    const a = { thema: "A", anzahl: 3, neu: 1, gelernt: 2, gemeistert: 1, faellig: 1, quote: 33, schwierigkeit: 50 };
    // 1*10 + 1*2 + (3-1) = 14
    expect(themenScore(a)).toBe(14);
  });

  it("ist 0, wenn alles gemeistert und nichts fällig ist", () => {
    const a = { thema: "A", anzahl: 2, neu: 0, gelernt: 2, gemeistert: 2, faellig: 0, quote: 100, schwierigkeit: 5 };
    expect(themenScore(a)).toBe(0);
  });
});

/* ============================================================ */
describe("empfiehlThema (rein)", () => {
  it("wählt das Thema mit dem höchsten Handlungsbedarf und begründet fällig", () => {
    const woerter = [
      mkWort("a1", { thema: "Alltag" }),
      mkWort("a2", { thema: "Alltag", srsWdh: 1, srsEf: 1.3, srsFaellig: "2000-01-01" }),
      mkWort("a3", { thema: "Alltag", srsWdh: 4, srsEf: 2.6, srsFaellig: "2999-12-31" }),
      mkWort("z1", { thema: "Zahlen" }),
    ];
    const e = empfiehlThema(analysiereThemen(woerter, HEUTE));
    expect(e?.thema).toBe("Alltag");
    expect(e?.faellig).toBe(1);
    expect(e?.grund).toBe("1 Wiederholung fällig — hier festigst du am meisten.");
  });

  it("begründet mit neuen Wörtern, wenn keine Wiederholung fällig ist", () => {
    const e = empfiehlThema(analysiereThemen([
      mkWort("n1", { thema: "Reise" }),
      mkWort("n2", { thema: "Reise" }),
    ], HEUTE));
    expect(e?.thema).toBe("Reise");
    expect(e?.faellig).toBe(0);
    expect(e?.neu).toBe(2);
    expect(e?.grund).toBe("2 neue Wörter warten — ein guter Startpunkt.");
  });

  it("begründet mit der Meisterungsquote, wenn nichts fällig und nichts neu ist", () => {
    // geübt (wdh 1 → nicht gemeistert), nicht fällig, keine neuen → Rest-Branch
    const e = empfiehlThema(analysiereThemen([
      mkWort("g", { thema: "Farben", srsWdh: 1, srsEf: 2.5, srsFaellig: "2999-12-31" }),
    ], HEUTE));
    expect(e?.thema).toBe("Farben");
    expect(e?.faellig).toBe(0);
    expect(e?.neu).toBe(0);
    expect(e?.grund).toBe("Erst 0 % gemeistert — dranbleiben festigt den Wortschatz.");
  });

  it("gibt null zurück, wenn nichts ansteht (alles gemeistert, nichts fällig)", () => {
    const e = empfiehlThema(analysiereThemen([
      mkWort("m", { thema: "X", srsWdh: 5, srsEf: 2.5, srsFaellig: "2999-12-31" }),
    ], HEUTE));
    expect(e).toBeNull();
  });

  it("gibt null für eine leere Analyse zurück", () => {
    expect(empfiehlThema([])).toBeNull();
  });
});
