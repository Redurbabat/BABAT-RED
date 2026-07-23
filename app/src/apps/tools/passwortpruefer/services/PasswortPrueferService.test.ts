import { describe, expect, it } from "vitest";
import {
  entropieBits,
  passphrase,
  staerke,
  WORTLISTE,
  zeichenraum,
} from "./PasswortPrueferService";

describe("zeichenraum", () => {
  it("leeres Passwort hat Zeichenraum 0", () => {
    expect(zeichenraum("")).toBe(0);
  });

  it("addiert alle vier Klassen korrekt", () => {
    expect(zeichenraum("abcABC123!")).toBe(26 + 26 + 10 + 33);
  });

  it("nur Kleinbuchstaben ergibt 26", () => {
    expect(zeichenraum("abc")).toBe(26);
  });
});

describe("entropieBits", () => {
  it("leeres Passwort ergibt 0 Bit", () => {
    expect(entropieBits("")).toBe(0);
  });

  it("aaaa entspricht 4 * log2(26)", () => {
    expect(entropieBits("aaaa")).toBeCloseTo(4 * Math.log2(26), 5);
  });

  it("wächst mit der Länge", () => {
    expect(entropieBits("aaaaaaaa")).toBeGreaterThan(entropieBits("aaaa"));
  });
});

describe("staerke", () => {
  it("kurzes einfaches Passwort ist höchstens Stufe 1", () => {
    expect(staerke("aaaa").stufe).toBeLessThanOrEqual(1);
  });

  it("leeres Passwort ist sehr schwach", () => {
    const s = staerke("");
    expect(s.stufe).toBe(0);
    expect(s.bits).toBe(0);
    expect(s.schaetzung).toBe("sofort");
  });

  it("langes komplexes Passwort ist sehr stark", () => {
    const s = staerke("Xk9!mQ2#vL8@pR4$wZ7&nB1%tC5^");
    expect(s.stufe).toBe(4);
    expect(s.label).toBe("sehr stark");
  });

  it("liefert eine textuelle Schätzung", () => {
    expect(typeof staerke("Passwort123!").schaetzung).toBe("string");
  });
});

describe("passphrase", () => {
  it("erzeugt deterministisch die erwarteten 4 Wörter", () => {
    const werte = [0, 0.5, 0.999, 0.25];
    let i = 0;
    const fakeRng = () => werte[i++];
    const erwartet = [
      WORTLISTE[0],
      WORTLISTE[Math.floor(0.5 * WORTLISTE.length)],
      WORTLISTE[Math.floor(0.999 * WORTLISTE.length) % WORTLISTE.length],
      WORTLISTE[Math.floor(0.25 * WORTLISTE.length)],
    ].join("-");
    expect(passphrase(4, fakeRng)).toBe(erwartet);
  });

  it("klemmt zu grosse Anzahl auf 8 Wörter", () => {
    const pp = passphrase(99, () => 0);
    expect(pp.split("-")).toHaveLength(8);
  });

  it("klemmt zu kleine Anzahl auf 3 Wörter", () => {
    const pp = passphrase(1, () => 0);
    expect(pp.split("-")).toHaveLength(3);
  });

  it("WORTLISTE hat mindestens 40 Einträge", () => {
    expect(WORTLISTE.length).toBeGreaterThanOrEqual(40);
  });
});
