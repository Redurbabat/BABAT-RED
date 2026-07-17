import { describe, it, expect } from "vitest";
import { FORMEL_GENERATOREN_PLUS } from "./formelGeneratoren";
import { pruefeFormelAntwort } from "../services/ElektrikerService";

describe("FORMEL_GENERATOREN_PLUS", () => {
  it("liefert 18 vertiefende Themen", () => {
    expect(FORMEL_GENERATOREN_PLUS.length).toBe(18);
  });

  it("jeder Generator erzeugt über viele Läufe valide Aufgaben mit prüfbarer Lösung", () => {
    for (const gen of FORMEL_GENERATOREN_PLUS) {
      for (let i = 0; i < 30; i++) {
        const a = gen();
        expect(a.thema.trim().length).toBeGreaterThan(0);
        expect(a.frage.trim().length).toBeGreaterThan(0);
        expect(a.weg).toContain("=");
        expect(Number.isFinite(a.loesung)).toBe(true);
        // Die exakte Lösung muss die Prüfung bestehen …
        expect(pruefeFormelAntwort(a, a.loesung)).toBe(true);
        // … eine klar falsche Antwort nicht.
        expect(pruefeFormelAntwort(a, a.loesung + Math.abs(a.loesung) + 5)).toBe(false);
      }
    }
  });

  it("deckt die erwarteten Themen ab", () => {
    const themen = new Set(Array.from({ length: 540 }, (_, i) => FORMEL_GENERATOREN_PLUS[i % FORMEL_GENERATOREN_PLUS.length]().thema));
    for (const t of [
      "Stromkosten", "Wirkungsgrad", "Transformator", "Spannungsteiler", "Scheinleistung",
      "Leistungsfaktor", "Leiterwiderstand", "Ladung", "Kondensator", "Frequenz",
      "Kondensator-Reihe", "Kondensator-Parallel", "Kapazitiver Blindwiderstand",
      "Induktiver Blindwiderstand", "Sternschaltung", "Wärmemenge", "Blindleistung", "Wirkungsgrad-Kette",
    ]) {
      expect(themen.has(t)).toBe(true);
    }
  });
});
