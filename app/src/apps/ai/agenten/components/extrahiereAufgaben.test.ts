import { describe, expect, it } from "vitest";
import { extrahiereAufgaben } from "./RedAiView";

/* Deterministische Extraktion von Aufgaben-Zeilen aus einer KI-Antwort
 * (- , * , •, 1. , - [ ]) → saubere To-Do-Texte. */

describe("extrahiereAufgaben", () => {
  it("zieht Bullet-, Nummern- und Checkbox-Zeilen und säubert Markdown", () => {
    const text = [
      "Hier ein Plan:",
      "- **Kabel** prüfen",
      "* Sicherung `L1` testen",
      "1. FI auslösen",
      "- [ ] Protokoll ausfüllen",
      "Das war es.",
    ].join("\n");
    expect(extrahiereAufgaben(text)).toEqual([
      "Kabel prüfen",
      "Sicherung L1 testen",
      "FI auslösen",
      "Protokoll ausfüllen",
    ]);
  });

  it("gibt für reine Prosa nichts zurück", () => {
    expect(extrahiereAufgaben("Das ist ein normaler Absatz ohne Liste.")).toEqual([]);
  });

  it("kappt bei 12 Aufgaben", () => {
    const viele = Array.from({ length: 20 }, (_, i) => `- Aufgabe ${i}`).join("\n");
    expect(extrahiereAufgaben(viele)).toHaveLength(12);
  });
});
