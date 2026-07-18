import { describe, expect, it } from "vitest";
import { routeIntent } from "./IntentRouter";

/* Der Kurmancî-Task-Schlüssel „erk" ist ein 3-Zeichen-Teilstring, der vor dem Fix
 * auf häufige deutsche Wörter (Werk/merken/Verkehr/stärker) feuerte. Jetzt wortgebunden. */

describe("routeIntent — 'erk' nur als eigenständiges Wort", () => {
  it("feuert NICHT auf 'erk' als Teilstring (merken/Werkstatt)", () => {
    expect(routeIntent("ich will mir das merken").domain).not.toBe("aufgabe");
    const sig = routeIntent("die alte Werkstatt zeigen").signale.map((s) => s.trim());
    expect(sig).not.toContain("erk");
  });

  it("feuert auf standalone 'erk' (ku: Aufgabe)", () => {
    expect(routeIntent("erk anlegen").domain).toBe("aufgabe");
  });
});
