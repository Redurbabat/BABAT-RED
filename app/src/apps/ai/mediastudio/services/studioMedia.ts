/* ============================================================
 * 🖼 Studio-Medien — fertige Bilder des Media Studios. Blobs liegen NUR
 * in IndexedDB `redOsStudioMedia` (nie localStorage — zu groß, nie Cloud);
 * die Job-Metadaten in redOs.mediaStudio referenzieren die Schlüssel.
 * Object-URLs werden gecacht und leben nur für die Session.
 * ============================================================ */

const DB_NAME = "redOsStudioMedia";
const STORE = "bilder";

function oeffneDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function tx<T>(modus: IDBTransactionMode, arbeit: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return oeffneDb().then((idb) => new Promise<T>((resolve, reject) => {
    const req = arbeit(idb.transaction(STORE, modus).objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }));
}

const urlCache = new Map<string, string>();

export function speichereStudioBild(key: string, blob: Blob): Promise<IDBValidKey> {
  return tx("readwrite", (s) => s.put(blob, key));
}

export async function studioBildUrl(key: string): Promise<string | undefined> {
  const c = urlCache.get(key);
  if (c) return c;
  try {
    const blob = await tx<Blob | undefined>("readonly", (s) => s.get(key) as IDBRequest<Blob | undefined>);
    if (!blob) return undefined;
    const url = URL.createObjectURL(blob);
    urlCache.set(key, url);
    return url;
  } catch {
    return undefined;
  }
}

export async function loescheStudioBilder(keys: string[]): Promise<void> {
  for (const k of keys) {
    const u = urlCache.get(k);
    if (u) { URL.revokeObjectURL(u); urlCache.delete(k); }
    await tx("readwrite", (s) => s.delete(k)).catch(() => undefined);
  }
}

export function studioBildBlob(key: string): Promise<Blob | undefined> {
  return tx<Blob | undefined>("readonly", (s) => s.get(key) as IDBRequest<Blob | undefined>).catch(() => undefined);
}

/** Gespeichertes Bild als File (zum erneuten Hochladen an die Engine). */
export async function studioBildAlsFile(key: string): Promise<File | undefined> {
  const blob = await studioBildBlob(key);
  if (!blob) return undefined;
  return new File([blob], `${key.replace(/\//g, "_")}.png`, { type: blob.type || "image/png" });
}
