import { describe, expect, it } from "vitest";
import { tageBis, restText, grobText, sortiere, fuegeHinzu, entferne, type Countdown } from "./CountdownService";

const H = "2026-07-22";
const c = (id: string, datum: string): Countdown => ({ id, titel: id, datum, emoji: "🎯" });

describe("CountdownService", () => {
  it("tageBis rechnet vorwärts und rückwärts", () => {
    expect(tageBis("2026-07-29", H)).toBe(7);
    expect(tageBis("2026-07-22", H)).toBe(0);
    expect(tageBis("2026-07-20", H)).toBe(-2);
    expect(tageBis("quatsch", H)).toBeNaN();
  });

  it("restText formatiert", () => {
    expect(restText(0)).toContain("heute");
    expect(restText(1)).toBe("morgen");
    expect(restText(5)).toBe("in 5 Tagen");
    expect(restText(-3)).toBe("vor 3 Tagen");
  });

  it("grobText erst ab 14 Tagen", () => {
    expect(grobText(5)).toBe("");
    expect(grobText(21)).toBe("≈ 3 Wochen");
    expect(grobText(90)).toBe("≈ 3 Monate");
  });

  it("sortiere: kommende aufsteigend vor vergangenen", () => {
    const list = [c("a", "2026-07-20"), c("b", "2026-08-01"), c("c", "2026-07-25")];
    expect(sortiere(list, H).map((x) => x.id)).toEqual(["c", "b", "a"]);
  });

  it("fuegeHinzu / entferne sind rein", () => {
    const l0: Countdown[] = [];
    const l1 = fuegeHinzu(l0, { titel: "Ferien", datum: "2026-08-01", emoji: "✈️" }, "x1");
    expect(l1).toHaveLength(1);
    expect(l0).toHaveLength(0); // Original unverändert
    expect(entferne(l1, "x1")).toHaveLength(0);
  });
});
