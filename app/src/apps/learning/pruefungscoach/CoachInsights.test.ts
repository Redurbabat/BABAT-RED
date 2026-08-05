import { describe, it, expect } from "vitest";
import type { CoachPruefung } from "./PruefungsCoachService";
import { coachTagesLast, coachProTagBalken, coachBereitschaft, coachAmpelLegende } from "./CoachInsights";

/* Kleine Fixture-Fabrik für CoachPruefung (reine Interface-Objekte). */
function mkCP(p: Partial<CoachPruefung>): CoachPruefung {
  return {
    id: "x",
    titel: "T",
    fachName: "Fach",
    date: "2026-07-20",
    inTagen: 5,
    gew: 1,
    kartenGesamt: 0,
    kartenFaellig: 0,
    proTag: 0,
    plan: [],
    dringlichkeit: "gruen",
    ...p,
  };
}

describe("coachTagesLast", () => {
  it("summiert proTag nur ueber kuenftige Pruefungen (inTagen >= 1, proTag > 0)", () => {
    const r = coachTagesLast([
      mkCP({ id: "heute", inTagen: 0, proTag: 4 }), // inTagen 0 → ignoriert
      mkCP({ id: "a", inTagen: 2, proTag: 1 }),
      mkCP({ id: "b", inTagen: 7, proTag: 1 }),
      mkCP({ id: "leer", inTagen: 3, proTag: 0 }), // proTag 0 → ignoriert
    ]);
    expect(r.proTag).toBe(2);
    expect(r.aktivePruefungen).toBe(2);
    expect(r.stufe).toBe("leicht");
    expect(r.hinweis).toBe("Entspannte Tageslast — gut machbar.");
  });

  it("leere Liste → 0 Last, Stufe leicht, Ruhephasen-Hinweis", () => {
    const r = coachTagesLast([]);
    expect(r.proTag).toBe(0);
    expect(r.aktivePruefungen).toBe(0);
    expect(r.stufe).toBe("leicht");
    expect(r.hinweis).toBe("Aktuell keine feste Kartenlast — nutze die ruhige Phase für neuen Stoff.");
  });

  it("Summe 16..35 → spuerbar", () => {
    const r = coachTagesLast([mkCP({ inTagen: 3, proTag: 10 }), mkCP({ inTagen: 4, proTag: 10 })]);
    expect(r.proTag).toBe(20);
    expect(r.stufe).toBe("spuerbar");
    expect(r.hinweis).toBe("Spürbare Tageslast — plan dir feste Lernblöcke ein.");
  });

  it("Summe > 35 → hoch", () => {
    const r = coachTagesLast([mkCP({ inTagen: 5, proTag: 20 }), mkCP({ inTagen: 6, proTag: 20 })]);
    expect(r.proTag).toBe(40);
    expect(r.stufe).toBe("hoch");
    expect(r.hinweis).toBe("Hohe Tageslast — verteile früh, sonst staut es sich.");
  });
});

describe("coachProTagBalken", () => {
  it("filtert proTag 0 raus, sortiert absteigend, normalisiert auf Maximum", () => {
    const r = coachProTagBalken([
      mkCP({ id: "A", proTag: 4, dringlichkeit: "rot" }),
      mkCP({ id: "B", proTag: 1, dringlichkeit: "rot" }),
      mkCP({ id: "C", proTag: 0 }), // raus
      mkCP({ id: "D", proTag: 2, dringlichkeit: "gruen" }),
    ]);
    expect(r.map((b) => b.id)).toEqual(["A", "D", "B"]);
    expect(r.map((b) => b.anteil)).toEqual([1, 0.5, 0.25]);
    expect(r[0].dringlichkeit).toBe("rot");
    expect(r[1].dringlichkeit).toBe("gruen");
  });

  it("reicht fachName/titel/proTag durch", () => {
    const r = coachProTagBalken([mkCP({ id: "A", fachName: "Mathe", titel: "Test", proTag: 3 })]);
    expect(r[0]).toMatchObject({ id: "A", fachName: "Mathe", titel: "Test", proTag: 3, anteil: 1 });
  });

  it("nur Pruefungen ohne Karten → leeres Ergebnis", () => {
    expect(coachProTagBalken([mkCP({ proTag: 0 }), mkCP({ proTag: 0 })])).toEqual([]);
  });
});

describe("coachBereitschaft", () => {
  it("gelernt = gesamt - faellig, Prozent gerundet, Label nach Schwellen", () => {
    const r = coachBereitschaft(mkCP({ kartenGesamt: 4, kartenFaellig: 3 }));
    expect(r).toMatchObject({ gelernt: 1, offen: 3, gesamt: 4, prozent: 25, label: "In Arbeit" });
  });

  it("keine faelligen Karten → 100% Startklar", () => {
    const r = coachBereitschaft(mkCP({ kartenGesamt: 4, kartenFaellig: 0 }));
    expect(r).toMatchObject({ gelernt: 4, offen: 0, prozent: 100, label: "Startklar" });
  });

  it("ohne Karten → 0% und eigenes Label", () => {
    const r = coachBereitschaft(mkCP({ kartenGesamt: 0, kartenFaellig: 0 }));
    expect(r).toMatchObject({ gesamt: 0, prozent: 0, label: "Noch keine Karten" });
  });

  it("70% → Gut im Plan", () => {
    expect(coachBereitschaft(mkCP({ kartenGesamt: 10, kartenFaellig: 3 })).label).toBe("Gut im Plan");
  });

  it("10% → Am Anfang", () => {
    expect(coachBereitschaft(mkCP({ kartenGesamt: 10, kartenFaellig: 9 })).label).toBe("Am Anfang");
  });

  it("faellig groesser als gesamt wird auf gesamt gedeckelt (keine negativen Werte)", () => {
    const r = coachBereitschaft(mkCP({ kartenGesamt: 2, kartenFaellig: 5 }));
    expect(r.offen).toBe(2);
    expect(r.gelernt).toBe(0);
    expect(r.prozent).toBe(0);
  });
});

describe("coachAmpelLegende", () => {
  it("liefert drei Stufen mit den Schwellen aus coachPruefungen", () => {
    const l = coachAmpelLegende();
    expect(l.map((s) => s.key)).toEqual(["rot", "gelb", "gruen"]);
    expect(l.map((s) => s.bereich)).toEqual(["0-2 Tage", "3-6 Tage", "ab 7 Tagen"]);
    expect(l[0].titel).toBe("Dringend");
    expect(l[2].titel).toBe("Genug Zeit");
  });
});
