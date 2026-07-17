import { describe, it, expect } from "vitest";
import {
  rundeHalb, rundeZehntel, median, benoteteFaecher, gesamtSchnitt, notenVerteilung,
  besteUndSchwaechste, notenProTyp, notenProMonat, szenario, prognoseNaechste,
  risikoFaecher, ungenuegendAnzahl, bestandenQuote, notenSpanne, gesamtNotenProMonat,
} from "./NotenAnalyse";
import type { Fach, NoteEintrag } from "../../../../database/schema";

let seq = 0;
function note(wert: number, gewichtung = 1, extra: Partial<NoteEintrag> = {}): NoteEintrag {
  return { id: "n" + seq++, wert, gewichtung, titel: "", datum: "2026-01-01", ...extra };
}
function fach(name: string, noten: NoteEintrag[]): Fach {
  return { id: "f" + seq++, name, color: "#888", semesterId: "s1", noten, summary: "", wunschnote: "", zeugnisziel: "", zeugnisAnzahl: 3 };
}

describe("rundeHalb / rundeZehntel", () => {
  it("rundet auf halbe bzw. zehntel Note", () => {
    expect(rundeHalb(4.24)).toBe(4);
    expect(rundeHalb(4.25)).toBe(4.5);
    expect(rundeHalb(5.7)).toBe(5.5);
    expect(rundeZehntel(4.449)).toBe(4.4);
    expect(rundeZehntel(4.45)).toBe(4.5);
  });
});

describe("median", () => {
  it("ungerade Länge → mittleres Element", () => {
    expect(median([5, 1, 3])).toBe(3);
  });
  it("gerade Länge → Mittel der beiden mittleren", () => {
    expect(median([1, 2, 3, 4])).toBe(2.5);
  });
  it("leer → 0", () => {
    expect(median([])).toBe(0);
  });
});

describe("benoteteFaecher / gesamtSchnitt", () => {
  it("ignoriert Fächer ohne (nicht-dispensierte) Noten", () => {
    const faecher = [
      fach("Mathe", [note(6), note(4)]),   // Schnitt 5
      fach("Deutsch", []),                  // keine Noten
      fach("Bio", [note(3, 1, { dispensiert: true })]), // nur dispensiert
    ];
    expect(benoteteFaecher(faecher).map((f) => f.name)).toEqual(["Mathe"]);
    expect(gesamtSchnitt(faecher)).toBe(5);
  });
  it("ungewichteter Mittelwert der Fach-Schnitte", () => {
    const faecher = [fach("A", [note(6)]), fach("B", [note(4)])];
    expect(gesamtSchnitt(faecher)).toBe(5);
  });
  it("kein Fach mit Noten → 0", () => {
    expect(gesamtSchnitt([fach("X", [])])).toBe(0);
  });
});

describe("notenVerteilung", () => {
  it("zählt in Ganznoten-Eimer, 6 inklusiv, dispensiert raus", () => {
    const faecher = [fach("A", [note(5.5), note(6), note(4.2), note(3, 1, { dispensiert: true })])];
    const v = notenVerteilung(faecher);
    expect(v[5]).toBe(1); // 5.5 → 5
    expect(v[6]).toBe(1); // 6 → 6
    expect(v[4]).toBe(1); // 4.2 → 4
    expect(v[3]).toBe(0); // dispensiert
  });
});

describe("besteUndSchwaechste", () => {
  it("findet höchsten und tiefsten Schnitt", () => {
    const a = fach("A", [note(6)]);
    const b = fach("B", [note(2)]);
    const c = fach("C", [note(4)]);
    const r = besteUndSchwaechste([a, b, c]);
    expect(r.beste?.name).toBe("A");
    expect(r.schwaechste?.name).toBe("B");
  });
  it("keine benoteten Fächer → null", () => {
    expect(besteUndSchwaechste([fach("X", [])])).toEqual({ beste: null, schwaechste: null });
  });
});

describe("notenProTyp", () => {
  it("gruppiert und mittelt je Art, fehlendes typ → Sonstiges", () => {
    const f = fach("A", [
      note(6, 1, { typ: "Prüfung" }), note(4, 1, { typ: "Prüfung" }),
      note(5, 1, { typ: "Test" }), note(3),
    ]);
    const r = notenProTyp(f);
    const pr = r.find((x) => x.typ === "Prüfung")!;
    expect(pr.schnitt).toBe(5);
    expect(pr.anzahl).toBe(2);
    expect(r.find((x) => x.typ === "Test")!.schnitt).toBe(5);
    expect(r.find((x) => x.typ === "Sonstiges")!.anzahl).toBe(1);
  });
});

describe("notenProMonat", () => {
  it("gruppiert nach YYYY-MM, chronologisch", () => {
    const f = fach("A", [
      note(6, 1, { datum: "2026-03-10" }), note(4, 1, { datum: "2026-03-20" }),
      note(5, 1, { datum: "2026-01-05" }),
    ]);
    const r = notenProMonat(f);
    expect(r.map((x) => x.monat)).toEqual(["2026-01", "2026-03"]);
    expect(r[1].schnitt).toBe(5); // (6+4)/2
    expect(r[1].anzahl).toBe(2);
  });
});

describe("szenario", () => {
  it("berechnet neuen Schnitt mit hypothetischer Note", () => {
    const f = fach("A", [note(4)]);
    expect(szenario(f, 6, 1)).toBe(5); // (4+6)/2
  });
  it("gewichtung wirkt", () => {
    const f = fach("A", [note(4, 1)]);
    expect(szenario(f, 6, 3)).toBe((4 + 18) / 4); // 5.5
  });
});

describe("prognoseNaechste", () => {
  it("verlängert einen steigenden Trend, geklemmt auf 6", () => {
    const f = fach("A", [note(4, 1, { datum: "2026-01-01" }), note(5, 1, { datum: "2026-02-01" }), note(6, 1, { datum: "2026-03-01" })]);
    const p = prognoseNaechste(f);
    expect(p).toBeGreaterThanOrEqual(5.5);
    expect(p).toBeLessThanOrEqual(6);
  });
  it("ohne Trend → aktueller Schnitt", () => {
    const f = fach("A", [note(4.333)]);
    expect(prognoseNaechste(f)).toBe(4.3);
  });
});

describe("risikoFaecher / ungenuegendAnzahl / bestandenQuote", () => {
  it("Risiko = Schnitt unter Grenze", () => {
    const faecher = [fach("A", [note(3)]), fach("B", [note(5)])];
    expect(risikoFaecher(faecher).map((f) => f.name)).toEqual(["A"]);
  });
  it("zählt ungenügende Einzelnoten", () => {
    const f = fach("A", [note(3.5), note(4), note(2), note(1, 1, { dispensiert: true })]);
    expect(ungenuegendAnzahl(f)).toBe(2); // 3.5 und 2; dispensiert raus
  });
  it("Bestanden-Quote in Prozent", () => {
    const faecher = [fach("A", [note(4)]), fach("B", [note(3)]), fach("C", [note(6)]), fach("D", [])];
    expect(bestandenQuote(faecher)).toBe(67); // 2 von 3 benoteten
  });
});

describe("gesamtNotenProMonat", () => {
  it("aggregiert alle Fächer je Monat, chronologisch", () => {
    const faecher = [
      fach("A", [note(6, 1, { datum: "2026-03-10" }), note(4, 1, { datum: "2026-01-05" })]),
      fach("B", [note(2, 1, { datum: "2026-03-20" })]),
    ];
    const r = gesamtNotenProMonat(faecher);
    expect(r.map((x) => x.monat)).toEqual(["2026-01", "2026-03"]);
    expect(r[1].schnitt).toBe(4); // (6+2)/2
    expect(r[1].anzahl).toBe(2);
  });
  it("leer → []", () => {
    expect(gesamtNotenProMonat([fach("X", [])])).toEqual([]);
  });
});

describe("notenSpanne", () => {
  it("min/max der nicht-dispensierten Noten", () => {
    expect(notenSpanne(fach("A", [note(6), note(2), note(4)]))).toEqual({ min: 2, max: 6 });
  });
  it("ohne Noten → null", () => {
    expect(notenSpanne(fach("A", []))).toBeNull();
  });
});
