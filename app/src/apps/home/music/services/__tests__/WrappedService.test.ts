import { describe, it, expect } from "vitest";
import { baueWrapped } from "../WrappedService";

describe("baueWrapped", () => {
  const heute = new Date(2026, 6, 11); // Juli 2026 (Monat 0-basiert)

  it("summiert nur den aktuellen Monat + zählt aktive Tage", () => {
    const w = baueWrapped({
      fokusMinuten: { "2026-07-01": 30, "2026-07-10": 20, "2026-06-30": 99, "2026-07-05": 0 },
    }, heute);
    expect(w.monatLabel).toBe("Juli 2026");
    expect(w.minuten).toBe(50);
    expect(w.aktiveTage).toBe(2);
    expect(w.vormonatMinuten).toBe(99); // #317
  });

  it("Jahreswechsel: Vormonat von Januar ist Dezember des Vorjahres", () => {
    const w = baueWrapped({ fokusMinuten: { "2026-01-02": 10, "2025-12-31": 44 } }, new Date(2026, 0, 15));
    expect(w.minuten).toBe(10);
    expect(w.vormonatMinuten).toBe(44);
  });

  it("Top-Klang aus klangNutzung, Top-Titel aus hoerVerlauf", () => {
    const w = baueWrapped({
      klangNutzung: { regen: 2, meer: 7 },
      hoerVerlauf: [
        { titel: "A", quelle: "lokal", zeit: "2026-07-01T10:00:00Z" },
        { titel: "B", quelle: "youtube", zeit: "2026-07-01T11:00:00Z" },
        { titel: "A", quelle: "lokal", zeit: "2026-07-02T10:00:00Z" },
      ],
    }, heute);
    expect(w.topKlang).toBe("meer");
    expect(w.topTitel).toBe("A");
    expect(w.quellen).toEqual({ klangwelten: 9, lokal: 2, youtube: 1 });
  });

  it("leerer Zustand → Nullwerte statt Crash", () => {
    const w = baueWrapped({}, heute);
    expect(w.minuten).toBe(0);
    expect(w.topKlang).toBeNull();
    expect(w.topTitel).toBeNull();
  });
});
