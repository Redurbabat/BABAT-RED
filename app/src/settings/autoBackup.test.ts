import { beforeEach, describe, expect, it, vi } from "vitest";

const storeMock = vi.hoisted(() => ({
  meldeExternenRestore: vi.fn(),
  readStoredDb: vi.fn((raw: string) => JSON.parse(raw) as unknown),
  schreibeDbPayloadBestaetigt: vi.fn((
    payload: string,
    revision: { payload: string | null },
  ) => {
    if (localStorage.getItem("auto-backup-test-db") !== revision.payload) return false;
    localStorage.setItem("auto-backup-test-db", payload);
    return true;
  }),
}));

vi.mock("../database/store", () => ({
  STORAGE_KEY: "auto-backup-test-db",
  // Nr. 39: Gesichert wird der VOLLSTÄNDIGE Stand, nicht der (bei migrierten
  // Bereichen eingefrorene) localStorage-Inhalt. In diesem Test sind beide
  // gleich — die Attrappe bildet genau das ab.
  vollstaendigerPayload: () => localStorage.getItem("auto-backup-test-db") ?? "",
  meldeExternenRestore: storeMock.meldeExternenRestore,
  readStoredDb: storeMock.readStoredDb,
  schreibeDbPayloadBestaetigt: storeMock.schreibeDbPayloadBestaetigt,
}));

import {
  listeSnapshots,
  sichereSnapshotJetzt,
  sichereSnapshotMitRevisionJetzt,
  stelleSnapshotWiederHer,
  type AutoSnapshot,
} from "./autoBackup";

type TransaktionsAusgang = "complete" | "error" | "abort";

interface FakeRequest<T> {
  result: T;
  error: DOMException | null;
  onsuccess: ((event: Event) => void) | null;
  onerror: ((event: Event) => void) | null;
  onupgradeneeded?: ((event: Event) => void) | null;
}

interface FakeTransaction {
  error: DOMException | null;
  oncomplete: ((event: Event) => void) | null;
  onerror: ((event: Event) => void) | null;
  onabort: ((event: Event) => void) | null;
  objectStore: () => IDBObjectStore;
  abort: () => void;
}

class FakeIndexedDb {
  readonly snapshots = new Map<string, AutoSnapshot>();
  readonly db: IDBDatabase;
  closeCalls = 0;
  outcomes: TransaktionsAusgang[] = [];
  deferNextComplete = false;
  pendingCompletes: Array<() => void> = [];

  constructor() {
    const objectStoreNames = { contains: () => true };
    this.db = {
      objectStoreNames,
      createObjectStore: vi.fn(),
      transaction: (_name: string, _mode: IDBTransactionMode) => this.transaction(),
      close: () => { this.closeCalls += 1; },
    } as unknown as IDBDatabase;
  }

  readonly factory = {
    open: () => {
      const req: FakeRequest<IDBDatabase> = {
        result: this.db,
        error: null,
        onsuccess: null,
        onerror: null,
        onupgradeneeded: null,
      };
      queueMicrotask(() => {
        req.onupgradeneeded?.(new Event("upgradeneeded"));
        req.onsuccess?.(new Event("success"));
      });
      return req as unknown as IDBOpenDBRequest;
    },
  };

  releaseCompletes(): void {
    for (const complete of this.pendingCompletes.splice(0)) complete();
  }

  private transaction(): IDBTransaction {
    const outcome = this.outcomes.shift() ?? "complete";
    const defer = this.deferNextComplete;
    this.deferNextComplete = false;
    let aborted = false;

    const t: FakeTransaction = {
      error: null,
      oncomplete: null,
      onerror: null,
      onabort: null,
      objectStore: () => ({
        get: (key: IDBValidKey) => this.request(t, this.snapshots.get(String(key))),
        getAll: () => this.request(t, [...this.snapshots.values()]),
        put: (value: AutoSnapshot) => this.request(t, value.datum, () => {
          this.snapshots.set(value.datum, structuredClone(value));
        }),
        delete: (key: IDBValidKey) => this.request(t, undefined, () => {
          this.snapshots.delete(String(key));
        }),
      }) as unknown as IDBObjectStore,
      abort: () => {
        if (aborted) return;
        aborted = true;
        queueMicrotask(() => t.onabort?.(new Event("abort")));
      },
    };

    const finish = (mutation?: () => void) => {
      if (aborted) return;
      if (outcome === "error") {
        t.error = new DOMException("Testfehler", "UnknownError");
        t.onerror?.(new Event("error"));
        return;
      }
      if (outcome === "abort") {
        t.error = new DOMException("Testabbruch", "AbortError");
        t.onabort?.(new Event("abort"));
        return;
      }
      mutation?.();
      t.oncomplete?.(new Event("complete"));
    };

    Object.defineProperty(t, "_finish", { value: finish });
    Object.defineProperty(t, "_defer", { value: defer });
    return t as unknown as IDBTransaction;
  }

  private request<T>(transaction: FakeTransaction, result: T, mutation?: () => void): IDBRequest<T> {
    const req: FakeRequest<T> = { result, error: null, onsuccess: null, onerror: null };
    queueMicrotask(() => {
      req.onsuccess?.(new Event("success"));
      const finish = (transaction as unknown as { _finish: (mutation?: () => void) => void })._finish;
      const complete = () => queueMicrotask(() => finish(mutation));
      if ((transaction as unknown as { _defer: boolean })._defer) {
        this.pendingCompletes.push(complete);
      } else {
        complete();
      }
    });
    return req as unknown as IDBRequest<T>;
  }
}

const aktuellerStand = JSON.stringify({
  schemaVersion: 2,
  profil: { name: "Lokal" },
  current: "lokal",
});

function snapshot(datum: string, zeit: string, daten = aktuellerStand): AutoSnapshot {
  return { datum, zeit, bytes: daten.length * 2, daten };
}

describe("AutoBackup", () => {
  let fake: FakeIndexedDb;

  beforeEach(() => {
    fake = new FakeIndexedDb();
    globalThis.indexedDB = fake.factory as unknown as IDBFactory;
    localStorage.clear();
    storeMock.meldeExternenRestore.mockClear();
    storeMock.readStoredDb.mockClear();
    storeMock.schreibeDbPayloadBestaetigt.mockClear();
  });

  it("meldet Erfolg erst nach dem Commit der IndexedDB-Transaktion", async () => {
    localStorage.setItem("auto-backup-test-db", aktuellerStand);
    fake.deferNextComplete = true;
    let erledigt = false;

    const sicherung = sichereSnapshotJetzt("vor-test").then((wert) => {
      erledigt = true;
      return wert;
    });

    await vi.waitFor(() => expect(fake.pendingCompletes).toHaveLength(1));
    expect(erledigt).toBe(false);
    expect(fake.snapshots.has("vor-test")).toBe(false);

    fake.releaseCompletes();

    await expect(sicherung).resolves.toBe(true);
    expect(fake.snapshots.has("vor-test")).toBe(true);
    expect(fake.closeCalls).toBe(1);
  });

  it("liefert exakt den gesicherten Payload als optimistische Revision zurück", async () => {
    localStorage.setItem("auto-backup-test-db", aktuellerStand);
    fake.deferNextComplete = true;

    const sicherung = sichereSnapshotMitRevisionJetzt("vor-revision");
    await vi.waitFor(() => expect(fake.pendingCompletes).toHaveLength(1));
    localStorage.setItem("auto-backup-test-db", JSON.stringify({
      schemaVersion: 2,
      profil: { name: "Parallel" },
    }));
    fake.releaseCompletes();

    await expect(sicherung).resolves.toEqual({
      ok: true,
      revision: { payload: aktuellerStand },
    });
    expect(fake.snapshots.get("vor-revision")?.daten).toBe(aktuellerStand);
  });

  it.each(["error", "abort"] as const)(
    "lehnt bei Transaktions-%s ab, respektiert das boolean-Gate und schließt die DB",
    async (ausgang) => {
      localStorage.setItem("auto-backup-test-db", aktuellerStand);
      fake.outcomes.push(ausgang);

      await expect(sichereSnapshotJetzt("vor-fehler")).resolves.toBe(false);

      expect(fake.snapshots.has("vor-fehler")).toBe(false);
      expect(fake.closeCalls).toBe(1);
    },
  );

  it("sortiert die öffentliche Liste nach Zeit statt nach Schlüssel", async () => {
    fake.snapshots.set("z-alter-key", snapshot("z-alter-key", "2024-01-01T00:00:00.000Z"));
    fake.snapshots.set("a-neuer-key", snapshot("a-neuer-key", "2025-01-01T00:00:00.000Z"));

    const liste = await listeSnapshots();

    expect(liste.map(({ datum }) => datum)).toEqual(["a-neuer-key", "z-alter-key"]);
    expect(fake.closeCalls).toBe(1);
  });

  it("begrenzt Tages- und vor-Snapshots getrennt und jeweils nach Zeit", async () => {
    localStorage.setItem("auto-backup-test-db", aktuellerStand);
    for (let i = 0; i < 8; i += 1) {
      const tag = String(i + 1).padStart(2, "0");
      fake.snapshots.set(`2024-01-${tag}`, snapshot(
        `2024-01-${tag}`,
        `2024-02-${tag}T00:00:00.000Z`,
      ));
    }
    for (let i = 0; i < 21; i += 1) {
      const tag = String(i + 1).padStart(2, "0");
      fake.snapshots.set(`vor-import-${tag}`, snapshot(
        `vor-import-${tag}`,
        `2024-03-${tag}T00:00:00.000Z`,
      ));
    }

    await expect(sichereSnapshotJetzt("vor-neu")).resolves.toBe(true);

    const alle = [...fake.snapshots.values()];
    expect(alle.filter((s) => /^\d{4}-\d{2}-\d{2}$/.test(s.datum))).toHaveLength(7);
    expect(alle.filter((s) => s.datum.startsWith("vor-"))).toHaveLength(20);
    expect(fake.snapshots.has("2024-01-01")).toBe(false);
    expect(fake.snapshots.has("vor-import-01")).toBe(false);
    expect(fake.snapshots.has("vor-import-02")).toBe(false);
    expect(fake.snapshots.has("vor-neu")).toBe(true);
  });

  it("legt vor jedem manuellen Restore einen eindeutigen Vollzeit-Snapshot an", async () => {
    const wiederherstellung = JSON.stringify({
      schemaVersion: 2,
      profil: { name: "Restore" },
      restored: true,
    });
    fake.snapshots.set("ziel", snapshot("ziel", "2025-01-01T00:00:00.000Z", wiederherstellung));
    localStorage.setItem("auto-backup-test-db", aktuellerStand);

    await expect(stelleSnapshotWiederHer("ziel")).resolves.toBe(true);

    const vorher = [...fake.snapshots.values()].filter((s) => s.datum.startsWith("vor-snapshot-restore-"));
    expect(vorher).toHaveLength(1);
    expect(vorher[0].datum).toMatch(
      /^vor-snapshot-restore-\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z-.+$/,
    );
    expect(vorher[0].daten).toBe(aktuellerStand);
    expect(localStorage.getItem("auto-backup-test-db")).toBe(wiederherstellung);
    expect(storeMock.meldeExternenRestore).toHaveBeenCalledOnce();
    expect(fake.closeCalls).toBe(1);
  });

  it("bricht einen manuellen Restore ab, wenn die Vorsicherung abbricht", async () => {
    const wiederherstellung = JSON.stringify({
      schemaVersion: 2,
      profil: { name: "Restore" },
      restored: true,
    });
    fake.snapshots.set("ziel", snapshot("ziel", "2025-01-01T00:00:00.000Z", wiederherstellung));
    localStorage.setItem("auto-backup-test-db", aktuellerStand);
    fake.outcomes.push("complete", "abort");

    await expect(stelleSnapshotWiederHer("ziel")).resolves.toBe(false);

    expect(localStorage.getItem("auto-backup-test-db")).toBe(aktuellerStand);
    expect(storeMock.meldeExternenRestore).not.toHaveBeenCalled();
    expect(fake.closeCalls).toBe(1);
  });

  it("lehnt einen unbekannten Snapshot vor Vorsicherung und localStorage-Write ab", async () => {
    const unbekannt = JSON.stringify({
      schemaVersion: 2,
      fremderBereich: { payload: true },
    });
    fake.snapshots.set("fremd", snapshot(
      "fremd",
      "2025-01-01T00:00:00.000Z",
      unbekannt,
    ));
    localStorage.setItem("auto-backup-test-db", aktuellerStand);

    await expect(stelleSnapshotWiederHer("fremd")).resolves.toBe(false);

    expect(localStorage.getItem("auto-backup-test-db")).toBe(aktuellerStand);
    expect(
      [...fake.snapshots.keys()].filter((key) => key.startsWith("vor-snapshot-restore-")),
    ).toHaveLength(0);
    expect(storeMock.readStoredDb).not.toHaveBeenCalled();
    expect(storeMock.meldeExternenRestore).not.toHaveBeenCalled();
    expect(fake.closeCalls).toBe(1);
  });

  it("bricht ab, wenn sich der Live-Payload nach der Vorsicherung ändert", async () => {
    const wiederherstellung = JSON.stringify({
      schemaVersion: 2,
      profil: { name: "Restore" },
    });
    const parallel = JSON.stringify({
      schemaVersion: 2,
      profil: { name: "Anderer Tab" },
    });
    fake.snapshots.set("ziel", snapshot(
      "ziel",
      "2025-01-01T00:00:00.000Z",
      wiederherstellung,
    ));
    localStorage.setItem("auto-backup-test-db", aktuellerStand);
    storeMock.readStoredDb.mockImplementationOnce((raw: string) => {
      localStorage.setItem("auto-backup-test-db", parallel);
      return JSON.parse(raw) as unknown;
    });

    await expect(stelleSnapshotWiederHer("ziel")).resolves.toBe(false);

    expect(localStorage.getItem("auto-backup-test-db")).toBe(parallel);
    expect(storeMock.schreibeDbPayloadBestaetigt).toHaveBeenCalledWith(
      wiederherstellung,
      { payload: aktuellerStand },
    );
    expect(storeMock.meldeExternenRestore).not.toHaveBeenCalled();
  });
});
