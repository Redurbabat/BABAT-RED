import { describe, expect, it } from "vitest";
import { naechstesFreiesFenster, redInsight, type InsightInput } from "./RedInsightService";

const basis = (patch: Partial<InsightInput> = {}): InsightInput => ({
  now: new Date("2026-09-12T14:00:00"),
  events: [],
  tasks: [],
  sleepHours: 8,
  waterMl: 2_000,
  waterGoalMl: 2_000,
  ...patch,
});

describe("redInsight", () => {
  it("meldet überfällige Aufgaben zuerst", () => {
    const insight = redInsight(basis({
      tasks: [{ title: "Rechnung bezahlen", priority: "medium", dueAt: "2026-09-10" }],
      events: [{ title: "Training", startsAt: "2026-09-12T14:20:00", allDay: false }],
    }));
    expect(insight.id).toBe("ueberfaellig");
    expect(insight.detail).toContain("Rechnung bezahlen");
    expect(insight.action?.tab).toBe("fokus");
  });

  it("warnt vor dem nächsten Termin innerhalb von 90 Minuten", () => {
    const insight = redInsight(basis({
      events: [{ title: "Schule", startsAt: "2026-09-12T14:30:00", allDay: false }],
    }));
    expect(insight.id).toBe("naechster-termin");
    expect(insight.headline).toContain("30 Minuten");
  });

  it("schlägt ein konkretes Fokusfenster mit Uhrzeiten vor", () => {
    const insight = redInsight(basis({
      tasks: [{ title: "Prüfung vorbereiten", priority: "high" }],
      events: [{ title: "Abendessen", startsAt: "2026-09-12T19:00:00", endsAt: "2026-09-12T20:00:00", allDay: false }],
    }));
    expect(insight.id).toBe("fokusfenster");
    expect(insight.headline).toContain("14:00");
    expect(insight.headline).toContain("19:00");
    expect(insight.detail).toContain("Prüfung vorbereiten");
  });

  it("nennt Schlafmangel, wenn nichts Dringenderes ansteht", () => {
    const insight = redInsight(basis({ sleepHours: 5.5 }));
    expect(insight.id).toBe("schlaf");
    expect(insight.headline).toContain("5.5");
  });

  it("nennt den Trinkrückstand erst am Nachmittag", () => {
    expect(redInsight(basis({ waterMl: 500, now: new Date("2026-09-12T09:00:00") })).id).not.toBe("wasser");
    expect(redInsight(basis({ waterMl: 500 })).id).toBe("wasser");
  });

  it("bleibt ohne Daten ruhig und bietet trotzdem eine Handlung", () => {
    const insight = redInsight(basis({ sleepHours: null }));
    expect(insight.id).toBe("frei");
    expect(insight.action).toBeDefined();
  });
});

describe("naechstesFreiesFenster", () => {
  it("überspringt belegte Blöcke und liefert die erste echte Lücke", () => {
    const fenster = naechstesFreiesFenster(basis({
      events: [
        { title: "Meeting", startsAt: "2026-09-12T14:00:00", endsAt: "2026-09-12T15:00:00", allDay: false },
        { title: "Termin", startsAt: "2026-09-12T15:10:00", endsAt: "2026-09-12T16:00:00", allDay: false },
        { title: "Training", startsAt: "2026-09-12T18:00:00", endsAt: "2026-09-12T19:00:00", allDay: false },
      ],
    }));
    expect(fenster).toEqual({ von: 16 * 60, bis: 18 * 60 });
  });

  it("meldet null, wenn der Rest des Tages verplant ist", () => {
    const fenster = naechstesFreiesFenster(basis({
      now: new Date("2026-09-12T21:50:00"),
      events: [],
    }));
    expect(fenster).toBeNull();
  });

  it("ignoriert ganztägige Einträge", () => {
    const fenster = naechstesFreiesFenster(basis({
      events: [{ title: "Ferien", startsAt: "2026-09-12T00:00:00", allDay: true }],
    }));
    expect(fenster).toEqual({ von: 14 * 60, bis: 22 * 60 });
  });
});
