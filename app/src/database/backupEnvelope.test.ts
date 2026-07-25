import { describe, expect, it } from "vitest";
import { createDefaultDB } from "./schema";
import {
  BACKUP_ENVELOPE_VERSION,
  BACKUP_FORMAT,
  erstelleBackupEnvelope,
  leseBackupText,
  serialisiereBackup,
} from "./backupEnvelope";

const EXPORTIERT = "2026-07-25T12:34:56.000Z";

function testDb() {
  const db = createDefaultDB();
  db.profil.name = "Backup-Test";
  db.todos.push({ id: "todo-1", text: "Erhalten", done: false, prio: "hoch" });
  return db;
}

describe("BackupEnvelope", () => {
  it("serialisiert und liest das kanonische Format als Roundtrip", () => {
    const db = testDb();
    const text = serialisiereBackup(db, { version: "RED Test", exportiert: EXPORTIERT });
    const roh = JSON.parse(text) as Record<string, unknown>;

    expect(roh).toMatchObject({
      format: BACKUP_FORMAT,
      formatVersion: BACKUP_ENVELOPE_VERSION,
      app: "BABAT RED",
      version: "RED Test",
      exportiert: EXPORTIERT,
    });

    const gelesen = leseBackupText(text);
    expect(gelesen).toEqual({
      ok: true,
      backup: {
        daten: db,
        quelle: "kanonisch",
        version: "RED Test",
        exportiert: EXPORTIERT,
        formatVersion: BACKUP_ENVELOPE_VERSION,
      },
    });
  });

  it("liest das ausgelieferte Dashboard-Legacyformat {schemaVersion, db}", () => {
    const db = testDb();
    const gelesen = leseBackupText(JSON.stringify({
      schemaVersion: 4,
      exportiert: EXPORTIERT,
      db,
    }));

    expect(gelesen.ok).toBe(true);
    if (!gelesen.ok) return;
    expect(gelesen.backup).toMatchObject({
      quelle: "legacy-dashboard",
      legacySchemaVersion: 4,
      exportiert: EXPORTIERT,
      daten: db,
    });
  });

  it("liest das ausgelieferte Datenkontrolle-Legacyformat {app, version, daten}", () => {
    const db = testDb();
    const gelesen = leseBackupText(JSON.stringify({
      app: "BABAT RED",
      version: "RED 0.9",
      exportiert: EXPORTIERT,
      daten: db,
    }));

    expect(gelesen.ok).toBe(true);
    if (!gelesen.ok) return;
    expect(gelesen.backup).toMatchObject({
      quelle: "legacy-datenkontrolle",
      version: "RED 0.9",
      exportiert: EXPORTIERT,
      daten: db,
    });
  });

  it("liest eine nackte Datenbank", () => {
    const db = testDb();
    const gelesen = leseBackupText(JSON.stringify(db));

    expect(gelesen).toEqual({
      ok: true,
      backup: { quelle: "nackte-db", daten: db },
    });
  });

  it("weist unbekannte zukünftige Envelope-Versionen eindeutig ab", () => {
    const envelope = {
      ...erstelleBackupEnvelope(testDb(), { version: "RED Test", exportiert: EXPORTIERT }),
      formatVersion: BACKUP_ENVELOPE_VERSION + 1,
    };

    expect(leseBackupText(JSON.stringify(envelope))).toEqual({
      ok: false,
      fehler: "Backup-Format v2 wird nicht unterstützt.",
    });
  });

  it("weist kaputte Grundtypen vor einem Restore ab", () => {
    const gelesen = leseBackupText(JSON.stringify({
      app: "BABAT RED",
      daten: { profil: {}, settings: {}, todos: "keine Liste" },
    }));

    expect(gelesen.ok).toBe(false);
    if (gelesen.ok) return;
    expect(gelesen.fehler).toContain("todos");
  });

  it("weist im kanonischen Backup null in einem Pflichtbereich ab", () => {
    const envelope = erstelleBackupEnvelope(testDb(), {
      version: "RED Test",
      exportiert: EXPORTIERT,
    });
    const roh = JSON.parse(JSON.stringify(envelope)) as {
      daten: Record<string, unknown>;
    };
    roh.daten.theme = null;

    const gelesen = leseBackupText(JSON.stringify(roh));

    expect(gelesen.ok).toBe(false);
    if (gelesen.ok) return;
    expect(gelesen.fehler).toContain("theme");
  });

  it("weist im kanonischen Backup falsche bekannte Unterfeld-Typen ab", () => {
    const envelope = erstelleBackupEnvelope(testDb(), {
      version: "RED Test",
      exportiert: EXPORTIERT,
    });
    const roh = JSON.parse(JSON.stringify(envelope)) as {
      daten: { theme: Record<string, unknown> };
    };
    roh.daten.theme.accent = null;

    const gelesen = leseBackupText(JSON.stringify(roh));

    expect(gelesen.ok).toBe(false);
    if (gelesen.ok) return;
    expect(gelesen.fehler).toContain("theme.accent");
  });

  it("bewahrt unbekannte zukünftige Felder trotz kanonischer Validierung", () => {
    const envelope = erstelleBackupEnvelope(testDb(), {
      version: "RED Test",
      exportiert: EXPORTIERT,
    });
    const daten = envelope.daten as unknown as Record<string, unknown>;
    daten.zukunftsBereich = {
      formatVersion: 73,
      verschachtelt: { bleibt: true },
    };

    const gelesen = leseBackupText(JSON.stringify(envelope));

    expect(gelesen.ok).toBe(true);
    if (!gelesen.ok) return;
    expect(
      (gelesen.backup.daten as unknown as Record<string, unknown>).zukunftsBereich,
    ).toEqual({
      formatVersion: 73,
      verschachtelt: { bleibt: true },
    });
  });

  it("weist einen __proto__-Schlüssel ohne Prototyp-Veränderung ab", () => {
    const text = `{
      "settings": {},
      "profil": {},
      "redOs": {
        "__proto__": { "verschmutzt": true }
      }
    }`;

    const gelesen = leseBackupText(text);
    expect(gelesen.ok).toBe(false);
    expect(({} as Record<string, unknown>).verschmutzt).toBeUndefined();
  });
});
