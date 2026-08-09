import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { RedDatabase } from "../database/RedDatabase";
import { setRedDatabaseForTests } from "../database/databaseInstance";
import { kernelEventBus } from "../events/eventBus";
import { QuickCaptureService } from "./QuickCaptureService";

let database: RedDatabase;

beforeEach(() => {
  database = new RedDatabase(`quick-capture-${crypto.randomUUID()}`);
  setRedDatabaseForTests(database);
  kernelEventBus.clearForTests();
});

afterEach(async () => {
  setRedDatabaseForTests(undefined);
  await database.delete();
});

describe("QuickCaptureService", () => {
  it("speichert Mahlzeit und Workout strukturiert und sendet typisierte Events", async () => {
    const service = new QuickCaptureService();

    await service.capture({ type: "meal", title: "Mittagessen", date: "2026-08-09", time: "12:30" });
    await service.capture({ type: "workout", title: "Push B", date: "2026-08-09", time: "17:30" });

    expect(await database.meals.count()).toBe(1);
    expect((await database.meals.toArray())[0]?.eatenAt).toBe("2026-08-09T12:30:00");
    expect(await database.workouts.count()).toBe(1);
    expect((await database.workouts.toArray())[0]?.startedAt).toBe("2026-08-09T17:30:00");
    expect(kernelEventBus.recentEvents()
      .map((event) => event.name)
      .filter((name) => name === "workout.started" || name === "meal.logged")).toEqual([
      "workout.started",
      "meal.logged",
    ]);
  });

  it("speichert Dokumente und Sprachmemos lokal mit SHA-256-Deduplizierung", async () => {
    const service = new QuickCaptureService();
    const document = new File(["lokaler Inhalt"], "scan.txt", { type: "text/plain" });
    const voice = new File(["audio"], "memo.webm", { type: "audio/webm" });

    await service.capture({ type: "file", file: document });
    await service.capture({ type: "voice", file: voice });

    expect(await database.fileMetadata.count()).toBe(2);
    expect(await database.fileBlobs.count()).toBe(2);
    const documentTypes = (await database.documents.toArray()).map((entry) => entry.documentType);
    expect(documentTypes).toHaveLength(2);
    expect(documentTypes).toEqual(expect.arrayContaining(["document", "voiceMemo"]));
    expect(kernelEventBus.recentEvents().filter((event) => event.name === "document.added")).toHaveLength(2);
  });

  it("verweigert ungültige Gesundheitswerte", async () => {
    const service = new QuickCaptureService();
    await expect(service.capture({ type: "water", millilitres: 0, date: "2026-08-09" })).rejects.toThrow(/größer als null/);
    expect(await database.healthMetrics.count()).toBe(0);
  });
});
