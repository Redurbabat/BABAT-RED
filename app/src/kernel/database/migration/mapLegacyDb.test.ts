import { describe, expect, it } from "vitest";
import { createDefaultDB, createDefaultRedOs } from "../../../database/schema";
import { LEGACY_MAPPED_TABLES, mapLegacyDb, mappedCounts } from "./mapLegacyDb";

describe("mapLegacyDb", () => {
  it("kopiert zentrale Sammlungen mit deterministischen IDs und ohne Inhaltsverlust", () => {
    const db = createDefaultDB();
    db.todos.push({ id: "todo-1", text: "Projekt prüfen", done: false, prio: "hoch" });
    db.kalender.push({
      id: "event-1",
      title: "Arbeit",
      date: "2026-08-09",
      endDate: "2026-08-09",
      time: "08:00",
      endTime: "17:00",
      ort: "Basel",
      catId: "k1",
      recur: "none",
      recurUntil: "",
      note: "Notiz",
    });
    db.redOs = {
      notizen: [{
        id: "note-1",
        titel: "Plan",
        inhalt: "# Inhalt\nUnverändert",
        ordner: "projects",
        favorit: true,
        vorlage: false,
        erstellt: "2026-08-09T08:00:00.000Z",
        geaendert: "2026-08-09T09:00:00.000Z",
      }],
      chats: [],
      memory: { kurzzeit: [], mittelfristig: [], langzeit: [] },
      lernplan: [],
      quizVerlauf: [],
      automatikLog: [],
      letzterDailyRun: "",
      letzteWeeklyWoche: "",
      ollamaUrl: "http://localhost:11434",
      ollamaModel: "test",
    };

    const first = mapLegacyDb(db, "2026-08-09T10:00:00.000Z");
    const second = mapLegacyDb(db, "2026-08-09T10:00:00.000Z");

    expect(first.tasks[0]?.id).toBe("legacy:todo:todo-1");
    expect(first.tasks[0]?.priority).toBe("high");
    expect(first.calendarEvents[0]?.startsAt).toBe("2026-08-09T08:00:00");
    expect(first.noteBlocks[0]?.content).toBe("# Inhalt\nUnverändert");
    expect(first).toEqual(second);
  });

  it("behandelt Tresor, Tagebuch und Intima dauerhaft als neverAi", () => {
    const db = createDefaultDB();
    db.passwoerter.push({
      id: "vault-1",
      srv: "Beispiel",
      usr: "lokal",
      secret: { v: 1, iv: "iv", data: "cipher" },
      note: "privat",
    });
    db.tagebuch.push({ id: "journal-1", date: "2026-08-09", mood: "ruhig", text: "privat", dank: "lokal" });
    db.redOs = {
      ...createDefaultRedOs(),
      intima: { reflexionen: [{ id: "intima-1", datum: "2026-08-09", frage: "Frage", text: "Antwort" }] },
    };

    const mapped = mapLegacyDb(db, "2026-08-09T10:00:00.000Z");
    expect(mapped.vaultEntries.every((entry) => entry.privacyClass === "neverAi")).toBe(true);
    expect(mapped.journalEntries.every((entry) => entry.privacyClass === "neverAi")).toBe(true);
    expect(mapped.intimaRecords.every((entry) => entry.privacyClass === "neverAi")).toBe(true);
  });

  it("liefert für jede deklarierte Migrationstabelle eine prüfbare Anzahl", () => {
    const counts = mappedCounts(mapLegacyDb(createDefaultDB()));
    expect(Object.keys(counts)).toEqual(LEGACY_MAPPED_TABLES);
    expect(Object.values(counts).every((count) => Number.isInteger(count) && count >= 0)).toBe(true);
  });
});
