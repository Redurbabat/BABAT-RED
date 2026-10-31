import { describe, it, expect } from "vitest";
import { polaritaet, findeWidersprueche } from "./ContradictionService";
import { createDefaultDB, createDefaultRedOs } from "../../../../database/schema";
import type { DB, WissenNotiz } from "../../../../database/schema";

/* Contradiction Finder ist bewusst konservativ: Polarität aus Signalwörtern,
 * Paare zum selben Tag mit gegensätzlicher Haltung. Tests sichern die
 * Polaritäts-Rechnung, den Ausschluss haltungsloser/gleichgerichteter Notizen
 * und die Zeit-Distanz in Monaten. */

function notiz(p: Partial<WissenNotiz>): WissenNotiz {
  return {
    id: p.id ?? "n1", titel: p.titel ?? "", inhalt: p.inhalt ?? "",
    ordner: p.ordner ?? "inbox", favorit: p.favorit ?? false, vorlage: p.vorlage ?? false,
    erstellt: p.erstellt ?? "2026-03-01T00:00:00.000Z", geaendert: p.geaendert ?? "2026-03-01T00:00:00.000Z",
  };
}

function db(notizen: WissenNotiz[]): DB {
  const d = createDefaultDB();
  d.redOs = { ...createDefaultRedOs(), notizen };
  return d;
}

describe("polaritaet", () => {
  it("zählt zustimmende minus ablehnende Signalwörter", () => {
    expect(polaritaet("Das ist gut, sinnvoll und dafür.")).toBe(3);
    expect(polaritaet("Das ist schlecht, riskant und dagegen.")).toBe(-3);
  });
  it("ist 0 ohne Haltung", () => {
    expect(polaritaet("Eine reine Beschreibung der Lage.")).toBe(0);
  });
});

describe("findeWidersprueche", () => {
  it("findet ein Paar zum selben Tag mit gegensätzlicher Haltung", () => {
    const w = findeWidersprueche(db([
      notiz({ id: "a", titel: "Für Remote", inhalt: "#remote Das ist gut, sinnvoll, dafür.", geaendert: "2026-03-05T00:00:00.000Z" }),
      notiz({ id: "b", titel: "Gegen Remote", inhalt: "#remote Das ist schlecht, riskant, dagegen.", geaendert: "2025-11-05T00:00:00.000Z" }),
    ]));
    expect(w).toHaveLength(1);
    expect(w[0].thema).toBe("remote");
    expect(Math.sign(w[0].polA)).not.toBe(Math.sign(w[0].polB));
    expect(w[0].monate).toBe(4);
  });

  it("ignoriert haltungslose Notizen (Polarität 0)", () => {
    const w = findeWidersprueche(db([
      notiz({ id: "a", titel: "Neutral 1", inhalt: "#thema Eine reine Beschreibung." }),
      notiz({ id: "b", titel: "Pro", inhalt: "#thema Das ist gut und richtig." }),
    ]));
    expect(w).toEqual([]);
  });

  it.each(["2026", "2026-00", "2026-13", "2026-no", "", "kaputt"])("erfindet keinen Abstand für beschädigten Monat %j", datum => {
    const w = findeWidersprueche(db([
      notiz({ id: "a", inhalt: "#thema gut und sinnvoll", erstellt: datum, geaendert: datum }),
      notiz({ id: "b", inhalt: "#thema schlecht und riskant", geaendert: "2026-03-01" }),
    ]));
    expect(w).toHaveLength(1);
    expect(w[0].monate).toBeNull();
  });

  it("meldet gleichgerichtete Notizen NICHT als Widerspruch", () => {
    const w = findeWidersprueche(db([
      notiz({ id: "a", titel: "Pro 1", inhalt: "#thema gut und sinnvoll." }),
      notiz({ id: "b", titel: "Pro 2", inhalt: "#thema richtig und besser." }),
    ]));
    expect(w).toEqual([]);
  });
});
