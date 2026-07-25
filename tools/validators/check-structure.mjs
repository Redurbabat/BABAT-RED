#!/usr/bin/env node
/* ============================================================
 * 🛡 check-structure — bewacht die OS-Struktur (Architektur-Neuordnung).
 * Meldet Verstöße gegen die harten Struktur-Regeln (CLAUDE.md §4.10).
 * Lokal/advisory (CI läuft in diesem Repo derzeit nicht). Exit 1 bei Fund.
 * Aufruf: node tools/validators/check-structure.mjs
 * ============================================================ */
import { existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const problems = [];

// 1) app/src/features/ darf es nicht mehr geben (alles unter apps/<domäne>/).
const featuresDir = path.join(ROOT, "app/src/features");
if (existsSync(featuresDir)) {
  problems.push("app/src/features/ existiert wieder — neue Module gehören unter app/src/apps/<domäne>/<modul>/.");
}

// 2) Nur die 11 bekannten Domänen unter app/src/apps/.
const DOMAINS = ["home","learning","brain","projects","finance","health","documents","universe","ai","tools","settings"];
const appsDir = path.join(ROOT, "app/src/apps");
if (existsSync(appsDir)) {
  for (const d of readdirSync(appsDir)) {
    if (statSync(path.join(appsDir, d)).isDirectory() && !DOMAINS.includes(d)) {
      problems.push(`Unbekannte Domäne app/src/apps/${d}/ — keine neue Haupt-Domäne ohne Architekturgrund (sonst APP_MAP.md + DOMAINS aktualisieren).`);
    }
  }
}

// 3) Root-.md nur die Handoff-Dateien (+ CHANGELOG/SKILL + Arbeitsauftrag-Trio:
// RED-ARBEITSAUFTRAG/PHASEN-STATUS/NIGHT-REPORT sind vom Betreiber als lebende
// Root-Dateien beauftragt — jede Session liest sie zuerst).
// TASKS-FITNESS.md: vom Nutzer-Auftrag (RED Fitness) ausdrücklich als Root-
// Aufgabenliste beauftragt — gleiche Kategorie wie das Arbeitsauftrag-Trio.
const ROOT_MD_OK = new Set([
  "AI_START_HERE.md","RED_CONSTITUTION.md","AGENTS.md","CLAUDE.md","README.md","CHANGELOG.md","SKILL.md",
  "RED-ARBEITSAUFTRAG.md","PHASEN-STATUS.md","NIGHT-REPORT.md","TASKS-FITNESS.md",
  "WOCHE.md","BACKLOG-500.md",
]);
for (const f of readdirSync(ROOT)) {
  if (f.endsWith(".md") && !ROOT_MD_OK.has(f)) {
    problems.push(`Neue Root-Doku ${f} — gehört in den passenden docs/-Unterordner.`);
  }
}

if (problems.length) {
  console.error("❌ Struktur-Verstöße:");
  for (const p of problems) console.error("  - " + p);
  process.exit(1);
}
console.log("✅ Struktur ok: keine features/, 11 bekannte Domänen, Root-Dokus sauber.");
