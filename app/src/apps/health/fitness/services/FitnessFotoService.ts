import type { DB } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";
import type { FitnessState, ProgressPhotoMeta } from "../models/fitness";
import { fitnessState } from "./FitnessState";

/* ============================================================
 * 📸 FitnessFotoService — Fortschritts-Fotos (Welle 9.2).
 *
 * Metadaten (ProgressPhotoMeta) leben in redOs.fitness.progressPhotos;
 * die Bild-Blobs liegen in einer EIGENEN IndexedDB (`redFitnessFotos`) —
 * nie in localStorage und damit nie im Datenpaket/Backup (Privates bleibt
 * auf dem Gerät). IDB-CRUD folgt dem Muster DokumenteService (idbTx);
 * die Meta-Mutatoren sind pur und ohne IndexedDB testbar.
 * ============================================================ */

export const FOTO_MAX_BYTES = 10 * 1024 * 1024; // 10 MB, wie MAX_BILD_BYTES (spaceMedia)
const DB_NAME = "redFitnessFotos";
const STORE = "fotos";

function oeffneDb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE);
    };
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });
}

async function idbTx(mode: IDBTransactionMode): Promise<IDBObjectStore> {
  const db = await oeffneDb();
  return db.transaction(STORE, mode).objectStore(STORE);
}

export async function putFoto(blobRef: string, blob: Blob): Promise<void> {
  const store = await idbTx("readwrite");
  await new Promise<void>((res, rej) => {
    const req = store.put(blob, blobRef);
    req.onsuccess = () => res();
    req.onerror = () => rej(req.error);
  });
}

export async function getFoto(blobRef: string): Promise<Blob | null> {
  const store = await idbTx("readonly");
  return new Promise((res, rej) => {
    const req = store.get(blobRef);
    req.onsuccess = () => res((req.result as Blob) ?? null);
    req.onerror = () => rej(req.error);
  });
}

export async function deleteFoto(blobRef: string): Promise<void> {
  const store = await idbTx("readwrite");
  await new Promise<void>((res, rej) => {
    const req = store.delete(blobRef);
    req.onsuccess = () => res();
    req.onerror = () => rej(req.error);
  });
}

// ---- Meta-Mutatoren (pur, ohne IndexedDB testbar) -------------------------

/** Foto-Metadaten anlegen (Blob liegt bereits unter blobRef in der IDB). Mutator. */
export function fotoMetaHinzufuegen(blobRef: string, datum?: string, notiz?: string, jetzt?: string) {
  return (db: DB) => {
    const f = fitnessState(db);
    const ts = jetzt ?? new Date().toISOString();
    f.progressPhotos.push({
      id: uid(), createdAt: ts, updatedAt: ts, sourceType: "manual",
      date: datum ?? iso(new Date()), blobRef, notiz: notiz?.trim() || undefined,
    });
  };
}

/** Foto-Metadaten entfernen. Mutator (Blob separat via deleteFoto). */
export function fotoMetaEntfernen(id: string) {
  return (db: DB) => {
    const f = fitnessState(db);
    f.progressPhotos = f.progressPhotos.filter((p) => p.id !== id);
  };
}

/** Fotos absteigend nach Datum (neueste zuerst). Rein. */
export function fotosSortiert(f: FitnessState): ProgressPhotoMeta[] {
  return [...f.progressPhotos].sort(
    (a, b) => b.date.localeCompare(a.date) || (b.createdAt ?? "").localeCompare(a.createdAt ?? ""),
  );
}

/** Datei-Guard: nur Bilder bis FOTO_MAX_BYTES. Rein. */
export function fotoErlaubt(typ: string, groesse: number): { ok: boolean; grund?: string } {
  if (!typ.startsWith("image/")) return { ok: false, grund: "Nur Bilder sind erlaubt" };
  if (groesse > FOTO_MAX_BYTES) return { ok: false, grund: "Bild größer als 10 MB" };
  if (groesse <= 0) return { ok: false, grund: "Leere Datei" };
  return { ok: true };
}

/** Bild in die IDB legen und die neue blobRef zurückgeben (Browser-seitig). */
export async function fotoSpeichern(file: File): Promise<string> {
  const guard = fotoErlaubt(file.type, file.size);
  if (!guard.ok) throw new Error(guard.grund);
  const blobRef = `foto_${uid()}`;
  await putFoto(blobRef, file);
  return blobRef;
}

// ---- Speicher-Stand --------------------------------------------------------

export interface SpeicherStand { usageMB: number; quotaMB: number; prozent: number; warnung: boolean; }

/** Gerätespeicher-Schätzung (inkl. IndexedDB); Warnung ab 80 %. */
export async function speicherStand(): Promise<SpeicherStand | null> {
  try {
    if (!navigator.storage?.estimate) return null;
    const { usage = 0, quota = 0 } = await navigator.storage.estimate();
    const prozent = quota > 0 ? Math.round((usage / quota) * 100) : 0;
    return {
      usageMB: Math.round(usage / 1048576),
      quotaMB: Math.round(quota / 1048576),
      prozent,
      warnung: prozent >= 80,
    };
  } catch {
    return null;
  }
}
