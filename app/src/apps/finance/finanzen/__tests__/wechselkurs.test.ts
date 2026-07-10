import { describe, expect, it } from "vitest";
import { rechneUm } from "../services/WechselkursService";

const KURSE = { EUR: 1.0842, USD: 1.2393, GBP: 0.92329, TRY: 58.228 };

describe("rechneUm (EZB-Kurse, CHF-Brücke)", () => {
  it("CHF → EUR multipliziert mit dem Kurs", () => {
    expect(rechneUm(100, "CHF", "EUR", KURSE)).toBe(108.42);
  });
  it("EUR → CHF dividiert durch den Kurs", () => {
    expect(rechneUm(108.42, "EUR", "CHF", KURSE)).toBe(100);
  });
  it("Fremdwährung → Fremdwährung geht über CHF als Brücke", () => {
    const r = rechneUm(100, "EUR", "USD", KURSE);
    expect(r).toBeCloseTo((100 / 1.0842) * 1.2393, 1);
  });
  it("unbekannte Währung ⇒ null statt NaN", () => {
    expect(rechneUm(10, "CHF", "JPY" as never, KURSE)).toBeNull();
  });
  it("ungültiger Betrag ⇒ null", () => {
    expect(rechneUm(Number.NaN, "CHF", "EUR", KURSE)).toBeNull();
  });
});
