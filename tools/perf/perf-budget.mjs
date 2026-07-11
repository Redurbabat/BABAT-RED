#!/usr/bin/env node
/* ============================================================
 * 🚦 Performance-Budget-Wächter (Team Quality) — friert den guten
 * Code-Splitting-Zustand ein. Prüft den GEBAUTEN Stand (react/):
 *   1) cd app && npx vite build
 *   2) node tools/perf/perf-budget.mjs
 *
 * Zwei harte Grenzen, damit niemand versehentlich ein Schwergewicht
 * auf den Initial-Ladepfad zieht:
 *   A) VERBOTENE Chunks im Initial-Load (index.html): die großen
 *      Dritt-Bibliotheken/Datenpakete MÜSSEN lazy bleiben — ein
 *      statischer Import (z. B. maplibre, 264 kB gzip!) würde sonst
 *      jede erste Seite massiv aufblähen.
 *   B) Ein Gesamt-Gzip-Budget für den Initial-Load (mit Puffer über
 *      dem gemessenen Ist-Stand). Wächst er über die Grenze, bricht
 *      der Lauf ab und zwingt zu einer bewussten Entscheidung.
 *
 * Exit 0 = im Budget, 1 = Budget verletzt, 2 = Build fehlt.
 * ============================================================ */
import { readFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const HTML = join(ROOT, "react", "index.html");
const ASSETS = join(ROOT, "react", "assets");

// A) Diese Namensmuster dürfen NIE eager (im index.html referenziert) sein.
//    Wert = Grund, damit der Fehler selbsterklärend ist.
const VERBOTEN_EAGER = [
  ["maplibre", "Karten-Engine ~264 kB gzip — nur im Atlas-View lazy laden"],
  ["recharts", "Charting-Lib ~94 kB gzip — nur in Chart-Views lazy laden"],
  ["chartTheme", "zieht recharts nach — nur in Chart-Views lazy laden"],
  ["kantone", "CH-Geodaten ~32 kB gzip — nur im Atlas lazy laden"],
  ["ecosystem", "großes Datenpaket — als Asset/lazy, nie im Initial-Chunk"],
  ["lexikon", "Basis-Lexikon — statisches Asset, nie im Initial-Chunk"],
];

// B) Initial-Gzip-Budget. Ist-Stand bei Einführung ~234 kB gzip; 300 kB gibt
//    Luft für normales Wachstum, fängt aber einen versehentlichen Schwergewicht-
//    Import (der sofort +90…260 kB gzip brächte) sicher ab.
const BUDGET_GZIP_KB = 300;

let html;
try {
  html = readFileSync(HTML, "utf8");
} catch {
  console.error("❌ react/index.html fehlt — erst bauen: cd app && npx vite build");
  process.exit(2);
}

// Alle im Initial-HTML referenzierten Assets (script/module/preload/stylesheet).
const eager = [...new Set([...html.matchAll(/assets\/([^"']+?\.(?:js|css))/g)].map((m) => m[1]))];

let fails = 0;

// Prüfung A — verbotene Schwergewichte im Initial-Load
for (const [muster, grund] of VERBOTEN_EAGER) {
  const treffer = eager.filter((f) => f.toLowerCase().includes(muster));
  if (treffer.length) {
    console.error(`❌ „${muster}" liegt im Initial-Load (${treffer.join(", ")}) — ${grund}`);
    fails++;
  }
}
if (!fails) console.log(`✅ Kein Schwergewicht im Initial-Load (${VERBOTEN_EAGER.length} Muster geprüft)`);

// Prüfung B — Gesamt-Gzip-Budget des Initial-Loads
let gz = 0;
const fehlend = [];
for (const f of eager) {
  try {
    gz += gzipSync(readFileSync(join(ASSETS, f))).length;
  } catch {
    fehlend.push(f);
  }
}
const gzKb = gz / 1024;
if (fehlend.length) console.warn(`⚠️  ${fehlend.length} referenzierte Asset(s) nicht gefunden (ignoriert): ${fehlend.join(", ")}`);
if (gzKb > BUDGET_GZIP_KB) {
  console.error(`❌ Initial-Load ${gzKb.toFixed(0)} kB gzip > Budget ${BUDGET_GZIP_KB} kB — bewusst prüfen, was neu eager lädt.`);
  fails++;
} else {
  console.log(`✅ Initial-Load ${gzKb.toFixed(0)} kB gzip ≤ Budget ${BUDGET_GZIP_KB} kB (${eager.length} Chunks)`);
}

console.log(fails ? `\n🔴 Performance-Budget verletzt (${fails})` : "\n🟢 Performance-Budget eingehalten");
process.exit(fails ? 1 : 0);
