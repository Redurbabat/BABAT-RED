import { describe, it, expect, beforeEach } from "vitest";
import { lesezeichen, istLesezeichen, toggleLesezeichen, letzteOrte, merkeSprung } from "./OrteService";

describe("Welt-karte Lesezeichen", () => {
  beforeEach(() => localStorage.clear());
  it("togglet an und aus, neueste zuerst", () => {
    expect(lesezeichen()).toEqual([]);
    toggleLesezeichen("Hewlêr");
    expect(istLesezeichen("Hewlêr")).toBe(true);
    toggleLesezeichen("Amed");
    expect(lesezeichen()[0]).toBe("Amed");
    toggleLesezeichen("Hewlêr");
    expect(istLesezeichen("Hewlêr")).toBe(false);
  });
});

describe("Welt-karte zuletzt besucht", () => {
  beforeEach(() => localStorage.clear());
  it("merkt Sprünge dedupliziert, neueste zuerst", () => {
    merkeSprung("Wan");
    merkeSprung("Kobanê");
    merkeSprung("Wan"); // rückt nach vorn, kein Duplikat
    expect(letzteOrte()).toEqual(["Wan", "Kobanê"]);
  });
  it("kappt bei 8", () => {
    for (let i = 0; i < 12; i++) merkeSprung(`Ort ${i}`);
    expect(letzteOrte().length).toBe(8);
    expect(letzteOrte()[0]).toBe("Ort 11");
  });
});
