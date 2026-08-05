import { describe, expect, it } from "vitest";
import { EL_THEMEN } from "./elektrikerData";
import { ELEKTRO_QUIZ, elektroQuizGesamt } from "./elektroQuiz";
import { ELEKTRO_QUIZ_NEU, EL_THEMEN_NEU } from "./elektroThemenNeu";
import { ELEKTRO_QUIZ_W8, EL_THEMEN_W8 } from "./elektroThemenWelle8";
import { ELEKTRO_QUIZ_PRUEFUNG, EL_THEMEN_PRUEFUNG } from "./elektroThemenPruefung";
import { ELEKTRO_QUIZ_PRUEFUNG2, EL_THEMEN_PRUEFUNG2 } from "./elektroThemenPruefung2";
import { ELEKTRO_QUIZ_PRUEFUNG3, EL_THEMEN_PRUEFUNG3 } from "./elektroThemenPruefung3";
import { ELEKTRO_QUIZ_PRUEFUNG4, EL_THEMEN_PRUEFUNG4 } from "./elektroThemenPruefung4";

/* Integritäts-Wächter der Elektriker-Inhalte (Inhalts-Welle L4):
 * eindeutige Themen-Ids (Spread-Merge würde Kollisionen still überschreiben!),
 * jedes Thema hat einen Quiz-Block, jede Frage 4 Antworten + gültigen Index,
 * keine Duplikat-Fragen je Thema, Mindestbestand. */

describe("Elektriker-Themen & Quiz", () => {
  it("hat eindeutige Themen-Ids (Merge-Schutz)", () => {
    const ids = EL_THEMEN.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("neue Quiz-Blöcke kollidieren nicht mit Basis-Themen-Ids", () => {
    const neueThemen = new Set([...EL_THEMEN_NEU, ...EL_THEMEN_W8, ...EL_THEMEN_PRUEFUNG, ...EL_THEMEN_PRUEFUNG2, ...EL_THEMEN_PRUEFUNG3, ...EL_THEMEN_PRUEFUNG4]);
    const basisIds = new Set(EL_THEMEN.filter((t) => !neueThemen.has(t)).map((t) => t.id));
    for (const id of [...Object.keys(ELEKTRO_QUIZ_NEU), ...Object.keys(ELEKTRO_QUIZ_W8), ...Object.keys(ELEKTRO_QUIZ_PRUEFUNG), ...Object.keys(ELEKTRO_QUIZ_PRUEFUNG2), ...Object.keys(ELEKTRO_QUIZ_PRUEFUNG3), ...Object.keys(ELEKTRO_QUIZ_PRUEFUNG4)]) {
      expect(basisIds.has(id), `Quiz-Key ${id} würde einen Basis-Block überschreiben`).toBe(false);
    }
  });

  it("jedes Thema hat einen Quiz-Block mit gültigen Fragen", () => {
    for (const t of EL_THEMEN) {
      const fragen = ELEKTRO_QUIZ[t.id];
      expect(fragen, `Thema ${t.id} hat keinen Quiz-Block`).toBeDefined();
      expect(fragen.length, `Thema ${t.id} hat zu wenige Fragen`).toBeGreaterThanOrEqual(5);
      for (const f of fragen) {
        expect(f.antworten.length, `Frage in ${t.id} hat nicht 4 Antworten: ${f.frage.slice(0, 40)}`).toBe(4);
        expect(f.richtig, `Ungültiger Lösungs-Index in ${t.id}`).toBeGreaterThanOrEqual(0);
        expect(f.richtig, `Ungültiger Lösungs-Index in ${t.id}`).toBeLessThan(4);
        expect(f.erkl.trim().length, `Fehlende Erklärung in ${t.id}`).toBeGreaterThan(10);
      }
    }
  });

  it("hat je Thema eindeutige Fragen", () => {
    for (const [id, fragen] of Object.entries(ELEKTRO_QUIZ)) {
      const texte = fragen.map((f) => f.frage.trim().toLowerCase());
      const doppelt = texte.filter((f, i) => texte.indexOf(f) !== i);
      expect(doppelt, `Thema ${id} hat doppelte Fragen: ${doppelt.slice(0, 2).join(" | ")}`).toEqual([]);
    }
  });

  it("wächst nie unter den Bestand (Prüfungs-Welle) zurück", () => {
    expect(EL_THEMEN.length).toBeGreaterThanOrEqual(29);
    expect(elektroQuizGesamt()).toBeGreaterThanOrEqual(362);
  });
});
