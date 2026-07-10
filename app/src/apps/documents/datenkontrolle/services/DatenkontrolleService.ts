import type { DB } from "../../../../database/schema";
import { deepMerge } from "../../../../database/store";
import { pruefeDbStruktur } from "../../../../database/validate";
import { RED_VERSION } from "../../../../app/version";

/* ============================================================
 * 💾 RED Datenkontrolle — voller lokaler Export & Import.
 * Ein-Klick-Backup der gesamten lokalen DB als JSON (Umzug/Sicherung) und
 * Wiederherstellung per Zusammenführen oder Ersetzen. Alles local-first;
 * der Tresor bleibt als Chiffrat erhalten (Master-Key liegt nie in der DB).
 * ============================================================ */

export interface ExportHuelle {
  app: "BABAT RED";
  version: string;
  exportiert: string; // ISO
  daten: DB;
}

/** Kompletter Export als hübsch formatiertes JSON (Backup/Umzug). */
export function exportiereAlles(db: DB, jetztIso: string): string {
  const huelle: ExportHuelle = {
    app: "BABAT RED",
    version: RED_VERSION,
    exportiert: jetztIso,
    daten: db,
  };
  return JSON.stringify(huelle, null, 2);
}

export interface ImportBefund {
  ok: boolean;
  fehler?: string;
  version?: string;
  exportiert?: string;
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
  let roh: unknown;
  try {
    roh = JSON.parse(text);
  } catch {
    return { ok: false, fehler: "Kein gültiges JSON." };
  }
  if (!roh || typeof roh !== "object") return { ok: false, fehler: "Datei enthält kein Objekt." };

  // Hülle {app,daten}, Backup-Widget-Format {schemaVersion,db} und nackte DB akzeptieren.
  // (Scout-Fund: das app-eigene Backup-Widget exportiert unter dem Schlüssel `db` —
  //  vorher wurde die EIGENE Backup-Datei hier als „Unbekanntes Format" abgelehnt!)
  const huelle = roh as Partial<ExportHuelle> & Partial<DB> & { db?: unknown };
  const daten = (huelle.daten && typeof huelle.daten === "object"
    ? huelle.daten
    : huelle.db && typeof huelle.db === "object" && !Array.isArray(huelle.db)
      ? (huelle.db as DB)
      : roh) as DB;

  if (!daten || typeof daten !== "object") return { ok: false, fehler: "Keine Daten gefunden." };
  // Minimale Plausibilität: irgendein bekanntes Feld muss vorhanden sein.
  const bekannt = ["profil", "flashcards", "redOs", "ziele", "settings", "theme"].some((k) => k in daten);
  if (!bekannt) return { ok: false, fehler: "Unbekanntes Format — keine RED-Felder erkannt." };
  // Scout TOP 5 #5: Grundtypen der Top-Level-Felder prüfen (zod) — präzise
  // Fehlermeldung JETZT statt View-Crash SPÄTER.
  const strukturFehler = pruefeDbStruktur(daten);
  if (strukturFehler) return { ok: false, fehler: strukturFehler };

  const bereiche = ZAEHL_FELDER
    .map((f) => ({ name: f.name, anzahl: Array.isArray(daten[f.key]) ? (daten[f.key] as unknown[]).length : 0 }))
    .filter((b) => b.anzahl > 0);
  const notizen = (daten.redOs?.notizen || []).length;
  if (notizen > 0) bereiche.push({ name: "Notizen", anzahl: notizen });

  return {
    ok: true,
    version: huelle.version,
    exportiert: huelle.exportiert,
    bereiche,
    daten,
  };
}

export type ImportModus = "zusammenfuehren" | "ersetzen";

/** Mutator: wendet geprüfte Import-Daten an.
 * - zusammenfuehren: tief mergen (Bestehendes bleibt, Import ergänzt/überschreibt)
 * - ersetzen: kompletter Austausch (echte Wiederherstellung eines Backups) */
export function wendeImportAn(daten: DB, modus: ImportModus) {
  return (db: DB) => {
    if (modus === "ersetzen") {
      for (const k of Object.keys(db)) delete (db as unknown as Record<string, unknown>)[k];
      Object.assign(db, daten);
    } else {
      const gemischt = deepMerge(db, daten);
      Object.assign(db, gemischt);
    }
  };
}
