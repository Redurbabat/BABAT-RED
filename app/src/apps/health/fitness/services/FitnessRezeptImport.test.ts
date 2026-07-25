import { describe, it, expect } from "vitest";
import type { DB } from "../../../../database/schema";
import { fitnessState } from "./FitnessState";
import { SMV_REZEPTE, SMV_PDF_SHA256 } from "../data/fitnessRezepte";
import {
  rezeptId,
  katalogZuRecipe,
  neueRezepte,
  istImportiert,
  importiereSmvRezepte,
} from "./FitnessRezeptImport";

const leereDb = () => ({}) as unknown as DB;
const TS = "2026-07-25T10:00:00.000Z";

describe("FitnessRezeptImport", () => {
  it("Katalog ist konsistent: 8 Rezepte, eindeutige Codes, plausible Makros", () => {
    expect(SMV_REZEPTE).toHaveLength(8);
    const codes = new Set(SMV_REZEPTE.map((r) => r.code));
    expect(codes.size).toBe(8);
    for (const r of SMV_REZEPTE) {
      expect(r.kcal).toBeGreaterThan(0);
      expect(r.proteinG).toBeGreaterThan(0);
      expect(r.zutaten.length).toBeGreaterThan(0);
      expect(r.zubereitung.length).toBeGreaterThan(0);
      expect(r.quelle).toContain("SMV");
    }
  });

  it("katalogZuRecipe mappt Felder + stabile Id + Herkunft", () => {
    const r = katalogZuRecipe(SMV_REZEPTE[0], TS, "job1");
    expect(r.id).toBe(rezeptId(SMV_REZEPTE[0].code));
    expect(r.sourceType).toBe("import-pdf");
    expect(r.importJobId).toBe("job1");
    expect(r.proteinG).toBe(SMV_REZEPTE[0].proteinG);
    expect(r.zutatenText).toEqual(SMV_REZEPTE[0].zutaten);
    expect(r.zubereitung).toContain("\n"); // Schritte zu Text
  });

  it("Import übernimmt alle 8 + schreibt genau EINEN Import-Job (quelle pdf, checksum)", () => {
    const db = leereDb();
    importiereSmvRezepte(SMV_REZEPTE, TS)(db);
    const f = fitnessState(db);
    expect(f.recipes).toHaveLength(8);
    expect(f.recipes.every((r) => r.sourceType === "import-pdf")).toBe(true);
    expect(f.importJobs).toHaveLength(1);
    const job = f.importJobs[0];
    expect(job.quelle).toBe("pdf");
    expect(job.status).toBe("completed");
    expect(job.zeilenGesamt).toBe(8);
    expect(job.zeilenUebernommen).toBe(8);
    expect(job.warnungen).toBe(0);
    expect(job.checksumSha256).toBe(SMV_PDF_SHA256);
    expect(f.importWarnings).toHaveLength(0);
  });

  it("erneuter Import ist idempotent (kein Doppel, kein Job-Spam)", () => {
    const db = leereDb();
    importiereSmvRezepte(SMV_REZEPTE, TS)(db);
    importiereSmvRezepte(SMV_REZEPTE, TS)(db); // erneut
    const f = fitnessState(db);
    expect(f.recipes).toHaveLength(8); // kein Doppel
    expect(f.importJobs).toHaveLength(1); // kein zweiter Job (0 Neuzugang)
    expect(f.importWarnings).toHaveLength(0);
    expect(neueRezepte(f)).toHaveLength(0);
  });

  it("Teil-Import: bereits vorhandene werden übersprungen, Rest übernommen + gewarnt", () => {
    const db = leereDb();
    // 2 vorab importieren
    importiereSmvRezepte(SMV_REZEPTE.slice(0, 2), TS)(db);
    // dann alle 8
    importiereSmvRezepte(SMV_REZEPTE, TS)(db);
    const f = fitnessState(db);
    expect(f.recipes).toHaveLength(8);
    const zweiterJob = f.importJobs[1];
    expect(zweiterJob.zeilenUebernommen).toBe(6);
    expect(zweiterJob.warnungen).toBe(2);
    expect(f.importWarnings.filter((w) => w.importJobId === zweiterJob.id)).toHaveLength(2);
  });

  it("Dedup über Id: gleichnamiges Nutzer-Rezept blockiert den SMV-Import NICHT", () => {
    const db = leereDb();
    const f0 = fitnessState(db);
    f0.recipes.push({
      id: "eigenes-1", name: SMV_REZEPTE[0].name, kategorie: "Frühstück", zubereitung: "",
      portionen: 1, proteinG: 0, khG: 0, fettG: 0, kcal: 0,
      createdAt: TS, updatedAt: TS, sourceType: "manual",
    });
    importiereSmvRezepte(SMV_REZEPTE, TS)(db);
    const f = fitnessState(db);
    expect(f.recipes).toHaveLength(9); // eigenes + 8 SMV
    expect(istImportiert(f, SMV_REZEPTE[0].code)).toBe(true);
  });
});
