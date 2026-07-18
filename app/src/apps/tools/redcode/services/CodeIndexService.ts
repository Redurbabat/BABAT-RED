/* ============================================================
 * 🔍 RED Code — Code-Index (leichte, sprach-heuristische Analyse)
 *
 * Liest die Textdateien des Projekts und erkennt per Regex Klassen,
 * Funktionen, Exporte und Importe → Modul-/Abhängigkeitsübersicht,
 * verdächtige (ungenutzte) Exporte, Duplikate (Inhalts-Hash) und große
 * Dateien. Bewusst heuristisch (keine echte AST-Analyse im Browser) — als
 * Orientierung, nicht als Compiler. Alles lokal, kein Server.
 * ============================================================ */
import { flacheDateien, istBinaer, leseDatei, type BaumKnoten, type FsDirHandle } from "./FsService";

export interface DateiIndex {
  pfad: string;
  sprache: string;
  zeilen: number;
  bytes: number;
  hash: string;
  exporte: string[];
  importe: string[];
  funktionen: number;
  klassen: number;
}

export interface Duplikat {
  hash: string;
  pfade: string[];
}
export interface VerdaechtigerExport {
  pfad: string;
  name: string;
}
export interface ProjektIndex {
  dateien: DateiIndex[];
  grosse: DateiIndex[];
  duplikate: Duplikat[];
  ungenutzteExporte: VerdaechtigerExport[];
  topImporte: { modul: string; anzahl: number }[];
  summe: { dateien: number; zeilen: number; funktionen: number; klassen: number; exporte: number };
  /** Bereits gelesene Datei-Texte (pfad→text). Additiv/optional — erlaubt Konsumenten
   * (ScanService), die Dateien NICHT ein weiteres Mal über die langsame FS-API zu lesen. */
  texte?: Map<string, string>;
}

const CODE_EXT: Record<string, string> = {
  ts: "TypeScript", tsx: "TypeScript", js: "JavaScript", jsx: "JavaScript", mjs: "JavaScript", cjs: "JavaScript",
  py: "Python", rb: "Ruby", go: "Go", rs: "Rust", java: "Java", kt: "Kotlin", swift: "Swift",
  c: "C", h: "C", cpp: "C++", hpp: "C++", cs: "C#", php: "PHP", css: "CSS", scss: "SCSS",
  html: "HTML", json: "JSON", md: "Markdown", yml: "YAML", yaml: "YAML", sh: "Shell", sql: "SQL",
};

function spracheVon(name: string): string {
  return CODE_EXT[name.split(".").pop()?.toLowerCase() ?? ""] ?? "Text";
}

/** kleiner, schneller Inhalts-Hash (djb2) für Duplikat-Erkennung. */
/** djb2-Hash (für Duplikat-Erkennung) — exportiert für Tests, verhaltensneutral. */
export function hash(text: string): string {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

const RE_IMPORT_FROM = /import\s+[^;'"]*?from\s+['"]([^'"]+)['"]/g;
const RE_IMPORT_BARE = /import\s+['"]([^'"]+)['"]/g;
const RE_REQUIRE = /require\(\s*['"]([^'"]+)['"]\s*\)/g;
const RE_PY_IMPORT = /^\s*(?:from\s+([\w.]+)\s+import|import\s+([\w.]+))/gm;
const RE_EXPORT_DECL = /export\s+(?:default\s+)?(?:async\s+)?(?:function|const|let|var|class|interface|type|enum)\s+([A-Za-z0-9_$]+)/g;
const RE_EXPORT_NAMED = /export\s*\{([^}]+)\}/g;
const RE_FUNC = /\bfunction\s+[A-Za-z0-9_$]/g;
const RE_ARROW = /\b(?:const|let|var)\s+[A-Za-z0-9_$]+\s*(?::[^=]+)?=\s*(?:async\s*)?\([^)]*\)\s*=>/g;
const RE_PY_DEF = /^\s*def\s+[A-Za-z0-9_]/gm;
const RE_CLASS = /\bclass\s+[A-Za-z0-9_$]/g;

function zaehle(re: RegExp, text: string): number {
  re.lastIndex = 0;
  let n = 0;
  while (re.exec(text)) n++;
  return n;
}
function sammle(re: RegExp, text: string, gruppen: number[]): string[] {
  re.lastIndex = 0;
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    for (const g of gruppen) if (m[g]) out.push(m[g].trim());
  }
  return out;
}

/** Datei heuristisch analysieren (Regex): Exporte/Importe/Funktionen/Klassen.
 * Exportiert für Tests, verhaltensneutral. */
export function analysiereDatei(pfad: string, text: string): DateiIndex {
  const sprache = spracheVon(pfad);
  const jsLike = /TypeScript|JavaScript/.test(sprache);
  const py = sprache === "Python";

  const importe: string[] = [];
  if (jsLike) {
    importe.push(...sammle(RE_IMPORT_FROM, text, [1]), ...sammle(RE_IMPORT_BARE, text, [1]), ...sammle(RE_REQUIRE, text, [1]));
  } else if (py) {
    importe.push(...sammle(RE_PY_IMPORT, text, [1, 2]));
  }

  const exporte: string[] = [];
  if (jsLike) {
    exporte.push(...sammle(RE_EXPORT_DECL, text, [1]));
    for (const gruppe of sammle(RE_EXPORT_NAMED, text, [1])) {
      for (const teil of gruppe.split(",")) {
        const name = teil.split(/\s+as\s+/).pop()?.trim();
        if (name && /^[A-Za-z0-9_$]+$/.test(name)) exporte.push(name);
      }
    }
  }

  const funktionen = (jsLike ? zaehle(RE_FUNC, text) + zaehle(RE_ARROW, text) : 0) + (py ? zaehle(RE_PY_DEF, text) : 0);
  const klassen = zaehle(RE_CLASS, text);

  return {
    pfad,
    sprache,
    zeilen: text.split("\n").length,
    bytes: text.length,
    hash: hash(text),
    exporte: [...new Set(exporte)],
    importe: [...new Set(importe)],
    funktionen,
    klassen,
  };
}

const MAX_DATEIEN = 2000;
const MAX_GROESSE = 512 * 1024;
const GROSS_ZEILEN = 400;

export async function baueIndex(
  root: FsDirHandle,
  baum: BaumKnoten[],
  onFortschritt?: (fertig: number, gesamt: number) => void,
): Promise<ProjektIndex> {
  const kandidaten = flacheDateien(baum)
    .filter((k) => !istBinaer(k.name) && spracheVon(k.name) !== "Text" && (k.groesse ?? 0) < MAX_GROESSE)
    .slice(0, MAX_DATEIEN);

  const dateien: DateiIndex[] = [];
  // Texte EINMAL lesen und behalten — findeUngenutzteExporte und ScanService nutzen sie
  // wieder, statt jede Datei erneut über die langsame FS-Access-API zu lesen (vorher 3×).
  const texte = new Map<string, string>();
  for (let i = 0; i < kandidaten.length; i++) {
    try {
      const text = await leseDatei(root, kandidaten[i].pfad);
      texte.set(kandidaten[i].pfad, text);
      dateien.push(analysiereDatei(kandidaten[i].pfad, text));
    } catch {
      /* überspringen */
    }
    onFortschritt?.(i + 1, kandidaten.length);
  }

  // Duplikate über Inhalts-Hash
  const nachHash = new Map<string, string[]>();
  for (const d of dateien) {
    if (d.bytes < 40) continue; // triviale/leere Dateien ignorieren
    const arr = nachHash.get(d.hash) ?? [];
    arr.push(d.pfad);
    nachHash.set(d.hash, arr);
  }
  const duplikate: Duplikat[] = [...nachHash.entries()].filter(([, p]) => p.length > 1).map(([hash, pfade]) => ({ hash, pfade }));

  // Top-Importe (nur projekt-externe/geteilte Module grob zählen)
  const importZahl = new Map<string, number>();
  for (const d of dateien) for (const im of d.importe) importZahl.set(im, (importZahl.get(im) ?? 0) + 1);
  const topImporte = [...importZahl.entries()].map(([modul, anzahl]) => ({ modul, anzahl })).sort((a, b) => b.anzahl - a.anzahl).slice(0, 20);

  // Verdächtige (ungenutzte) Exporte — Heuristik: Name taucht in keiner ANDEREN Datei auf.
  const ungenutzteExporte = findeUngenutzteExporte(dateien, texte);

  const summe = dateien.reduce(
    (a, d) => ({
      dateien: a.dateien + 1,
      zeilen: a.zeilen + d.zeilen,
      funktionen: a.funktionen + d.funktionen,
      klassen: a.klassen + d.klassen,
      exporte: a.exporte + d.exporte.length,
    }),
    { dateien: 0, zeilen: 0, funktionen: 0, klassen: 0, exporte: 0 },
  );

  const grosse = dateien.filter((d) => d.zeilen >= GROSS_ZEILEN).sort((a, b) => b.zeilen - a.zeilen).slice(0, 30);

  return { dateien: dateien.sort((a, b) => a.pfad.localeCompare(b.pfad)), grosse, duplikate, ungenutzteExporte, topImporte, summe, texte };
}

/** Namens-Vorkommen über alle Dateien (außer der Definitionsdatei) — grobe „unused"-Heuristik.
 * Nutzt die bereits gelesenen `texte` (kein erneutes FS-Lesen) und tokenisiert jede Datei
 * EINMAL in ein Set<string>; der Export-Check ist dann ein O(1)-Set-Lookup statt eines
 * Volltext-Regex je Export×Datei (vorher O(Exporte·Dateien·Textlänge)). Rein/synchron. */
export function findeUngenutzteExporte(dateien: DateiIndex[], texte: Map<string, string>): VerdaechtigerExport[] {
  // Wort-Tokens (Identifier) je Datei einmalig extrahieren.
  const tokensProDatei = new Map<string, Set<string>>();
  for (const d of dateien) {
    const set = new Set<string>();
    for (const m of (texte.get(d.pfad) ?? "").matchAll(/[A-Za-z_$][A-Za-z0-9_$]*/g)) set.add(m[0]);
    tokensProDatei.set(d.pfad, set);
  }
  const verdaechtig: VerdaechtigerExport[] = [];
  for (const d of dateien) {
    // Barrel/Entry-Dateien überspringen (re-exportieren viel).
    if (/(?:^|\/)(index|main)\.[tj]sx?$/.test(d.pfad)) continue;
    for (const name of d.exporte) {
      if (name.length < 3) continue;
      let woanders = false;
      for (const [pfad, set] of tokensProDatei) {
        if (pfad !== d.pfad && set.has(name)) { woanders = true; break; }
      }
      if (!woanders) verdaechtig.push({ pfad: d.pfad, name });
    }
  }
  return verdaechtig.slice(0, 100);
}
