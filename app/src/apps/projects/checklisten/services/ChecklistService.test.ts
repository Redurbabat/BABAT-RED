import { describe, expect, it } from "vitest";
import {
  fortschritt, toggleItem, addItem, entferneItem, zuruecksetzen,
  ersetzeListe, addListe, entferneListe, beispiele, type Checkliste,
} from "./ChecklistService";

const liste = (): Checkliste => ({
  id: "l1", name: "Test", emoji: "📋",
  items: [{ id: "a", text: "eins", done: false }, { id: "b", text: "zwei", done: true }],
});

describe("ChecklistService", () => {
  it("fortschritt rechnet Prozent", () => {
    expect(fortschritt(liste())).toEqual({ erledigt: 1, gesamt: 2, prozent: 50 });
    expect(fortschritt({ id: "x", name: "", emoji: "", items: [] }).prozent).toBe(0);
  });

  it("toggleItem ist rein und schaltet um", () => {
    const l = liste();
    const l2 = toggleItem(l, "a");
    expect(l2.items[0].done).toBe(true);
    expect(l.items[0].done).toBe(false); // Original unverändert
  });

  it("addItem trimmt und ignoriert Leeres", () => {
    expect(addItem(liste(), "  drei  ", "c").items).toHaveLength(3);
    expect(addItem(liste(), "   ", "c").items).toHaveLength(2);
    expect(addItem(liste(), "drei", "c").items[2].text).toBe("drei");
  });

  it("entferneItem entfernt gezielt", () => {
    expect(entferneItem(liste(), "b").items.map((i) => i.id)).toEqual(["a"]);
  });

  it("zuruecksetzen hakt alles ab", () => {
    expect(zuruecksetzen(liste()).items.every((i) => !i.done)).toBe(true);
  });

  it("Sammlungs-Operationen sind rein", () => {
    const alle = [liste()];
    expect(addListe(alle, { ...liste(), id: "l2" })).toHaveLength(2);
    expect(entferneListe(alle, "l1")).toHaveLength(0);
    const geaendert = { ...liste(), name: "Neu" };
    expect(ersetzeListe(alle, geaendert)[0].name).toBe("Neu");
    expect(alle).toHaveLength(1); // Original unverändert
  });

  it("beispiele liefert gültige Vorlagen", () => {
    const b = beispiele();
    expect(b.length).toBeGreaterThanOrEqual(2);
    expect(b.every((l) => l.items.length > 0 && l.items.every((i) => !i.done))).toBe(true);
  });
});
