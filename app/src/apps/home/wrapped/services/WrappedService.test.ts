import { describe, expect, it } from "vitest";
import { createDefaultDB, type DB, type RedOs } from "../../../../database/schema";
import { baueWrapped, zaehleKinoGesehen } from "./WrappedService";

const HEUTE = new Date("2026-07-21T12:00:00");
function db(patch: (d: DB) => void): DB {
  const d = createDefaultDB();
  if (!d.redOs) d.redOs = {} as RedOs;
  patch(d);
  return d;
}
const wert = (karten: { label: string; wert: string }[], label: string) => karten.find((k) => k.label === label)?.wert;

describe("baueWrapped — Welle-1-Kennzahlen", () => {
  it("💧 Wasser summiert in Litern (im Zeitraum)", () => {
    const d = db((x) => { x.gesundheit.wasser = [{ date: "2026-07-05", ml: 2000 }, { date: "2026-07-10", ml: 1500 }, { date: "2025-01-01", ml: 9000 }]; });
    // Monat Juli 2026: (2000+1500)/1000 = 3.5 → gerundet 4 L; 2025 nicht im Monat
    expect(wert(baueWrapped(d, "monat", HEUTE), "Wasser getrunken")).toBe("4 L");
  });

  it("📖 Bücher gelesen zählt nur Status gelesen im Zeitraum", () => {
    const d = db((x) => { x.buecher = [
      { id: "b1", titel: "A", autor: "", status: "gelesen", seiten: 1, bew: 0, notiz: "", date: "2026-03-01" },
      { id: "b2", titel: "B", autor: "", status: "lesen", seiten: 1, bew: 0, notiz: "", date: "2026-03-01" },
    ]; });
    expect(wert(baueWrapped(d, "jahr", HEUTE), "Bücher gelesen")).toBe("1");
  });

  it("📇 Kontakte gesamt (zeitraumunabhängig)", () => {
    const d = db((x) => { x.kontakte = [
      { id: "k1", name: "A", ico: "", tel: "", email: "", geb: "", gruppe: "", notiz: "" },
      { id: "k2", name: "B", ico: "", tel: "", email: "", geb: "", gruppe: "", notiz: "" },
    ]; });
    expect(wert(baueWrapped(d, "jahr", HEUTE), "Kontakte")).toBe("2");
  });

  it("🎬 zaehleKinoGesehen: nur gesehene, im Zeitraum bzw. alle bei alles", () => {
    const filme = [
      { status: "gesehen", gesehenAm: "2026-07-05" },
      { status: "gesehen", gesehenAm: "2025-01-01" },
      { status: "gesehen", gesehenAm: "" },      // ohne Datum
      { status: "geplant", gesehenAm: "2026-07-10" },
    ];
    expect(zaehleKinoGesehen(filme, "monat", HEUTE)).toBe(1); // nur Juli 2026, gesehen
    expect(zaehleKinoGesehen(filme, "jahr", HEUTE)).toBe(1);  // nur 2026, gesehen
    expect(zaehleKinoGesehen(filme, "alles", HEUTE)).toBe(3); // alle gesehenen (auch ohne Datum)
  });

  it("frische DB blendet 0-Werte aus (außer Bilanz)", () => {
    const karten = baueWrapped(createDefaultDB(), "jahr", HEUTE);
    expect(karten.some((k) => k.label === "Wasser getrunken")).toBe(false);
    expect(karten.some((k) => k.label.includes("Bilanz"))).toBe(true);
  });
});
