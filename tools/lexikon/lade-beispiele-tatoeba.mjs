/* 💬 Tatoeba-Beispielsätze für das LEXIS-Basis-Lexikon (Verbesserungsplan 2e).
 *
 * Quelle: Tatoeba-Exporte (CC-BY 2.0 FR, Attribution Pflicht):
 *   - kmr_sentences.tsv.bz2          (kurmandschi Sätze)
 *   - deu_sentences.tsv.bz2          (deutsche Sätze)
 *   - links.csv.bz2 wäre riesig — stattdessen Sprachpaar-Links kmr-deu.
 *
 * ⚠️ Die Claude-Sandbox erreicht downloads.tatoeba.org NICHT (Proxy 403).
 * Dieses Skript ist für den LOKALEN Lauf gedacht:
 *   node tools/lexikon/lade-beispiele-tatoeba.mjs
 * Voraussetzungen: Node 18+, `bzip2` im PATH (macOS/Linux vorhanden).
 * Ergebnis: app/public/lexikon/beispiele.json  { lemma: { s, u } }
 * Danach: npm run build im app/-Ordner (kopiert nach react/lexikon/).
 * Die App lädt die Datei lazy; fehlt sie, zeigt LEXIS einfach keine
 * Tatoeba-Sätze (kein Fehler). */

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const hier = dirname(fileURLToPath(import.meta.url));
const quellen = join(hier, "quellen");
const zielJson = join(hier, "..", "..", "app", "public", "lexikon", "beispiele.json");
const BASIS = "https://downloads.tatoeba.org/exports";
const DATEIEN = [
  ["per_language/kmr/kmr_sentences.tsv.bz2", "kmr_sentences.tsv"],
  ["per_language/kmr/kmr-deu_links.tsv.bz2", "kmr-deu_links.tsv"],
  ["per_language/deu/deu_sentences.tsv.bz2", "deu_sentences.tsv"],
];

mkdirSync(quellen, { recursive: true });
for (const [pfad, ziel] of DATEIEN) {
  const roh = join(quellen, ziel + ".bz2");
  const fertig = join(quellen, ziel);
  if (existsSync(fertig)) { console.log("✓ vorhanden:", ziel); continue; }
  console.log("⬇", pfad);
  const res = await fetch(`${BASIS}/${pfad}`);
  if (!res.ok) throw new Error(`Download fehlgeschlagen (${res.status}): ${pfad}`);
  writeFileSync(roh, Buffer.from(await res.arrayBuffer()));
  execFileSync("bzip2", ["-df", roh]);
  console.log("✓ entpackt:", ziel);
}

const tsv = (name) => readFileSync(join(quellen, name), "utf8").split("\n").filter(Boolean).map((z) => z.split("\t"));
const kmr = new Map(tsv("kmr_sentences.tsv").map(([id, , text]) => [id, text]));
const deu = new Map(tsv("deu_sentences.tsv").map(([id, , text]) => [id, text]));
// Links-Format: kmrId \t deuId (Sprachpaar-Export)
const paare = tsv("kmr-deu_links.tsv")
  .map(([a, b]) => ({ s: kmr.get(a), u: deu.get(b) }))
  .filter((p) => p.s && p.u);
console.log(`Satzpaare kmr→deu: ${paare.length}`);

// Lemmata des Basis-Lexikons laden und je Lemma den KÜRZESTEN Satz wählen,
// der das Wort als eigenes Token enthält (max. 90 Zeichen — Lernsätze).
const lexikon = JSON.parse(readFileSync(join(hier, "..", "..", "app", "public", "lexikon", "kurmanci.json"), "utf8"));
const norm = (s) => s.toLowerCase().normalize("NFC");
const beispiele = {};
for (const p of paare.sort((a, b) => a.s.length - b.s.length)) {
  if (p.s.length > 90) continue;
  const tokens = new Set(norm(p.s).split(/[^\p{L}\p{M}]+/u));
  for (const t of tokens) {
    if (!beispiele[t]) beispiele[t] = { s: p.s, u: p.u };
  }
}
const nurLemmata = {};
let treffer = 0;
for (const e of lexikon.eintraege) {
  const b = beispiele[norm(e.w)];
  if (b) { nurLemmata[norm(e.w)] = b; treffer++; }
}
writeFileSync(zielJson, JSON.stringify({
  meta: {
    quelle: "Tatoeba.org (CC-BY 2.0 FR) — Sätze der Tatoeba-Community, Attribution erforderlich",
    lizenz: "CC-BY 2.0 FR",
    saetze: paare.length,
    lemmata: treffer,
  },
  beispiele: nurLemmata,
}));
console.log(`✅ ${treffer} Lemmata mit Beispielsatz → ${zielJson}`);
console.log("Jetzt: cd app && npm run build (kopiert nach react/lexikon/)");
