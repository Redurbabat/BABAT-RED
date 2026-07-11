import { describe, it, expect } from "vitest";
import { baueDjMix, tageszeitVorschlag } from "../DjService";

const T = (id: string) => ({ id, titel: id.toUpperCase() });

describe("baueDjMix", () => {
  const fixZufall = () => 0.4; // deterministisch

  it("👎 fliegt raus, 👍 kommt zuerst — mit Begründung (#265)", () => {
    const erg = baueDjMix([T("a"), T("b"), T("c"), T("d")], { a: 1, c: -1 }, [], fixZufall);
    expect(erg.mix.map((t) => t.id)).not.toContain("c");
    expect(erg.mix[0].id).toBe("a");
    expect(erg.begruendung.join(" ")).toContain("👎");
    expect(erg.begruendung.join(" ")).toContain("👍");
  });

  it("vergessene Favoriten (#262) stehen vor kürzlich gehörten 👍", () => {
    const verlauf = [{ titel: "A", zeit: "2026-07-11T10:00:00Z" }]; // A kürzlich, B vergessen
    const erg = baueDjMix([T("a"), T("b"), T("c")], { a: 1, b: 1 }, verlauf, fixZufall);
    expect(erg.mix.findIndex((t) => t.id === "b")).toBeLessThan(erg.mix.findIndex((t) => t.id === "a"));
    expect(erg.begruendung.join(" ")).toContain("lange nicht gehört");
  });

  it("ohne Daumen: alle Titel, ehrliche Begründung (#270)", () => {
    const erg = baueDjMix([T("a"), T("b")], {}, [], fixZufall);
    expect(erg.mix).toHaveLength(2);
    expect(erg.begruendung[0]).toContain("keine Daumen");
  });

  it("alles 👎 → leerer Mix statt Crash", () => {
    expect(baueDjMix([T("a")], { a: -1 }, [], fixZufall).mix).toHaveLength(0);
  });
});

describe("tageszeitVorschlag", () => {
  it("Morgen → Café, Tag → Regen, Abend → Kamin, Nacht → Rauschen", () => {
    expect(tageszeitVorschlag(7).klang).toBe("cafe");
    expect(tageszeitVorschlag(13).klang).toBe("regen");
    expect(tageszeitVorschlag(19).klang).toBe("kamin");
    expect(tageszeitVorschlag(23).klang).toBe("rauschen");
    expect(tageszeitVorschlag(3).klang).toBe("rauschen");
  });
  it("liefert immer eine Begründung", () => {
    for (const h of [0, 6, 12, 18]) expect(tageszeitVorschlag(h).grund.length).toBeGreaterThan(4);
  });
});
