import { describe, it, expect } from "vitest";
import {
  fuegeHinzu,
  entferne,
  aendere,
  filter,
  variablenErsetzen,
  platzhalter,
  beispiele,
  type Baustein,
} from "./TextbausteinService";

const basis = (): Baustein[] => [
  { id: "1", name: "Absage", text: "Hallo {{name}}, leider Absage." },
  { id: "2", name: "Rückruf", text: "Bitte Rückruf unter {{telefon}}." },
];

describe("variablenErsetzen", () => {
  it("ersetzt einen bekannten Platzhalter", () => {
    expect(variablenErsetzen("Hallo {{name}}", { name: "Ben" })).toBe(
      "Hallo Ben",
    );
  });

  it("lässt unbekannte Platzhalter stehen", () => {
    expect(variablenErsetzen("{{x}} {{y}}", { x: "1" })).toBe("1 {{y}}");
  });

  it("ändert Text ohne Platzhalter nicht", () => {
    expect(variablenErsetzen("nur Text", {})).toBe("nur Text");
  });
});

describe("platzhalter", () => {
  it("findet eindeutige Platzhalter in Reihenfolge", () => {
    expect(platzhalter("{{a}} {{b}} {{a}}")).toEqual(["a", "b"]);
  });

  it("gibt leeres Array ohne Platzhalter zurück", () => {
    expect(platzhalter("kein Platzhalter")).toEqual([]);
  });
});

describe("filter", () => {
  it("sucht über Name und Text", () => {
    expect(filter(basis(), "telefon")).toHaveLength(1);
    expect(filter(basis(), "absage")).toHaveLength(1);
  });

  it("gibt alle bei leerer Suche zurück", () => {
    expect(filter(basis(), "  ")).toHaveLength(2);
  });

  it("gibt leeres Array bei keinem Treffer zurück", () => {
    expect(filter(basis(), "xyz")).toHaveLength(0);
  });
});

describe("entferne", () => {
  it("entfernt den passenden Eintrag", () => {
    const res = entferne(basis(), "1");
    expect(res).toHaveLength(1);
    expect(res[0].id).toBe("2");
  });

  it("mutiert die Eingabe nicht", () => {
    const list = basis();
    entferne(list, "1");
    expect(list).toHaveLength(2);
  });
});

describe("aendere", () => {
  it("ändert nur die angegebenen Felder", () => {
    const res = aendere(basis(), "1", { name: "Neu" });
    expect(res[0].name).toBe("Neu");
    expect(res[0].text).toBe("Hallo {{name}}, leider Absage.");
  });

  it("lässt andere Einträge unberührt", () => {
    const res = aendere(basis(), "1", { text: "geändert" });
    expect(res[1].text).toBe("Bitte Rückruf unter {{telefon}}.");
  });
});

describe("fuegeHinzu", () => {
  it("fügt vorne mit gegebener Id hinzu", () => {
    const res = fuegeHinzu(basis(), { name: "Neu", text: "Text" }, "99");
    expect(res).toHaveLength(3);
    expect(res[0].id).toBe("99");
  });
});

describe("beispiele", () => {
  it("liefert mindestens zwei Vorlagen", () => {
    expect(beispiele().length).toBeGreaterThanOrEqual(2);
  });
});
