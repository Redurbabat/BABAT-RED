import { describe, it, expect } from "vitest";
import {
  bereinige,
  istGueltig,
  formatiere,
  land,
  pruefzifferBerechnen,
} from "./IbanService";

describe("bereinige", () => {
  it("entfernt Leerzeichen und macht Grossbuchstaben", () => {
    expect(bereinige("ch93 0076 2011 6238 5295 7")).toBe("CH9300762011623852957");
  });
  it("entfernt Nicht-alphanumerische Zeichen", () => {
    expect(bereinige("DE89-3704.0044/0532013000")).toBe("DE89370400440532013000");
  });
  it("leerer String bleibt leer", () => {
    expect(bereinige("   ")).toBe("");
  });
});

describe("istGueltig", () => {
  it("gültige Schweizer IBAN mit Leerzeichen", () => {
    expect(istGueltig("CH93 0076 2011 6238 5295 7")).toBe(true);
  });
  it("gültige deutsche IBAN", () => {
    expect(istGueltig("DE89370400440532013000")).toBe(true);
  });
  it("verfälschte letzte Ziffer ist ungültig", () => {
    expect(istGueltig("CH9300762011623852958")).toBe(false);
  });
  it("zu kurze IBAN ist ungültig", () => {
    expect(istGueltig("CH93007620")).toBe(false);
  });
  it("ungültige Zeichen liefern false", () => {
    expect(istGueltig("CH93 0076 2011 6238 52@5 7")).toBe(false);
  });
  it("leerer String ist ungültig", () => {
    expect(istGueltig("")).toBe(false);
  });
  it("Ländercode als Ziffern ist ungültig", () => {
    expect(istGueltig("1293370400440532013000")).toBe(false);
  });
});

describe("formatiere", () => {
  it("gruppiert in 4er-Blöcke", () => {
    expect(formatiere("CH9300762011623852957")).toBe("CH93 0076 2011 6238 5295 7");
  });
  it("bereinigt vorab", () => {
    expect(formatiere("de89 3704 0044 0532 0130 00")).toBe(
      "DE89 3704 0044 0532 0130 00",
    );
  });
  it("leerer String liefert leer", () => {
    expect(formatiere("")).toBe("");
  });
});

describe("land", () => {
  it("erkennt DE", () => {
    expect(land("DE89370400440532013000")).toBe("DE");
  });
  it("erkennt CH aus formatierter IBAN", () => {
    expect(land("CH93 0076 2011 6238 5295 7")).toBe("CH");
  });
  it("liefert leer wenn kein Ländercode", () => {
    expect(land("93007620")).toBe("");
  });
});

describe("pruefzifferBerechnen", () => {
  it("berechnet 93 für die Schweizer IBAN", () => {
    expect(pruefzifferBerechnen("CH00 0076 2011 6238 5295 7")).toBe("93");
  });
  it("berechnet 89 für die deutsche IBAN", () => {
    expect(pruefzifferBerechnen("DE00370400440532013000")).toBe("89");
  });
  it("liefert leer bei zu kurzer IBAN", () => {
    expect(pruefzifferBerechnen("CH00")).toBe("");
  });
});
