import { describe, it, expect } from "vitest";
import {
  fuegeHinzu,
  entferne,
  setzeStatus,
  setzeBewertung,
  filter,
  type Eintrag,
} from "./WatchlistService";

function basis(): Eintrag[] {
  return [
    { id: "a", titel: "Inception", typ: "film", status: "geplant", bewertung: 0 },
    { id: "b", titel: "Breaking Bad", typ: "serie", status: "gesehen", bewertung: 5 },
    { id: "c", titel: "Dune", typ: "film", status: "gesehen", bewertung: 4 },
  ];
}

describe("fuegeHinzu", () => {
  it("setzt status geplant und bewertung 0", () => {
    const erg = fuegeHinzu([], { titel: "Matrix", typ: "film" }, "x");
    expect(erg).toHaveLength(1);
    expect(erg[0].status).toBe("geplant");
    expect(erg[0].bewertung).toBe(0);
    expect(erg[0].titel).toBe("Matrix");
    expect(erg[0].typ).toBe("film");
  });

  it("ignoriert leeren Titel", () => {
    const erg = fuegeHinzu([], { titel: "   ", typ: "serie" }, "x");
    expect(erg).toHaveLength(0);
  });

  it("mutiert die Eingabe nicht", () => {
    const list: Eintrag[] = [];
    fuegeHinzu(list, { titel: "Neu", typ: "film" }, "x");
    expect(list).toHaveLength(0);
  });
});

describe("setzeStatus", () => {
  it("ändert nur den Zieleintrag und mutiert nicht", () => {
    const list = basis();
    const erg = setzeStatus(list, "a", "gesehen");
    expect(erg.find((e) => e.id === "a")?.status).toBe("gesehen");
    expect(list.find((e) => e.id === "a")?.status).toBe("geplant");
  });
});

describe("setzeBewertung", () => {
  it("klemmt 7 auf 5", () => {
    const erg = setzeBewertung(basis(), "a", 7);
    expect(erg.find((e) => e.id === "a")?.bewertung).toBe(5);
  });

  it("klemmt -1 auf 0", () => {
    const erg = setzeBewertung(basis(), "a", -1);
    expect(erg.find((e) => e.id === "a")?.bewertung).toBe(0);
  });

  it("mutiert nicht", () => {
    const list = basis();
    setzeBewertung(list, "a", 3);
    expect(list.find((e) => e.id === "a")?.bewertung).toBe(0);
  });
});

describe("filter", () => {
  it("filtert nach typ", () => {
    const erg = filter(basis(), { typ: "film" });
    expect(erg.map((e) => e.id)).toEqual(["a", "c"]);
  });

  it("filtert nach status", () => {
    const erg = filter(basis(), { status: "gesehen" });
    expect(erg.map((e) => e.id)).toEqual(["b", "c"]);
  });

  it("filtert nach suche (case-insensitiv)", () => {
    const erg = filter(basis(), { suche: "du" });
    expect(erg.map((e) => e.id)).toEqual(["c"]);
  });

  it("kombiniert typ und status", () => {
    const erg = filter(basis(), { typ: "film", status: "gesehen" });
    expect(erg.map((e) => e.id)).toEqual(["c"]);
  });
});

describe("entferne", () => {
  it("entfernt den Eintrag und mutiert nicht", () => {
    const list = basis();
    const erg = entferne(list, "b");
    expect(erg.map((e) => e.id)).toEqual(["a", "c"]);
    expect(list).toHaveLength(3);
  });
});

import { zufallsVorschlag } from "./WatchlistService";
describe("zufallsVorschlag", () => {
  const mk = (id: string, status: "geplant" | "gesehen") => ({ id, titel: `T${id}`, typ: "film" as const, status, bewertung: 0 });
  it("wählt nur geplante, deterministisch mit rng", () => {
    const list = [mk("a", "gesehen"), mk("b", "geplant"), mk("c", "geplant")];
    expect(zufallsVorschlag(list, () => 0)!.id).toBe("b");
    expect(zufallsVorschlag(list, () => 0.99)!.id).toBe("c");
  });
  it("null wenn nichts geplant", () => {
    expect(zufallsVorschlag([mk("a", "gesehen")], () => 0)).toBeNull();
    expect(zufallsVorschlag([], () => 0)).toBeNull();
  });
});
