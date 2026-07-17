import { describe, it, expect, beforeEach } from "vitest";
import { leseWoche, verbucheGelesen, gelesenDieseWoche } from "./LeseStatService";

describe("leseWoche (ISO-Kalenderwoche)", () => {
  it("liefert das YYYY-Www-Format", () => {
    expect(leseWoche(new Date(2026, 0, 1))).toBe("2026-W01"); // Donnerstag → KW1
  });
  it("Montag und Sonntag derselben Woche → gleicher Schlüssel", () => {
    const mo = leseWoche(new Date(2026, 0, 5));  // Montag
    const so = leseWoche(new Date(2026, 0, 11)); // Sonntag
    expect(mo).toBe("2026-W02");
    expect(so).toBe("2026-W02");
  });
  it("ist deterministisch", () => {
    expect(leseWoche(new Date(2026, 6, 18))).toBe(leseWoche(new Date(2026, 6, 18)));
  });
});

describe("verbucheGelesen / gelesenDieseWoche", () => {
  beforeEach(() => localStorage.clear());

  it("zählt Wörter und akkumuliert über die Woche", () => {
    expect(gelesenDieseWoche()).toBe(0);
    verbucheGelesen("Hallo Welt hier");
    expect(gelesenDieseWoche()).toBe(3);
    verbucheGelesen("noch zwei");
    expect(gelesenDieseWoche()).toBe(5);
  });

  it("ignoriert Text ohne Buchstaben", () => {
    verbucheGelesen("drei echte Wörter");
    verbucheGelesen("   ,,, 123 ");
    expect(gelesenDieseWoche()).toBe(3);
  });

  it("zählt Wörter mit Bindestrich/Apostroph als eins", () => {
    verbucheGelesen("Schutz-Leiter L'énergie");
    expect(gelesenDieseWoche()).toBe(2);
  });
});
