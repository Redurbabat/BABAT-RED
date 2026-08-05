import type { DB } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import type { FitnessState, Recipe, FitnessImportJob, FitnessImportWarning } from "../models/fitness";
import { fitnessState } from "./FitnessState";
import {
  SMV_REZEPTE,
  SMV_PDF_SHA256,
  type FitnessKatalogRezept,
} from "../data/fitnessRezepte";

/* ============================================================
 * 🍳 FitnessRezeptImport — Übernahme des kuratierten Rezept-Katalogs
 * (Build-Zeit-Asset, Quelle SMV Fitness) in db.redOs.fitness.recipes.
 *
 * Stabile Rezept-Ids `rezept_smv_<code>` → idempotent (kein Doppel bei
 * erneutem Import; koexistiert mit gleichnamigen Nutzer-Rezepten). Jeder
 * Import mit Neuzugang schreibt einen FitnessImportJob (quelle "pdf",
 * Checksum der Quelle) + Warnungen für übersprungene Duplikate.
 * ============================================================ */

export function rezeptId(code: string): string {
  return `rezept_smv_${code.trim().toLowerCase()}`;
}

/** Katalog-Eintrag → Recipe (Modell). Zubereitungsschritte werden zu einem Text. */
export function katalogZuRecipe(k: FitnessKatalogRezept, jetzt: string, importJobId?: string): Recipe {
  return {
    id: rezeptId(k.code),
    createdAt: jetzt,
    updatedAt: jetzt,
    sourceType: "import-pdf",
    sourceReference: k.quelle,
    importJobId,
    code: k.code,
    name: k.name,
    kategorie: k.kategorie,
    zubereitung: k.zubereitung.join("\n"),
    portionen: k.portionen,
    proteinG: k.proteinG,
    khG: k.khG,
    fettG: k.fettG,
    kcal: k.kcal,
    quelle: k.quelle,
    zutatenText: k.zutaten,
  };
}

/** Katalog-Einträge, die noch NICHT importiert sind (Dedup über stabile Id). */
export function neueRezepte(f: FitnessState, katalog: FitnessKatalogRezept[] = SMV_REZEPTE): FitnessKatalogRezept[] {
  const drin = new Set(f.recipes.map((r) => r.id));
  return katalog.filter((k) => !drin.has(rezeptId(k.code)));
}

/** Ist ein Katalog-Rezept bereits importiert? */
export function istImportiert(f: FitnessState, code: string): boolean {
  const id = rezeptId(code);
  return f.recipes.some((r) => r.id === id);
}

/** Rezept-Katalog übernehmen (idempotent). Mutator (db) => void.
 * Schreibt Recipes + genau EINEN Import-Job (nur bei Neuzugang) + Warnungen. */
export function importiereSmvRezepte(
  katalog: FitnessKatalogRezept[] = SMV_REZEPTE,
  jetzt: string = new Date().toISOString(),
) {
  return (db: DB) => {
    const f = fitnessState(db);
    const drin = new Set(f.recipes.map((r) => r.id));
    const jobId = `import_${uid()}`;
    const warnungen: FitnessImportWarning[] = [];
    let uebernommen = 0;

    for (const k of katalog) {
      const id = rezeptId(k.code);
      if (drin.has(id)) {
        warnungen.push({
          id: uid(),
          importJobId: jobId,
          feld: k.code,
          meldung: `${k.name} bereits importiert — übersprungen`,
          schwere: "info",
        });
        continue;
      }
      f.recipes.push(katalogZuRecipe(k, jetzt, jobId));
      drin.add(id);
      uebernommen++;
    }

    if (uebernommen === 0) return; // nichts Neues → kein Job-Spam

    const job: FitnessImportJob = {
      id: jobId,
      quelle: "pdf",
      status: "completed",
      startedAt: jetzt,
      finishedAt: jetzt,
      dateiname: "SMV Fitness Recipe Collection No. 01.pdf",
      mimeType: "application/pdf",
      checksumSha256: SMV_PDF_SHA256,
      sourceVersion: "No. 01",
      zeilenGesamt: katalog.length,
      zeilenUebernommen: uebernommen,
      warnungen: warnungen.length,
      fehler: 0,
    };
    f.importJobs.push(job);
    if (warnungen.length) f.importWarnings.push(...warnungen);
  };
}
