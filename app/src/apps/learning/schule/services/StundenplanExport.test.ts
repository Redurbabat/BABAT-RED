import { describe, it, expect } from "vitest";
import {
  stundenBeginn, stundenEnde, montagIso, addTage,
  stundenplanCsvDaten, stundenplanWochenTermine,
} from "./StundenplanExport";
import { WOCHENTAGE } from "./StundenplanHelfer";
import type { StundenplanEintrag } from "../../../../database/schema";

function e(tag: number, stunde: number, name: string, raum = "", lehrer = ""): StundenplanEintrag {
  return { id: `${tag}-${stunde}`, tag, stunde, name, raum, lehrer, color: "#888" };
}

// Mo: Deutsch(1), Mathe(3) — Mi: Physik(1). Bewusst unsortiert eingegeben.
const plan: StundenplanEintrag[] = [
  e(0, 3, "Mathe", "A12", "Frau B"),
  e(0, 1, "Deutsch", "B01", "Herr K"),
  e(2, 1, "Physik"),
];

describe("stundenBeginn / stundenEnde", () => {
  it("Stunde n beginnt (7+n) Uhr, endet (8+n) Uhr", () => {
    expect(stundenBeginn(1)).toBe("08:00");
    expect(stundenBeginn(3)).toBe("10:00");
    expect(stundenBeginn(8)).toBe("15:00");
    expect(stundenEnde(1)).toBe("09:00");
    expect(stundenEnde(8)).toBe("16:00");
  });
});

describe("montagIso", () => {
  it("liefert den Montag der Woche (Mo 2026-07-13 … So 2026-07-19)", () => {
    expect(montagIso(new Date(2026, 6, 13))).toBe("2026-07-13"); // Montag selbst
    expect(montagIso(new Date(2026, 6, 15))).toBe("2026-07-13"); // Mittwoch
    expect(montagIso(new Date(2026, 6, 19))).toBe("2026-07-13"); // Sonntag → selbe Woche
  });
});

describe("addTage", () => {
  it("addiert Tage mit Monatsübertrag", () => {
    expect(addTage("2026-07-13", 2)).toBe("2026-07-15");
    expect(addTage("2026-07-30", 3)).toBe("2026-08-02"); // Juli hat 31 Tage
    expect(addTage("2026-07-13", 0)).toBe("2026-07-13");
  });
});

describe("stundenplanCsvDaten", () => {
  it("sortiert nach Tag/Stunde und mappt die Spalten", () => {
    const { kopf, zeilen } = stundenplanCsvDaten(plan, WOCHENTAGE);
    expect(kopf).toEqual(["Tag", "Stunde", "Fach", "Raum", "Lehrer"]);
    expect(zeilen).toEqual([
      ["Mo", 1, "Deutsch", "B01", "Herr K"],
      ["Mo", 3, "Mathe", "A12", "Frau B"],
      ["Mi", 1, "Physik", "", ""],
    ]);
  });
  it("lässt die Eingabe unverändert (reine Funktion)", () => {
    const kopie = [...plan];
    stundenplanCsvDaten(plan, WOCHENTAGE);
    expect(plan).toEqual(kopie);
  });
});

describe("stundenplanWochenTermine", () => {
  const termine = stundenplanWochenTermine(plan, "2026-07-13");

  it("datiert jede Lektion in die Woche und setzt Zeiten", () => {
    expect(termine[0]).toEqual({
      title: "🕐 Deutsch · Herr K",
      date: "2026-07-13",
      time: "08:00",
      endTime: "09:00",
      ort: "B01",
    });
    expect(termine[1]).toEqual({
      title: "🕐 Mathe · Frau B",
      date: "2026-07-13",
      time: "10:00",
      endTime: "11:00",
      ort: "A12",
    });
  });

  it("Mittwoch-Lektion landet auf +2 Tage; leerer Raum/Lehrer → kein Ort/Suffix", () => {
    expect(termine[2].date).toBe("2026-07-15");
    expect(termine[2].title).toBe("🕐 Physik");
    expect(termine[2].ort).toBeUndefined();
  });
});
