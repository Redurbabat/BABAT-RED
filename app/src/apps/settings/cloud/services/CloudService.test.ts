import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createDefaultDB,
  createDefaultRedOs,
} from "../../../../database/schema";
import { STORAGE_KEY } from "../../../../database/store";
import { MIGRATION_BACKUP_PREFIX } from "../../../../database/migrations";
import {
  serialisiereBackup,
} from "../../../../database/backupEnvelope";
import { vaultDecrypt } from "../../passwort/services/VaultService";
import {
  type CloudBackupRow,
  type CloudPayload,
  type CloudSession,
  CloudSyncKonfliktError,
  bewerteCloudStand,
  encryptDb,
  markiereAngewendet,
  restoreDb,
  uploadAktuelleDb,
} from "./CloudService";

const payloadA: CloudPayload = {
  v: 1,
  salt: "salt-a",
  iterations: 250_000,
  iv: "iv-a",
  data: "cipher-a",
};
const payloadB: CloudPayload = {
  ...payloadA,
  iv: "iv-b",
  data: "cipher-b",
};
const session: CloudSession = {
  access_token: "access",
  refresh_token: "refresh",
  user_id: "00000000-0000-0000-0000-000000000001",
  email: "red@example.test",
  expires_at: 4_102_444_800,
};

function jsonResponse(data: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
  } as Response;
}

describe("CloudService backup boundaries", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("hält Cloud-v1 für bereits ausgelieferte Clients als nackte DB lesbar", async () => {
    const db = createDefaultDB();
    db.profil.name = "Cloud";
    const key = await crypto.subtle.generateKey(
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"],
    );

    const payload = await encryptDb(db, key, "test-salt");
    const klartext = await vaultDecrypt(
      { v: 1, iv: payload.iv, data: payload.data },
      key,
    );
    const cloudDb = JSON.parse(
      klartext.replace(/^BABAT_RED_BACKUP_V1\|/, ""),
    ) as Record<string, unknown>;

    expect(cloudDb).toMatchObject({
      profil: { name: "Cloud" },
      settings: {},
    });
    expect(cloudDb).not.toHaveProperty("format");
  });

  it("normalisiert beim Restore kanonische und alte nackte Backups", () => {
    const legacy = createDefaultDB();
    legacy.schemaVersion = 1;
    legacy.profil.name = "Legacy Cloud";
    legacy.redOs = createDefaultRedOs();
    legacy.redOs.fitness = {
      version: 1,
      mealEntries: "kaputt",
    } as unknown as NonNullable<typeof legacy.redOs>["fitness"];

    const ersterRestore = restoreDb(
      serialisiereBackup(legacy, {
        version: "RED Test",
        exportiert: "2026-07-25T12:00:00.000Z",
      }),
      { payload: localStorage.getItem(STORAGE_KEY) },
    );

    const restored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    expect(ersterRestore).not.toBeNull();
    expect(restored.schemaVersion).toBe(2);
    expect(restored.profil.name).toBe("Legacy Cloud");
    expect(restored.redOs.fitness.version).toBe(2);
    expect(restored.redOs.fitness.mealEntries).toEqual([]);
    expect(
      Object.keys(localStorage).some((key) => key.startsWith(MIGRATION_BACKUP_PREFIX)),
    ).toBe(false);

    localStorage.clear();
    legacy.profil.name = "Nacktes Legacy Cloud";
    const zweiterRestore = restoreDb(
      JSON.stringify(legacy),
      { payload: localStorage.getItem(STORAGE_KEY) },
    );
    const restoredNackt = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    expect(zweiterRestore).not.toBeNull();
    expect(restoredNackt.schemaVersion).toBe(2);
    expect(restoredNackt.profil.name).toBe("Nacktes Legacy Cloud");
  });

  it("verwirft Restore, wenn sich der lokale Payload nach der Vorsicherung geändert hat", () => {
    const lokal = createDefaultDB();
    lokal.profil.name = "Neuere lokale Änderung";
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lokal));

    const cloud = createDefaultDB();
    cloud.profil.name = "Cloud";
    const ergebnis = restoreDb(
      JSON.stringify(cloud),
      { payload: null },
    );

    expect(ergebnis).toBeNull();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}").profil.name).toBe(
      "Neuere lokale Änderung",
    );
  });
});

describe("CloudService Konfliktgrenzen", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("entscheidet per Remote-/Lokalfingerabdruck statt per Geräteuhr", async () => {
    const basis = createDefaultDB();
    basis.profil.name = "Basis";
    const rowA: CloudBackupRow = {
      payload: payloadA,
      updated_at: "2099-01-01T00:00:00.000Z",
    };
    const rowB: CloudBackupRow = {
      payload: payloadB,
      // Absichtlich älter: die Bewertung darf keine Zeit-Reihenfolge nutzen.
      updated_at: "1999-01-01T00:00:00.000Z",
    };

    await markiereAngewendet(rowA.updated_at, rowA.payload, basis, session.user_id);
    const lokalGeaendert = structuredClone(basis);
    lokalGeaendert.profil.name = "Lokal geändert";

    expect(await bewerteCloudStand(rowA, lokalGeaendert, session.user_id)).toBe("gleich");
    expect(await bewerteCloudStand(rowB, basis, session.user_id)).toBe("cloud-voraus");
    expect(await bewerteCloudStand(rowB, lokalGeaendert, session.user_id)).toBe("konflikt");
  });

  it("vertraut einer angewendeten Basis weder konten- noch tabübergreifend blind", async () => {
    const basis = createDefaultDB();
    const lokalGeaendert = structuredClone(basis);
    lokalGeaendert.profil.name = "Staler anderer Tab";
    const row: CloudBackupRow = {
      payload: payloadA,
      updated_at: "2026-07-25T00:00:00.000Z",
    };
    await markiereAngewendet(row.updated_at, row.payload, basis, session.user_id);

    expect(
      await bewerteCloudStand(row, basis, "00000000-0000-0000-0000-000000000002"),
    ).toBe("konflikt");

    const key = `babatred_cloud_applied_v2:${session.user_id}`;
    const stand = JSON.parse(localStorage.getItem(key) ?? "{}") as Record<string, unknown>;
    localStorage.setItem(key, JSON.stringify({ ...stand, owner: "anderer-tab" }));
    expect(
      await bewerteCloudStand(row, lokalGeaendert, session.user_id),
    ).toBe("konflikt");
    // Exakt gleiche lokale Daten dürfen die Basis nach einem Reload übernehmen.
    expect(await bewerteCloudStand(row, basis, session.user_id)).toBe("gleich");
  });

  it("behandelt eine fehlende sichere Basis konservativ als Konflikt", async () => {
    const db = createDefaultDB();
    const row: CloudBackupRow = {
      payload: payloadA,
      updated_at: "2026-07-25T00:00:00.000Z",
    };

    // Auch ein zufällig passender/älterer v1-Uhrenmarker ist keine sichere Basis.
    localStorage.setItem("babatred_cloud_applied_v1", row.updated_at);
    expect(await bewerteCloudStand(row, db, session.user_id)).toBe("konflikt");
  });

  it("stoppt einen CAS-Upload, wenn die Remote-Zeile zwischen Lesen und PATCH wechselt", async () => {
    const db = createDefaultDB();
    const row: CloudBackupRow = {
      payload: payloadA,
      updated_at: "2026-07-25T10:00:00.000Z",
    };
    await markiereAngewendet(row.updated_at, row.payload, db, session.user_id);

    const fetchMock = vi.fn()
      .mockResolvedValueOnce(jsonResponse([row]))
      // PostgREST liefert bei nicht mehr passender updated_at-Revision [].
      .mockResolvedValueOnce(jsonResponse([]));
    vi.stubGlobal("fetch", fetchMock);
    const key = await crypto.subtle.generateKey(
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"],
    );

    await expect(
      uploadAktuelleDb(session, key, "salt", () => db),
    ).rejects.toBeInstanceOf(CloudSyncKonfliktError);

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(String(fetchMock.mock.calls[1][0])).toContain(
      `updated_at=eq.${encodeURIComponent(row.updated_at)}`,
    );
    expect(fetchMock.mock.calls[1][1]).toMatchObject({ method: "PATCH" });
  });

  it("serialisiert manuell/auto gemeinsam und liest den späteren Snapshot erst nach dem ersten Upload", async () => {
    const liveDb = createDefaultDB();
    liveDb.profil.name = "Alt";
    const key = await crypto.subtle.generateKey(
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"],
    );

    let remote: CloudBackupRow | null = null;
    let ersterPostFreigeben!: () => void;
    let ersterPostGesehen!: () => void;
    const ersterPostBegonnen = new Promise<void>((resolve) => { ersterPostGesehen = resolve; });
    let ersterPayload: CloudPayload | null = null;
    let patchPayload: CloudPayload | null = null;

    const fetchMock = vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
      if (init?.method === "GET") return jsonResponse(remote ? [remote] : []);

      if (init?.method === "POST" && remote === null) {
        const [zeile] = JSON.parse(String(init.body)) as CloudBackupRow[];
        ersterPayload = zeile.payload;
        ersterPostGesehen();
        return new Promise<Response>((resolve) => {
          ersterPostFreigeben = () => {
            remote = zeile;
            resolve(jsonResponse([zeile], 201));
          };
        });
      }

      if (init?.method === "PATCH") {
        const patch = JSON.parse(String(init.body)) as {
          payload: CloudPayload;
          updated_at: string;
        };
        patchPayload = patch.payload;
        remote = { payload: patch.payload, updated_at: patch.updated_at };
        return jsonResponse([{ updated_at: patch.updated_at }]);
      }

      throw new Error(`Unerwarteter Test-Request: ${init?.method}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    const erster = uploadAktuelleDb(session, key, "salt", () => liveDb);
    await ersterPostBegonnen;

    // DBStore-Mutatoren ändern verschachtelte Werte in-place. Der aktive
    // Upload muss trotzdem seinen bereits im Lock eingefrorenen Stand behalten.
    liveDb.profil.name = "Neu";
    const spaetererSnapshot = vi.fn(() => liveDb);
    const zweiter = uploadAktuelleDb(session, key, "salt", spaetererSnapshot);
    await Promise.resolve();
    expect(spaetererSnapshot).not.toHaveBeenCalled();

    ersterPostFreigeben();
    await erster;
    await zweiter;

    expect(spaetererSnapshot).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls.map((call) => call[1]?.method)).toEqual([
      "GET",
      "POST",
      "GET",
      "PATCH",
    ]);
    expect(ersterPayload).not.toBeNull();
    expect(patchPayload).not.toBeNull();
    const ersterKlartext = await vaultDecrypt(
      { v: 1, iv: ersterPayload!.iv, data: ersterPayload!.data },
      key,
    );
    const zuerstGesichert = JSON.parse(
      ersterKlartext.replace(/^BABAT_RED_BACKUP_V1\|/, ""),
    ) as ReturnType<typeof createDefaultDB>;
    const klartext = await vaultDecrypt(
      { v: 1, iv: patchPayload!.iv, data: patchPayload!.data },
      key,
    );
    const spaeterGesichert = JSON.parse(
      klartext.replace(/^BABAT_RED_BACKUP_V1\|/, ""),
    ) as ReturnType<typeof createDefaultDB>;
    expect(zuerstGesichert.profil.name).toBe("Alt");
    expect(spaeterGesichert.profil.name).toBe("Neu");
  });
});
