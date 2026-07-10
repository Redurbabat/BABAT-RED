#!/usr/bin/env node
/* ============================================================
 * 🧪 RED E2E-Smoke (PDF-Review QA — versioniert statt CI-Träumerei).
 * Prüft den GEBAUTEN Stand (react/): alle Kern-Tabs rendern ohne
 * JS-Exceptions + 3 echte Kern-Flows. Läuft lokal:
 *   1) cd app && npx vite build        (frischer Build)
 *   2) node tools/e2e/smoke.mjs        (started eigenen Static-Server)
 * Braucht: app/node_modules (playwright-core) + einen Chromium-Pfad
 * (PLAYWRIGHT-Chromium, System-Chrome oder CHROME_PATH-Env).
 * Doku: docs/testing/RED_E2E.md
 * ============================================================ */
import { createServer } from "node:http";
import { readFileSync, existsSync, globSync } from "node:fs";
import { extname, join, resolve, dirname } from "node:path";
import { pathToFileURL } from "node:url";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PORT = 8917;

/* ---------- Chromium finden ---------- */
function findeChromium() {
  const kandidaten = [
    process.env.CHROME_PATH,
    ...globSync("/opt/pw-browsers/chromium-*/chrome-linux/chrome"),
    "/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    ...(process.env.LOCALAPPDATA ? [
      `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`,
      ...globSync(`${process.env.LOCALAPPDATA.replace(/\\/g, "/")}/ms-playwright/chromium-*/chrome-win/chrome.exe`),
    ] : []),
  ].filter(Boolean);
  return kandidaten.find((p) => existsSync(p));
}

/* ---------- Mini-Static-Server (kein Fremdpaket) ---------- */
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json" };
function starteServer() {
  return new Promise((res) => {
    const srv = createServer((req, resp) => {
      let pfad = decodeURIComponent((req.url ?? "/").split("?")[0].split("#")[0]);
      if (pfad.endsWith("/")) pfad += "index.html";
      const datei = join(ROOT, pfad);
      try {
        const inhalt = readFileSync(datei);
        resp.setHeader("Content-Type", MIME[extname(datei)] ?? "application/octet-stream");
        resp.end(inhalt);
      } catch {
        resp.statusCode = 404;
        resp.end("not found");
      }
    });
    srv.listen(PORT, () => res(srv));
  });
}

/* ---------- Die Kern-Tabs (bei neuen Modulen hier ergänzen) ---------- */
const TABS = [
  "dashboard", "dashboard/lifegps", "projects/inventar", "projects/business",
  "learning/challenges", "learning/lexisstats", "learning/lexisgraph", "learning/wordgalaxy", "learning/reader",
  "knowledge/wissen", "knowledge/versionen", "council/prompts", "settings/module",
  "settings/fehlerlog", "settings/papierkorb", "settings/leistung", "settings/palette",
  "atlas/reisen", "alltag/mealplan", "projects/contentplan", "finance/tradingjournal",
  "workshop/audionotiz", "health/gesundheit", "projects/kalender", "learning/lexis",
  "finance/finanzen", "finance/budget",
  "learning/lernheute", "learning/schuleelektro", "learning/sprachen", "learning/lernwerkstatt", "health/gym",
  // TQ-N-W9 #91: Welten-Tabs (Universum-Bereiche) — rendern ohne Exception
  "metro", "dashboard/realm", "dashboard/singularity", "knowledge/wissensgraph",
];

async function main() {
  if (!existsSync(join(ROOT, "react", "index.html"))) {
    console.error("❌ react/ fehlt — erst bauen: cd app && npx vite build");
    process.exit(2);
  }
  const chrome = findeChromium();
  if (!chrome) {
    console.error("❌ Kein Chromium gefunden. Setze CHROME_PATH oder installiere Playwright-Chromium.");
    process.exit(2);
  }
  const pwPfad = join(ROOT, "app", "node_modules", "playwright-core", "index.mjs");
  const { chromium } = existsSync(pwPfad)
    ? await import(pathToFileURL(pwPfad).href)
    : await import("playwright-core");

  const srv = await starteServer();
  const browser = await chromium.launch({ executablePath: chrome, args: ["--no-sandbox"] });
  const pg = await browser.newPage();
  const fehler = [];
  pg.on("pageerror", (e) => fehler.push(e.message.slice(0, 120)));
  // TQ-N-W18 #100: strenger Modus (RED_STRICT=1) — auch console.error zählt als Fehler.
  // Standard aus, damit erwartete Netz-/Demo-Warnungen den Lauf nicht rot färben.
  const streng = process.env.RED_STRICT === "1";
  const konsolenFehler = [];
  if (streng) pg.on("console", (m) => { if (m.type() === "error") konsolenFehler.push(m.text().slice(0, 120)); });

  let fails = 0;
  const check = (ok, text) => { console.log(`${ok ? "✅" : "❌"} ${text}`); if (!ok) fails++; };

  /* — 1) Alle Tabs rendern — */
  await pg.goto(`http://localhost:${PORT}/react/#/dashboard`, { waitUntil: "load" });
  await pg.waitForTimeout(4000);
  for (const tab of TABS) {
    await pg.goto(`http://localhost:${PORT}/react/#/${tab}`, { waitUntil: "load" });
    await pg.waitForTimeout(1200);
    const leer = await pg.evaluate(() => (document.getElementById("root")?.textContent ?? "").length < 50);
    if (leer) check(false, `${tab}: rendert leer`);
  }
  check(true, `${TABS.length} Tabs geprüft`);

  /* — 2) Kern-Flow: Schnellerfassung → Aufgabe existiert — */
  await pg.goto(`http://localhost:${PORT}/react/#/dashboard`, { waitUntil: "load" });
  await pg.waitForTimeout(2500);
  await pg.fill('input[aria-label="Schnelle Aufgabe"]', "E2E-Aufgabe");
  await pg.press('input[aria-label="Schnelle Aufgabe"]', "Enter");
  await pg.waitForTimeout(500);
  const todoDa = await pg.evaluate(() => (JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}").todos ?? []).some((t) => t.text === "E2E-Aufgabe"));
  check(todoDa, "Schnellerfassung → Aufgabe gespeichert");

  /* — 3) Kern-Flow: Inventar-CRUD — */
  await pg.goto(`http://localhost:${PORT}/react/#/projects/inventar`, { waitUntil: "load" });
  await pg.waitForTimeout(1500);
  await pg.click("text=＋ Gegenstand");
  await pg.fill('input[placeholder="Name *"]', "E2E-Gerät");
  await pg.click("text=💾 Speichern");
  await pg.waitForTimeout(500);
  const invDa = await pg.evaluate(() => (JSON.parse(localStorage.getItem("meinOrganizer_v4")).redOs?.inventar ?? []).some((i) => i.name === "E2E-Gerät"));
  check(invDa, "Inventar-CRUD → Eintrag gespeichert");

  /* — 4) Kern-Flow: Notiz-Edit erzeugt Version — */
  await pg.evaluate(() => {
    const db = JSON.parse(localStorage.getItem("meinOrganizer_v4"));
    db.redOs = db.redOs || {};
    db.redOs.notizen = [{ id: "e2e", titel: "E2E-Notiz", inhalt: "Alt", ordner: "inbox", favorit: false, vorlage: false, erstellt: "2026-01-01T10:00:00Z", geaendert: "2026-01-01T10:00:00Z" }];
    localStorage.setItem("meinOrganizer_v4", JSON.stringify(db));
  });
  await pg.goto(`http://localhost:${PORT}/react/#/knowledge/wissen`, { waitUntil: "load" });
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(3000);
  await pg.locator("text=E2E-Notiz").first().click();
  await pg.locator('button:has-text("Bearbeiten")').first().click();
  await pg.locator("textarea").first().fill("Neu");
  await pg.waitForTimeout(1000);
  const versionDa = await pg.evaluate(() => {
    const v = JSON.parse(localStorage.getItem("redOs.notizVersionen") ?? "{}");
    return (v.e2e ?? []).some((x) => x.inhalt === "Alt");
  });
  check(versionDa, "Notiz-Edit → alte Fassung als Version gesichert");

  /* — 5) Kern-Flow: Finanz-Buchung → gespeichert + Kategorie gelernt — */
  await pg.goto(`http://localhost:${PORT}/react/#/finance/finanzen`, { waitUntil: "load" });
  await pg.waitForTimeout(1500);
  await pg.fill('input[placeholder="Betrag (CHF)"]', "42.50");
  await pg.fill('input[placeholder="Notiz"]', "E2E-Testkauf");
  await pg.click("text=＋ Hinzufügen");
  await pg.waitForTimeout(500);
  const buchungDa = await pg.evaluate(() => {
    const db = JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}");
    const e = (db.finanzen?.eintraege ?? []).find((x) => x.note === "E2E-Testkauf");
    const gelernt = db.finanzenExtra?.gelerntKats?.["e2e-testkauf"];
    return !!e && Math.abs(e.betrag - 42.5) < 0.001 && e.typ === "aus" && !!gelernt;
  });
  check(buchungDa, "Finanz-Buchung → gespeichert + Kategorie gelernt");

  check(fehler.length === 0, fehler.length ? `JS-Exceptions: ${[...new Set(fehler)].join(" | ")}` : "keine JS-Exceptions");
  if (streng) check(konsolenFehler.length === 0, konsolenFehler.length ? `console.error (strict): ${[...new Set(konsolenFehler)].join(" | ")}` : "keine console.error (strict)");

  await browser.close();
  srv.close();
  console.log(fails ? `\n❌ ${fails} Prüfung(en) fehlgeschlagen` : "\n🟢 E2E-Smoke komplett grün");
  process.exit(fails ? 1 : 0);
}

main().catch((e) => { console.error("❌", e); process.exit(2); });
