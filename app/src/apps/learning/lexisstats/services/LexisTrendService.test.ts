import { describe, it, expect } from "vitest";
import { iso } from "../../../../utils/date";
import { createDefaultDB } from "../../../../database/schema";
import { addEigenesWort, lex } from "../../lexis/services/LexisService";
import { baueLexisTrend, niveauVerteilung } from "./LexisTrendService";

/* Fester Anker: 12:00 UTC vermeidet Tagesgrenzen-Off-by-one in jeder Zeitzone.
 * `key` repliziert EXAKT die Datums-Ableitung in baueLexisTrend
 * (new Date(heute) -> setDate(getDate()-offset) -> toISOString().slice(0,10)). */
const HEUTE = new Date("2026-06-15T12:00:00Z");
const key = (offset: number) => {
  const d = new Date(HEUTE);
  d.setDate(d.getDate() - offset);
  return iso(d);
};

/** Frische DB mit 5 eigenen Wörtern (kurmanci) + gesetzten Reifegraden und
 * demselben lernVerlauf wie der Statistik-Test — deterministisch. */
function baueDb() {
  const db = createDefaultDB();
  addEigenesWort({ wort: "bav", uebers: "Vater", art: "substantiv", niveau: "A1", thema: "Familie" })(db);
  addEigenesWort({ wort: "dê", uebers: "Mutter", art: "substantiv", niveau: "A1", thema: "Familie" })(db);
  addEigenesWort({ wort: "hejmar", uebers: "Zahl", art: "substantiv", niveau: "A2", thema: "Zahlen" })(db);
  addEigenesWort({ wort: "jimartin", uebers: "zählen", art: "verb", niveau: "B1", thema: "Zahlen" })(db);
  addEigenesWort({ wort: "rê", uebers: "Weg", art: "substantiv", niveau: "B1", thema: "Reisen" })(db);

  const sp = lex(db).sprachen["kurmanci"];
  const byWort = (w: string) => sp.woerter.find((x) => x.wort === w)!;
  byWort("bav").srsWdh = 3;      // A1, gefestigt
  byWort("dê").srsWdh = 4;       // A1, gefestigt
  byWort("hejmar").srsWdh = 1;   // A2, in Arbeit
  byWort("jimartin").srsWdh = 2; // B1, in Arbeit
  // rê: kein srsWdh -> neu

  sp.lernVerlauf = {
    [key(0)]: 3,
    [key(1)]: 5,
    [key(3)]: 2,
    [key(10)]: 8,
  };
  return db;
}

describe("baueLexisTrend", () => {
  const trend = baueLexisTrend(baueDb(), HEUTE);

  it("summiert diese Woche und die Vorwoche getrennt", () => {
    // Tag 0..6: 3 + 5 + 2 = 10 ; Tag 7..13: nur Tag 10 = 8
    expect(trend.dieseWoche).toBe(10);
    expect(trend.letzteWoche).toBe(8);
  });

  it("berechnet Delta, Richtung und Ø je aktivem Tag", () => {
    expect(trend.deltaProzent).toBe(25); // round((10-8)/8*100)
    expect(trend.richtung).toBe("hoch");
    expect(trend.aktiveTage).toBe(4);     // Tage 0,1,3,10
    expect(trend.schnitt).toBe(4.5);      // 18 Bewertungen / 4 Tage
  });

  it("findet die längste zusammenhängende Aktiv-Serie im Fenster", () => {
    expect(trend.besteSerie).toBe(2); // Tag 0 + Tag 1 aufeinanderfolgend
  });

  it("gibt bei Aufwärtstrend einen bestärkenden Rat mit Prozent", () => {
    expect(trend.empfehlung).toContain("Aufwärtstrend");
    expect(trend.empfehlung).toContain("25 %");
  });

  it("leere DB: Nullen, Richtung gleich und Wiedereinstiegs-Rat", () => {
    const t0 = baueLexisTrend(createDefaultDB(), HEUTE);
    expect(t0.dieseWoche).toBe(0);
    expect(t0.letzteWoche).toBe(0);
    expect(t0.deltaProzent).toBe(0);
    expect(t0.richtung).toBe("gleich");
    expect(t0.aktiveTage).toBe(0);
    expect(t0.schnitt).toBe(0);
    expect(t0.besteSerie).toBe(0);
    expect(t0.empfehlung).toContain("Noch keine Aktivität");
  });

  it("wenige aktive Tage: dedizierter Frequenz-Rat", () => {
    const db = createDefaultDB();
    addEigenesWort({ wort: "av", uebers: "Wasser", art: "substantiv", niveau: "A1", thema: "Natur" })(db);
    lex(db).sprachen["kurmanci"].lernVerlauf = { [key(2)]: 4 }; // genau 1 aktiver Tag
    const t = baueLexisTrend(db, HEUTE);
    expect(t.aktiveTage).toBe(1);
    expect(t.empfehlung).toContain("Wenige aktive Tage");
  });
});

describe("niveauVerteilung", () => {
  const zeilen = niveauVerteilung(baueDb());

  it("liefert alle sechs CEFR-Stufen in Reihenfolge", () => {
    expect(zeilen.map((z) => z.niveau)).toEqual(["A1", "A2", "B1", "B2", "C1", "C2"]);
  });

  it("zählt Anzahl und gefestigt (srsWdh >= 3) je Stufe", () => {
    const by = (n: string) => zeilen.find((z) => z.niveau === n)!;
    expect(by("A1")).toEqual({ niveau: "A1", anzahl: 2, gefestigt: 2 }); // bav, dê
    expect(by("A2")).toEqual({ niveau: "A2", anzahl: 1, gefestigt: 0 }); // hejmar
    expect(by("B1")).toEqual({ niveau: "B1", anzahl: 2, gefestigt: 0 }); // jimartin, rê
    expect(by("B2")).toEqual({ niveau: "B2", anzahl: 0, gefestigt: 0 });
    expect(by("C1").anzahl).toBe(0);
    expect(by("C2").anzahl).toBe(0);
  });

  it("leere DB: sechs Stufen mit Nullen", () => {
    const leer = niveauVerteilung(createDefaultDB());
    expect(leer).toHaveLength(6);
    expect(leer.every((z) => z.anzahl === 0 && z.gefestigt === 0)).toBe(true);
  });
});
