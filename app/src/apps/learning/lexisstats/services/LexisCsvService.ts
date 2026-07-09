import type { DB, LexisNiveau, LexisWort } from "../../../../database/schema";
import { leseLexis, addEigenesWort } from "../../lexis/services/LexisService";
import { ladeCsvHerunter, parseCsv } from "../../../../utils/portabel";

/* ============================================================
 * 📄 Lexis-CSV (Blueprint LEX-004) — eigene Vokabeln als CSV
 * exportieren/importieren. DÜNNE Schicht: Export liest den
 * LexisState, Import komponiert den vorhandenen (duplikatsicheren)
 * addEigenesWort-Mutator — KEINE doppelte Wort-Logik.
 * ============================================================ */

const KOPF = ["wort", "uebersetzung", "art", "niveau", "thema", "beispiel", "beispielUebersetzung"];
const ARTEN: LexisWort["art"][] = ["substantiv", "verb", "adjektiv", "adverb", "pronomen", "zahl", "phrase", "partikel"];
const NIVEAUS: LexisNiveau[] = ["A1", "A2", "B1", "B2", "C1", "C2"];
const IMPORT_KAPPE = 500;

/** Eigene Wörter der aktiven Sprache als CSV-Datei herunterladen. */
export function exportiereEigeneCsv(db: DB): number {
  const lx = leseLexis(db);
  const eigene = (lx.sprachen[lx.aktiv]?.woerter ?? []).filter((w) => w.quelle === "eigen");
  ladeCsvHerunter(
    `lexis-${lx.aktiv}-eigene-woerter.csv`,
    KOPF,
    eigene.map((w) => [w.wort, w.uebers, w.art, w.niveau, w.thema, w.bsp, w.bspUebers]),
  );
  return eigene.length;
}

/** CSV-Text → Mutator, der jede Zeile über addEigenesWort einspielt (duplikatsicher). */
export function importiereCsv(text: string): { mutator: (db: DB) => void; anzahl: number } {
  const zeilen = parseCsv(text);
  if (!zeilen.length) throw new Error("Leere Datei");
  // Kopfzeile überspringen, wenn sie nach unserem Format aussieht
  const start = zeilen[0][0]?.toLowerCase() === "wort" ? 1 : 0;
  const daten = zeilen.slice(start, start + IMPORT_KAPPE).filter((z) => z[0]?.trim() && z[1]?.trim());
  if (!daten.length) throw new Error("Keine gültigen Zeilen (Spalten: wort, uebersetzung, …)");
  const mutator = (db: DB) => {
    for (const z of daten) {
      addEigenesWort({
        wort: z[0], uebers: z[1],
        art: ARTEN.includes(z[2] as LexisWort["art"]) ? (z[2] as LexisWort["art"]) : "substantiv",
        niveau: NIVEAUS.includes(z[3] as LexisNiveau) ? (z[3] as LexisNiveau) : "A1",
        thema: z[4] || "Import",
        bsp: z[5], bspUebers: z[6],
      })(db);
    }
  };
  return { mutator, anzahl: daten.length };
}
