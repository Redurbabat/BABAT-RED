#!/usr/bin/env node
/* 📊 LX-067 Frequenz-Ranking: OpenSubtitles-Häufigkeitsliste (hermitdave/
 * FrequencyWords, CC-BY) → Rang + CEFR-Niveau-Schätzung für die deutschen
 * Basis-Lexikon-Einträge. Die deutschen Einträge hatten bisher KEIN Niveau
 * (die kurdischen erben ihres aus der Wiktionary-Verlinkung) — jetzt gilt
 * dieselbe Rang→Niveau-Regel wie in wiktionary-ku.py, ehrlich als Schätzung
 * gelabelt. Zusätzlich wird das Lexikon nach Rang sortiert: die 🔍-Suche
 * liefert damit automatisch die häufigsten (= wichtigsten) Wörter zuerst.
 *
 * Aufruf: node tools/lexikon/frequenz-de.mjs <de_50k.txt> <deutsch.json>
 * Quelle: github.com/hermitdave/FrequencyWords (OpenSubtitles 2018, CC-BY). */
import fs from "node:fs";

const FREQ = process.argv[2] ?? "de_50k.txt";
const LEXIKON = process.argv[3] ?? "app/public/lexikon/deutsch.json";
// Gleiche kumulative Regel wie wiktionary-ku.py (dort Rang nach Verlinkung).
const RAENGE = [[500, "A1"], [1500, "A2"], [3000, "B1"], [5000, "B2"], [7500, "C1"], [Infinity, "C2"]];

const rangVon = new Map();
fs.readFileSync(FREQ, "utf-8").split("\n").forEach((zeile, i) => {
  const wort = zeile.split(" ")[0]?.trim();
  if (wort && !rangVon.has(wort)) rangVon.set(wort, i + 1);
});

// Lemma-Normalisierung: Zusätze wie "[m.]"/"(sich)" ab, Artikel bleiben weg
// (die Frequenzliste ist kleingeschrieben und unflektiert-naiv).
const norm = (w) => w.replace(/\s*\[[^\]]*\]\s*/g, "").replace(/\s*\([^)]*\)\s*/g, "").trim().toLowerCase();

const niveau = (rang) => RAENGE.find(([grenze]) => rang < grenze)[1];

const datei = JSON.parse(fs.readFileSync(LEXIKON, "utf-8"));
let mitRang = 0, mitNiveau = 0;
for (const e of datei.eintraege) {
  const rang = rangVon.get(norm(e.w));
  if (rang === undefined) continue;
  e.rang = rang;
  mitRang++;
  if (!e.niveau) { e.niveau = niveau(rang); mitNiveau++; }
}
// Häufigste zuerst; ohne Rang danach alphabetisch — die Suche (Insertion-
// Order) und der leere Browse-Zustand zeigen so die wichtigsten Wörter oben.
datei.eintraege.sort((a, b) => (a.rang ?? Infinity) - (b.rang ?? Infinity) || a.w.localeCompare(b.w, "de"));

if (!datei.meta.quellen.includes("FrequencyWords")) {
  datei.meta.quellen += " + Frequenz: hermitdave/FrequencyWords (OpenSubtitles 2018, CC-BY)";
}
datei.meta.niveauRegel = "Rang in der OpenSubtitles-Häufigkeitsliste: <500 A1 · <1500 A2 · <3000 B1 · <5000 B2 · <7500 C1 · Rest C2 (Schätzung!)";
datei.meta.erzeugt = new Date().toISOString().slice(0, 10);

fs.writeFileSync(LEXIKON, JSON.stringify(datei));
console.log(`Einträge: ${datei.eintraege.length} · mit Rang: ${mitRang} · Niveau neu gesetzt: ${mitNiveau}`);
console.log("Top 8:", datei.eintraege.slice(0, 8).map((e) => `${e.w}(${e.niveau ?? "-"})`).join(" · "));
