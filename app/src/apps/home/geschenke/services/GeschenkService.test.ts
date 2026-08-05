import { describe, it, expect } from "vitest";
import {
  fuegeHinzu,
  entferne,
  toggleErledigt,
  filter,
  summeBudget,
  type Geschenk,
} from "./GeschenkService";

function g(over: Partial<Geschenk> = {}): Geschenk {
  return {
    id: "x",
    person: "Anna",
    idee: "Buch",
    anlass: "Geburtstag",
    budget: 20,
    erledigt: false,
    ...over,
  };
}

describe("fuegeHinzu / entferne", () => {
  it("fuegt hinzu ohne die Eingabeliste zu mutieren", () => {
    const start: Geschenk[] = [];
    const nach = fuegeHinzu(
      start,
      { person: "Ben", idee: "Schal", anlass: "Weihnachten", budget: 30 },
      "id1",
    );
    expect(start).toHaveLength(0);
    expect(nach).toHaveLength(1);
    expect(nach[0]).toMatchObject({
      id: "id1",
      person: "Ben",
      idee: "Schal",
      anlass: "Weihnachten",
      budget: 30,
      erledigt: false,
    });
  });

  it("entfernt per id rein", () => {
    const list = [g({ id: "a" }), g({ id: "b" })];
    const nach = entferne(list, "a");
    expect(list).toHaveLength(2);
    expect(nach).toHaveLength(1);
    expect(nach[0].id).toBe("b");
  });
});

describe("toggleErledigt", () => {
  it("schaltet erledigt um, rein", () => {
    const list = [g({ id: "a", erledigt: false })];
    const nach = toggleErledigt(list, "a");
    expect(list[0].erledigt).toBe(false);
    expect(nach[0].erledigt).toBe(true);
    const zurueck = toggleErledigt(nach, "a");
    expect(zurueck[0].erledigt).toBe(false);
  });
});

describe("summeBudget", () => {
  it("nurOffen=true zaehlt nur offene", () => {
    const list = [
      g({ id: "a", budget: 20, erledigt: false }),
      g({ id: "b", budget: 30, erledigt: true }),
    ];
    expect(summeBudget(list, true)).toBe(20);
  });

  it("nurOffen=false zaehlt alle", () => {
    const list = [
      g({ id: "a", budget: 20, erledigt: false }),
      g({ id: "b", budget: 30, erledigt: true }),
    ];
    expect(summeBudget(list, false)).toBe(50);
  });
});

describe("filter", () => {
  it("filtert case-insensitiv ueber person/idee/anlass", () => {
    const list = [
      g({ id: "a", person: "Anna", idee: "Buch", anlass: "Geburtstag" }),
      g({ id: "b", person: "Ben", idee: "Schal", anlass: "Weihnachten" }),
    ];
    expect(filter(list, "anna")).toHaveLength(1);
    expect(filter(list, "SCHAL")).toHaveLength(1);
    expect(filter(list, "weihnachten")[0].id).toBe("b");
    expect(filter(list, "")).toHaveLength(2);
  });
});
