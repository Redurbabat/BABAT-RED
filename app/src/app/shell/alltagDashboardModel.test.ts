import { describe, expect, it } from "vitest";
import type { DB } from "../../../database/schema";
import { alltagUebersicht } from "./alltagDashboardModel";

type Data = Pick<DB, "einkaufsliste" | "erinnerungen" | "kontakte">;

function fixture(): Data {
  return {
    einkaufsliste: [
      { id: "e1", name: "Brot", menge: "1", kat: "Lebensmittel", done: false },
      { id: "e2", name: "Milch", menge: "1", kat: "Lebensmittel", done: true },
      { id: "e3", name: "Äpfel", menge: "3", kat: "Lebensmittel", done: false },
    ],
    erinnerungen: [
      { id: "r1", text: "Später", zeit: 5, repeat: "einmal", erledigt: false },
      { id: "r2", text: "Fertig", zeit: 1, repeat: "einmal", erledigt: true },
      { id: "r3", text: "Früher", zeit: 2, repeat: "einmal", erledigt: false },
      { id: "r4", text: "Unbekannt", zeit: Number.NaN, repeat: "einmal", erledigt: false },
      { id: "r5", text: "Noch etwas", zeit: 3, repeat: "einmal", erledigt: false },
      { id: "r6", text: "Zusätzlich", zeit: 4, repeat: "einmal", erledigt: false },
    ],
    kontakte: [],
  };
}

describe("Alltag – local overview model", () => {
  it("excludes completed shopping items and reminders and counts the real data", () => {
    const result = alltagUebersicht(fixture());
    expect(result.offeneEinkaeufe).toBe(2);
    expect(result.offeneArtikel.map((x) => x.id)).toEqual(["e1", "e3"]);
    expect(result.anstehend).toBe(5);
    expect(result.kontaktAnzahl).toBe(0);
  });

  it("shows at most four upcoming reminders, sorted, without a malformed timestamp first", () => {
    const result = alltagUebersicht(fixture());
    expect(result.naechsteErinnerungen.map((x) => x.id)).toEqual(["r3", "r5", "r6", "r1"]);
  });

  it("does not mutate personal database arrays or silently mark entries complete", () => {
    const original = fixture();
    const beforeItems = original.einkaufsliste.map((x) => ({ ...x }));
    const beforeReminders = original.erinnerungen.map((x) => ({ ...x }));
    const beforeOrder = original.erinnerungen.map((x) => x.id);
    alltagUebersicht(original);
    expect(original.einkaufsliste).toEqual(beforeItems);
    expect(original.erinnerungen).toEqual(beforeReminders);
    expect(original.erinnerungen.map((x) => x.id)).toEqual(beforeOrder);
  });

  it("handles empty data without synthetic tasks", () => {
    const result = alltagUebersicht({ einkaufsliste: [], erinnerungen: [], kontakte: [] });
    expect(result.offeneEinkaeufe).toBe(0);
    expect(result.anstehend).toBe(0);
    expect(result.naechsteErinnerungen).toEqual([]);
  });
});
