/* ============================================================
 * 📚 Lokale Audio-Bibliothek (MEGA-500 Block B, #37/#38) — eigene Dateien
 * (MP3/OGG/WAV/M4A) landen als Blob NUR in IndexedDB (`redOsMusikLokal`,
 * Muster spaceMedia) — nie localStorage (zu groß), nie Cloud/GitHub.
 * Eigene Audios sind die EHRLICHE Hintergrund-Lösung: sie laufen auch bei
 * Bildschirm-aus weiter (was YouTube mobil bewusst sperrt).
 * ============================================================ */

export interface LokalTitel {
  id: string;
  name: string;
  groesse: number;
  zeit: string; // ISO — wann importiert
}

type Gespeichert = { name: string; blob: Blob; groesse: number; zeit: string };

const DB_NAME = "redOsMusikLokal";
const STORE = "titel";
export const MAX_AUDIO_BYTES = 60 * 1024 * 1024; // ehrliche Grenze statt stillem Abschneiden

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

function tx<T>(modus: IDBTransactionMode, arbeit: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return oeffneDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const t = db.transaction(STORE, modus);
        const req = arbeit(t.objectStore(STORE));
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      }),
  );
}

/** Datei importieren (Typ-/Größen-Check mit ehrlicher Fehlermeldung). */
export async function importiereAudio(file: File): Promise<LokalTitel> {
  if (!file.type.startsWith("audio/") && !/\.(mp3|ogg|wav|m4a|flac|aac|opus|webm)$/i.test(file.name)) {
    throw new Error(`„${file.name}" ist keine Audio-Datei.`);
  }
  if (file.size > MAX_AUDIO_BYTES) {
    throw new Error(`„${file.name}" ist zu groß (max. ${Math.round(MAX_AUDIO_BYTES / 1024 / 1024)} MB).`);
  }
  const id = `la_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const wert: Gespeichert = { name: file.name.replace(/\.[^.]+$/, ""), blob: file, groesse: file.size, zeit: new Date().toISOString() };
  await tx("readwrite", (s) => s.put(wert, id));
  return { id, name: wert.name, groesse: wert.groesse, zeit: wert.zeit };
}

/** Block E #105: eigene AUFNAHME als Titel speichern (landet in der Bibliothek
 * und ist damit sofort im Player/Fokus-Mixer nutzbar). */
export async function speichereBlob(name: string, blob: Blob): Promise<LokalTitel> {
  if (blob.size > MAX_AUDIO_BYTES) throw new Error("Aufnahme zu groß.");
  const id = `la_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const wert: Gespeichert = { name, blob, groesse: blob.size, zeit: new Date().toISOString() };
  await tx("readwrite", (s) => s.put(wert, id));
  return { id, name, groesse: blob.size, zeit: wert.zeit };
}

/** Alle Titel (ohne Blobs — nur Metadaten, neueste zuerst). */
export async function listeTitel(): Promise<LokalTitel[]> {
  const [keys, werte] = await Promise.all([
    tx<IDBValidKey[]>("readonly", (s) => s.getAllKeys()),
    tx<Gespeichert[]>("readonly", (s) => s.getAll()),
  ]);
  return keys
    .map((k, i) => ({ id: String(k), name: werte[i].name, groesse: werte[i].groesse, zeit: werte[i].zeit }))
    .sort((a, b) => b.zeit.localeCompare(a.zeit));
}

/** Blob eines Titels (für die Wiedergabe als Object-URL). */
export async function holeBlob(id: string): Promise<Blob | null> {
  const wert = await tx<Gespeichert | undefined>("readonly", (s) => s.get(id));
  return wert?.blob ?? null;
}

export async function benenneTitel(id: string, name: string): Promise<void> {
  const wert = await tx<Gespeichert | undefined>("readonly", (s) => s.get(id));
  if (!wert) return;
  await tx("readwrite", (s) => s.put({ ...wert, name: name.trim() || wert.name }, id));
}

export async function loescheTitel(id: string): Promise<void> {
  await tx("readwrite", (s) => s.delete(id));
}

/** Belegter Speicher in Bytes (K12 #290). */
export async function belegung(): Promise<number> {
  const werte = await tx<Gespeichert[]>("readonly", (s) => s.getAll());
  return werte.reduce((sum, w) => sum + (w.groesse || 0), 0);
}
