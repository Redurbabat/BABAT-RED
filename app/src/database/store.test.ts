import { beforeEach, describe, expect, it, vi } from "vitest";
import { createDefaultDB } from "./schema";
import { CURRENT_DB_VERSION, migrationBackupKey } from "./migrations";

describe("database store loading", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.resetModules();
  });

  it("loads a legacy payload, heals required lists and preserves a backup", async () => {
    const legacy = createDefaultDB();
    delete legacy.schemaVersion;
    legacy.profil.name = "Bestehendes Profil";
    legacy.faecher = [{
      id: "fach-1",
      name: "Elektro",
      color: "#e0404d",
      semesterId: "semester-1",
      summary: "",
      wunschnote: "6",
      zeugnisziel: "6",
      zeugnisAnzahl: 0,
    }] as unknown as typeof legacy.faecher;
    const raw = JSON.stringify(legacy);

    const { readStoredDb } = await import("./store");
    const loaded = readStoredDb(raw);

    expect(loaded.schemaVersion).toBe(CURRENT_DB_VERSION);
    expect(loaded.profil.name).toBe("Bestehendes Profil");
    expect(loaded.faecher[0].noten).toEqual([]);
    expect(localStorage.getItem(migrationBackupKey(0, CURRENT_DB_VERSION))).toBe(raw);
  });

  it("behandelt eine zukünftige DB-Version opak und verändert kein Feld", async () => {
    const futureDb = {
      schemaVersion: CURRENT_DB_VERSION + 7,
      futureRoot: { codec: "v9", values: [1, 2, 3] },
      redOs: {
        fitness: {
          version: 91,
          futureShape: { packed: true },
        },
      },
    };
    const raw = JSON.stringify(futureDb);

    const { readStoredDb } = await import("./store");
    const loaded = readStoredDb(raw);

    expect(loaded as unknown).toEqual(futureDb);
    expect(JSON.stringify(loaded)).toBe(raw);
    expect(localStorage.length).toBe(0);
  });

  it("bewahrt einen zukünftigen Fitness-Teilbaum auch in einer Legacy-DB byte-semantisch", async () => {
    const futureFitness = {
      version: 73,
      nutritionGoals: "neues-kompaktes-format",
      settings: null,
      futureOnly: { segments: ["a", "b"] },
    };
    const legacy = createDefaultDB();
    legacy.schemaVersion = 1;
    legacy.redOs = {
      fitness: futureFitness,
    } as unknown as NonNullable<typeof legacy.redOs>;
    const raw = JSON.stringify(legacy);

    const { readStoredDb } = await import("./store");
    const loaded = readStoredDb(raw);

    expect(loaded.schemaVersion).toBe(CURRENT_DB_VERSION);
    expect(loaded.redOs?.fitness as unknown).toEqual(futureFitness);
    expect(JSON.stringify(loaded.redOs?.fitness)).toBe(JSON.stringify(futureFitness));
  });

  it("liest nur plausible lokale Änderungszeitstempel", async () => {
    const { letzterLokalerWriteMs, LAST_LOCAL_WRITE_KEY } = await import("./store");
    const values = new Map([[LAST_LOCAL_WRITE_KEY, "12345"]]);
    const storage = { getItem: (key: string) => values.get(key) ?? null };

    expect(letzterLokalerWriteMs(storage)).toBe(12345);
    values.set(LAST_LOCAL_WRITE_KEY, "kaputt");
    expect(letzterLokalerWriteMs(storage)).toBe(0);
  });

  it("bestätigt kritische Writes erst nach dauerhafter Speicherung", async () => {
    const { dbStore, STORAGE_KEY } = await import("./store");
    expect(dbStore.updateBestaetigt((db) => { db.profil.name = "Vorher"; })).toBe(true);
    const rohVorher = localStorage.getItem(STORAGE_KEY);
    const stateVorher = JSON.stringify(dbStore.getSnapshot());
    const originalSetItem = localStorage.setItem.bind(localStorage);
    const setItem = vi.spyOn(localStorage, "setItem").mockImplementation((key, value) => {
      if (key === STORAGE_KEY) throw new DOMException("Quota", "QuotaExceededError");
      originalSetItem(key, value);
    });

    const gespeichert = dbStore.updateBestaetigt((db) => {
      db.profil.name = "Darf nicht bleiben";
    });

    expect(gespeichert).toBe(false);
    expect(JSON.stringify(dbStore.getSnapshot())).toBe(stateVorher);
    expect(localStorage.getItem(STORAGE_KEY)).toBe(rohVorher);
    setItem.mockRestore();
  });

  it("bricht einen kritischen Write bei geänderter Payload-Revision ohne State-Wechsel ab", async () => {
    const { dbStore, STORAGE_KEY } = await import("./store");
    expect(dbStore.updateBestaetigt((db) => { db.profil.name = "Basis"; })).toBe(true);
    const erwartet = localStorage.getItem(STORAGE_KEY);
    const stateVorher = JSON.stringify(dbStore.getSnapshot());
    const parallel = JSON.stringify({
      schemaVersion: CURRENT_DB_VERSION,
      profil: { name: "Anderer Tab" },
    });
    localStorage.setItem(STORAGE_KEY, parallel);

    const gespeichert = dbStore.updateBestaetigt(
      (db) => { db.profil.name = "Darf nicht gewinnen"; },
      { payload: erwartet },
    );

    expect(gespeichert).toBe(false);
    expect(JSON.stringify(dbStore.getSnapshot())).toBe(stateVorher);
    expect(localStorage.getItem(STORAGE_KEY)).toBe(parallel);
  });

  it("mutiert bei passender Revision auf dem gesicherten Payload statt auf stale In-Memory-State", async () => {
    const { dbStore, STORAGE_KEY } = await import("./store");
    expect(dbStore.getSnapshot().profil.name).toBe("Ich");
    const parallel = createDefaultDB();
    parallel.profil.name = "Bereits aus anderem Tab";
    parallel.todos.push({
      id: "parallel-todo",
      text: "Muss erhalten bleiben",
      done: false,
      prio: "hoch",
    });
    const gesicherterPayload = JSON.stringify(parallel);
    localStorage.setItem(STORAGE_KEY, gesicherterPayload);

    const gespeichert = dbStore.updateBestaetigt(
      (db) => { db.schnellNotiz = "Import ergänzt"; },
      { payload: gesicherterPayload },
    );

    expect(gespeichert).toBe(true);
    expect(dbStore.getSnapshot().profil.name).toBe("Bereits aus anderem Tab");
    expect(dbStore.getSnapshot().todos).toContainEqual(
      expect.objectContaining({ id: "parallel-todo" }),
    );
    expect(dbStore.getSnapshot().schnellNotiz).toBe("Import ergänzt");
  });

  it("schreibt auch bei save den Marker zuerst und rollt ihn bei Payloadfehler zurück", async () => {
    const {
      dbStore,
      LAST_LOCAL_WRITE_KEY,
      STORAGE_KEY,
    } = await import("./store");
    expect(dbStore.updateBestaetigt((db) => { db.profil.name = "Persistiert"; })).toBe(true);
    const rohVorher = localStorage.getItem(STORAGE_KEY);
    localStorage.setItem(LAST_LOCAL_WRITE_KEY, "marker-vorher");
    const originalSetItem = localStorage.setItem.bind(localStorage);
    const reihenfolge: string[] = [];
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const setItem = vi.spyOn(localStorage, "setItem").mockImplementation((key, value) => {
      reihenfolge.push(key);
      if (key === STORAGE_KEY) throw new DOMException("Quota", "QuotaExceededError");
      originalSetItem(key, value);
    });

    dbStore.update((db) => { db.profil.name = "Nur im RAM"; });

    expect(reihenfolge.slice(0, 2)).toEqual([LAST_LOCAL_WRITE_KEY, STORAGE_KEY]);
    expect(localStorage.getItem(STORAGE_KEY)).toBe(rohVorher);
    expect(localStorage.getItem(LAST_LOCAL_WRITE_KEY)).toBe("marker-vorher");
    setItem.mockRestore();
    consoleError.mockRestore();
  });
});

describe("Eingefrorene Bereiche im Store (Master-Audit Nr. 31)", () => {
  const log = (id: string) => ({ id, datum: "2026-08-01", uebungId: "bank", gewicht: 80, wdh: 5, saetze: 3 });

  beforeEach(() => {
    localStorage.clear();
    vi.resetModules();
  });

  async function ladeStoreMit(logs: unknown[], migriert: boolean) {
    const basis = createDefaultDB() as unknown as Record<string, unknown>;
    basis.redOs = { ...(basis.redOs as object), gym: { logs } };
    if (migriert) basis.migrationen = { gymLogs: "kopiert" };
    localStorage.setItem("meinOrganizer_v4", JSON.stringify(basis));
    return import("./store");
  }

  function gespeicherteLogIds(): string[] {
    const roh = JSON.parse(localStorage.getItem("meinOrganizer_v4")!);
    return (roh.redOs?.gym?.logs ?? []).map((l: { id: string }) => l.id);
  }

  it("schreibt bei jedem Speichern den eingefrorenen Stand, nicht die gewachsene Liste", async () => {
    const { dbStore } = await ladeStoreMit([log("alt")], true);

    // Zwei Sätze dazu — so, wie es der Gym-Mutator im Arbeitsspeicher tut.
    dbStore.update((db) => { db.redOs!.gym!.logs.push(log("neu1")); });
    dbStore.update((db) => { db.redOs!.gym!.logs.push(log("neu2")); });

    // Im Arbeitsspeicher alle drei — sonst verschwänden sie aus der Ansicht.
    expect(dbStore.getSnapshot().redOs!.gym!.logs.map((l) => l.id))
      .toEqual(["alt", "neu1", "neu2"]);
    // Auf der Platte weiterhin nur der eingefrorene Originalstand.
    expect(gespeicherteLogIds()).toEqual(["alt"]);
  });

  it("schreibt ohne Marker weiterhin alles nach localStorage", async () => {
    const { dbStore } = await ladeStoreMit([log("alt")], false);
    dbStore.update((db) => { db.redOs!.gym!.logs.push(log("neu")); });
    expect(gespeicherteLogIds()).toEqual(["alt", "neu"]);
  });

  it("lässt alle übrigen Felder unangetastet", async () => {
    const { dbStore } = await ladeStoreMit([log("alt")], true);
    dbStore.update((db) => { db.profil.name = "Geändert"; });
    const roh = JSON.parse(localStorage.getItem("meinOrganizer_v4")!);
    expect(roh.profil.name).toBe("Geändert");
    expect(gespeicherteLogIds()).toEqual(["alt"]);
  });

  it("aktualisiereOhneSpeichern ändert den Speicher, aber nicht die Platte", async () => {
    const { dbStore } = await ladeStoreMit([log("alt")], true);
    const vorher = localStorage.getItem("meinOrganizer_v4");
    dbStore.aktualisiereOhneSpeichern((db) => { db.redOs!.gym!.logs = [log("alt"), log("ausIdb")]; });
    expect(dbStore.getSnapshot().redOs!.gym!.logs).toHaveLength(2);
    expect(localStorage.getItem("meinOrganizer_v4")).toBe(vorher);
  });
});
