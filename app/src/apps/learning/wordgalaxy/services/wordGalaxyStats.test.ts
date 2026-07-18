import { describe, it, expect } from "vitest";
import {
  festigkeitVon,
  normThema,
  festigkeitsVerteilung,
  festigkeitProzent,
  themenVerteilung,
  filterNachThema,
  type GalaxieWort,
} from "./wordGalaxyStats";

/* Testdaten: 5 Wörter mit klar ableitbaren Festigkeiten/Themen.
 * id1 gefestigt(Natur) · id2 neu+Favorit(Natur) · id3 arbeit(Familie)
 * · id4 gefestigt(Familie) · id5 neu(leeres Thema → Sonstiges). */
const woerter: GalaxieWort[] = [
  { id: "1", wort: "av", uebers: "Wasser", thema: "Natur", favorit: false, srsWdh: 5 },
  { id: "2", wort: "agir", uebers: "Feuer", thema: "Natur", favorit: true, srsWdh: 0 },
  { id: "3", wort: "de", uebers: "Mutter", thema: "Familie", favorit: false, srsWdh: 1 },
  { id: "4", wort: "bav", uebers: "Vater", thema: "Familie", favorit: false, srsWdh: 3 },
  { id: "5", wort: "kiteb", uebers: "Buch", thema: "", favorit: false },
];

describe("festigkeitVon", () => {
  it("stuft ueber die srsWdh-Schwellen 3 und 1 ein", () => {
    expect(festigkeitVon({ srsWdh: 5 })).toBe("gefestigt");
    expect(festigkeitVon({ srsWdh: 3 })).toBe("gefestigt");
    expect(festigkeitVon({ srsWdh: 2 })).toBe("arbeit");
    expect(festigkeitVon({ srsWdh: 1 })).toBe("arbeit");
    expect(festigkeitVon({ srsWdh: 0 })).toBe("neu");
  });
  it("behandelt fehlende srsWdh als neu", () => {
    expect(festigkeitVon({})).toBe("neu");
  });
});

describe("normThema", () => {
  it("laesst gesetzte Themen unveraendert", () => {
    expect(normThema({ thema: "Natur" })).toBe("Natur");
  });
  it("faellt bei leer/Whitespace auf Sonstiges zurueck", () => {
    expect(normThema({ thema: "" })).toBe("Sonstiges");
    expect(normThema({ thema: "   " })).toBe("Sonstiges");
  });
});

describe("festigkeitsVerteilung", () => {
  it("zaehlt Stufen und Favoriten getrennt", () => {
    const v = festigkeitsVerteilung(woerter);
    expect(v.gesamt).toBe(5);
    expect(v.neu).toBe(2);
    expect(v.arbeit).toBe(1);
    expect(v.gefestigt).toBe(2);
    expect(v.favoriten).toBe(1);
  });
  it("liefert bei leerer Liste lauter Nullen", () => {
    expect(festigkeitsVerteilung([])).toEqual({ gesamt: 0, neu: 0, arbeit: 0, gefestigt: 0, favoriten: 0 });
  });
});

describe("festigkeitProzent", () => {
  it("rundet den Anteil gefestigter Woerter", () => {
    expect(festigkeitProzent(woerter)).toBe(40); // 2 von 5
  });
  it("ist 0 fuer eine leere Liste", () => {
    expect(festigkeitProzent([])).toBe(0);
  });
});

describe("themenVerteilung", () => {
  it("gruppiert, zaehlt gefestigt und sortiert Anzahl desc dann alphabetisch", () => {
    const t = themenVerteilung(woerter);
    expect(t.map((z) => z.thema)).toEqual(["Familie", "Natur", "Sonstiges"]);
    expect(t[0]).toEqual({ thema: "Familie", anzahl: 2, gefestigt: 1 });
    expect(t[1]).toEqual({ thema: "Natur", anzahl: 2, gefestigt: 1 });
    expect(t[2]).toEqual({ thema: "Sonstiges", anzahl: 1, gefestigt: 0 });
  });
  it("ist leer fuer eine leere Liste", () => {
    expect(themenVerteilung([])).toEqual([]);
  });
});

describe("filterNachThema", () => {
  it("filtert exakt auf das normalisierte Thema", () => {
    expect(filterNachThema(woerter, "Natur").map((w) => w.id)).toEqual(["1", "2"]);
    expect(filterNachThema(woerter, "Sonstiges").map((w) => w.id)).toEqual(["5"]);
  });
  it("gibt bei null/leer die ganze Liste zurueck", () => {
    expect(filterNachThema(woerter, null)).toHaveLength(5);
    expect(filterNachThema(woerter, "")).toHaveLength(5);
  });
});
