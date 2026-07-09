#!/usr/bin/env node
/* 🇹🇷 RED LEXIS — Türkisch-Lexikon-Builder (LX-095-Anfang, Nutzer-Auftrag
 * 2026-07-09: „arbeite auch an Türkisch, 20000 Wörter mit Übersetzung").
 * Baut app/public/lexikon/tuerkisch.json (TR→DE) aus den offenen
 * FreeDict-Wörterbüchern — gleiche TEI-Parse/Merge/Invert-Logik wie
 * baue-lexikon.mjs, plus Frequenz-Ranking (Muster frequenz-de.mjs):
 *   1. tur-deu.tei direkt (TR-Lemma → DE)
 *   2. deu-tur.tei INVERTIERT (36k DE→TR ⇒ TR-Lemma → DE, q:["invers"])
 *   3. tur-eng direkt + eng-tur invertiert → EN-Glossen (Zusatz, Muster kur-eng)
 *   4. Frequenz-Rang + CEFR-Niveau-Schätzung aus OpenSubtitles tr_50k
 *      (nur Einwort-Lemmata — Phrasen dürfen nicht den Rang ihres ersten
 *      Wortes erben)
 * Aufruf: node tools/lexikon/baue-tuerkisch.mjs <tur-deu.tei> <deu-tur.tei> <tr_50k.txt> <tur-eng.tei> <eng-tur.tei>
 * Lizenzen: FreeDict tur-deu/deu-tur/tur-eng/eng-tur (GPL-2.0-or-later) · FrequencyWords (CC-BY). */
import fs from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HIER = dirname(fileURLToPath(import.meta.url));
const AUSGABE = join(HIER, "..", "..", "app", "public", "lexikon", "tuerkisch.json");
const [TUR_DEU, DEU_TUR, FREQ, TUR_ENG, ENG_TUR] = [process.argv[2], process.argv[3], process.argv[4], process.argv[5], process.argv[6]];
const RAENGE = [[500, "A1"], [1500, "A2"], [3000, "B1"], [5000, "B2"], [7500, "C1"], [Infinity, "C2"]];

/* TEI-Parser — identisch zu baue-lexikon.mjs (dort dateilokal, bewusst kopiert
 * statt refaktoriert: die Original-Pipeline gehört der Parallel-Session). */
const entityDecode = (s) => s
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
  .replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
  .replace(/&amp;/g, "&");
const norm = (s) => entityDecode(s.replace(/<[^>]*>/g, " "))
  .replace(/<[^>]*>/g, " ").replace(/[<>]/g, "")
  .normalize("NFC").replace(/\s+/g, " ").trim();

function parseTei(pfad) {
  const text = fs.readFileSync(pfad, "utf8");
  const eintraege = [];
  const entryRe = /<entry[^>]*>([\s\S]*?)<\/entry>/g;
  let m;
  while ((m = entryRe.exec(text))) {
    const block = m[1];
    const orth = block.match(/<orth>([\s\S]*?)<\/orth>/);
    if (!orth) continue;
    const wort = norm(orth[1]).replace(/,\s*$/, "");
    if (!wort || wort.length > 40) continue;
    const quotes = [...block.matchAll(/<quote>([\s\S]*?)<\/quote>/g)]
      .map((x) => norm(x[1])).filter((u) => u && u.length <= 60);
    if (!quotes.length) continue;
    eintraege.push({ wort, uebersetzungen: quotes });
  }
  return eintraege;
}

const key = (w) => w.toLowerCase().normalize("NFC");
const map = new Map(); // key -> { w, ue:Set, en:Set, invers:boolean }

function nimm(trWort, uebersetzungen, invers, englisch = false) {
  const k = key(trWort);
  let e = map.get(k);
  if (!e) { e = { w: trWort, ue: new Set(), en: new Set(), invers }; map.set(k, e); }
  if (!invers && !englisch) e.invers = false;
  const ziel = englisch ? e.en : e.ue;
  for (const u of uebersetzungen) if (ziel.size < 8) ziel.add(u);
}

// 1) direkt: TR→DE
const direkt = parseTei(TUR_DEU);
for (const p of direkt) nimm(p.wort, p.uebersetzungen, false);
const nachDirekt = map.size;

// 2) invertiert: DE→TR umdrehen (jede TR-Übersetzung wird eigenes Lemma)
const deuTur = parseTei(DEU_TUR);
for (const p of deuTur) {
  for (const tr of p.uebersetzungen) {
    if (tr.length > 40 || /\d/.test(tr)) continue;
    nimm(tr, [p.wort], true);
  }
}

// 3) EN-Glossen: tur-eng direkt + eng-tur invertiert (Muster kur-eng —
// Einträge ohne DE-Übersetzung zeigen im UI ehrlich "(en) …" als Fallback)
const turEng = TUR_ENG ? parseTei(TUR_ENG) : [];
for (const p of turEng) nimm(p.wort, p.uebersetzungen, true, true);
const engTur = ENG_TUR ? parseTei(ENG_TUR) : [];
for (const p of engTur) {
  for (const tr of p.uebersetzungen) {
    if (tr.length > 40 || /\d/.test(tr)) continue;
    nimm(tr, [p.wort], true, true);
  }
}

// 4) Frequenz-Rang + Niveau — NUR Einwort-Lemmata (Phrasen erben sonst
// fälschlich den Rang ihres ersten Wortes, "bir anda" ≠ Rang von "bir")
const rangVon = new Map();
fs.readFileSync(FREQ, "utf-8").split("\n").forEach((zeile, i) => {
  const wort = zeile.split(" ")[0]?.trim();
  if (wort && !rangVon.has(wort)) rangVon.set(wort, i + 1);
});
const niveau = (rang) => RAENGE.find(([grenze]) => rang < grenze)[1];

let mitRang = 0, nurEn = 0;
const eintraege = [...map.values()].flatMap((e) => {
  const k = key(e.w);
  const rang = k.includes(" ") ? undefined : rangVon.get(k);
  // Qualitäts-Gate: EN-only-Einträge nur behalten, wenn sie im Alltag
  // vorkommen (Frequenz-Rang) — 70k+ seltene EN-Glossen wären für eine
  // deutschsprachige App totes Gewicht (Datei wüchse auf 6,5 MB).
  if (!e.ue.size && rang === undefined) return [];
  if (rang !== undefined) mitRang++;
  if (!e.ue.size) nurEn++;
  return [{
    w: e.w, ue: [...e.ue],
    ...(e.en.size ? { en: [...e.en].slice(0, 3) } : {}),
    ...(rang !== undefined ? { rang, niveau: niveau(rang) } : {}),
    ...(e.invers ? { q: ["invers"] } : {}),
  }];
});
eintraege.sort((a, b) => (a.rang ?? Infinity) - (b.rang ?? Infinity) || a.w.localeCompare(b.w, "tr"));

fs.writeFileSync(AUSGABE, JSON.stringify({
  meta: {
    richtung: "tr-de",
    anzahl: eintraege.length,
    erzeugt: new Date().toISOString().slice(0, 10),
    quellen: "FreeDict tur-deu/deu-tur/tur-eng/eng-tur (GPL-2.0-or-later) + Frequenz: hermitdave/FrequencyWords (OpenSubtitles 2018, CC-BY) — siehe LICENSE.md",
    niveauRegel: "Rang in der OpenSubtitles-Häufigkeitsliste: <500 A1 · <1500 A2 · <3000 B1 · <5000 B2 · <7500 C1 · Rest C2 (Schätzung!)",
  },
  eintraege,
}));
console.log(`direkt (tur-deu): ${direkt.length} → ${nachDirekt} Lemmata · gesamt: ${eintraege.length} (deu-tur ${deuTur.length} invers, tur-eng ${turEng.length}, eng-tur ${engTur.length} invers) · mit Rang: ${mitRang} · nur EN-Glosse: ${nurEn}`);
console.log("Top 8:", eintraege.slice(0, 8).map((e) => `${e.w}=${e.ue[0]}(${e.niveau ?? "-"})`).join(" · "));
