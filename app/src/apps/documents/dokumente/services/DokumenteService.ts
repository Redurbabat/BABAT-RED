import type { DB, DokumentMeta } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { emit } from "../../../../core/kernel";
import { iso } from "../../../../utils/date";

/* ============================================================
 * Dokumente — Grundstufe (ohne externe Dienste), siehe ROADMAP Phase 2.
 *
 * Architektur: Datei-INHALTE liegen in IndexedDB (localStorage kann
 * keine Binärdaten sinnvoll halten, 5-MB-Limit). Im normalen DB-Store
 * liegen nur die METADATEN (Name, Tags, Notiz, Größe).
 * ============================================================ */

const IDB_NAME = "babatred-docs";
const IDB_STORE = "files";

function openIdb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(IDB_STORE)) {
        req.result.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbTx(mode: IDBTransactionMode): Promise<IDBObjectStore> {
  const db = await openIdb();
  return db.transaction(IDB_STORE, mode).objectStore(IDB_STORE);
}

export async function putFile(id: string, blob: Blob): Promise<void> {
  const store = await idbTx("readwrite");
  return new Promise((resolve, reject) => {
    const req = store.put(blob, id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function getFile(id: string): Promise<Blob | null> {
  const store = await idbTx("readonly");
  return new Promise((resolve, reject) => {
    const req = store.get(id);
    req.onsuccess = () => resolve((req.result as Blob) || null);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteFile(id: string): Promise<void> {
  const store = await idbTx("readwrite");
  return new Promise((resolve, reject) => {
    const req = store.delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

/* ===== Metadaten-Mutatoren (normaler DB-Store) ===== */
export function neueDokumentMeta(name: string, mime: string, size: number, tags: string[], notiz: string): DokumentMeta {
  return { id: uid(), name, mime, size, tags, notiz, datum: iso(new Date()) };
}

export function addDokument(meta: DokumentMeta) {
  return (db: DB) => {
    db.dokumente = [...(db.dokumente || []), meta];
    emit("dokument.neu", meta.name);
  };
}

export function deleteDokument(id: string) {
  return (db: DB) => {
    db.dokumente = (db.dokumente || []).filter((d) => d.id !== id);
  };
}

/* ===== Suche / Filter (pur) ===== */
export function filterDokumente(docs: DokumentMeta[], suche: string, tag: string | null): DokumentMeta[] {
  const q = suche.trim().toLowerCase();
  return docs.filter((d) => {
    if (tag && !d.tags.includes(tag)) return false;
    if (!q) return true;
    return (
      d.name.toLowerCase().includes(q) ||
      d.notiz.toLowerCase().includes(q) ||
      d.tags.some((t) => t.toLowerCase().includes(q))
    );
  });
}

export function alleTags(docs: DokumentMeta[]): string[] {
  const s = new Set<string>();
  docs.forEach((d) => d.tags.forEach((t) => s.add(t)));
  return [...s].sort();
}

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function parseTags(input: string): string[] {
  return input
    .split(/[,;]+/)
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 10);
}

/* ===== Ablaufdaten (500er #340): ID/Pass/Verträge ===== */

export function setzeAblaufDatum(id: string, datum: string) {
  return (db: DB) => {
    const d = (db.dokumente || []).find((x) => x.id === id);
    if (d) d.ablaufDatum = datum || undefined;
  };
}

/** Dokumente, die in ≤ `tage` Tagen ablaufen oder schon abgelaufen sind. */
export function ablaufWarnungen(docs: DokumentMeta[], tage = 90, heute = new Date()): DokumentMeta[] {
  const limit = new Date(heute.getFullYear(), heute.getMonth(), heute.getDate() + tage);
  const limitIso = `${limit.getFullYear()}-${String(limit.getMonth() + 1).padStart(2, "0")}-${String(limit.getDate()).padStart(2, "0")}`;
  return docs
    .filter((d) => d.ablaufDatum && d.ablaufDatum <= limitIso)
    .sort((a, b) => (a.ablaufDatum || "").localeCompare(b.ablaufDatum || ""));
}
