#!/usr/bin/env node
/** Schuetzt die zentrale Modul-Registry und den initialen Vite-Ladepfad. */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const registryPath = join(ROOT, "app", "src", "registry", "moduleRegistry.tsx");
const manifestPath = join(ROOT, "react", ".vite", "manifest.json");
const source = readFileSync(registryPath, "utf8");
const failures = [];

for (const match of source.matchAll(/^import\s+(?!type\b).*?from\s+["'](\.\.\/apps\/[^"']+)["']/gm)) {
  failures.push(`Eager App-Import in moduleRegistry: ${match[1]}`);
}

const appDynamicImports = [...source.matchAll(/import\(["'](\.\.\/apps\/[^"']+)["']\)/g)].map((match) => match[1]);
if (appDynamicImports.length < 200) failures.push(`Nur ${appDynamicImports.length} dynamische App-Imports gefunden (erwartet >= 200).`);
const duplicateImports = [...new Set(appDynamicImports.filter((path, index) => appDynamicImports.indexOf(path) !== index))];
if (duplicateImports.length) failures.push(`Doppelte App-Importpfade: ${duplicateImports.join(", ")}`);

if (!existsSync(manifestPath)) {
  failures.push("Vite-Manifest fehlt; zuerst die App bauen.");
} else {
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const byFile = new Map(Object.values(manifest).map((item) => [item.file, item]));
  const entry = Object.values(manifest).find((item) => item.isEntry);
  const initial = new Set();
  const visited = new Set();
  const queue = entry ? ["index.html"] : [];
  while (queue.length) {
    const reference = queue.pop();
    if (!reference || visited.has(reference)) continue;
    visited.add(reference);
    const item = manifest[reference] ?? byFile.get(reference);
    if (!item) continue;
    initial.add(item.file);
    for (const imported of item.imports ?? []) queue.push(imported);
  }
  const forbidden = ["maplibre-gl", "three.module", "chartTheme", "FlashcardsView", "LexisView"];
  for (const marker of forbidden) {
    const hit = [...initial].find((file) => file.includes(marker));
    if (hit) failures.push(`Schwere Lazy-Abhaengigkeit im Startpfad: ${hit}`);
  }
  const eagerAppEntries = Object.entries(manifest).filter(([key, item]) => key.includes("src/apps/") && initial.has(item.file));
  for (const [key] of eagerAppEntries) failures.push(`App-Modul im Startpfad: ${key}`);
}

if (failures.length) {
  console.error(`LAZY-BOUNDARY FEHLGESCHLAGEN (${failures.length})`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}
console.log(`LAZY-BOUNDARY OK: ${appDynamicImports.length} App-Imports sind dynamisch; schwere Bibliotheken bleiben ausserhalb der Shell.`);
