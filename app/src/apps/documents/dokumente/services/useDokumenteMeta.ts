import { useCallback, useEffect, useRef, useState } from "react";
import type { DB, DokumentMeta } from "../../../../database/schema";
import { istKopiert, migriereBereich } from "../../../../database/migrationRunner";
import {
  DOKUMENTE_BEREICH,
  addDokument,
  deleteDokument,
  dokumenteMigration,
  metaAlle,
  metaLoeschen,
  metaSchreiben,
} from "./DokumenteService";

/* ============================================================
 * 🚚 Dokument-Metadaten: eine Quelle, nie zwei (Master-Audit Nr. 30)
 *
 * Dieser Hook ist die einzige Stelle, die entscheidet, WO die Metadaten
 * liegen — genau nach `docs/audit/MIGRATIONSVERFAHREN.md`:
 *   - kein Marker  → `db.dokumente` ist massgeblich (wie bisher)
 *   - Marker gesetzt → IndexedDB ist massgeblich, `db.dokumente` bleibt als
 *     passive Kopie liegen (sie wird NICHT gelöscht, siehe Nr. 42)
 *
 * Beide Seiten werden **nie** gemischt. Ein mischender Leser würde bei jedem
 * abgebrochenen Lauf Doppel- oder Geistereinträge zeigen.
 * ============================================================ */

export interface DokumenteQuelle {
  docs: DokumentMeta[];
  /** true = IndexedDB ist massgeblich. */
  migriert: boolean;
  /** Metadaten werden gerade aus IndexedDB geholt. */
  laedt: boolean;
  /** Gesetzt, wenn ein Migrationslauf abgebrochen ist — sichtbar statt still. */
  migrationsFehler: string | null;
  hinzufuegen: (meta: DokumentMeta) => Promise<void>;
  entfernen: (id: string) => Promise<void>;
}

export function useDokumenteMeta(
  db: DB,
  update: (mutator: (db: DB) => void) => void,
): DokumenteQuelle {
  const migriert = istKopiert(db, DOKUMENTE_BEREICH);
  const [ausIdb, setAusIdb] = useState<DokumentMeta[] | null>(null);
  const [migrationsFehler, setMigrationsFehler] = useState<string | null>(null);
  const laufAktiv = useRef(false);
  // `update` ist bei jedem Render eine neue Funktion (useDB gibt eine Closure
  // zurueck) — ueber eine Ref bleiben die Rueckgaben dieses Hooks stabil.
  const updateRef = useRef(update);
  updateRef.current = update;

  const neuLaden = useCallback(async () => {
    try {
      setAusIdb(await metaAlle());
    } catch (e) {
      // Kein stiller Leerzustand: Lieber gar nichts anzeigen als fälschlich
      // "keine Dokumente" — deshalb bleibt `ausIdb` null und die Liste zeigt
      // weiter den letzten bekannten Stand.
      console.error("Dokument-Metadaten konnten nicht gelesen werden", e);
    }
  }, []);

  useEffect(() => {
    if (migriert) { void neuLaden(); return; }
    if (laufAktiv.current) return;
    laufAktiv.current = true;
    void (async () => {
      const ergebnis = await migriereBereich(dokumenteMigration());
      // Der Demo-Modus migriert bewusst nicht — das ist kein Fehler, den der
      // Nutzer sehen müsste.
      if (!ergebnis.ok && ergebnis.grund !== "demo-modus") {
        setMigrationsFehler(ergebnis.text);
      }
      laufAktiv.current = false;
    })();
  }, [migriert, neuLaden]);

  const hinzufuegen = useCallback(async (meta: DokumentMeta) => {
    if (migriert) {
      await metaSchreiben(meta);
      await neuLaden();
      return;
    }
    updateRef.current(addDokument(meta));
  }, [migriert, neuLaden]);

  const entfernen = useCallback(async (id: string) => {
    if (migriert) {
      // Das Original in `db.dokumente` bleibt unangetastet — Löschen dort ist
      // Sache der Bereinigung (Nr. 42), nicht dieser Aktion.
      await metaLoeschen(id);
      await neuLaden();
      return;
    }
    updateRef.current(deleteDokument(id));
  }, [migriert, neuLaden]);

  return {
    docs: migriert ? (ausIdb ?? []) : (db.dokumente || []),
    migriert,
    laedt: migriert && ausIdb === null,
    migrationsFehler,
    hinzufuegen,
    entfernen,
  };
}
