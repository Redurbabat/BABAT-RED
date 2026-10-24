#!/usr/bin/env node
/**
 * UX-Gate der Überarbeitung 2026-09.
 *
 * Sichert die Zusagen, die eine spätere Welle sonst unbemerkt zurückdreht:
 * reduzierte Topbar, gruppierte Sidebar, Desktop-Raster auf RED Today,
 * Erfassungs-Aktionen in der Command Palette, genau eine Ambient-Ebene,
 * sichtbarer Fokusring und saubere Mobile-Ansicht.
 */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { ROOT, ladeChromium, setzeAuditSpeicher, starteReactServer } from "./redesign-browser-helpers.mjs";

let fehler = 0;
function check(bedingung, text) {
  if (bedingung) console.log(`OK: ${text}`);
  else { console.error(`FEHLER: ${text}`); fehler += 1; }
}

if (!existsSync(join(ROOT, "react", "index.html"))) throw new Error("react/ fehlt — zuerst die App bauen.");

const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const browser = await chromium.launch({ executablePath, args: ["--no-sandbox"] });
const jsFehler = [];

try {
  /* ---------------------------------------------- Desktop */
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 960 }, colorScheme: "dark", reducedMotion: "reduce" });
  const page = await desktop.newPage();
  page.on("pageerror", (error) => jsFehler.push(`desktop: ${error.message}`));
  await setzeAuditSpeicher(page, {});
  await page.goto(`${base}#/dashboard`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".red-os-shell");
  await page.waitForTimeout(1800);

  /* 🤫 Quiet Shell: höchstens fünf permanente Wege. Vorher standen hier elf
   * Bereiche in fünf Gruppen — die Prüfung wandert mit dem Auftrag mit. */
  const wege = await page.locator(".red-quiet-nav .red-space-item").allInnerTexts();
  check(wege.length === 5, `Genau fünf permanente Wege (${wege.length})`);
  check(wege.map((t) => t.trim()).join("|") === "Heute|Lernen|Wissen|Körper|Mehr", `Die Wege heißen Heute, Lernen, Wissen, Körper, Mehr (${wege.join(", ")})`);
  check(await page.locator(".red-quiet-nav .red-space-label").first().isVisible(), "Die Wege sind beschriftet");

  const topbar = await page.evaluate(() => {
    const bar = document.querySelector(".red-topbar");
    const actions = [...(bar?.querySelectorAll(".red-topbar-actions button") ?? [])].map((b) => b.getAttribute("aria-label"));
    return { position: bar ? getComputedStyle(bar).position : null, actions };
  });
  check(topbar.position === "sticky", "Topbar liegt nicht als Ebene über der Startseite");
  /* Fünf statt vier: JARVIS ist der fünfte Platz — laut Master-Auftrag §11 ein
   * global erreichbarer Layer, deshalb sichtbar und nicht in einem Menü. */
  check(topbar.actions.length <= 5, `Topbar zeigt höchstens fünf Aktionen (${topbar.actions.length})`);
  check(topbar.actions.some((label) => label === "JARVIS öffnen"), "JARVIS ist global über das Band erreichbar");
  check(topbar.actions.some((label) => label === "Schnellerfassung öffnen"), "Schnellerfassung sitzt in der Topbar");
  check(topbar.actions.some((label) => (label ?? "").includes("Benachrichtigungen") || (label ?? "").includes("ungelesene")), "Benachrichtigungen sitzen in der Topbar");

  const ambient = await page.evaluate(() => document.querySelectorAll(".red-atmo, .wow-aurora, .wow-medienbg, .wow-gargantua, .wow-signatur").length);
  check(ambient <= 1, `Höchstens eine Ambient-Ebene gleichzeitig (${ambient})`);
  check(await page.evaluate(() => document.querySelector(".red-os-shell")?.getAttribute("data-red-effects") === "red"), "Standard-Intensität ist RED");

  const layout = await page.evaluate(() => {
    const raster = document.querySelector(".red-home-layout");
    const home = document.querySelector(".red-home-2031");
    return {
      spalten: raster ? getComputedStyle(raster).gridTemplateColumns.split(" ").length : 0,
      breite: home ? Math.round(home.getBoundingClientRect().width) : 0,
    };
  });
  check(layout.spalten === 2, "RED Today nutzt auf Desktop zwei Spalten");
  check(layout.breite >= 1150 && layout.breite <= 1400, `RED Today ist ${layout.breite}px breit (Ziel 1200-1400)`);

  check(await page.locator(".red-home-insight h2").first().innerText().then((text) => text.trim().length > 8), "RED Insight nennt eine konkrete Lage");
  check(await page.locator(".red-home-insight button").count() === 1, "RED Insight bietet genau eine nächste Handlung");
  check(await page.getByText("Fokus", { exact: false }).count() > 0, "Fokus-Abschnitt bleibt vorhanden");
  check(await page.locator("text=/\\d+%/").filter({ has: page.locator(".red-home-metrics") }).count() === 0, "Kein Pseudo-Fokus-Score in den Kennzahlen");

  // Fokusring sichtbar
  const fokus = await page.evaluate(() => {
    const knopf = document.querySelector(".red-home-view-switch button");
    if (!knopf) return null;
    knopf.focus();
    const stil = getComputedStyle(knopf);
    return { width: stil.outlineWidth, style: stil.outlineStyle };
  });
  check(fokus !== null && fokus.style !== "none" && parseFloat(fokus.width) >= 2, "Fokus ist sichtbar umrandet");

  // Command Palette
  await page.keyboard.press("Control+k");
  await page.waitForSelector(".red-command-palette");
  await page.waitForTimeout(400);
  const gruppen = await page.$$eval(".red-command-group", (els) => els.map((el) => el.textContent));
  check(gruppen.includes("Erfassen"), "Command Palette beginnt mit echten Erfassungs-Aktionen");
  check(gruppen.every((g) => g !== "visible" && g !== "searchOnly"), "Keine technischen Rohwerte als Gruppentitel");
  await page.locator('.red-command-result:has(strong:text-is("Aufgabe erstellen"))').click();
  await page.waitForTimeout(900);
  check(await page.getByRole("dialog", { name: "Neue Aufgabe" }).isVisible(), "Aufgabe erstellen oeffnet die Schnellerfassung");
  await page.keyboard.press("Escape");
  /* 🔗 Die Quiet Shell darf keinen alten Link brechen. Geprüft werden Module
   * aus allen fünf Wegen plus die drei kanonischen Aliasse (home -> dashboard,
   * universe -> universum, system -> settings). Der volle Durchlauf über alle
   * 263 Module läuft im E2E-Smoke. */
  const linkPruefungen = [
    ["kalender", "kalender"], ["fokus", "fokus"], ["lexis", "lexis"], ["gym", "gym"],
    ["baustelle", "baustelle"], ["notizen", "notizen"], ["finanzen", "finanzen"],
    ["schule", "schule"], ["dokumente", "dokumente"],
    ["home", "dashboard"], ["universe", "universum"], ["system", "settings"],
  ];
  let gebrochen = [];
  for (const [link, ziel] of linkPruefungen) {
    await page.evaluate((l) => { location.hash = `#/${l}`; }, link);
    const erreicht = await page
      .waitForFunction((z) => document.querySelector(".red-main-content")?.getAttribute("data-active-tab") === z, ziel, { timeout: 5000 })
      .then(() => true).catch(() => false);
    if (!erreicht) gebrochen.push(`#/${link}`);
  }
  check(gebrochen.length === 0, `Alte Deep-Links führen weiterhin ans Ziel${gebrochen.length ? ` — gebrochen: ${gebrochen.join(", ")}` : ""}`);

  await desktop.close();

  /* ---------------------------------------------- Mobile */
  const mobil = await browser.newContext({ viewport: { width: 428, height: 926 }, colorScheme: "dark", reducedMotion: "reduce", isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
  const handy = await mobil.newPage();
  handy.on("pageerror", (error) => jsFehler.push(`mobil: ${error.message}`));
  await setzeAuditSpeicher(handy, {});
  await handy.goto(`${base}#/dashboard`, { waitUntil: "domcontentloaded" });
  await handy.waitForSelector(".red-os-shell");
  await handy.waitForTimeout(1800);

  check(await handy.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), "Startseite läuft mobil nicht horizontal über");
  check(await handy.locator('.red-quick-capture-fab[data-placement="floating"]').count() === 0, "Mobil gibt es keinen mittigen Plus-Knopf mehr");
  await handy.locator(".redion-mobile-dock .ui-touch-tabbar-tab").last().click();
  const library = handy.getByRole("dialog", { name: "Mehr" });
  await library.waitFor({ state: "visible" });
  check(await library.getByRole("button", { name: "Schnellerfassung öffnen" }).isVisible(), "Schnellerfassung ist unter Mehr erreichbar");
  await library.getByRole("button", { name: "Schnellerfassung öffnen" }).click();
  const capture = handy.getByRole("dialog", { name: "Schnellerfassung" });
  await capture.waitFor({ state: "visible" });
  check(true, "Erfassen aus der App-Bibliothek öffnet das bestehende Bottom Sheet");
  await capture.getByRole("button", { name: "Schnellerfassung schließen" }).click();
  check(await handy.getByRole("button", { name: /Benachrichtigungen|ungelesene/ }).count() === 1, "Mobil ist genau ein Hinweis-Knopf sichtbar");
  const einspaltig = await handy.evaluate(() => {
    const raster = document.querySelector(".red-home-layout");
    return raster ? getComputedStyle(raster).gridTemplateColumns.split(" ").length === 1 : false;
  });
  check(einspaltig, "RED Today ist mobil einspaltig");
  const klein = await handy.evaluate(() => [...document.querySelectorAll(".red-home-2031 button")]
    .filter((el) => el.getBoundingClientRect().height > 0 && el.getBoundingClientRect().height < 40).length);
  check(klein === 0, `Alle sichtbaren Bedienelemente sind mindestens 40px hoch (${klein} zu klein)`);
  await mobil.close();
} finally {
  await browser.close();
  server.close();
}

check(jsFehler.length === 0, jsFehler.length ? `JavaScript-Fehler: ${jsFehler.join(" | ")}` : "keine JavaScript-Fehler");

if (fehler) {
  console.error(`\nUX-GATE FEHLGESCHLAGEN (${fehler})`);
  process.exit(1);
}
console.log("\n🟢 UX-Gate komplett grün");
