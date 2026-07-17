import { describe, expect, it } from "vitest";
import { baueWeeklyReviewDetail } from "./ReasoningService";
import { dbStore } from "../../../../database/store";
import type { DB } from "../../../../database/schema";

/* Der strukturierte Wochenrückblick ist eine reine Ableitung — prüft, dass die
 * Kernabschnitte da sind und Finanz-/Gewohnheits-Zahlen korrekt einfließen. */

const HEUTE = "2026-03-10";

describe("baueWeeklyReviewDetail", () => {
  it("enthält immer den Lern-Abschnitt und den Wissen-Abschnitt", () => {
    const md = baueWeeklyReviewDetail(dbStore.getSnapshot(), HEUTE);
    expect(md).toContain("### 📚 Lernen");
    expect(md).toContain("### 🧠 Wissen & Aufgaben");
    expect(md).toContain("Streak:");
  });

  it("rechnet den Finanz-Saldo des laufenden Monats korrekt", () => {
    const base = dbStore.getSnapshot();
    const db = {
      ...base,
      finanzen: {
        ...base.finanzen,
        eintraege: [
          { id: "a", typ: "ein", betrag: 1000, date: "2026-03-02", kategorie: "Lohn", beschreibung: "" },
          { id: "b", typ: "aus", betrag: 300, date: "2026-03-05", kategorie: "Essen", beschreibung: "" },
          { id: "c", typ: "aus", betrag: 999, date: "2026-02-28", kategorie: "Alt", beschreibung: "" },
        ],
      },
    } as unknown as DB;
    const md = baueWeeklyReviewDetail(db, HEUTE);
    expect(md).toContain("### 💰 Finanzen (Monat)");
    expect(md).toContain("Saldo 700 CHF"); // 1000 − 300 (Februar-Eintrag zählt nicht)
  });
});
