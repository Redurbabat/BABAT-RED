import { createDefaultDB, type DB } from "../../../../database/schema";
import {
  leseBackupText,
  mergeBackupDaten,
  serialisiereBackup,
  validiereBackupDaten,
  vervollstaendigeBackupDaten,
  type BackupEnvelope,
  type BackupQuelle,
} from "../../../../database/backupEnvelope";
import { readStoredDb } from "../../../../database/store";
import { RED_VERSION } from "../../../../app/version";

/* ============================================================
 * 💾 RED Datenkontrolle — voller lokaler Export & Import.
 * Ein-Klick-Backup der gesamten lokalen DB als JSON (Umzug/Sicherung) und
 * Wiederherstellung per Zusammenführen oder Ersetzen. Alles local-first;
 * der Tresor bleibt als Chiffrat erhalten (Master-Key liegt nie in der DB).
 * ============================================================ */

/** Öffentlicher Altname bleibt für bestehende Importe kompatibel. */
export type ExportHuelle = BackupEnvelope;

/** Kompletter Export als hübsch formatiertes JSON (Backup/Umzug). */
export function exportiereAlles(db: DB, jetztIso: string): string {
  return serialisiereBackup(db, { version: RED_VERSION, exportiert: jetztIso });
}

export interface ImportBefund {
  ok: boolean;
  fehler?: string;
  version?: string;
  exportiert?: string;
  quelle?: BackupQuelle;
  bereiche?: { name: string; anzahl: number }[];
  daten?: DB;
}

const ZAEHL_FELDER: { key: keyof DB; name: string }[] = [
  { key: "flashcards", name: "Lernkarten" },
  { key: "faecher", name: "Fächer" },
  { key: "ziele", name: "Ziele" },
  { key: "gewohnheiten", name: "Gewohnheiten" },
  { key: "todos", name: "Aufgaben" },
  { key: "kontakte", name: "Kontakte" },
  { key: "buecher", name: "Bücher" },
  { key: "kalender", name: "Termine" },
  { key: "rezepte", name: "Rezepte" },
];

/** JSON prüfen und eine Vorschau (Zählungen) liefern — ohne etwas zu ändern. */
export function pruefeImport(text: string): ImportBefund {
  const gelesen = leseBackupText(text);
  if (!gelesen.ok) return { ok: false, fehler: gelesen.fehler };
  const { daten } = gelesen.backup;

  const bereiche = ZAEHL_FELDER
    .map((f) => ({ name: f.name, anzahl: Array.isArray(daten[f.key]) ? (daten[f.key] as unknown[]).length : 0 }))
    .filter((b) => b.anzahl > 0);
  const notizen = (daten.redOs?.notizen || []).length;
  if (notizen > 0) bereiche.push({ name: "Notizen", anzahl: notizen });

  return {
    ok: true,
    version:
      gelesen.backup.version
      ?? (gelesen.backup.legacySchemaVersion !== undefined
        ? `Schema v${gelesen.backup.legacySchemaVersion}`
        : undefined),
    exportiert: gelesen.backup.exportiert,
    quelle: gelesen.backup.quelle,
    bereiche,
    daten,
  };
}

export type ImportModus = "zusammenfuehren" | "ersetzen";

export interface ImportAnwendenOptionen {
  /** Testbarer Beleg, dass der Aufrufer den Vor-Import-Stand gesichert hat. */
  snapshot: (schluessel: string) => void;
  jetztIso?: () => string;
}

function starteSnapshotVorImport(
  modus: ImportModus,
  optionen: ImportAnwendenOptionen,
): void {
  const jetztIso = optionen.jetztIso?.() ?? new Date().toISOString();
  try {
    optionen.snapshot(`vor-import-${modus}-${jetztIso}`);
  } catch (ursache) {
    throw new Error("Sicherheits-Snapshot vor dem Import fehlgeschlagen.", { cause: ursache });
  }
}

function ersetzeDbInPlace(ziel: DB, kandidat: DB): void {
  const zielObjekt = ziel as unknown as Record<string, unknown>;
  const kandidatObjekt = kandidat as unknown as Record<string, unknown>;
  for (const schluessel of Object.keys(zielObjekt)) delete zielObjekt[schluessel];
  for (const [schluessel, wert] of Object.entries(kandidatObjekt)) {
    Object.defineProperty(zielObjekt, schluessel, {
      value: wert,
      enumerable: true,
      configurable: true,
      writable: true,
    });
  }
}

/** Mutator: wendet geprüfte Import-Daten an.
 * - zusammenfuehren: Arrays nach stabiler ID verlustarm mergen
 * - ersetzen: kompletter Austausch, ergänzt nur in Altdaten fehlende Defaults
 *
 * Kandidat und Struktur werden vollständig vorbereitet, bevor das Zielobjekt
 * berührt wird. Auch ein synchroner Snapshot-Fehler lässt die DB unverändert.
 */
export function wendeImportAn(
  daten: DB,
  modus: ImportModus,
  optionen: ImportAnwendenOptionen,
) {
  const quellFehler = validiereBackupDaten(daten);
  if (quellFehler) throw new Error(quellFehler);

  return (db: DB) => {
    const rohKandidat = modus === "ersetzen"
      ? vervollstaendigeBackupDaten(createDefaultDB(), daten)
      : mergeBackupDaten(db, daten);
    const kandidat = readStoredDb(JSON.stringify(rohKandidat), {
      getItem: () => null,
      setItem: () => undefined,
    });
    const kandidatFehler = validiereBackupDaten(kandidat);
    if (kandidatFehler) throw new Error(kandidatFehler);

    starteSnapshotVorImport(modus, optionen);
    ersetzeDbInPlace(db, kandidat);
  };
}
