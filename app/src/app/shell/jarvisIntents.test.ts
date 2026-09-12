import { describe, expect, it } from "vitest";
import { JARVIS_ABSICHTEN, JARVIS_VORSCHLAEGE, absichtFuer } from "./jarvisIntents";
import { parseRedRoute } from "../redOsRouter";

describe("JARVIS — versteht, was er versteht", () => {
  it("führt jede Absicht auf eine echte Route oder eine echte Erfassung", () => {
    for (const absicht of JARVIS_ABSICHTEN) {
      if (absicht.wirkung.art === "oeffnen") {
        expect(parseRedRoute(`#/${absicht.wirkung.tab}`)?.tab, absicht.id).toBe(absicht.wirkung.tab);
      } else if (absicht.wirkung.art === "erfassen") {
        expect(["task", "note", "event", "expense", "meal", "weight", "water", "workout", "file", "voice"])
          .toContain(absicht.wirkung.aktion);
      }
    }
  });

  it("erkennt die eigenen Vorschläge — sonst wäre der erste Klick eine Sackgasse", () => {
    for (const vorschlag of JARVIS_VORSCHLAEGE) {
      expect(absichtFuer(vorschlag), vorschlag).not.toBeNull();
    }
  });

  it("versteht die erwarteten Sätze", () => {
    expect(absichtFuer("Was steht heute an?")?.id).toBe("heute");
    expect(absichtFuer("öffne meine lernkarten")?.id).toBe("lernkarten");
    expect(absichtFuer("zeig mir mein training")?.id).toBe("training");
    expect(absichtFuer("neue aufgabe")?.id).toBe("neue-aufgabe");
    expect(absichtFuer("finanzen")?.id).toBe("finanzen");
  });

  it("gibt ehrlich auf, statt zu raten", () => {
    expect(absichtFuer("")).toBeNull();
    expect(absichtFuer("q")).toBeNull();
    expect(absichtFuer("quastenflosser im kühlschrank")).toBeNull();
  });

  it("schreibt alle Auslösewörter klein — sonst greift der Vergleich nie", () => {
    for (const absicht of JARVIS_ABSICHTEN) {
      for (const wort of absicht.woerter) expect(wort).toBe(wort.toLocaleLowerCase("de-CH"));
    }
  });

  it("gibt zu jeder Absicht eine Rückmeldung in ganzen Sätzen", () => {
    for (const absicht of JARVIS_ABSICHTEN) {
      expect(absicht.antwort.length).toBeGreaterThan(12);
      expect(absicht.antwort.endsWith(".")).toBe(true);
    }
  });
});
