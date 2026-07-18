import { describe, it, expect } from "vitest";
import type { DB, Fach, Flashcard, NoteEintrag } from "../../../../database/schema";
import { createDefaultDB, createDefaultRedOs } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { aktivitaetsHeatmap, heatmapStufe, schwaechenRadar, leitnerBoxen } from "./LernlaborService";

/* Unit-Tests fuer die rein lesenden Lernlabor-Visualisierungen. */

const isoVorTagen = (n: number): string => iso(new Date(Date.now() - n * 86400000));

function karte(p: Partial<Flashcard> & Pick<Flashcard, "id">): Flashcard {
  return { fachId: "f1", front: "F", back: "R", ...p };
}
function fach(id: string, name: string, noten: NoteEintrag[]): Fach {
  return { id, name, color: "#000", semesterId: "s1", noten, summary: "", wunschnote: "", zeugnisziel: "", zeugnisAnzahl: 0 };
}
function note(wert: number, gewichtung: number): NoteEintrag {
  return { id: `n-${wert}-${gewichtung}`, wert, gewichtung, titel: "", datum: "" };
}

/* ============================================================ */
describe("aktivitaetsHeatmap", () => {
  it("liefert genau `tage` Tage, chronologisch bis heute, sonst Nullwerte", () => {
    const heat = aktivitaetsHeatmap(createDefaultDB(), 5);
    expect(heat).toHaveLength(5);
    expect(heat[4].datum).toBe(isoVorTagen(0)); // letztes Element = heute
    expect(heat[0].datum).toBe(isoVorTagen(4)); // erstes Element = 4 Tage her
    expect(heat.every((h) => h.wert === 0)).toBe(true);
  });

  it("summiert die Quiz-Anzahl (gesamt) je Tag und ignoriert Eintraege ohne Datum", () => {
    const d: DB = createDefaultDB();
    d.redOs = createDefaultRedOs();
    const heute = isoVorTagen(0);
    const zwei = isoVorTagen(2);
    d.redOs.quizVerlauf = [
      { id: "1", fachId: "f", datum: heute, richtig: 3, gesamt: 5 },
      { id: "2", fachId: "f", datum: heute, richtig: 2, gesamt: 3 },
      { id: "3", fachId: "f", datum: zwei, richtig: 1, gesamt: 4 },
      { id: "4", fachId: "f", datum: "", richtig: 0, gesamt: 9 }, // ohne Datum -> ignoriert
    ];
    const heat = aktivitaetsHeatmap(d, 7);
    expect(heat).toHaveLength(7);
    expect(heat[6]).toEqual({ datum: heute, wert: 8 }); // 5 + 3
    expect(heat[4]).toEqual({ datum: zwei, wert: 4 });
    const rest = heat.filter((_, i) => i !== 6 && i !== 4).reduce((s, h) => s + h.wert, 0);
    expect(rest).toBe(0);
  });

  it("nutzt standardmaessig 84 Tage", () => {
    const heat = aktivitaetsHeatmap(createDefaultDB());
    expect(heat).toHaveLength(84);
    expect(heat[83].datum).toBe(isoVorTagen(0));
  });
});

/* ============================================================ */
describe("heatmapStufe", () => {
  it("gibt 0 zurueck, wenn kein Wert vorliegt", () => {
    expect(heatmapStufe(0, 10)).toBe(0);
    expect(heatmapStufe(-3, 5)).toBe(0);
  });

  it("gibt bei ungueltigem Maximum, aber vorhandenem Wert, Stufe 1", () => {
    expect(heatmapStufe(4, 0)).toBe(1);
  });

  it("staffelt nach Anteil am Maximum in vier Stufen", () => {
    expect(heatmapStufe(10, 10)).toBe(4); // 1.0
    expect(heatmapStufe(7, 10)).toBe(4); // 0.7  (> 0.66)
    expect(heatmapStufe(6, 10)).toBe(3); // 0.6  (> 0.33)
    expect(heatmapStufe(4, 10)).toBe(3); // 0.4
    expect(heatmapStufe(3, 10)).toBe(2); // 0.3  (> 0.1)
    expect(heatmapStufe(2, 10)).toBe(2); // 0.2
    expect(heatmapStufe(1, 10)).toBe(1); // 0.1  (nicht > 0.1)
  });
});

/* ============================================================ */
describe("schwaechenRadar", () => {
  it("faecher ohne Noten fallen raus, Rest wird nach Schnitt aufsteigend gemappt", () => {
    const d: DB = createDefaultDB();
    d.faecher = [
      fach("f1", "Mathe", [note(5, 1), note(4, 1)]), // Schnitt 4.5
      fach("f2", "Bio", [note(3, 1)]), // Schnitt 3
      fach("f3", "Geschichte", []), // keine Noten -> 0 -> gefiltert
    ];
    expect(schwaechenRadar(d)).toEqual([
      { name: "Bio", schnitt: 3, luecke: 3, prozent: 50 },
      { name: "Mathe", schnitt: 4.5, luecke: 1.5, prozent: 75 },
    ]);
  });

  it("liefert ein leeres Array, wenn nirgends Noten vorhanden sind", () => {
    const d: DB = createDefaultDB();
    d.faecher = [fach("f3", "Geschichte", [])];
    expect(schwaechenRadar(d)).toEqual([]);
  });
});

/* ============================================================ */
describe("leitnerBoxen", () => {
  it("liefert bei leerer DB fuenf leere Boxen mit den Stufen 1..5", () => {
    const boxen = leitnerBoxen(createDefaultDB());
    expect(boxen).toHaveLength(5);
    expect(boxen.map((b) => b.stufe)).toEqual([1, 2, 3, 4, 5]);
    expect(boxen.every((b) => b.anzahl === 0)).toBe(true);
    expect(boxen.every((b) => typeof b.label === "string" && b.label.length > 0)).toBe(true);
  });

  it("sortiert Karten nach Uebungsstatus und effektiver Stabilitaet in die Boxen", () => {
    const d: DB = createDefaultDB();
    d.flashcards = [
      karte({ id: "a" }), // ungeuebt -> Box 1 (Neu)
      karte({ id: "b", srsWdh: 2, srsIntervall: 1 }), // s=1  -> Box 2 (< 3 T)
      karte({ id: "c", srsWdh: 3, srsIntervall: 10 }), // s=10 -> Box 3 (3-14 T)
      karte({ id: "d", srsWdh: 5, srsIntervall: 30 }), // s=30 -> Box 4 (14-60 T)
      karte({ id: "e", srsWdh: 8, srsIntervall: 120 }), // s=120 -> Box 5 (> 60 T)
      karte({ id: "f", fsrsWdh: 4, fsrsS: 25 }), // FSRS s=25 -> Box 4
    ];
    const anzahl = leitnerBoxen(d).map((b) => b.anzahl);
    expect(anzahl).toEqual([1, 1, 1, 2, 1]);
  });

  it("respektiert die Grenzen 3, 14 und 60 Tage exakt (untere Grenze faellt in die naechste Box)", () => {
    const d: DB = createDefaultDB();
    d.flashcards = [
      karte({ id: "g3", srsWdh: 1, srsIntervall: 3 }), // s=3  -> nicht < 3 -> Box 3
      karte({ id: "g14", srsWdh: 1, srsIntervall: 14 }), // s=14 -> nicht < 14 -> Box 4
      karte({ id: "g60", srsWdh: 1, srsIntervall: 60 }), // s=60 -> nicht < 60 -> Box 5
    ];
    const anzahl = leitnerBoxen(d).map((b) => b.anzahl);
    expect(anzahl).toEqual([0, 0, 1, 1, 1]);
  });
});
