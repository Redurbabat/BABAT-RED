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

/** Tags mit Häufigkeit, sortiert (Anzahl absteigend, dann Name) — für die Tag-Wolke. */
export function tagHaeufigkeit(docs: DokumentMeta[]): { tag: string; anzahl: number }[] {
  const m = new Map<string, number>();
  docs.forEach((d) => d.tags.forEach((t) => m.set(t, (m.get(t) ?? 0) + 1)));
  return [...m.entries()]
    .map(([tag, anzahl]) => ({ tag, anzahl }))
    .sort((a, b) => b.anzahl - a.anzahl || a.tag.localeCompare(b.tag));
}

export interface DokumenteStatistik {
  anzahl: number;
  gesamtGroesse: number;
  tagAnzahl: number;
  groesste: DokumentMeta | null;
}

/** Reine Kennzahlen für den Übersichts-Streifen der Dokumente-App. */
export function dokumenteStatistik(docs: DokumentMeta[]): DokumenteStatistik {
  const groesste = docs.reduce<DokumentMeta | null>(
    (max, d) => (!max || d.size > max.size ? d : max),
    null,
  );
  return {
    anzahl: docs.length,
    gesamtGroesse: docs.reduce((sum, d) => sum + d.size, 0),
    tagAnzahl: alleTags(docs).length,
    groesste,
  };
}

/** Wie eine Datei in-App vorgeschaut werden kann (sonst Download). */
export function vorschauArt(mime: string): "pdf" | "bild" | "text" | "download" {
  if (mime === "application/pdf") return "pdf";
  if (mime.startsWith("image/")) return "bild";
  if (mime.startsWith("text/") || mime === "application/json") return "text";
  return "download";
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
