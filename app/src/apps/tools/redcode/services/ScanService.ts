/* ============================================================
 * 🤖 RED Agent — Projekt-Scan (auf Abruf, tab-gebunden)
 *
 * Sammelt Auffälligkeiten aus dem freigegebenen Projekt: TODO/FIXME-Marker,
 * referenzierte-aber-fehlende lokale Dateien, Quelldateien ohne Test, große
 * Dateien und verdächtige Exporte. Stützt sich auf den bestehenden
 * Code-Index (baueIndex) — nichts wird verdoppelt.
 *
 * EHRLICH: Kein Dauer-Daemon. Der Scan läuft nur, wenn der Nutzer ihn
 * startet, und schreibt NICHTS von selbst — Aktionen erst nach Bestätigung.
 * ============================================================ */
import { flacheDateien, leseDatei, type BaumKnoten, type FsDirHandle } from "./FsService";
import { baueIndex, type DateiIndex, type VerdaechtigerExport } from "./CodeIndexService";

export interface TodoBefund {
  pfad: string;
  zeile: number;
  art: string;
  text: string;
}
export interface FehlenderImport {
  pfad: string;
  spec: string;
  vermutet: string; // vorgeschlagener Ziel-Pfad zum Anlegen
}
export interface ScanBefund {
  todos: TodoBefund[];
  fehlendeImporte: FehlenderImport[];
  ohneTests: string[];
  grosse: DateiIndex[];
  ungenutzte: VerdaechtigerExport[];
}

const RE_TODO = /\b(TODO|FIXME|HACK|XXX|BUG)\b[:\s-]*(.*)/;
/* Befund-Kappen: der Scan soll einen Überblick geben, keine erschöpfende Liste —
 * und das Panel bleibt bei riesigen Projekten flüssig. Alle drei an einem Ort. */
const TODO_MAX = 200;
const FEHLENDE_IMPORTE_MAX = 100;
const OHNE_TESTS_MAX = 60;
const TODO_TEXT_MAX = 160;

function dirname(p: string): string {
  const i = p.lastIndexOf("/");
  return i < 0 ? "" : p.slice(0, i);
}
function normalize(p: string): string {
  const teile: string[] = [];
  for (const seg of p.split("/")) {
    if (seg === "" || seg === ".") continue;
    if (seg === "..") teile.pop();
    else teile.push(seg);
  }
  return teile.join("/");
}
const EXT = ["", ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".json", ".css", ".scss", "/index.ts", "/index.tsx", "/index.js"];

function aufloesbar(set: Set<string>, importPfad: string, spec: string): boolean {
  const basis = dirname(importPfad);
  const ziel = normalize((basis ? basis + "/" : "") + spec);
  return EXT.some((e) => set.has(ziel + e));
}
function vermuteterPfad(importPfad: string, spec: string): string {
  const basis = dirname(importPfad);
  const ziel = normalize((basis ? basis + "/" : "") + spec);
  return /\.[a-z0-9]+$/i.test(ziel) ? ziel : ziel + ".ts";
}

function testBasis(pfad: string): string | null {
  const m = pfad.match(/^(.*)\.(test|spec)\.[a-z0-9]+$/i);
  return m ? m[1] : null;
}
function istQuelle(pfad: string): boolean {
  return /\.(ts|tsx|js|jsx)$/.test(pfad) && !/\.(test|spec)\./.test(pfad) && !/(?:^|\/)(index|main)\.[tj]sx?$/.test(pfad) && !/\.d\.ts$/.test(pfad);
}

export async function baueScan(root: FsDirHandle, baum: BaumKnoten[]): Promise<ScanBefund> {
  const index = await baueIndex(root, baum);
  const alleDateien = flacheDateien(baum);
  const pfadSet = new Set(alleDateien.map((d) => d.pfad));

  // TODO/FIXME-Marker — Dateien in Blöcken parallel lesen (statt streng seriell):
  // bei großen Projekten dominieren die await-Ketten sonst die Scan-Dauer. Die
  // Reihenfolge der Befunde bleibt deterministisch (Block-Reihenfolge = Datei-Reihenfolge).
  const LESE_BLOCK = 16;
  const todos: TodoBefund[] = [];
  for (let start = 0; start < index.dateien.length && todos.length < TODO_MAX; start += LESE_BLOCK) {
    const block = index.dateien.slice(start, start + LESE_BLOCK);
    // Bereits von baueIndex gelesene Texte wiederverwenden (kein 3. FS-Lesevorgang);
    // Fallback aufs Lesen nur, falls der Index sie nicht mitliefert.
    const texte = index.texte
      ? block.map((d) => index.texte!.get(d.pfad) ?? null)
      : await Promise.all(block.map((d) => leseDatei(root, d.pfad).catch(() => null)));
    for (let bi = 0; bi < block.length && todos.length < TODO_MAX; bi++) {
      const text = texte[bi];
      if (text === null) continue;
      const zeilen = text.split("\n");
      for (let i = 0; i < zeilen.length; i++) {
        const m = zeilen[i].match(RE_TODO);
        if (m) {
          todos.push({ pfad: block[bi].pfad, zeile: i + 1, art: m[1], text: m[2].trim().slice(0, TODO_TEXT_MAX) });
          if (todos.length >= TODO_MAX) break;
        }
      }
    }
  }

  // Referenzierte-aber-fehlende lokale Importe
  const fehlendeImporte: FehlenderImport[] = [];
  const gesehen = new Set<string>();
  for (const d of index.dateien) {
    for (const spec of d.importe) {
      if (!spec.startsWith(".")) continue; // nur relative (projekt-lokale) Importe
      if (aufloesbar(pfadSet, d.pfad, spec)) continue;
      const key = d.pfad + "→" + spec;
      if (gesehen.has(key)) continue;
      gesehen.add(key);
      fehlendeImporte.push({ pfad: d.pfad, spec, vermutet: vermuteterPfad(d.pfad, spec) });
    }
  }

  // Quelldateien ohne Test
  const testBasen = new Set<string>();
  for (const d of alleDateien) {
    const b = testBasis(d.pfad);
    if (b) testBasen.add(b);
  }
  const indexNachPfad = new Map(index.dateien.map((d) => [d.pfad, d]));
  const ohneTests: string[] = [];
  for (const d of index.dateien) {
    if (!istQuelle(d.pfad)) continue;
    const inf = indexNachPfad.get(d.pfad);
    if (!inf || inf.funktionen + inf.klassen + inf.exporte.length === 0) continue; // triviale Dateien überspringen
    if (!testBasen.has(d.pfad.replace(/\.[a-z0-9]+$/i, ""))) ohneTests.push(d.pfad);
  }

  return {
    todos,
    fehlendeImporte: fehlendeImporte.slice(0, FEHLENDE_IMPORTE_MAX),
    ohneTests: ohneTests.slice(0, OHNE_TESTS_MAX),
    grosse: index.grosse,
    ungenutzte: index.ungenutzteExporte,
  };
}
