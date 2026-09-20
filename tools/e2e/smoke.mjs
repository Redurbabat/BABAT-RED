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
  "dashboard", "dashboard/lifegps", "projects/inventar", "projects/business", "projects/board",
  "learning/challenges", "learning/lexisstats", "learning/lexisgraph", "learning/wordgalaxy", "learning/reader",
  "knowledge/wissen", "knowledge/wissensgraph", "knowledge/pflege", "knowledge/versionen", "council/prompts", "settings/module",
  "settings/fehlerlog", "settings/papierkorb", "settings/leistung", "settings/palette",
  "settings/geraete",
  "atlas/reisen", "alltag/mealplan", "projects/contentplan", "finance/tradingjournal",
  "workshop/audionotiz", "health/gesundheit",
  "projects/kalender", "projects/kalenderheute", "projects/kalenderwoche", "projects/kalendermonat",
  "projects/kalenderagenda", "projects/kalenderjahr", "projects/kalenderanalyse", "learning/lexis",
  "finance/finanzen", "finance/budget",
  "learning/lernheute", "learning/schuleelektro", "learning/sprachen", "learning/lernwerkstatt", "health/gym",
  "learning/schaltsim", "learning/voltarena", "dashboard/music", "council/loop",
  "council/mediastudio",
  "weltkarte/weltkarte", "knowledge/zweitgehirn", "learning/sprachpakete", "learning/fotovokabeln",
  // Nachzug Website-Audit 2026-07-18: alle sichtbaren Nav-Tabs abdecken
  "council/aiauto", "council/aichat", "council/aimax", "council/aiwerkzeuge", "council/council", "council/toolcall", "dashboard/countdowns", "dashboard/lesezeichen", "dashboard/geschenke", "dashboard/watchlist", "dashboard/kino", "dashboard/radio", "documents/papers", "workshop/codestudio", "space/opensea", "space/satelliten", "space/blackhole", "documents/litmap", "dashboard/feiertage", "dashboard/mitarbeiter", "dashboard/homemehr", "dashboard/kompass", "dashboard/rueckblick", "dashboard/universum", "dashboard/unterwegs", "dashboard/welten", "datenschutz/datenschutz", "documents/documents", "documents/dokumente", "documents/pdftools", "finance/finance", "finance/investai", "finance/sparziel", "health/health", "health/fitness", "health/ernaehrung", "health/koerper", "health/atem", "health/kraftrechner", "health/promille", "health/schlafrechner", "health/sicherheit", "health/wohlprivat", "knowledge/brainanalyse", "knowledge/braincoach", "knowledge/denknetz", "knowledge/knowledge", "knowledge/notizen", "knowledge/zwilling", "learning/learning", "projects/arbeitszeit", "projects/checklisten", "projects/offerte", "projects/datenbank", "projects/haushalt", "projects/planung", "projects/projects", "projects/routinen", "projects/vorhaben", "settings/kontrolle", "settings/look", "settings/schutz", "settings/system", "space/naturwelten", "workshop/rechner", "workshop/zufall", "workshop/texttools", "workshop/farben", "workshop/timer", "workshop/teiler", "workshop/zahlen", "workshop/umrechner", "workshop/kopfrechnen", "workshop/zeitzonen", "workshop/geometrie", "workshop/statrechner", "workshop/bruch", "workshop/datum", "workshop/codierer", "workshop/massstab", "workshop/metronom", "workshop/buchstabieren", "workshop/koordinaten", "workshop/passwortpruefer", "workshop/noten", "workshop/textbausteine", "workshop/jass", "workshop/werkzeugkasten", "workshop/iban", "workshop/dart", "workshop/redcode", "workshop/techlabs", "workshop/vernetzt", "workshop/werkstaetten",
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

  /* — 2) Kern-Flow: Brain Quick Capture → lokale Notiz existiert — */
  await pg.goto(`http://localhost:${PORT}/react/#/knowledge`, { waitUntil: "load" });
  await pg.waitForTimeout(2500);
  await pg.getByRole("textbox", { name: "Einen Gedanken festhalten" }).fill("E2E-Brain-Capture");
  await pg.getByRole("textbox", { name: "Einen Gedanken festhalten" }).press("Enter");
  await pg.waitForTimeout(500);
  const brainCaptureDa = await pg.evaluate(() => (JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}").redOs?.notizen ?? []).some((note) => note.titel === "E2E-Brain-Capture"));
  check(brainCaptureDa, "Brain Quick Capture → Notiz lokal gespeichert");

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
  await pg.waitForTimeout(800);
  // Seit Master-Audit Nr. 33 liegen Buchungen in IndexedDB, nicht mehr in
  // localStorage. Deshalb wird hier nicht mehr der SPEICHERORT geprüft, sondern
  // das, worauf es ankommt: Überlebt die Buchung einen Neustart und ist sie
  // danach sichtbar? Das ist die stärkere Prüfung — sie gilt für jeden Speicher.
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(4000);
  const sichtbar = await pg.locator("text=E2E-Testkauf").count();
  const betragDa = (await pg.evaluate(() => document.body.innerText)).includes("42.50");
  const gelernt = await pg.evaluate(() =>
    !!JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}")
      .finanzenExtra?.gelerntKats?.["e2e-testkauf"]);
  const buchungDa = sichtbar > 0 && betragDa && gelernt;
  check(buchungDa, "Finanz-Buchung → gespeichert + Kategorie gelernt");

  check(fehler.length === 0, fehler.length ? `JS-Exceptions: ${[...new Set(fehler)].join(" | ")}` : "keine JS-Exceptions");

  await browser.close();
  srv.close();
  console.log(fails ? `\n❌ ${fails} Prüfung(en) fehlgeschlagen` : "\n🟢 E2E-Smoke komplett grün");
  process.exit(fails ? 1 : 0);
}

main().catch((e) => { console.error("❌", e); process.exit(2); });
