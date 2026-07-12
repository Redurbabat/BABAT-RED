#!/usr/bin/env node
/* ============================================================
 * PolyWorld → RED Lexis · ETL (Team Integrator)
 *
 * Extrahiert die Lern-Inhalte der App „PolyWorld AI" (Repo lerning-, Eigen-Repo
 * des Nutzers) und bringt sie ins RED-Basis-Lexikon-Format {meta, eintraege:[{w,ue,…}]}.
 * Nur Inhalte, KEIN Code (das Frontend hängt am Python-Backend). Die 7,34-MB-
 * Datei lessons_wave1.json wird bewusst ausgelassen (generiert/redundant).
 *
 * Ergebnis: statische Assets unter app/public/lexikon/polyworld/ (Zwei-Schichten-
 * Regel: Basis = Asset, NIE in localStorage). Reproduzierbar & deterministisch.
 *
 * Aufruf:  node tools/lexikon/polyworld-etl.mjs [<seed-dir>] [<out-dir>]
 * Default: seed = /workspace/lerning-/data/seed , out = app/public/lexikon/polyworld
 * ============================================================ */
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { join } from "node:path";

const SEED = process.argv[2] || "/workspace/lerning-/data/seed";
const OUT = process.argv[3] || "app/public/lexikon/polyworld";

if (!existsSync(SEED)) {
  console.error(`❌ Seed-Verzeichnis fehlt: ${SEED}\n   (Repo klonen: git clone https://github.com/redurbabat/lerning-)`);
  process.exit(2);
}
mkdirSync(OUT, { recursive: true });

const lies = (f) => JSON.parse(readFileSync(join(SEED, f), "utf8"));
const NAME = { "ku-kmr": "Kurmancî", "ku-ckb": "Soranî", de: "Deutsch", en: "English", fr: "Français", es: "Español", it: "Italiano", nl: "Nederlands", tr: "Türkçe" };

// 1) Aktive Sprachen
const aktiv = lies("languages.json").filter((l) => l.status === "active").map((l) => l.code);

// 2) Alle Wörterbuch-Dateien einlesen
const wordFiles = readdirSync(SEED).filter((f) => /^words(_core|_wave\d+|)\.json$/.test(f));
let woerter = [];
for (const f of wordFiles) woerter = woerter.concat(lies(f));

// 3) Beispielsätze aus examples.json per Wort-id nachmergen
const examples = existsSync(join(SEED, "examples.json")) ? lies("examples.json") : {};
for (const w of woerter) {
  if ((!w.examples || !w.examples.length) && examples[w.id]) w.examples = examples[w.id];
}

// 4) Konzept → deutsches/englisches Lemma (Übersetzungsbrücke)
const deVonKonzept = {}, enVonKonzept = {}, defVonId = {};
for (const w of woerter) {
  if (w.language_code === "de" && !deVonKonzept[w.concept_id]) deVonKonzept[w.concept_id] = w.lemma;
  if (w.language_code === "en" && !enVonKonzept[w.concept_id]) enVonKonzept[w.concept_id] = w.lemma;
  const def = w.definitions?.[0]?.definition;
  if (def) defVonId[w.concept_id + "|" + w.language_code] = def;
}

function uebersetzung(w) {
  // Ziel: kurze deutsche Bedeutung. Fallback: Definition → Englisch → Konzeptname.
  if (w.language_code !== "de" && deVonKonzept[w.concept_id]) return deVonKonzept[w.concept_id];
  const def = w.definitions?.[0]?.definition;
  if (def) return def;
  if (w.language_code !== "en" && enVonKonzept[w.concept_id]) return enVonKonzept[w.concept_id];
  return (w.concept_id || "").replace(/^concept:/, "").replace(/_/g, " ");
}

// 5) Pro Sprache ein Wörterbuch-Asset
const manifest = { erzeugt: new Date().toISOString().slice(0, 10), quelle: "PolyWorld AI (Repo lerning-, Eigen-Repo)", sprachen: {} };
let gesamt = 0;
for (const code of aktiv) {
  const eigene = woerter.filter((w) => w.language_code === code && w.lemma);
  const gesehen = new Set();
  const eintraege = [];
  for (const w of eigene) {
    const key = w.lemma.toLowerCase();
    if (gesehen.has(key)) continue;
    gesehen.add(key);
    const e = { w: w.lemma, ue: [uebersetzung(w)] };
    if (w.pos) e.pos = w.pos;
    if (w.cefr_level) e.cefr = w.cefr_level;
    if (w.ipa) e.ipa = w.ipa;
    const bsp = w.examples?.[0];
    if (bsp?.text) e.bsp = { t: bsp.text, ue: bsp.translation || "" };
    eintraege.push(e);
  }
  // Sortierung: CEFR (A1→C2) dann Lemma — deterministisch.
  const rang = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4, C2: 5 };
  eintraege.sort((a, b) => (rang[a.cefr] ?? 9) - (rang[b.cefr] ?? 9) || a.w.localeCompare(b.w));
  const asset = {
    meta: { sprache: code, name: NAME[code] || code, richtung: `${code}-de`, anzahl: eintraege.length,
      quelle: "PolyWorld AI (lerning-), Eigen-Repo — Übersetzung dt. per concept_id-Brücke", erzeugt: manifest.erzeugt },
    eintraege,
  };
  writeFileSync(join(OUT, `${code}.json`), JSON.stringify(asset));
  manifest.sprachen[code] = { name: NAME[code] || code, anzahl: eintraege.length };
  gesamt += eintraege.length;
  console.log(`  ${code.padEnd(7)} ${eintraege.length} Wörter`);
}

// 6) Grammatik + Lesetexte (klein, alle Sprachen)
const grammar = lies("grammar.json").map((g) => ({
  id: g.id, sprache: g.language_code, cefr: g.cefr_level, kategorie: g.category,
  titel: g.title, md: g.explanation_md, tabellen: g.tables || [], ausnahmen: g.exceptions || [],
}));
writeFileSync(join(OUT, "grammatik.json"), JSON.stringify(grammar));

const texte = lies("texts.json").map((t) => ({
  id: t.id, sprache: t.language_code, basis: t.base_language_code, cefr: t.cefr_level,
  genre: t.genre, titel: t.title, saetze: t.sentences,
}));
writeFileSync(join(OUT, "texte.json"), JSON.stringify(texte));

// 7) Verb-Konjugationen (Join über die Wort-id → Lemma + Sprache)
const wortById = new Map(woerter.map((w) => [w.id, w]));
const konj = (existsSync(join(SEED, "conjugations.json")) ? lies("conjugations.json") : [])
  .map((c) => { const w = wortById.get(c.entry_id); return w ? { sprache: w.language_code, lemma: w.lemma, paradigm: c.paradigm } : null; })
  .filter(Boolean);
writeFileSync(join(OUT, "konjugationen.json"), JSON.stringify(konj));

// 8) Themen-Wortschatz (Concept-Listen → aufgelöste Wörter je Sprache)
const wortVonKonzept = {};
for (const w of woerter) { (wortVonKonzept[w.language_code] ??= {})[w.concept_id] = w; }
const themen = (existsSync(join(SEED, "vocab_themes.json")) ? lies("vocab_themes.json") : []).map((t) => {
  const perSprache = {};
  for (const code of aktiv) {
    const list = [];
    for (const cn of t.concepts) {
      const w = wortVonKonzept[code]?.["concept:" + cn];
      if (w) list.push({ w: w.lemma, ue: [uebersetzung(w)] });
    }
    if (list.length) perSprache[code] = list;
  }
  return { key: t.key, titel: t.titles?.de || t.key, titles: t.titles || {}, woerter: perSprache };
}).filter((t) => Object.keys(t.woerter).length);
writeFileSync(join(OUT, "themen.json"), JSON.stringify(themen));

manifest.grammatik = grammar.length;
manifest.texte = texte.length;
manifest.konjugationen = konj.length;
manifest.themen = themen.length;
manifest.woerterGesamt = gesamt;
writeFileSync(join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2));

writeFileSync(join(OUT, "LICENSE.md"),
  `# PolyWorld-Inhalte in RED Lexis\n\nQuelle: PolyWorld AI (Repo \`lerning-\`, Eigen-Repo von Redurbabat).\n` +
  `Übernommen wurden nur die **Inhalte** (Wörterbuch, Grammatik, Lesetexte) — kein Code.\n` +
  `Die deutsche Übersetzung je Fremdwort ist über die \`concept_id\`-Brücke abgeleitet.\n` +
  `Erzeugt reproduzierbar mit \`tools/lexikon/polyworld-etl.mjs\`. Zahlen siehe manifest.json.\n`);

console.log(`\n✅ ${aktiv.length} Sprachen · ${gesamt} Wörter · ${grammar.length} Grammatik · ${texte.length} Texte → ${OUT}`);
