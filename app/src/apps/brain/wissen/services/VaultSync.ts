import type { WissenNotiz } from "../../../../database/schema";
import { baueVault, type VaultDatei } from "./VaultExport";

/* ============================================================
 * RED Vault-Sync — schreibt den Knowledge-Space direkt als echte
 * .md-Dateien in einen lokalen Ordner auf dem Laptop (File System
 * Access API). Der Nutzer wählt EINMAL seinen Obsidian-Vault-Ordner;
 * der Handle wird in IndexedDB gespeichert und überlebt Reloads.
 * Danach: „In Ordner synchronisieren" → immer aktueller Stand lokal,
 * ganz ohne GitHub. Nur Chromium-Browser (Chrome/Edge); sonst greift
 * der ZIP-Export als Fallback.
 * ============================================================ */

/* Minimale Typen der File System Access API (nicht überall in lib.dom). */
export interface FSDirHandle {
  kind?: "directory";
  name: string;
  getDirectoryHandle(name: string, opts?: { create?: boolean }): Promise<FSDirHandle>;
  getFileHandle(name: string, opts?: { create?: boolean }): Promise<FSFileHandle>;
  /** Standard File System Access API: delete a file by name from this folder. */
  removeEntry?(name: string, opts?: { recursive?: boolean }): Promise<void>;
  entries?(): AsyncIterableIterator<[string, FSDirHandle | FSFileHandle]>;
  queryPermission?(opts: { mode: "read" | "readwrite" }): Promise<PermissionState>;
  requestPermission?(opts: { mode: "read" | "readwrite" }): Promise<PermissionState>;
}
interface FSFileHandle {
  kind?: "file";
  getFile?(): Promise<File>;
  createWritable(): Promise<{ write(data: string): Promise<void>; close(): Promise<void> }>;
}

export function fsUnterstuetzt(): boolean {
  return typeof window !== "undefined" && "showDirectoryPicker" in window;
}

/* ===== IndexedDB: Ordner-Handle merken ===== */
const DB_NAME = "redVaultSync";
const STORE = "handles";
const KEY = "vaultDir";

function idb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbSet(handle: FSDirHandle): Promise<void> {
  const db = await idb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(handle, KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

async function idbGet(): Promise<FSDirHandle | null> {
  const db = await idb();
  const handle = await new Promise<FSDirHandle | null>((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const req = tx.objectStore(STORE).get(KEY);
    req.onsuccess = () => resolve((req.result as FSDirHandle) ?? null);
    req.onerror = () => reject(req.error);
  });
  db.close();
  return handle;
}

/* ===== Ordner wählen / wiederherstellen ===== */
export async function waehleVaultOrdner(): Promise<FSDirHandle> {
  const picker = (window as unknown as { showDirectoryPicker: (o?: unknown) => Promise<FSDirHandle> }).showDirectoryPicker;
  const handle = await picker({ mode: "readwrite" });
  // Persistenz ist best effort — der Handle bleibt auch ohne IndexedDB nutzbar.
  await idbSet(handle).catch(() => {});
  return handle;
}

/** Gespeicherten Ordner laden + Schreibrechte sicherstellen (null wenn keiner/kein Recht). */
export async function ladeVaultOrdner(): Promise<FSDirHandle | null> {
  const handle = await idbGet().catch(() => null);
  if (!handle) return null;
  const opts = { mode: "readwrite" as const };
  const status = (await handle.queryPermission?.(opts)) ?? "prompt";
  if (status === "granted") return handle;
  return handle; // Reaktivierung (requestPermission) passiert beim Sync per Nutzergeste
}

async function stelleRechteSicher(handle: FSDirHandle): Promise<boolean> {
  const opts = { mode: "readwrite" as const };
  if ((await handle.queryPermission?.(opts)) === "granted") return true;
  return (await handle.requestPermission?.(opts)) === "granted";
}

/* ===== Schreiben ===== */
/** Vault-Dateien in den Ordner-Handle schreiben (Unterordner werden angelegt). */
export async function schreibeVault(dir: FSDirHandle, dateien: VaultDatei[]): Promise<number> {
  let n = 0;
  for (const d of dateien) {
    const teile = d.pfad.split("/");
    const dateiname = teile.pop()!;
    let ordner = dir;
    for (const t of teile) ordner = await ordner.getDirectoryHandle(t, { create: true });
    const fh = await ordner.getFileHandle(dateiname, { create: true });
    const w = await fh.createWritable();
    await w.write(d.inhalt);
    await w.close();
    n++;
  }
  return n;
}

/** Kompletter Sync: Notizen → Vault-Dateien → in den lokalen Ordner schreiben. */
export interface VaultSyncReport {
  geschrieben: number;
  unveraendert: number;
  konflikte: number;
  dateien: number;
}

function redVerwaltet(inhalt: string): boolean {
  return /(?:^|\n)red-managed:\s*true\s*(?:\n|$)/i.test(inhalt)
    || /(?:^|\n)quelle:\s*RED OS[^\n]*(?:\n|$)/i.test(inhalt);
}

/** Konfliktsicherer Sync: RED aktualisiert nur eigene/markierte Dateien.
 * Fremde Obsidian-Dateien werden weder gelöscht noch überschrieben. */
export async function synchronisiereOrdner(handle: FSDirHandle, notizen: WissenNotiz[]): Promise<VaultSyncReport> {
  if (!(await stelleRechteSicher(handle))) throw new Error("Kein Schreibrecht für den Ordner. Bitte Ordner neu wählen.");
  const vorhanden = new Map((await leseVaultOrdner(handle)).map((datei) => [datei.name.replace(/\\/g, "/"), datei.text]));
  const alle = baueVault(notizen);
  const schreiben: VaultDatei[] = [];
  let unveraendert = 0;
  let konflikte = 0;
  for (const datei of alle) {
    const alt = vorhanden.get(datei.pfad);
    if (alt === undefined) { schreiben.push(datei); continue; }
    if (alt === datei.inhalt) { unveraendert++; continue; }
    if (redVerwaltet(alt)) schreiben.push(datei);
    else konflikte++;
  }
  const geschrieben = schreiben.length ? await schreibeVault(handle, schreiben) : 0;
  return { geschrieben, unveraendert, konflikte, dateien: alle.length };
}

/* ===== Lesen (direkte Obsidian-Verbindung) ===== */
/** Alle .md-Dateien aus dem verbundenen Vault-Ordner rekursiv lesen (name = relativer
 * Pfad, damit der Import den PARA-Ordner erkennt). Versteckte Ordner (.obsidian, .trash)
 * und der interne RED-Vorlagen-Ordner werden übersprungen. Nur Chromium. */
export async function leseVaultOrdner(handle: FSDirHandle): Promise<{ name: string; text: string }[]> {
  if (!(await stelleRechteSicher(handle))) throw new Error("Kein Leserecht für den Ordner. Bitte Ordner neu wählen.");
  const out: { name: string; text: string }[] = [];
  const walk = async (dir: FSDirHandle, prefix: string) => {
    const iter = dir.entries?.();
    if (!iter) return;
    for await (const [name, entry] of iter) {
      if (entry.kind === "directory") {
        if (name.startsWith(".")) continue; // .obsidian / .trash usw.
        await walk(entry as FSDirHandle, `${prefix}${name}/`);
      } else if (name.toLowerCase().endsWith(".md")) {
        const file = await (entry as FSFileHandle).getFile?.();
        if (file) out.push({ name: `${prefix}${name}`, text: await file.text() });
      }
    }
  };
  await walk(handle, "");
  return out;
}
