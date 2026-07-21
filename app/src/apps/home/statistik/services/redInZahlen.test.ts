import { describe, expect, it } from "vitest";
import { createDefaultDB, type DB, type RedOs } from "../../../../database/schema";
import { redInZahlen } from "./redInZahlen";

function db(patch: (d: DB) => void): DB {
  const d = createDefaultDB();
  if (!d.redOs) d.redOs = {} as RedOs;
  patch(d);
  return d;
}
const wert = (d: DB, label: string) => redInZahlen(d).find((z) => z.label === label)?.big;

describe("redInZahlen (R2 Welle 5)", () => {
  it("liefert immer 10 Kennzahlen", () => {
    expect(redInZahlen(createDefaultDB())).toHaveLength(10);
  });
  it("frische DB: Nullen + Abzeichen X/26", () => {
    expect(wert(createDefaultDB(), "Lernkarten")).toBe("0");
    expect(wert(createDefaultDB(), "Abzeichen erreicht")).toMatch(/^\d+\/\d+$/);
  });
  it("zählt Kontakte und gelesene Bücher", () => {
    const d = db((x) => {
      x.kontakte = [{ id: "k1", name: "A", ico: "", tel: "", email: "", geb: "", gruppe: "", notiz: "" }];
      x.buecher = [{ id: "b1", titel: "T", autor: "", status: "gelesen", seiten: 1, bew: 0, notiz: "", date: "2026-01-01" },
                   { id: "b2", titel: "U", autor: "", status: "lesen", seiten: 1, bew: 0, notiz: "", date: "2026-01-01" }];
    });
    expect(wert(d, "Kontakte")).toBe("1");
    expect(wert(d, "Bücher gelesen")).toBe("1");
  });
});
