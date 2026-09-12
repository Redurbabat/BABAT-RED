import { describe, expect, it } from "vitest";
import { JARVIS_ABSICHTEN, JARVIS_VORSCHLAEGE, absichtFuer } from "./jarvisIntents";
import { parseRedRoute } from "../redOsRouter";
import { toolFuer } from "../../kernel/jarvis/toolRegistry";
import { registriereLokaleTools } from "../../kernel/jarvis/tools/lokaleTools";

describe("JARVIS — versteht, was er versteht", () => {
  it("zeigt auf ein registriertes Werkzeug — und auf eine echte Route, wo sie eine öffnet", () => {
    registriereLokaleTools();
    for (const absicht of JARVIS_ABSICHTEN) {
      const werkzeug = toolFuer(absicht.wirkung.tool);
      expect(werkzeug, `${absicht.id} zeigt auf ${absicht.wirkung.tool}`).toBeTruthy();
      /* Die Eingabe muss durch das Schema des Werkzeugs passen — sonst wäre die
       * Absicht eine Sackgasse, die erst zur Laufzeit auffällt. */
      expect(werkzeug!.eingabe.safeParse(absicht.wirkung.eingabe).success, absicht.id).toBe(true);
      const tab = absicht.wirkung.eingabe.tab;
      if (typeof tab === "string") {
        expect(parseRedRoute(`#/${tab}`)?.tab, absicht.id).toBe(tab);
      }
    }
  });

  it("handelt nie selbst — jede Absicht nennt nur ein Werkzeug", () => {
    for (const absicht of JARVIS_ABSICHTEN) {
      expect(Object.keys(absicht.wirkung).sort()).toEqual(["eingabe", "tool"]);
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
