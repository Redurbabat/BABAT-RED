/* ============================================================
 * 🧰 RED Code — FS-Fundament (File System Access API)
 *
 * BABAT RED ist Browser-only, KEIN Server. Echte Datei-Arbeit geht
 * trotzdem: der Nutzer gibt EINEN Projektordner frei (`showDirectoryPicker`),
 * RED liest/schreibt darin komplett clientseitig. Muster wie VaultSync.ts,
 * aber eigene IndexedDB (`redCodeFs`) und rekursives Lesen (Baum + Suche).
 *
 * Sicherheits-Boden: NUR der freigegebene Ordner ist erreichbar. Kein Zugriff
 * darüber hinaus. Schreiben/Löschen kommt in Phase 2 (mit Snapshot-Backup).
 * ============================================================ */

/* Minimale Typen der File System Access API (nicht überall in lib.dom). */
export interface FsWritable {
  write(data: string | Blob | BufferSource): Promise<void>;
  close(): Promise<void>;
}
export interface FsFileHandle {
  kind: "file";
  name: string;
  getFile(): Promise<File>;
  createWritable(opts?: { keepExistingData?: boolean }): Promise<FsWritable>;
}
export interface FsDirHandle {
  kind: "directory";
  name: string;
  getDirectoryHandle(name: string, opts?: { create?: boolean }): Promise<FsDirHandle>;
  getFileHandle(name: string, opts?: { create?: boolean }): Promise<FsFileHandle>;
  removeEntry(name: string, opts?: { recursive?: boolean }): Promise<void>;
  values(): AsyncIterableIterator<FsFileHandle | FsDirHandle>;
  queryPermission?(opts: { mode: "read" | "readwrite" }): Promise<PermissionState>;
  requestPermission?(opts: { mode: "read" | "readwrite" }): Promise<PermissionState>;
}

export function fsUnterstuetzt(): boolean {
  return typeof window !== "undefined" && "showDirectoryPicker" in window;
}

/* ===== IndexedDB: Projekt-Ordner-Handle merken ===== */
const DB_NAME = "redCodeFs";
const STORE = "handles";
const KEY = "projektDir";

function idb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbSet(handle: FsDirHandle): Promise<void> {
  const db = await idb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(handle, KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

async function idbGet(): Promise<FsDirHandle | null> {
  const db = await idb();
  const handle = await new Promise<FsDirHandle | null>((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const req = tx.objectStore(STORE).get(KEY);
    req.onsuccess = () => resolve((req.result as FsDirHandle) ?? null);
    req.onerror = () => reject(req.error);
  });
  db.close();
  return handle;
}

async function idbDel(): Promise<void> {
  const db = await idb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).delete(KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

/* ===== Ordner wählen / wiederherstellen / vergessen ===== */
export async function waehleProjektOrdner(): Promise<FsDirHandle> {
  const picker = (window as unknown as { showDirectoryPicker: (o?: unknown) => Promise<FsDirHandle> }).showDirectoryPicker;
  const handle = await picker({ mode: "readwrite", id: "red-code-projekt" });
  await idbSet(handle).catch(() => {});
  return handle;
}

/** Gespeicherten Ordner laden (null wenn keiner). Permission wird erst per Nutzergeste reaktiviert. */
export async function ladeProjektOrdner(): Promise<FsDirHandle | null> {
  return await idbGet().catch(() => null);
}

export async function vergissProjektOrdner(): Promise<void> {
  await idbDel().catch(() => {});
}

/** Lese-/Schreibrecht sicherstellen (per Nutzergeste). */
export async function stelleRechteSicher(handle: FsDirHandle): Promise<boolean> {
  const opts = { mode: "readwrite" as const };
  if ((await handle.queryPermission?.(opts)) === "granted") return true;
  return (await handle.requestPermission?.(opts)) === "granted";
}

/* ===== Datei-Baum lesen ===== */
export type FsKind = "file" | "directory";
export interface BaumKnoten {
  name: string;
  pfad: string; // relativ zum Wurzelordner, "/"-getrennt
  art: FsKind;
  groesse?: number; // nur Dateien
  kinder?: BaumKnoten[]; // nur Ordner
}

/** Ordner, die für eine Projektübersicht bewusst übersprungen werden (Größe/Rauschen). */
const IGNORIEREN = new Set([
  "node_modules", ".git", "dist", "build", ".next", "coverage", ".cache",
  "react", ".vercel", ".turbo", ".parcel-cache", "out", ".output", ".svelte-kit",
]);
const MAX_KNOTEN = 5000;

const BINAER_EXT = new Set([
  "png", "jpg", "jpeg", "gif", "webp", "avif", "ico", "bmp", "svgz",
  "pdf", "zip", "gz", "tar", "rar", "7z", "mp3", "mp4", "mov", "avi", "wav",
  "woff", "woff2", "ttf", "otf", "eot", "wasm", "bin", "exe", "dll", "so",
  "class", "jar", "psd", "sketch", "db", "sqlite", "webm", "ogg", "flac",
]);

export function istBinaer(name: string): boolean {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  return BINAER_EXT.has(ext);
}

async function leseOrdner(dir: FsDirHandle, basis: string, zaehler: { n: number }, gitignore: RegExp[] = []): Promise<BaumKnoten[]> {
  const knoten: BaumKnoten[] = [];
  for await (const eintrag of dir.values()) {
    if (zaehler.n >= MAX_KNOTEN) break;
    const pfad = basis ? `${basis}/${eintrag.name}` : eintrag.name;
    if (gitignore.length && gitignore.some((r) => r.test(pfad))) continue; // #423
    if (eintrag.kind === "directory") {
      if (IGNORIEREN.has(eintrag.name)) continue;
      zaehler.n++;
      const kinder = await leseOrdner(eintrag, pfad, zaehler, gitignore);
      knoten.push({ name: eintrag.name, pfad, art: "directory", kinder });
    } else {
      zaehler.n++;
      let groesse = 0;
      try {
        groesse = (await eintrag.getFile()).size;
      } catch {
        /* ignore */
      }
      knoten.push({ name: eintrag.name, pfad, art: "file", groesse });
    }
  }
  knoten.sort((a, b) => (a.art === b.art ? a.name.localeCompare(b.name) : a.art === "directory" ? -1 : 1));
  return knoten;
}

/* 🙈 500er #423: .gitignore-Muster (konservative Teilmenge — Kommentare, leere
 * Zeilen und !-Negationen werden übersprungen; * und ** wie üblich, führendes /
 * verankert am Projekt-Root, abschließendes / meint Ordner wie Git auch). */
function parseGitignore(text: string): RegExp[] {
  const regs: RegExp[] = [];
  for (const roh of text.split("\n")) {
    const z = roh.trim();
    if (!z || z.startsWith("#") || z.startsWith("!")) continue;
    let m = z.replace(/\/+$/, "");
    const verankert = m.startsWith("/");
    if (verankert) m = m.slice(1);
    if (!m) continue;
    const esc = m
      .replace(/[.+^${}()|[\]\\]/g, "\\$&")
      .replace(/\*\*/g, "§§")
      .replace(/\*/g, "[^/]*")
      .replace(/§§/g, ".*")
      .replace(/\?/g, "[^/]");
    try { regs.push(new RegExp(verankert ? `^${esc}(/|$)` : `(^|/)${esc}(/|$)`)); } catch { /* kaputtes Muster überspringen */ }
  }
  return regs;
}

export async function leseBaum(root: FsDirHandle, opts?: { gitignore?: boolean }): Promise<BaumKnoten[]> {
  let regs: RegExp[] = [];
  if (opts?.gitignore) {
    try {
      const fh = await root.getFileHandle(".gitignore");
      regs = parseGitignore(await (await fh.getFile()).text());
    } catch { /* keine .gitignore — nichts zu filtern */ }
  }
  return await leseOrdner(root, "", { n: 0 }, regs);
}

/** Alle Datei-Knoten flach (Tiefensuche) aus einem Baum ziehen. */
export function flacheDateien(baum: BaumKnoten[]): BaumKnoten[] {
  const out: BaumKnoten[] = [];
  const gehe = (k: BaumKnoten[]) => {
    for (const n of k) {
      if (n.art === "file") out.push(n);
      else if (n.kinder) gehe(n.kinder);
    }
  };
  gehe(baum);
  return out;
}

/* ===== Datei lesen ===== */
async function ordnerFuer(root: FsDirHandle, teile: string[], erstellen: boolean): Promise<FsDirHandle> {
  let d = root;
  for (const t of teile) d = await d.getDirectoryHandle(t, { create: erstellen });
  return d;
}

export async function leseDateiBlob(root: FsDirHandle, pfad: string): Promise<File> {
  const teile = pfad.split("/").filter(Boolean);
  const name = teile.pop()!;
  const dir = await ordnerFuer(root, teile, false);
  const fh = await dir.getFileHandle(name);
  return await fh.getFile();
}

export async function leseDatei(root: FsDirHandle, pfad: string): Promise<string> {
  const file = await leseDateiBlob(root, pfad);
  return await file.text();
}

/* ===== Schreiben / Verwalten (Phase 2) ===== */
/** Datei schreiben (überschreibt). Zwischenordner werden bei Bedarf angelegt. */
export async function schreibeDatei(root: FsDirHandle, pfad: string, data: string | Blob): Promise<void> {
  const teile = pfad.split("/").filter(Boolean);
  const name = teile.pop()!;
  const dir = await ordnerFuer(root, teile, true);
  const fh = await dir.getFileHandle(name, { create: true });
  const w = await fh.createWritable();
  await w.write(data);
  await w.close();
}

/** Prüft, ob eine Datei existiert. */
export async function existiertDatei(root: FsDirHandle, pfad: string): Promise<boolean> {
  const teile = pfad.split("/").filter(Boolean);
  const name = teile.pop()!;
  try {
    const dir = await ordnerFuer(root, teile, false);
    await dir.getFileHandle(name);
    return true;
  } catch {
    return false;
  }
}

/** Neue Datei anlegen. Wirft, wenn sie schon existiert. */
export async function erstelleDatei(root: FsDirHandle, pfad: string, inhalt = ""): Promise<void> {
  if (await existiertDatei(root, pfad)) throw new Error("Datei existiert bereits: " + pfad);
  await schreibeDatei(root, pfad, inhalt);
}

/** Datei löschen (removeEntry im Elternordner). */
export async function loesche(root: FsDirHandle, pfad: string): Promise<void> {
  const teile = pfad.split("/").filter(Boolean);
  const name = teile.pop()!;
  const dir = await ordnerFuer(root, teile, false);
  await dir.removeEntry(name, { recursive: true });
}

/** Datei umbenennen/verschieben: Inhalt lesen → an neuen Pfad schreiben → alt löschen. */
export async function verschiebe(root: FsDirHandle, altPfad: string, neuPfad: string): Promise<void> {
  if (altPfad === neuPfad) return;
  if (await existiertDatei(root, neuPfad)) throw new Error("Ziel existiert bereits: " + neuPfad);
  const blob = await leseDateiBlob(root, altPfad);
  await schreibeDatei(root, neuPfad, blob);
  await loesche(root, altPfad);
}

/* ===== Volltextsuche über das Projekt ===== */
export interface Treffer {
  pfad: string;
  zeile: number;
  text: string;
}
const SUCH_MAX_GROESSE = 512 * 1024;

export async function sucheImProjekt(
  root: FsDirHandle,
  baum: BaumKnoten[],
  query: string,
  maxTreffer = 200,
): Promise<Treffer[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const treffer: Treffer[] = [];
  const dateien = flacheDateien(baum).filter((k) => !istBinaer(k.name) && (k.groesse ?? 0) < SUCH_MAX_GROESSE);
  for (const d of dateien) {
    if (treffer.length >= maxTreffer) break;
    let text: string;
    try {
      text = await leseDatei(root, d.pfad);
    } catch {
      continue;
    }
    const zeilen = text.split("\n");
    for (let i = 0; i < zeilen.length; i++) {
      if (zeilen[i].toLowerCase().includes(q)) {
        treffer.push({ pfad: d.pfad, zeile: i + 1, text: zeilen[i].trim().slice(0, 200) });
        if (treffer.length >= maxTreffer) break;
      }
    }
  }
  return treffer;
}

/* ===== kleine Helfer ===== */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function zaehleBaum(baum: BaumKnoten[]): { dateien: number; ordner: number; bytes: number } {
  let dateien = 0;
  let ordner = 0;
  let bytes = 0;
  const gehe = (k: BaumKnoten[]) => {
    for (const n of k) {
      if (n.art === "file") {
        dateien++;
        bytes += n.groesse ?? 0;
      } else {
        ordner++;
        if (n.kinder) gehe(n.kinder);
      }
    }
  };
  gehe(baum);
  return { dateien, ordner, bytes };
}
