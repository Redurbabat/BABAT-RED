import { describe, expect, it } from "vitest";
import { createDefaultDB } from "../../../../database/schema";
import { buildNexusSnapshot, chooseNexusMission, type NexusMetrics } from "./NexusDashboardService";

const EMPTY_METRICS: NexusMetrics = {
  dueCards: 0,
  overdueHomework: 0,
  openHomework: 0,
  eventsToday: 0,
  openTodos: 0,
  notes: 0,
};

describe("NexusDashboardService", () => {
  it("priorisiert eine faellige Recall-Session", () => {
    const mission = chooseNexusMission({ ...EMPTY_METRICS, dueCards: 4, overdueHomework: 2 });

    expect(mission.tab).toBe("recall");
    expect(mission.title).toContain("4");
  });

  it("priorisiert danach ueberfaellige Schulaufgaben", () => {
    const mission = chooseNexusMission({ ...EMPTY_METRICS, overdueHomework: 2, openHomework: 2 });

    expect(mission.tab).toBe("schule");
    expect(mission.action).toBe("Aufgaben öffnen");
  });

  it("fuehrt einen leeren neuen Nutzer sicher ins Brain", () => {
    const mission = chooseNexusMission(EMPTY_METRICS);

    expect(mission.tab).toBe("wissen");
  });

  it("leitet einen stabilen Snapshot ohne Datenmutationen ab", () => {
    const db = createDefaultDB();
    const before = JSON.stringify(db);
    const snapshot = buildNexusSnapshot(db, new Date("2026-07-13T12:00:00"));

    expect(snapshot.noteCount).toBe(0);
    expect(snapshot.monthlyBalance).toBe(0);
    expect(snapshot.mission.tab).toBe("wissen");
    expect(JSON.stringify(db)).toBe(before);
  });
});
