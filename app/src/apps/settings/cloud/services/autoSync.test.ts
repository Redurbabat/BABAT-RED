import { beforeEach, describe, expect, it, vi } from "vitest";

const testState = vi.hoisted(() => ({
  listeners: [] as Array<() => void>,
  upload: vi.fn<() => Promise<string>>(),
  loescheSchluessel: vi.fn(),
  meldeKonflikt: vi.fn(),
  konflikt: { art: "cloud-konflikt" },
  db: { settings: { cloud: { auto: true } } },
}));

vi.mock("../../../../database/store", () => ({
  dbStore: {
    getSnapshot: () => testState.db,
    subscribe: (listener: () => void) => {
      testState.listeners.push(listener);
      return () => undefined;
    },
  },
}));

vi.mock("./CloudService", () => ({
  istCloudSyncKonflikt: (error: unknown) => error === testState.konflikt,
  loadSession: () => ({ access_token: "a", refresh_token: "r", user_id: "u" }),
  meldeCloudSyncKonflikt: () => testState.meldeKonflikt(),
  uploadAktuelleDb: () => testState.upload(),
}));

vi.mock("./cloudSchluessel", () => ({
  CLOUD_KEY_EVENT: "red-cloud-key-changed",
  holeCloudSchluessel: () => ({
    key: {} as CryptoKey,
    salt: "salt",
    passwort: "geheim",
  }),
  loescheCloudSchluessel: () => testState.loescheSchluessel(),
}));

describe("Cloud Auto-Sync Koordination", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.resetModules();
    testState.listeners.length = 0;
    testState.upload.mockReset();
    testState.loescheSchluessel.mockReset();
    testState.meldeKonflikt.mockReset();
  });

  it("lädt eine Änderung während eines laufenden Uploads danach erneut hoch", async () => {
    let ersterFertig!: (value: string) => void;
    testState.upload
      .mockImplementationOnce(() => new Promise((resolve) => { ersterFertig = resolve; }))
      .mockResolvedValue("2026-07-25T00:00:00.000Z");

    const { starteCloudAutoSync } = await import("./autoSync");
    starteCloudAutoSync();
    expect(testState.listeners).toHaveLength(1);

    testState.listeners[0]();
    await vi.advanceTimersByTimeAsync(3000);
    expect(testState.upload).toHaveBeenCalledTimes(1);

    testState.listeners[0]();
    await vi.advanceTimersByTimeAsync(3000);
    expect(testState.upload).toHaveBeenCalledTimes(1);

    ersterFertig("2026-07-25T00:00:00.000Z");
    await vi.advanceTimersByTimeAsync(250);
    expect(testState.upload).toHaveBeenCalledTimes(2);
  });

  it("plant nach einem Uploadfehler einen begrenzten Retry", async () => {
    testState.upload
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue("2026-07-25T00:00:00.000Z");

    const { starteCloudAutoSync } = await import("./autoSync");
    starteCloudAutoSync();
    testState.listeners[0]();

    await vi.advanceTimersByTimeAsync(3000);
    expect(testState.upload).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(2000);
    expect(testState.upload).toHaveBeenCalledTimes(2);
  });

  it("pausiert bei Remote-Konflikt statt den Upload blind zu wiederholen", async () => {
    testState.upload.mockRejectedValue(testState.konflikt);

    const { starteCloudAutoSync } = await import("./autoSync");
    starteCloudAutoSync();
    testState.listeners[0]();

    await vi.advanceTimersByTimeAsync(3000);
    expect(testState.upload).toHaveBeenCalledTimes(1);
    expect(testState.loescheSchluessel).toHaveBeenCalledTimes(1);
    expect(testState.meldeKonflikt).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(60_000);
    expect(testState.upload).toHaveBeenCalledTimes(1);
  });
});
