#!/usr/bin/env node
/* ============================================================
 * 🛡 check-structure — bewacht die OS-Struktur (Architektur-Neuordnung).
 * Meldet Verstöße gegen die harten Struktur-Regeln (CLAUDE.md §4.10).
 * Lokal/advisory (CI läuft in diesem Repo derzeit nicht). Exit 1 bei Fund.
 * Aufruf: node tools/validators/check-structure.mjs
 * ============================================================ */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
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

// 3) Root-.md nur die Handoff-Dateien + Dauerlauf-Duo (WOCHE/BACKLOG-500).
// Aufräum-Auftrag 2026-07-25: Alt-Aufträge (RED-ARBEITSAUFTRAG/PHASEN-STATUS/
// NIGHT-REPORT/SKILL) liegen in docs/archiv/, TASKS-FITNESS in docs/fitness/.
const ROOT_MD_OK = new Set([
  "AI_START_HERE.md","RED_CONSTITUTION.md","AGENTS.md","CLAUDE.md","README.md","CHANGELOG.md",
  "WOCHE.md","BACKLOG-500.md",
]);
for (const f of readdirSync(ROOT)) {
  if (f.endsWith(".md") && !ROOT_MD_OK.has(f)) {
    problems.push(`Neue Root-Doku ${f} — gehört in den passenden docs/-Unterordner.`);
  }
}

// 4) APP_MAP.md muss jedes Modul kennen — und darf keines nennen, das es nicht
//    gibt. Eine handgepflegte Karte driftet sonst garantiert ab: Beim Abgleich
//    am 2026-08-04 fehlten 117 von 218 Modulen (Master-Audit Nr. 4/5).
const appMapPfad = path.join(ROOT, "docs/architecture/APP_MAP.md");
if (existsSync(appsDir) && existsSync(appMapPfad)) {
  const karteText = readFileSync(appMapPfad, "utf8");
  // Modul-Namen aus den Tabellenzeilen der Domänen lesen (dritte Spalte).
  const kartenModule = new Map();
  for (const zeile of karteText.split("\n")) {
    const treffer = /^\|\s*\*\*([a-z0-9]+)\*\*[^|]*\|[^|]*\|(.+?)\|\s*$/.exec(zeile);
    if (!treffer) continue;
    const namen = treffer[2]
      .replace(/\*\([^)]*\)\*/g, "")   // Klammer-Zusätze wie *(privat)* entfernen
      .split(",")
      .map((n) => n.replace(/[*`]/g, "").trim())
      .filter(Boolean);
    kartenModule.set(treffer[1], new Set(namen));
  }
  for (const domaene of DOMAINS) {
    const ordner = path.join(appsDir, domaene);
    if (!existsSync(ordner)) continue;
    const imCode = new Set(
      readdirSync(ordner).filter((m) => statSync(path.join(ordner, m)).isDirectory()),
    );
    const inKarte = kartenModule.get(domaene);
    if (!inKarte) {
      problems.push(`APP_MAP.md kennt die Domäne ${domaene} nicht.`);
      continue;
    }
    const fehlen = [...imCode].filter((m) => !inKarte.has(m));
    const verwaist = [...inKarte].filter((m) => !imCode.has(m));
    if (fehlen.length) {
      problems.push(`APP_MAP.md fehlt in ${domaene}: ${fehlen.join(", ")} — Karte nachziehen.`);
    }
    if (verwaist.length) {
      problems.push(`APP_MAP.md nennt in ${domaene} Module ohne Ordner: ${verwaist.join(", ")}.`);
    }
  }
}

if (problems.length) {
  console.error("❌ Struktur-Verstöße:");
  for (const p of problems) console.error("  - " + p);
  process.exit(1);
}
console.log("✅ Struktur ok: keine features/, 11 bekannte Domänen, Root-Dokus sauber.");
