#!/usr/bin/env node
/* ============================================================
 * ♿ Kontrast-Wächter (Team Quality) — friert die WCAG-AA-Konformität
 * der Basis-Farbtoken ein. Liest die Token direkt aus app/src/index.css
 * (Quelle der Wahrheit), damit der Test bei jeder Token-Änderung mitzieht.
 *
 *   node tools/a11y/contrast-check.mjs
 *
 * Prüft die zentralen TEXT-auf-Fläche-Paare gegen WCAG 2.1:
 *   - Pflicht (AA normal, ≥ 4.5:1): Primär- und Sekundärtext (text-c / muted-c)
 *     auf den Standard-Flächen (bg / panel / panel-2).
 *   - Hinweis (kein harter Fail): accent-c als kleiner Text (wird fast nur
 *     großflächig / auf Buttons mit eigener Fläche genutzt).
 *
 * Fängt ab, wenn jemand muted-c abdunkelt oder bg aufhellt und Sekundärtext
 * dadurch unter AA rutscht. Blanket-Fixes von Inline-`opacity` prüft er NICHT
 * (statisch nicht zuverlässig) — Details in docs/perf/RED_PERF_BUDGET.md.
 *
 * Exit 0 = alle Pflicht-Paare AA, 1 = mind. ein Pflicht-Paar < AA.
 * ============================================================ */
import { readFileSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const CSS = join(ROOT, "app", "src", "index.css");

const css = readFileSync(CSS, "utf8");
// :root { … } — nur der erste Block (globale Token)
const rootBlock = css.match(/:root\s*\{([\s\S]*?)\}/)?.[1] ?? "";
const tok = (name) => rootBlock.match(new RegExp(`--${name}\\s*:\\s*(#[0-9a-fA-F]{3,8})`))?.[1];

const T = {
  bg: tok("bg"), panel: tok("panel"), "panel-2": tok("panel-2"),
  "text-c": tok("text-c"), "muted-c": tok("muted-c"), "muted-2": tok("muted-2"), "accent-c": tok("accent-c"),
};

const hex = (h) => {
  h = h.replace("#", "");
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const linCh = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = (rgb) => 0.2126 * linCh(rgb[0]) + 0.7152 * linCh(rgb[1]) + 0.0722 * linCh(rgb[2]);
const kontrast = (aHex, bHex) => {
  const l1 = lum(hex(aHex)), l2 = lum(hex(bHex));
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

// [Label, Vordergrund-Token, Hintergrund-Token, pflicht?]
const PAARE = [
  ["Primärtext auf bg", "text-c", "bg", true],
  ["Sekundärtext auf bg", "muted-c", "bg", true],
  ["Sekundärtext auf panel", "muted-c", "panel", true],
  ["Sekundärtext auf panel-2", "muted-c", "panel-2", true],
  ["Tertiärtext (muted-2) auf bg", "muted-2", "bg", true],
  ["Tertiärtext (muted-2) auf panel", "muted-2", "panel", true],
  ["Tertiärtext (muted-2) auf panel-2", "muted-2", "panel-2", true],
  ["Akzent als kleiner Text auf bg", "accent-c", "bg", false],
];
const AA = 4.5;

let fails = 0;
console.log("♿ Kontrast-Wächter — Basis-Token (Quelle: app/src/index.css)\n");
for (const [label, fg, bg, pflicht] of PAARE) {
  if (!T[fg] || !T[bg]) { console.warn(`⚠️  Token fehlt für „${label}" (--${fg} / --${bg}) — übersprungen`); continue; }
  const r = kontrast(T[fg], T[bg]);
  const ok = r >= AA;
  const mark = ok ? "✅" : pflicht ? "❌" : "⚠️";
  const zusatz = ok ? "AA" : pflicht ? "FAIL (Pflicht < 4.5)" : "nur große Schrift (Hinweis)";
  console.log(`  ${mark} ${r.toFixed(2).padStart(5)}:1  ${label}  [${zusatz}]`);
  if (pflicht && !ok) fails++;
}

console.log(fails ? `\n🔴 Kontrast-Budget verletzt (${fails} Pflicht-Paar[e] < AA)` : "\n🟢 Alle Pflicht-Paare erfüllen WCAG AA");
process.exit(fails ? 1 : 0);
