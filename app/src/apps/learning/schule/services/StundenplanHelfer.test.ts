import { describe, it, expect } from "vitest";
import {
  stundenplanFuerTag, tagIndexHeute, naechsteStunde, wochenstundenProFach,
  freieStunden, belegteStundenGesamt, tagesRahmen,
} from "./StundenplanHelfer";
import type { StundenplanEintrag } from "../../../../database/schema";

let seq = 0;
function e(tag: number, stunde: number, name: string): StundenplanEintrag {
  return { id: "e" + seq++, tag, stunde, name, raum: "", lehrer: "", color: "#888" };
}

const plan: StundenplanEintrag[] = [
  e(0, 3, "Mathe"), e(0, 1, "Deutsch"), e(0, 5, "Mathe"), // Mo: Stunden 1,3,5
  e(1, 2, "Physik"), e(2, 1, "Mathe"),
];

describe("stundenplanFuerTag", () => {
  it("filtert und sortiert nach Stunde", () => {
    expect(stundenplanFuerTag(plan, 0).map((x) => x.stunde)).toEqual([1, 3, 5]);
  });
  it("leerer Tag → []", () => {
    expect(stundenplanFuerTag(plan, 4)).toEqual([]);
  });
});

describe("tagIndexHeute", () => {
  it("Mo=0 … Fr=4", () => {
    expect(tagIndexHeute(new Date(2026, 6, 13))).toBe(0); // Montag
    expect(tagIndexHeute(new Date(2026, 6, 17))).toBe(4); // Freitag
  });
  it("Wochenende → null", () => {
    expect(tagIndexHeute(new Date(2026, 6, 18))).toBeNull(); // Samstag
    expect(tagIndexHeute(new Date(2026, 6, 19))).toBeNull(); // Sonntag
  });
});

describe("naechsteStunde", () => {
  it("findet die nächste Lektion ab einer Stunde", () => {
    expect(naechsteStunde(plan, 0, 2)?.stunde).toBe(3);
    expect(naechsteStunde(plan, 0, 1)?.stunde).toBe(1);
  });
  it("nichts mehr → null", () => {
    expect(naechsteStunde(plan, 0, 6)).toBeNull();
  });
});

describe("wochenstundenProFach", () => {
  it("zählt Lektionen je Fach, absteigend", () => {
    const r = wochenstundenProFach(plan);
    expect(r[0]).toEqual({ name: "Mathe", anzahl: 3 });
    expect(r.find((x) => x.name === "Physik")!.anzahl).toBe(1);
  });
});

describe("freieStunden", () => {
  it("Lücken zwischen erster und letzter Lektion", () => {
    expect(freieStunden(plan, 0)).toEqual([2, 4]); // Mo: 1,3,5 → frei 2 und 4
  });
  it("weniger als 2 Lektionen → keine Freistunden", () => {
    expect(freieStunden(plan, 2)).toEqual([]);
  });
});

describe("belegteStundenGesamt / tagesRahmen", () => {
  it("zählt alle Lektionen", () => {
    expect(belegteStundenGesamt(plan)).toBe(5);
  });
  it("erste und letzte Stunde eines Tages", () => {
    expect(tagesRahmen(plan, 0)).toEqual({ erste: 1, letzte: 5 });
    expect(tagesRahmen(plan, 4)).toBeNull();
  });
});

describe("Edge-Cases", () => {
  it("freieStunden: lückenlose Lektionen → keine Freistunden", () => {
    const p = [e(3, 1, "A"), e(3, 2, "B")]; // Stunden 1,2 direkt hintereinander
    expect(freieStunden(p, 3)).toEqual([]);
  });
  it("wochenstundenProFach überspringt leere/Whitespace-Fachnamen", () => {
    const p = [e(0, 1, "   "), e(0, 2, "Mathe"), e(0, 3, "Mathe")];
    expect(wochenstundenProFach(p)).toEqual([{ name: "Mathe", anzahl: 2 }]);
  });
});
