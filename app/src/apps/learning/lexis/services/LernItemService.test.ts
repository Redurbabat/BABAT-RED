import { describe, expect, it } from "vitest";
import { createDefaultDB, type DB } from "../../../../database/schema";
import { lexSprache } from "./LexisService";
import {
  MAX_VERSUCHE, SM2_SCHEDULER, faelligeItems, itemFuerInPlace, lernItemId,
  leseLernItems, leseVersuche, skillStaerken, verbucheItemAntwort,
} from "./LernItemService";
import { iso } from "../../../../utils/date";

/* P1-Lernmodell: Legacy-Saat, führende SM-2-Engine, gekapptes Versuchs-Log. */

function dbMitWort(patch?: Partial<{ srsFaellig: string; srsIntervall: number; srsEf: number; srsWdh: number }>): DB {
  const d = createDefaultDB();
  lexSprache(d).woerter.push({
    id: "w1", wort: "avahî", uebers: "Gebäude", art: "substantiv", niveau: "A1",
    thema: "zuhause", bsp: "", bspUebers: "", favorit: false, notiz: "", quelle: "eigen", ...patch,
  });
  return d;
}

describe("LernItemService (P1)", () => {
  it("sät ein Item aus den Legacy-srs*-Feldern (halbes Intervall, legacyMixed)", () => {
    const d = dbMitWort({ srsFaellig: "2026-08-01", srsIntervall: 10, srsEf: 2.3, srsWdh: 5 });
    const item = itemFuerInPlace(d, "w1", "recall", "basis-ziel");
    expect(item.legacyMixed).toBe(true);
    expect(item.srsIntervall).toBe(5); // halbiert
    expect(item.srsWdh).toBe(2); // gekappt
    expect(item.srsFaellig).toBe("2026-08-01");
    // Wort-Felder bleiben unangetastet (verlustfrei!)
    const w = lexSprache(d).woerter[0];
    expect(w.srsIntervall).toBe(10);
    expect(w.srsWdh).toBe(5);
  });

  it("neues Wort ohne Legacy-Zustand → frisches Item ohne legacyMixed", () => {
    const d = dbMitWort();
    const item = itemFuerInPlace(d, "w1", "listening", "nur-ziel");
    expect(item.legacyMixed).toBeUndefined();
    expect(item.srsWdh).toBeUndefined();
  });

  it("verbucheItemAntwort: getrennte Zustände je Fertigkeit + Versuchs-Log", () => {
    const d = dbMitWort();
    verbucheItemAntwort("w1", "recognition", "ziel-basis", 3, "training")(d);
    verbucheItemAntwort("w1", "recall", "basis-ziel", 0, "training")(d);
    const items = leseLernItems(d);
    expect(items).toHaveLength(2);
    const erkennen = items.find((i) => i.id === lernItemId("w1", "recognition", "ziel-basis"))!;
    const abrufen = items.find((i) => i.id === lernItemId("w1", "recall", "basis-ziel"))!;
    expect(erkennen.srsWdh).toBe(1);            // richtig → Intervall wächst
    expect(erkennen.legacyMixed).toBe(false);
    expect(abrufen.srsWdh).toBe(0);             // falsch → heute nochmal
    expect(abrufen.srsFaellig).toBe(iso(new Date()));
    const versuche = leseVersuche(d);
    expect(versuche).toHaveLength(2);
    expect(versuche[0].korrekt).toBe(true);
    expect(versuche[1].korrekt).toBe(false);
  });

  it("Versuchs-Log ist hart gekappt (localStorage-Schutz)", () => {
    const d = dbMitWort();
    for (let i = 0; i < MAX_VERSUCHE + 25; i++) verbucheItemAntwort("w1", "recall", "basis-ziel", 2, "training")(d);
    expect(leseVersuche(d)).toHaveLength(MAX_VERSUCHE);
  });

  it("Antwort auf gelöschtes Wort wird still ignoriert", () => {
    const d = dbMitWort();
    verbucheItemAntwort("geist", "recall", "basis-ziel", 2, "training")(d);
    expect(leseLernItems(d)).toHaveLength(0);
    expect(leseVersuche(d)).toHaveLength(0);
  });

  it("faelligeItems: ohne Fälligkeitsdatum fällig, Zukunft nicht", () => {
    const d = dbMitWort();
    verbucheItemAntwort("w1", "recall", "basis-ziel", 3, "training")(d); // morgen fällig
    itemFuerInPlace(d, "w1", "listening", "nur-ziel"); // frisch → fällig
    const faellig = faelligeItems(d);
    expect(faellig.map((i) => i.skill)).toEqual(["listening"]);
  });

  it("SM2_SCHEDULER.istFaellig respektiert die lokale Tagesgrenze", () => {
    expect(SM2_SCHEDULER.istFaellig({}, "2026-07-27")).toBe(true);
    expect(SM2_SCHEDULER.istFaellig({ srsFaellig: "2026-07-27" }, "2026-07-27")).toBe(true);
    expect(SM2_SCHEDULER.istFaellig({ srsFaellig: "2026-07-28" }, "2026-07-27")).toBe(false);
  });

  it("skillStaerken leitet Prozente aus echten Versuchen ab", () => {
    const d = dbMitWort();
    verbucheItemAntwort("w1", "recall", "basis-ziel", 3, "training")(d);
    verbucheItemAntwort("w1", "recall", "basis-ziel", 0, "training")(d);
    verbucheItemAntwort("w1", "listening", "nur-ziel", 2, "hoeren")(d);
    const s = skillStaerken(d);
    expect(s.recall).toBe(50);
    expect(s.listening).toBe(100);
  });
});
