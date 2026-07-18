import { describe, it, expect } from "vitest";
import { filterNotizKarten, autoKartenUebersicht, doppelteFronts } from "./AutoKartenFilterService";
import type { NotizKarten } from "./AutoKartenService";
import type { KartenVorschlag } from "../lernen/services/KartenVorschlagService";

function k(front: string, back: string): KartenVorschlag {
  return { front, back };
}
function g(notizId: string, notizTitel: string, karten: KartenVorschlag[]): NotizKarten {
  return { notizId, notizTitel, karten };
}

// Rückseiten-Längen (getrimmt): 24 / 4 / 27 / 36 Zeichen.
const GRUPPEN: NotizKarten[] = [
  g("n1", "Physik", [
    k("Was bedeutet: Ohm?", "Einheit des Widerstands."), // 24
    k("Was bedeutet: Volt?", "Kurz"), // 4
  ]),
  g("n2", "Chemie", [
    k("Was bedeutet: Ohm?", "Anders erklärt hier drüben."), // 27, Front-Kollision mit n1
    k("Was ist ein Atom?", "Der kleinste Baustein eines Stoffes."), // 36
  ]),
];

describe("filterNotizKarten", () => {
  it("ohne Filter bleibt alles erhalten", () => {
    const out = filterNotizKarten(GRUPPEN);
    expect(out.length).toBe(2);
    expect(out.reduce((s, x) => s + x.karten.length, 0)).toBe(4);
  });

  it("Mindestlänge blendet zu kurze Antworten aus", () => {
    const out = filterNotizKarten(GRUPPEN, { minLaenge: 10 });
    // n1: nur "Ohm" (24) bleibt, "Volt" (4) fällt weg; n2: beide bleiben.
    expect(out.length).toBe(2);
    expect(out.reduce((s, x) => s + x.karten.length, 0)).toBe(3);
    expect(out[0].karten.length).toBe(1);
  });

  it("Suche trifft Frage/Antwort und lässt leere Gruppen weg", () => {
    const out = filterNotizKarten(GRUPPEN, { suche: "Atom" });
    expect(out.length).toBe(1);
    expect(out[0].notizId).toBe("n2");
    expect(out[0].karten.length).toBe(1);
  });

  it("Titel-Treffer behält alle Karten der Notiz", () => {
    const out = filterNotizKarten(GRUPPEN, { suche: "physik" });
    expect(out.length).toBe(1);
    expect(out[0].notizTitel).toBe("Physik");
    expect(out[0].karten.length).toBe(2);
  });

  it("leere Eingabe ergibt []", () => {
    expect(filterNotizKarten([])).toEqual([]);
  });
});

describe("autoKartenUebersicht", () => {
  it("aggregiert Anzahl, Ø-Länge und ergiebigste Notiz", () => {
    const u = autoKartenUebersicht(GRUPPEN);
    expect(u.notizen).toBe(2);
    expect(u.karten).toBe(4);
    // (24 + 4 + 27 + 36) / 4 = 22.75 -> gerundet 23
    expect(u.oAntwortLaenge).toBe(23);
    // Gleichstand 2:2 -> erste Notiz gewinnt
    expect(u.ergiebigste).toBe("Physik");
  });

  it("leere Eingabe ergibt Nullwerte", () => {
    expect(autoKartenUebersicht([])).toEqual({ notizen: 0, karten: 0, oAntwortLaenge: 0, ergiebigste: "" });
  });
});

describe("doppelteFronts", () => {
  it("findet Fronts, die in mehreren Notizen vorkommen", () => {
    expect(doppelteFronts(GRUPPEN)).toEqual(["was bedeutet: ohm?"]);
  });

  it("gruppen-interne Wiederholung ist keine Kollision", () => {
    const eine = [g("n3", "X", [k("Frage", "a"), k("Frage", "b")])];
    expect(doppelteFronts(eine)).toEqual([]);
  });

  it("leere Eingabe ergibt []", () => {
    expect(doppelteFronts([])).toEqual([]);
  });
});
