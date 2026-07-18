/* ============================================================
 * 🛟 RED Code — Backup/Versionen (IndexedDB `redCodeBackup`)
 *
 * Vor JEDEM Schreib-/Lösch-Vorgang wird der aktuelle Datei-Zustand als
 * Snapshot gespeichert (keyed über Zeitstempel). Damit gibt es einen echten
 * Änderungsverlauf + Rollback, und Gelöschtes landet im Papierkorb.
 * Muster wie DokumenteService (roher indexedDB, Blob-Werte), erweitert um
 * einen `pfad`-Index für „Versionen dieser Datei".
 *
 * Rein lokal — kein Server, keine Cloud. Snapshots liegen NUR im Browser.
 * ============================================================ */

const DB_NAME = "redCodeBackup";
const STORE = "versionen";

export type VersionArt = "snapshot" | "geloescht";

interface VersionRow {
  id: string; // `${ts}__${pfad}`
  pfad: string; // indexiert
  ts: number;
  art: VersionArt;
  name: string;
  inhalt: Blob;
}

export interface VersionMeta {
  id: string;
  pfad: string;
  ts: number;
  art: VersionArt;
  name: string;
  groesse: number;
}

function idb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const s = req.result.createObjectStore(STORE, { keyPath: "id" });
      s.createIndex("pfad", "pfad", { unique: false });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function alsBlob(data: string | Blob): Blob {
  return data instanceof Blob ? data : new Blob([data], { type: "text/plain" });
}

/* Aufbewahrungs-Politik (Muster settings/papierkorb): OHNE Kappe wächst redCodeBackup
 * für immer — jeder RED-MAX-Build-Schritt und jeder Editor-Save legt einen Snapshot an.
 * Pro Datei bleiben die letzten VERSIONEN_JE_PFAD Snapshots; auch Papierkorb-Einträge
 * („geloescht") werden je Pfad gekappt (PAPIERKORB_JE_PFAD), damit wiederholtes
 * Löschen/Neuanlegen derselben Datei den Speicher nicht unbegrenzt aufbläht. */
const VERSIONEN_JE_PFAD = 20;
const PAPIERKORB_JE_PFAD = 10;

/** Snapshot ablegen. `art:"geloescht"` markiert einen Papierkorb-Eintrag. */
export async function schnappschuss(pfad: string, data: string | Blob, art: VersionArt = "snapshot"): Promise<void> {
  const db = await idb();
  const ts = Date.now();
  const row: VersionRow = { id: `${ts}__${pfad}`, pfad, ts, art, name: pfad.split("/").pop() || pfad, inhalt: alsBlob(data) };
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);
    store.put(row);
    // Aufbewahrung direkt in derselben Transaktion: überzählige alte Snapshots des Pfads löschen.
    const req = store.index("pfad").getAll(pfad);
    req.onsuccess = () => {
      const rows = (req.result as VersionRow[]) || [];
      const snapshots = rows.filter((r) => r.art === "snapshot").sort((a, b) => b.ts - a.ts);
      for (const alt of snapshots.slice(VERSIONEN_JE_PFAD)) store.delete(alt.id);
      const papierkorb = rows.filter((r) => r.art === "geloescht").sort((a, b) => b.ts - a.ts);
      for (const alt of papierkorb.slice(PAPIERKORB_JE_PFAD)) store.delete(alt.id);
    };
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

async function alleRows(): Promise<VersionRow[]> {
  const db = await idb();
  const rows = await new Promise<VersionRow[]>((resolve, reject) => {
    const req = db.transaction(STORE, "readonly").objectStore(STORE).getAll();
    req.onsuccess = () => resolve((req.result as VersionRow[]) || []);
    req.onerror = () => reject(req.error);
  });
  db.close();
  return rows;
}

/** Versionen einer Datei (neueste zuerst). */
export async function versionen(pfad: string): Promise<VersionMeta[]> {
  const db = await idb();
  const rows = await new Promise<VersionRow[]>((resolve, reject) => {
    const idx = db.transaction(STORE, "readonly").objectStore(STORE).index("pfad");
    const req = idx.getAll(pfad);
    req.onsuccess = () => resolve((req.result as VersionRow[]) || []);
    req.onerror = () => reject(req.error);
  });
  db.close();
  return rows
    .sort((a, b) => b.ts - a.ts)
    .map((r) => ({ id: r.id, pfad: r.pfad, ts: r.ts, art: r.art, name: r.name, groesse: r.inhalt.size }));
}

/** Papierkorb: alle als „geloescht" markierten Snapshots (neueste zuerst). */
export async function papierkorb(): Promise<VersionMeta[]> {
  const rows = await alleRows();
  return rows
    .filter((r) => r.art === "geloescht")
    .sort((a, b) => b.ts - a.ts)
    .map((r) => ({ id: r.id, pfad: r.pfad, ts: r.ts, art: r.art, name: r.name, groesse: r.inhalt.size }));
}

async function rowById(id: string): Promise<VersionRow | null> {
  const db = await idb();
  const row = await new Promise<VersionRow | null>((resolve, reject) => {
    const req = db.transaction(STORE, "readonly").objectStore(STORE).get(id);
    req.onsuccess = () => resolve((req.result as VersionRow) ?? null);
    req.onerror = () => reject(req.error);
  });
  db.close();
  return row;
}

/** Text-Inhalt einer Version (für Diff/Vorschau). */
export async function versionText(id: string): Promise<string> {
  const row = await rowById(id);
  return row ? await row.inhalt.text() : "";
}

/** Blob-Inhalt einer Version (für Wiederherstellung, auch binär). */
export async function versionBlob(id: string): Promise<Blob | null> {
  const row = await rowById(id);
  return row ? row.inhalt : null;
}

/** Anzahl gespeicherter Versionen (Diagnose). */
export async function anzahlVersionen(): Promise<number> {
  return (await alleRows()).length;
}
