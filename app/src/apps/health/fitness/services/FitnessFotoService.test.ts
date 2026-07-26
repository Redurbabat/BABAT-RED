import { describe, it, expect } from "vitest";
import type { DB } from "../../../../database/schema";
import { fitnessState } from "./FitnessState";
import { fotoMetaHinzufuegen, fotoMetaEntfernen, fotosSortiert, fotoErlaubt, FOTO_MAX_BYTES } from "./FitnessFotoService";

const leereDb = () => ({}) as unknown as DB;
const TS = "2026-07-25T10:00:00.000Z";

describe("FitnessFotoService — Metadaten & Guards (Welle 9.2)", () => {
  it("fotoMetaHinzufuegen/-Entfernen pflegen progressPhotos; fotosSortiert neueste zuerst", () => {
    const db = leereDb();
    fotoMetaHinzufuegen("foto_a", "2026-07-20", " Front ", TS)(db);
    fotoMetaHinzufuegen("foto_b", "2026-07-25", undefined, TS)(db);
    let f = fitnessState(db);
    expect(f.progressPhotos).toHaveLength(2);
    expect(f.progressPhotos[0].notiz).toBe("Front"); // getrimmt
    const sortiert = fotosSortiert(f);
    expect(sortiert.map((p) => p.blobRef)).toEqual(["foto_b", "foto_a"]);
    fotoMetaEntfernen(sortiert[0].id)(db);
    f = fitnessState(db);
    expect(f.progressPhotos).toHaveLength(1);
    expect(f.progressPhotos[0].blobRef).toBe("foto_a");
  });

  it("fotoErlaubt: nur Bilder, 0 < Größe ≤ 10 MB", () => {
    expect(fotoErlaubt("image/jpeg", 1024).ok).toBe(true);
    expect(fotoErlaubt("image/png", FOTO_MAX_BYTES).ok).toBe(true);
    expect(fotoErlaubt("image/png", FOTO_MAX_BYTES + 1).ok).toBe(false);
    expect(fotoErlaubt("application/pdf", 1024).ok).toBe(false);
    expect(fotoErlaubt("image/png", 0).ok).toBe(false);
  });
});
