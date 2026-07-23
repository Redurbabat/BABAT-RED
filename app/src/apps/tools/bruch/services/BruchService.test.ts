import { describe, expect, it } from "vitest";
import { alsDezimal, alsGemischt, alsProzent, ggT, kuerze, rechne } from "./BruchService";

describe("ggT", () => {
  it("berechnet den grössten gemeinsamen Teiler", () => {
    expect(ggT(12, 8)).toBe(4);
    expect(ggT(8, 12)).toBe(4);
    expect(ggT(7, 13)).toBe(1);
  });

  it("behandelt Vorzeichen und Null", () => {
    expect(ggT(-12, 8)).toBe(4);
    expect(ggT(0, 5)).toBe(5);
    expect(ggT(0, 0)).toBe(0);
  });
});

describe("kuerze", () => {
  it("kürzt vollständig", () => {
    expect(kuerze({ z: 4, n: 8 })).toEqual({ z: 1, n: 2 });
    expect(kuerze({ z: 6, n: 3 })).toEqual({ z: 2, n: 1 });
  });

  it("verschiebt das Vorzeichen in den Zähler", () => {
    expect(kuerze({ z: 1, n: -2 })).toEqual({ z: -1, n: 2 });
    expect(kuerze({ z: -2, n: -4 })).toEqual({ z: 1, n: 2 });
  });

  it("gibt bei Nenner 0 unverändert zurück", () => {
    expect(kuerze({ z: 3, n: 0 })).toEqual({ z: 3, n: 0 });
  });

  it("kürzt Null im Zähler", () => {
    expect(kuerze({ z: 0, n: 5 })).toEqual({ z: 0, n: 1 });
  });
});

describe("rechne", () => {
  it("addiert Brüche", () => {
    expect(rechne({ z: 1, n: 2 }, "+", { z: 1, n: 3 })).toEqual({ z: 5, n: 6 });
  });

  it("subtrahiert Brüche", () => {
    expect(rechne({ z: 3, n: 4 }, "−", { z: 1, n: 4 })).toEqual({ z: 1, n: 2 });
  });

  it("multipliziert Brüche", () => {
    expect(rechne({ z: 2, n: 3 }, "×", { z: 3, n: 4 })).toEqual({ z: 1, n: 2 });
  });

  it("dividiert Brüche", () => {
    expect(rechne({ z: 1, n: 2 }, "÷", { z: 1, n: 4 })).toEqual({ z: 2, n: 1 });
  });

  it("gibt null bei Nenner 0 zurück", () => {
    expect(rechne({ z: 1, n: 0 }, "+", { z: 1, n: 3 })).toBeNull();
    expect(rechne({ z: 1, n: 2 }, "+", { z: 1, n: 0 })).toBeNull();
  });

  it("gibt null bei Division durch Bruch mit Zähler 0 zurück", () => {
    expect(rechne({ z: 1, n: 2 }, "÷", { z: 0, n: 1 })).toBeNull();
  });
});

describe("alsDezimal", () => {
  it("wandelt in Dezimal um", () => {
    expect(alsDezimal({ z: 1, n: 2 })).toBe(0.5);
    expect(alsDezimal({ z: 7, n: 3 })).toBeCloseTo(2.3333, 3);
  });

  it("gibt NaN bei Nenner 0 zurück", () => {
    expect(Number.isNaN(alsDezimal({ z: 1, n: 0 }))).toBe(true);
  });
});

describe("alsProzent", () => {
  it("wandelt in Prozent um", () => {
    expect(alsProzent({ z: 1, n: 2 })).toBe(50);
    expect(alsProzent({ z: 1, n: 4 })).toBe(25);
  });

  it("gibt NaN bei Nenner 0 zurück", () => {
    expect(Number.isNaN(alsProzent({ z: 1, n: 0 }))).toBe(true);
  });
});

describe("alsGemischt", () => {
  it("formt gemischte Zahlen", () => {
    expect(alsGemischt({ z: 7, n: 3 })).toBe("2 1/3");
    expect(alsGemischt({ z: -7, n: 3 })).toBe("-2 1/3");
  });

  it("gibt ganze Zahlen ohne Bruchteil zurück", () => {
    expect(alsGemischt({ z: 6, n: 3 })).toBe("2");
    expect(alsGemischt({ z: 0, n: 5 })).toBe("0");
  });

  it("gibt reine Brüche ohne Ganzteil zurück", () => {
    expect(alsGemischt({ z: 1, n: 2 })).toBe("1/2");
    expect(alsGemischt({ z: 2, n: 4 })).toBe("1/2");
  });

  it("gibt bei Nenner 0 einen Platzhalter zurück", () => {
    expect(alsGemischt({ z: 1, n: 0 })).toBe("—");
  });
});
