import { describe, expect, it } from "vitest";
import {
  ernaehrungAnsichtAusPfad,
} from "./ErnaehrungNavigation";

describe("Ernährungs-Navigationsbrücke", () => {
  it("liest eine gültige Unteransicht deterministisch aus der Route", () => {
    expect(ernaehrungAnsichtAusPfad(["rezepte"])).toEqual({
      ansicht: "rezepte",
      kanonisch: true,
    });
  });

  it("fällt bei leeren oder manipulierten Pfaden sicher auf Heute zurück", () => {
    expect(ernaehrungAnsichtAusPfad(undefined)).toEqual({
      ansicht: "heute",
      kanonisch: false,
    });
    expect(ernaehrungAnsichtAusPfad(["unbekannt"])).toEqual({
      ansicht: "heute",
      kanonisch: false,
    });
    expect(ernaehrungAnsichtAusPfad(["plan", "extra"])).toEqual({
      ansicht: "heute",
      kanonisch: false,
    });
  });
});
