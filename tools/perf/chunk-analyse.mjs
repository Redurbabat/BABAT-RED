#!/usr/bin/env node
/* ============================================================
 * 📦 Chunk-Analyse (500er #457) — listet die größten Build-Module.
 * Liest den GEBAUTEN Stand (react/assets), kein Fremdpaket:
 *   1) cd app && npx vite build
 *   2) node tools/perf/chunk-analyse.mjs [anzahl]
 * Zeigt roh + gzip (node:zlib) und markiert Chunks > 100 kB gzip.
 * ============================================================ */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const ASSETS = join(ROOT, "react", "assets");
const TOP = Number(process.argv[2] ?? 20);

let dateien;
try {
  dateien = readdirSync(ASSETS).filter((f) => f.endsWith(".js") || f.endsWith(".css"));
} catch {
  console.error("❌ react/assets fehlt — erst bauen: cd app && npx vite build");
  process.exit(2);
}

const kb = (n) => (n / 1024).toFixed(1).padStart(8) + " kB";
const zeilen = dateien.map((f) => {
  const pfad = join(ASSETS, f);
  const roh = statSync(pfad).size;
  const gz = gzipSync(readFileSync(pfad)).length;
  return { f, roh, gz };
}).sort((a, b) => b.gz - a.gz);

const gesamtRoh = zeilen.reduce((a, z) => a + z.roh, 0);
const gesamtGz = zeilen.reduce((a, z) => a + z.gz, 0);

console.log(`📦 Chunk-Analyse — ${zeilen.length} Assets · gesamt ${(gesamtRoh / 1024).toFixed(0)} kB roh / ${(gesamtGz / 1024).toFixed(0)} kB gzip\n`);
console.log("     roh        gzip   Datei");
for (const z of zeilen.slice(0, TOP)) {
  const warn = z.gz > 100 * 1024 ? " ⚠️" : "";
  console.log(`${kb(z.roh)} ${kb(z.gz)}   ${z.f.replace(/-[\w]+\.(js|css)$/, ".$1")}${warn}`);
}
if (zeilen.length > TOP) console.log(`… ${zeilen.length - TOP} weitere (node tools/perf/chunk-analyse.mjs ${zeilen.length})`);
