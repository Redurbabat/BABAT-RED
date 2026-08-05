import { describe, expect, it, beforeEach } from "vitest";
import { iso } from "../utils/date";
import { countdownsBald } from "./navigationBadges";

/* Wächter: das Countdowns-Nav-Badge zählt nur bald fällige (≤7 Tage) Ereignisse.
 * countdownsBald nutzt das ECHTE Datum → Fixturen relativ zu heute bauen. */

describe("countdownsBald (Nav-Badge)", () => {
  beforeEach(() => localStorage.clear());

  const inTagen = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };

  it("zählt nur Countdowns in [0,7] Tagen", () => {
    localStorage.setItem("redOs.countdowns", JSON.stringify([
      { id: "1", titel: "heute", datum: inTagen(0), emoji: "📅" },
      { id: "2", titel: "in 5", datum: inTagen(5), emoji: "📅" },
      { id: "3", titel: "in 10", datum: inTagen(10), emoji: "📅" }, // zu weit
      { id: "4", titel: "gestern", datum: inTagen(-1), emoji: "📅" }, // vorbei
    ]));
    expect(countdownsBald()).toBe(2);
  });

  it("leer → 0", () => {
    expect(countdownsBald()).toBe(0);
  });
});
