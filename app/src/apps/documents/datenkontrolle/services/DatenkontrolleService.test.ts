import { describe, expect, it } from "vitest";
import {
  createDefaultDB,
  createDefaultRedOs,
  type DB,
} from "../../../../database/schema";
import {
  exportiereAlles,
  pruefeImport,
  wendeImportAn,
  type ImportModus,
} from "./DatenkontrolleService";

const JETZT = "2026-07-25T13:00:00.000Z";

describe("DatenkontrolleService", () => {
  it("nutzt für Export und Import dasselbe kanonische Format", () => {
    const db = createDefaultDB();
    db.profil.name = "Roundtrip";
    db.flashcards.push({
      id: "karte-1",
      fachId: "fach-1",
      front: "Vorne",
      back: "Hinten",
    });

    const text = exportiereAlles(db, JETZT);
    const befund = pruefeImport(text);

    expect(befund).toMatchObject({
      ok: true,
      quelle: "kanonisch",
      version: "RED 1.0",
      exportiert: JETZT,
      daten: db,
    });
    expect(befund.bereiche).toContainEqual({ name: "Lernkarten", anzahl: 1 });
  });

  it("führt Objekt-Arrays nach stabiler ID zusammen und verliert keine Unterlisten", () => {
    const lokal = createDefaultDB();
    lokal.todos = [
      { id: "gleich", text: "Lokaler Text", done: false, prio: "mittel" },
      { id: "nur-lokal", text: "Bleibt", done: false, prio: "niedrig" },
    ];
    lokal.flashcards = [{
      id: "karte",
      fachId: "fach",
      front: "Alt",
      back: "Lokal",
      tags: ["lokal", "geteilt"],
    }];
    lokal.gesundheit.wasser = [{ date: "2026-07-25", ml: 250 }];

    const importiert = createDefaultDB();
    importiert.todos = [
      { id: "gleich", text: "Importierter Text", done: true, prio: "hoch" },
      { id: "nur-import", text: "Kommt hinzu", done: false, prio: "hoch" },
    ];
    importiert.flashcards = [{
      id: "karte",
      fachId: "fach",
      front: "Neu",
      back: "Import",
      tags: ["geteilt", "import"],
    }];
    importiert.gesundheit.wasser = [
      { date: "2026-07-25", ml: 250 },
      { date: "2026-07-25", ml: 500 },
    ];

    wendeImportAn(importiert, "zusammenfuehren", { snapshot: () => undefined })(lokal);

    expect(lokal.todos).toEqual([
      { id: "gleich", text: "Importierter Text", done: true, prio: "hoch" },
      { id: "nur-lokal", text: "Bleibt", done: false, prio: "niedrig" },
      { id: "nur-import", text: "Kommt hinzu", done: false, prio: "hoch" },
    ]);
    expect(lokal.flashcards).toEqual([{
      id: "karte",
      fachId: "fach",
      front: "Neu",
      back: "Import",
      tags: ["lokal", "geteilt", "import"],
    }]);
    expect(lokal.gesundheit.wasser).toEqual([
      { date: "2026-07-25", ml: 250 },
      { date: "2026-07-25", ml: 500 },
    ]);
  });

  it.each<ImportModus>(["zusammenfuehren", "ersetzen"])(
    "fordert vor %s einen Snapshot des unveränderten Zustands an",
    (modus) => {
      const lokal = createDefaultDB();
      lokal.profil.name = "Vorher";
      const importiert = createDefaultDB();
      importiert.profil.name = "Nachher";
      let snapshotName = "";
      let nameBeimSnapshot = "";

      wendeImportAn(importiert, modus, {
        jetztIso: () => JETZT,
        snapshot: (name) => {
          snapshotName = name;
          nameBeimSnapshot = lokal.profil.name;
        },
      })(lokal);

      expect(snapshotName).toBe(`vor-import-${modus}-${JETZT}`);
      expect(nameBeimSnapshot).toBe("Vorher");
      expect(lokal.profil.name).toBe("Nachher");
    },
  );

  it("lässt die DB unverändert, wenn der Snapshot synchron fehlschlägt", () => {
    const lokal = createDefaultDB();
    lokal.profil.name = "Unverändert";
    const vorher = JSON.stringify(lokal);
    const importiert = createDefaultDB();
    importiert.profil.name = "Darf nicht ankommen";

    expect(() => wendeImportAn(importiert, "ersetzen", {
      snapshot: () => {
        throw new Error("IDB nicht verfügbar");
      },
    })(lokal)).toThrow("Sicherheits-Snapshot vor dem Import fehlgeschlagen.");

    expect(JSON.stringify(lokal)).toBe(vorher);
  });

  it("validiert ungültige Importdaten vor Snapshot und Mutation", () => {
    const lokal = createDefaultDB();
    const vorher = JSON.stringify(lokal);
    let snapshots = 0;
    const kaputt = {
      ...createDefaultDB(),
      todos: { id: "keine-liste" },
    } as unknown as DB;

    expect(() => wendeImportAn(kaputt, "zusammenfuehren", {
      snapshot: () => { snapshots += 1; },
    })).toThrow();

    expect(snapshots).toBe(0);
    expect(JSON.stringify(lokal)).toBe(vorher);
  });

  it("ergänzt beim Replace eines nackten Altdaten-Fragments heutige Pflichtfelder", () => {
    const lokal = createDefaultDB();
    lokal.todos.push({ id: "alt", text: "Wird ersetzt", done: false, prio: "niedrig" });
    const fragment = {
      profil: { name: "Legacy", emoji: "🔴", email: "" },
      todos: [{ id: "neu", text: "Restore", done: false, prio: "hoch" }],
    } as unknown as DB;

    wendeImportAn(fragment, "ersetzen", { snapshot: () => undefined })(lokal);

    expect(lokal.profil.name).toBe("Legacy");
    expect(lokal.todos).toEqual([{ id: "neu", text: "Restore", done: false, prio: "hoch" }]);
    expect(lokal.settings).toBeDefined();
    expect(lokal.kategorien.length).toBeGreaterThan(0);
  });

  it("wendet vor dem Import dieselbe Migration und Fitness-Heilung wie der App-Start an", () => {
    const lokal = createDefaultDB();
    const legacy = createDefaultDB();
    legacy.schemaVersion = 1;
    legacy.redOs = createDefaultRedOs();
    legacy.redOs.fitness = {
      version: 1,
      mealEntries: "kaputt",
      customLegacyField: { keep: true },
    } as unknown as NonNullable<typeof legacy.redOs>["fitness"];

    wendeImportAn(legacy, "ersetzen", { snapshot: () => undefined })(lokal);

    expect(lokal.schemaVersion).toBe(2);
    expect(lokal.redOs!.fitness?.version).toBe(2);
    expect(lokal.redOs!.fitness?.mealEntries).toEqual([]);
    expect(
      (lokal.redOs!.fitness as unknown as Record<string, unknown>).customLegacyField,
    ).toEqual({ keep: true });
  });
});
