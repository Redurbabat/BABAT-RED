#!/usr/bin/env node
/**
 * Prueft nicht nur einzelne Dateien, sondern den groessten transitiven
 * Ladepfad je RED-OS-Domaene. Initial bereits geladene Shell-Dateien werden
 * separat gezaehlt und nicht jedem Bereich doppelt angerechnet.
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const MANIFEST_PATH = join(ROOT, "react", ".vite", "manifest.json");
const ASSET_ROOT = join(ROOT, "react");

/* cssRaw 285 -> 288 (Nutzerauftrag 2026-09-12, Redion-Stil):
 * Der Nocturne-Stil und die zusätzlichen Dock-Bewegungen brauchen Platz. Der
 * Nutzer hat ausdrücklich entschieden, KEINEN alten Code zu entfernen, um ihn
 * zu schaffen — also wird die Grenze bewusst angehoben statt still gerissen.
 * Vorher wurden alle Doppelungen der neuen Ebene aufgelöst (rund 1,5 KB).
 * Die Grenze bleibt eng: drei Kilobyte Luft, nicht dreissig. */
const BUDGETS_KB = {
  shellRaw: 725,
  shellGzip: 230,
  cssRaw: 288,
  maxLazyChunkRaw: 1050,
  home: 1200,
  learning: 700,
  brain: 650,
  projects: 500,
  finance: 590,
  health: 1150,
  documents: 500,
  universe: 650,
  ai: 500,
  tools: 500,
  settings: 500,
};

if (!existsSync(MANIFEST_PATH)) {
  console.error("FEHLER: Vite-Manifest fehlt. Zuerst `npm run build --prefix app` ausfuehren.");
  process.exit(2);
}

const manifest = JSON.parse(readFileSync(MANIFEST_PATH, "utf8"));
const byFile = new Map(Object.values(manifest).map((entry) => [entry.file, entry]));
const bytes = (file) => statSync(join(ASSET_ROOT, file)).size;
const kb = (value) => value / 1024;

function transitiveFiles(startReferences) {
  const result = new Set();
  const seenReferences = new Set();
  const queue = [...startReferences];
  while (queue.length) {
    const reference = queue.pop();
    if (!reference || seenReferences.has(reference)) continue;
    seenReferences.add(reference);
    const entry = manifest[reference] ?? byFile.get(reference);
    const file = entry?.file ?? reference;
    if (existsSync(join(ASSET_ROOT, file))) result.add(file);
    for (const imported of entry?.imports ?? []) queue.push(imported);
    for (const css of entry?.css ?? []) result.add(css);
    for (const asset of entry?.assets ?? []) result.add(asset);
  }
  return result;
}

const entry = Object.values(manifest).find((item) => item.isEntry);
if (!entry) throw new Error("Kein Vite-Einstieg im Manifest gefunden.");
const initial = transitiveFiles(["index.html"]);
const initialJs = [...initial].filter((file) => file.endsWith(".js"));
const initialCss = [...initial].filter((file) => file.endsWith(".css"));
const shellRaw = initialJs.reduce((sum, file) => sum + bytes(file), 0);
const shellGzip = initialJs.reduce((sum, file) => sum + gzipSync(readFileSync(join(ASSET_ROOT, file))).length, 0);
const cssRaw = initialCss.reduce((sum, file) => sum + bytes(file), 0);

const failures = [];
function check(label, value, budget) {
  const ok = kb(value) <= budget;
  console.log(`${ok ? "OK" : "ZU GROSS"} ${label}: ${kb(value).toFixed(1)} KB / ${budget} KB`);
  if (!ok) failures.push(`${label}: ${kb(value).toFixed(1)} KB > ${budget} KB`);
}

check("Shell JS roh", shellRaw, BUDGETS_KB.shellRaw);
check("Shell JS gzip", shellGzip, BUDGETS_KB.shellGzip);
check("Shell CSS roh", cssRaw, BUDGETS_KB.cssRaw);
const lazyChunks = Object.values(manifest).filter((item) => item.isDynamicEntry && item.file.endsWith(".js"));
const largestLazyChunk = lazyChunks.reduce((largest, item) => bytes(item.file) > bytes(largest.file) ? item : largest, lazyChunks[0]);
check(`Groesster einzelner Lazy-Chunk (${largestLazyChunk.file})`, bytes(largestLazyChunk.file), BUDGETS_KB.maxLazyChunkRaw);

const domainRows = [];
const DOMAINS = ["home", "learning", "brain", "projects", "finance", "health", "documents", "universe", "ai", "tools", "settings"];
for (const domain of DOMAINS) {
  const prefix = `src/apps/${domain}/`;
  const routes = Object.entries(manifest).filter(([source, item]) => source.includes(prefix) && item.isDynamicEntry);
  let maximum = { source: "-", bytes: 0, files: [] };
  for (const [source, routeEntry] of routes) {
    const files = [...transitiveFiles([source])].filter((file) => !initial.has(file));
    const total = files.reduce((sum, file) => sum + bytes(file), 0);
    if (total > maximum.bytes) maximum = { source, bytes: total, files };
  }
  domainRows.push({ domain, routes: routes.length, maximum });
  check(`${domain} groesster Lazy-Pfad`, maximum.bytes, BUDGETS_KB[domain]);
}

console.log("\nGroesste Bereichspfade:");
for (const { domain, routes, maximum } of domainRows) {
  console.log(`- ${domain}: ${kb(maximum.bytes).toFixed(1)} KB (${routes} Einstiege, ${maximum.source})`);
}

if (failures.length) {
  console.error(`\nBUNDLE-BUDGET FEHLGESCHLAGEN (${failures.length})`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}
console.log("\nBUNDLE-BUDGET OK: Shell und alle elf Domaenen liegen innerhalb ihrer Grenzen.");
