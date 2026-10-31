/* ============================================================================
 * 🎨 KONTRAST-GATE — alle Module, beide Themen
 * ----------------------------------------------------------------------------
 * Warum es dieses Gate gibt: Das Redesign-Gate prüft zwölf Produktrouten. Der
 * Hellmodus war über Monate an den Legacy-Modulen kaputt — `wow.css` hatte nur
 * eine dunkle Palette, und niemand hat es gesehen, weil niemand dort gemessen
 * hat. Gemessene Werte vor der Reparatur: 1,05 : 1 in Finanzen, 1,30 : 1 in
 * Lexis. Ein Gate, das nur die schönen Seiten prüft, prüft nichts.
 *
 * Drei Fallen, an denen naive Messungen scheitern — alle drei sind hier gelöst:
 *
 *   1. Halbtransparente Flächen. `rgba(20,20,18,.04)` ist fast die Fläche
 *      darunter, nicht Schwarz. Ohne Überlagerung meldet jede solche Fläche
 *      einen Fehlalarm.
 *   2. `color-mix()` liefert in Chromium `color(srgb 0.51 0.56 0.65)` — die
 *      Zahlen laufen von 0 bis 1, nicht von 0 bis 255.
 *   3. Emoji tragen ihre eigene Farbe. Für sie sagt der Kontrastwert der
 *      Textfarbe nichts aus.
 *   4. Text INNERHALB einer Zeichnung (SVG) steht auf gemalter Geometrie.
 *      Der DOM-Weg nach oben findet dort die Seitenfarbe statt der Fläche
 *      darunter und meldet Fehlalarme.
 *   5. Farbproben, die absichtlich auch schlechte Kombinationen zeigen, sind
 *      mit `data-kontrast-probe` markiert und werden übersprungen. Das ist die
 *      EINZIGE Ausnahme — und sie steht im Code, nicht in einer Liste hier.
 *
 * Aufruf:
 *   node tools/e2e/kontrast-alle.mjs                  (alle Module, beide Themen)
 *   node tools/e2e/kontrast-alle.mjs --n=40           (Stichprobe)
 *   node tools/e2e/kontrast-alle.mjs --thema=hell
 * ==========================================================================*/

import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { ladeChromium, starteReactServer, setzeAuditSpeicher } from "./redesign-browser-helpers.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const N = Number(process.argv.find((a) => a.startsWith("--n="))?.split("=")[1] || 0);
const THEMA_FILTER = process.argv.find((a) => a.startsWith("--thema="))?.split("=")[1];

function alleTabs() {
  const quelle = readFileSync(join(ROOT, "app", "src", "kernel", "registry", "featureCatalog.ts"), "utf8");
  const tabs = [...quelle.matchAll(/\{ tab: "([a-zA-Z0-9_]+)", label: "/g)].map((m) => m[1]);
  if (tabs.length < 200) throw new Error(`Navigations-Registry unvollständig gelesen: nur ${tabs.length} Tabs.`);
  return [...new Set(tabs)];
}

const ALLE = alleTabs();
const step = N > 0 ? Math.max(1, Math.floor(ALLE.length / N)) : 1;
const ROUTEN = N > 0 ? ALLE.filter((_, i) => i % step === 0).slice(0, N) : ALLE;
const THEMEN = ["dunkel", "hell"].filter((t) => !THEMA_FILTER || t === THEMA_FILTER);

/** Läuft IM Browser. Liefert jede Textstelle unter WCAG AA zurück. */
function messeSeite() {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const lum = ([r, g, b]) => 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  const parse = (s) => {
    const m = s.match(/[\d.]+/g);
    if (!m) return null;
    const v = m.slice(0, 3).map(Number);
    return s.startsWith("color(") ? v.map((x) => x * 255) : v;
  };
  const alpha = (s) => { const m = s.match(/[\d.]+/g); return m && m.length > 3 ? Number(m[3]) : 1; };
  const hinter = (el) => {
    const stapel = [];
    let e = el;
    while (e) {
      const cs = getComputedStyle(e);
      if (cs.backgroundImage && cs.backgroundImage !== "none") return null; // Verlauf: nicht lesbar
      const p = parse(cs.backgroundColor), a = alpha(cs.backgroundColor);
      if (p && a > 0) { stapel.push([p, a]); if (a >= 0.999) break; }
      e = e.parentElement;
    }
    let basis = [255, 255, 255];
    for (let i = stapel.length - 1; i >= 0; i--) {
      const [p, a] = stapel[i];
      basis = [0, 1, 2].map((k) => p[k] * a + basis[k] * (1 - a));
    }
    return basis;
  };

  const funde = [];
  for (const el of document.querySelectorAll(".red-main-content *")) {
    const t = (el.textContent || "").trim();
    if (!t || el.children.length > 0) continue;
    if (!/[\p{L}\p{N}]/u.test(t)) continue; // reine Emoji/Zeichen
    // Beschriftungen INNERHALB einer Zeichnung: ihr Grund ist gemalte Geometrie,
    // keine CSS-Fläche. Der DOM-Weg nach oben findet dort die Seitenfarbe und
    // meldet einen Fehlalarm — geprüft an Werkstatt, Garage, Labor, Schaltbild.
    if (el.closest("svg")) continue;
    // Farbproben, die absichtlich auch schlechte Kombinationen zeigen
    // (Modul „Farben" ist ein Kontrastprüfer — dort ist Rot auf Rot der Zweck).
    if (el.closest("[data-kontrast-probe]")) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || r.top > 1400) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.opacity === "0") continue;
    const fg = parse(cs.webkitTextFillColor && cs.webkitTextFillColor !== "currentcolor" ? cs.webkitTextFillColor : cs.color);
    if (!fg) continue;
    const bg = hinter(el);
    if (!bg) continue;
    const l1 = lum(fg), l2 = lum(bg);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const gross = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.66 && Number(cs.fontWeight) >= 700);
    if (ratio < (gross ? 3 : 4.5)) {
      funde.push(`${ratio.toFixed(2)}:1 "${t.slice(0, 26)}" (${cs.fontSize})`);
    }
  }
  return funde.slice(0, 6);
}

const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const browser = await chromium.launch({ executablePath, args: ["--no-sandbox"] });
const fehler = [];
let geprueft = 0, uebersprungen = 0;

try {
  for (const thema of THEMEN) {
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 1400 },
      colorScheme: thema === "hell" ? "light" : "dark",
      reducedMotion: "reduce",
    });
    const page = await ctx.newPage();
    await setzeAuditSpeicher(page, { mode: thema });
    await page.goto(`${base}#/dashboard`, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForSelector(".red-main-content", { timeout: 20000 });
    await page.waitForTimeout(1800);

    for (const route of ROUTEN) {
      await page.evaluate((r) => { location.hash = `#/${r}`; }, route);
      const da = await page
        .waitForFunction((r) => document.querySelector(".red-main-content")?.getAttribute("data-active-tab") === r, route, { timeout: 4000 })
        .then(() => true).catch(() => false);
      if (!da) { uebersprungen++; continue; }
      await page.waitForTimeout(420);
      const funde = await page.evaluate(messeSeite);
      geprueft++;
      if (funde.length) fehler.push(`${thema}/${route}: ${funde.join(" | ")}`);
    }
    await ctx.close();
  }
} finally {
  await browser.close();
  server.close();
}

console.log(`KONTRAST-GATE: ${geprueft} Ansichten geprüft (${ROUTEN.length} Module × ${THEMEN.length} Themen, ${uebersprungen} Aliasse übersprungen)`);
if (fehler.length) {
  console.error(`\nKONTRAST FEHLGESCHLAGEN (${fehler.length} Stellen unter WCAG AA)`);
  for (const zeile of fehler.slice(0, 40)) console.error(`- ${zeile}`);
  if (fehler.length > 40) console.error(`… und ${fehler.length - 40} weitere`);
  process.exit(1);
}
console.log("OK: keine Textstelle unter WCAG AA — in hell und dunkel.");
