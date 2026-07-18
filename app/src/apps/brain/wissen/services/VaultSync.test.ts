import { describe, it, expect, afterEach } from "vitest";
import { fsUnterstuetzt, synchronisiereOrdner, type FSDirHandle } from "./VaultSync";
import type { WissenNotiz } from "../../../../database/schema";

/* Vault-Sync schreibt den Knowledge-Space als echte .md-Dateien. Kritisch: der
 * KONFLIKTSICHERE Sync darf FREMDE Obsidian-Dateien nie überschreiben. Wir
 * testen das mit einem In-Memory-Fake der File System Access API. */

class FakeFile {
  kind = "file" as const;
  content: string;
  constructor(content = "") { this.content = content; }
  async getFile() { return { text: async () => this.content } as unknown as File; }
  async createWritable() {
    return { write: async (d: string) => { this.content = d; }, close: async () => {} };
  }
}
class FakeDir {
  kind = "directory" as const;
  files = new Map<string, FakeFile>();
  dirs = new Map<string, FakeDir>();
  name: string;
  constructor(name = "root") { this.name = name; }
  async getDirectoryHandle(name: string, opts?: { create?: boolean }) {
    let d = this.dirs.get(name);
    if (!d) { if (!opts?.create) throw new Error("no dir " + name); d = new FakeDir(name); this.dirs.set(name, d); }
    return d as unknown as FSDirHandle;
  }
  async getFileHandle(name: string, opts?: { create?: boolean }) {
    let f = this.files.get(name);
    if (!f) { if (!opts?.create) throw new Error("no file " + name); f = new FakeFile(); this.files.set(name, f); }
    return f as unknown as never;
  }
  async *entries(): AsyncIterableIterator<[string, never]> {
    for (const [n, f] of this.files) yield [n, f as unknown as never];
    for (const [n, d] of this.dirs) yield [n, d as unknown as never];
  }
  async queryPermission() { return "granted" as PermissionState; }
  async requestPermission() { return "granted" as PermissionState; }
}

/** Fremde Datei direkt (unter Umgehung von RED) in den Fake-Ordner legen. */
async function lege(dir: FakeDir, pfad: string, inhalt: string) {
  const teile = pfad.split("/");
  const name = teile.pop()!;
  let cur = dir;
  for (const t of teile) {
    let d = cur.dirs.get(t);
    if (!d) { d = new FakeDir(t); cur.dirs.set(t, d); }
    cur = d;
  }
  cur.files.set(name, new FakeFile(inhalt));
}
function findeInhalt(dir: FakeDir, pfad: string): string | undefined {
  const teile = pfad.split("/");
  const name = teile.pop()!;
  let cur: FakeDir | undefined = dir;
  for (const t of teile) cur = cur?.dirs.get(t);
  return cur?.files.get(name)?.content;
}

function notiz(p: Partial<WissenNotiz>): WissenNotiz {
  return {
    id: p.id ?? "n1", titel: p.titel ?? "", inhalt: p.inhalt ?? "",
    ordner: p.ordner ?? "resources", favorit: false, vorlage: false,
    erstellt: "2026-01-01T00:00:00.000Z", geaendert: "2026-01-01T00:00:00.000Z",
  };
}
const A = () => notiz({ id: "a", titel: "Ohmsches Gesetz", ordner: "resources", inhalt: "#elektro Body" });
const A_PFAD = "01 Wissen/Ohmsches Gesetz.md";

describe("fsUnterstuetzt", () => {
  afterEach(() => { delete (window as unknown as Record<string, unknown>).showDirectoryPicker; });
  it("erkennt die File-System-Access-API", () => {
    expect(fsUnterstuetzt()).toBe(false);
    (window as unknown as Record<string, unknown>).showDirectoryPicker = () => {};
    expect(fsUnterstuetzt()).toBe(true);
  });
});

describe("synchronisiereOrdner", () => {
  it("schreibt beim ersten Sync alle Dateien", async () => {
    const dir = new FakeDir();
    const rep = await synchronisiereOrdner(dir as unknown as FSDirHandle, [A()]);
    expect(rep.geschrieben).toBe(rep.dateien);
    expect(rep.konflikte).toBe(0);
    expect(findeInhalt(dir, A_PFAD)).toContain("Ohmsches Gesetz");
  });

  it("meldet beim zweiten identischen Sync alles als unverändert", async () => {
    const dir = new FakeDir();
    await synchronisiereOrdner(dir as unknown as FSDirHandle, [A()]);
    const rep2 = await synchronisiereOrdner(dir as unknown as FSDirHandle, [A()]);
    expect(rep2.geschrieben).toBe(0);
    expect(rep2.unveraendert).toBe(rep2.dateien);
  });

  it("überschreibt FREMDE Dateien NIE (Konflikt statt Datenverlust)", async () => {
    const dir = new FakeDir();
    const fremd = "Meine eigene Obsidian-Notiz — kein RED-Marker.";
    await lege(dir, A_PFAD, fremd);
    const rep = await synchronisiereOrdner(dir as unknown as FSDirHandle, [A()]);
    expect(rep.konflikte).toBeGreaterThanOrEqual(1);
    expect(findeInhalt(dir, A_PFAD)).toBe(fremd); // unangetastet!
  });
});
