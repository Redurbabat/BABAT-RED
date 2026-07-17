import { describe, it, expect } from "vitest";
import type { DB, WissenNotiz } from "../../../../database/schema";
import { createDefaultDB } from "../../../../database/schema";
import { regelVorschlaege, addKartenAusVorschlaegen } from "./KartenVorschlagService";

/* Unit-Tests fuer die deterministischen Helfer des KartenVorschlagService.
 * kiVorschlaege() ist bewusst NICHT abgedeckt (asynchroner KI-Aufruf). */

/* ---------- kleine Test-Fabrik (nur Pflichtfelder) ---------- */
function notiz(
  p: Partial<WissenNotiz> & Pick<WissenNotiz, "titel" | "inhalt">,
): WissenNotiz {
  return {
    id: p.id ?? "n1",
    titel: p.titel,
    inhalt: p.inhalt,
    ordner: p.ordner ?? "inbox",
    favorit: p.favorit ?? false,
    vorlage: p.vorlage ?? false,
    erstellt: p.erstellt ?? "2026-01-01T00:00:00Z",
    geaendert: p.geaendert ?? "2026-01-01T00:00:00Z",
  };
}

/* ============================================================ */
describe("regelVorschlaege", () => {
  it("wandelt Begriff-Doppelpunkt-Zeilen in front/back-Vorschlaege um", () => {
    const inhalt = [
      "- Photosynthese: Umwandlung von Licht in Energie",
      "- **Mitose**: Zellteilung der Koerperzellen",
      "Eine normale Zeile ohne Doppelpunkt-Muster",
      "* Osmose: Diffusion durch eine Membran",
    ].join("\n");
    const vorschlaege = regelVorschlaege([notiz({ titel: "Biologie", inhalt })]);
    expect(vorschlaege).toEqual([
      { front: "Photosynthese", back: "Umwandlung von Licht in Energie" },
      { front: "Mitose", back: "Zellteilung der Koerperzellen" },
      { front: "Osmose", back: "Diffusion durch eine Membran" },
    ]);
  });

  it("ueberspringt Vorlagen und Archiv-Notizen komplett", () => {
    const inhalt = "- Begriff: eine Erklaerung dazu";
    expect(
      regelVorschlaege([notiz({ titel: "V", inhalt, vorlage: true })]),
    ).toEqual([]);
    expect(
      regelVorschlaege([notiz({ titel: "A", inhalt, ordner: "archive" })]),
    ).toEqual([]);
  });

  it("ignoriert zu kurze Begriffe (<2) und zu kurze Erklaerungen (<3)", () => {
    const inhalt = ["- A: Erklaerung lang genug", "- Begriff: xy"].join("\n");
    expect(regelVorschlaege([notiz({ titel: "T", inhalt })])).toEqual([]);
  });

  it("liefert ein leeres Array ohne passende Zeilen", () => {
    expect(regelVorschlaege([])).toEqual([]);
    expect(
      regelVorschlaege([notiz({ titel: "Leer", inhalt: "nur Fliesstext" })]),
    ).toEqual([]);
  });

  it("sammelt Paare ueber mehrere Notizen in Reihenfolge", () => {
    const a = notiz({ id: "a", titel: "Eins", inhalt: "- Alpha: erste Erklaerung" });
    const b = notiz({ id: "b", titel: "Zwei", inhalt: "- Beta: zweite Erklaerung" });
    expect(regelVorschlaege([a, b])).toEqual([
      { front: "Alpha", back: "erste Erklaerung" },
      { front: "Beta", back: "zweite Erklaerung" },
    ]);
  });
});

/* ============================================================ */
describe("addKartenAusVorschlaegen", () => {
  it("legt je Vorschlag eine Karte mit fachId/front/back und eigener id an", () => {
    const d: DB = createDefaultDB();
    addKartenAusVorschlaegen("f1", [
      { front: "Frage A", back: "Antwort A" },
      { front: "Frage B", back: "Antwort B" },
    ])(d);

    expect(d.flashcards).toHaveLength(2);
    expect(d.flashcards.map((k) => ({ fachId: k.fachId, front: k.front, back: k.back }))).toEqual([
      { fachId: "f1", front: "Frage A", back: "Antwort A" },
      { fachId: "f1", front: "Frage B", back: "Antwort B" },
    ]);
    // jede Karte bekommt eine nicht-leere, eindeutige id
    const ids = d.flashcards.map((k) => k.id);
    expect(ids.every((id) => typeof id === "string" && id.length > 0)).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("haengt an bestehende Karten an, ohne sie zu verlieren", () => {
    const d: DB = createDefaultDB();
    d.flashcards = [{ id: "alt", fachId: "f0", front: "Alt", back: "Bestand" }];
    addKartenAusVorschlaegen("f1", [{ front: "Neu", back: "Karte" }])(d);

    expect(d.flashcards).toHaveLength(2);
    expect(d.flashcards[0]).toEqual({ id: "alt", fachId: "f0", front: "Alt", back: "Bestand" });
    expect(d.flashcards[1]).toMatchObject({ fachId: "f1", front: "Neu", back: "Karte" });
  });

  it("mit leerer Vorschlagsliste bleibt der Bestand unveraendert", () => {
    const d: DB = createDefaultDB();
    d.flashcards = [{ id: "alt", fachId: "f0", front: "Alt", back: "Bestand" }];
    addKartenAusVorschlaegen("f1", [])(d);
    expect(d.flashcards).toHaveLength(1);
  });

  it("ist duplikatsicher: zweimaliges Anwenden legt die Karte nur einmal an", () => {
    const d: DB = createDefaultDB();
    const mut = addKartenAusVorschlaegen("f1", [{ front: "Gleich", back: "Inhalt" }]);
    mut(d);
    mut(d);
    expect(d.flashcards).toHaveLength(1); // W28-Fix: Dedup nach front+back
  });
  it("Dedup ist case-insensitiv und ignoriert nur den doppelten Vorschlag", () => {
    const d: DB = createDefaultDB();
    addKartenAusVorschlaegen("f1", [{ front: "Alpha", back: "eins" }])(d);
    addKartenAusVorschlaegen("f1", [{ front: "ALPHA", back: " eins " }, { front: "Beta", back: "zwei" }])(d);
    expect(d.flashcards.map((k) => k.front)).toEqual(["Alpha", "Beta"]);
  });
});
