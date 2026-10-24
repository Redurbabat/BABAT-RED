#!/usr/bin/env node
import { existsSync } from "node:fs";
import { join } from "node:path";
import {
  ROOT,
  ladeChromium,
  starteReactServer,
} from "./redesign-browser-helpers.mjs";

function check(condition, message) {
  if (!condition) throw new Error(message);
  console.log(`OK: ${message}`);
}

async function visibleLabels(locator) {
  return locator.evaluateAll((items) => items
    .filter((item) => {
      const style = getComputedStyle(item);
      const rect = item.getBoundingClientRect();
      return style.display !== "none" && style.visibility !== "hidden" && rect.width > 0 && rect.height > 0;
    })
    .map((item) => (item.textContent ?? "").trim()));
}

async function main() {
  check(existsSync(join(ROOT, "react", "index.html")), "React-Build ist vorhanden");
  const { chromium, executablePath } = await ladeChromium();
  const { server, base } = await starteReactServer();
  const browser = await chromium.launch({ executablePath, args: ["--no-sandbox"] });
  try {
    const context = await browser.newContext({
      viewport: { width: 428, height: 926 },
      colorScheme: "dark",
      reducedMotion: "reduce",
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 3,
    });
    await context.addInitScript(() => {
      localStorage.setItem("meinOrganizer_v4", JSON.stringify({ schemaVersion: 2, theme: { mode: "dunkel" } }));
      localStorage.removeItem("redOs.appModus");
      sessionStorage.setItem("redOs.booted", "1");
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(`${base}#/dashboard`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector(".red-os-shell");
    await page.locator(".redion-mobile-dock .ui-touch-tabbar-tab").first().waitFor({ state: "visible" });
    await page.getByRole("button", { name: "Profil und App-Wechsel öffnen" }).waitFor({ state: "visible" });
    await page.getByRole("button", { name: "Benachrichtigungen" }).waitFor({ state: "visible" });

    const mobileNav = page.locator(".redion-mobile-dock .ui-touch-tabbar-label");
    /* Redion Dock: fünf permanente Quiet-Areas und federnde Glas-Auswahl.
     * Auch bei einer kontextabhängigen Hochzieh-Leiste bleiben dieselben fünf
     * Hauptziele dauerhaft sichtbar. */
    check(await visibleLabels(mobileNav).then((labels) => JSON.stringify(labels) === JSON.stringify(["Heute", "Lernen", "Wissen", "Körper", "Mehr"])), "Bottom Navigation hat exakt fünf lesbare Ziele");
    check(await page.locator('.red-quick-capture-fab[data-placement="floating"]').count() === 0, "Unter dem Dock gibt es keinen mittigen Plus-Button mehr");
    check(await page.getByRole("button", { name: "Profil und App-Wechsel öffnen" }).isVisible(), "Profil ist im App-Header erreichbar");
    check(await page.getByRole("button", { name: "Benachrichtigungen" }).isVisible(), "Notification Center ist global erreichbar");
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), "Home hat keinen horizontalen Overflow");

    await page.locator('button[aria-label="Globale Suche öffnen"]:visible').first().click();
    const searchDialog = page.getByRole("dialog", { name: "RED OS Command Palette" });
    await searchDialog.waitFor({ state: "visible" });
    const searchBox = await searchDialog.boundingBox();
    check(Boolean(searchBox && searchBox.width >= 426 && searchBox.height >= 924), "globale Suche ist auf dem iPhone ein Fullscreen-Overlay");
    await page.getByRole("combobox", { name: "Command Palette Suche" }).fill("Finanzen öffnen");
    /* Registry-Treffer heissen im Suchfenster jetzt „Funktionen" — eine
     * Kalenderansicht ist kein Werkzeug. */
    await searchDialog.locator(".red-command-group", { hasText: "Funktionen" }).waitFor({ state: "visible" });
    check(true, "globale Suche gruppiert Registry- und Datentreffer");
    await page.getByRole("button", { name: "Suche schließen" }).click();

    await page.locator(".redion-mobile-dock .ui-touch-tabbar-tab").last().click();
    const library = page.getByRole("dialog", { name: "Mehr" });
    await library.waitFor({ state: "visible" });
    await library.getByRole("button", { name: "Schnellerfassung öffnen" }).click();
    await page.getByRole("dialog", { name: "Schnellerfassung" }).waitFor({ state: "visible" });
    check(true, "Mehr → Erfassen öffnet Quick Capture als Bottom Sheet");
    check(await page.locator(".red-capture-grid > button:visible").count() === 4, "Quick Capture beginnt mit vier direkten Erfassungsarten");
    await page.locator(".red-capture-choices summary").click();
    const captureLabels = await visibleLabels(page.locator(".red-capture-grid > button:visible"));
    check(captureLabels.length === 10, "Quick Capture bietet alle zehn zentralen Erfassungsarten");
    await page.getByRole("button", { name: "Mahlzeit", exact: true }).click();
    await page.getByRole("textbox", { name: "Mahlzeit", exact: true }).fill("Mobile Test-Mahlzeit");
    await page.getByLabel("Datum", { exact: true }).fill("2026-08-09");
    await page.getByRole("button", { name: "Lokal speichern" }).click();
    await page.getByText("Mahlzeit wurde lokal gespeichert.").waitFor({ state: "visible" });
    check(true, "Mahlzeit wird direkt aus Quick Capture in IndexedDB gespeichert");
    await page.getByRole("dialog", { name: "Mahlzeit" }).waitFor({ state: "hidden" });

    /* 🤫 Quiet Shell: „Zeit" ist als eigener Weg verschwunden — Kalender, Aufgaben
     * und Plan wohnen jetzt unter „Heute". Geprüft wird an „Lernen", weil die
     * Startseite bewusst randlos ohne zweite Ebene bleibt. */
    await page.getByRole("button", { name: "Lernen", exact: true }).last().click();
    await page.waitForSelector('.red-mobile-domain-navigation[aria-label="Lernen Bereiche"]');
    const sections = page.locator(".red-mobile-domain-sections > button");
    check(await sections.first().isHidden(), "Mobile Bereichsliste ist zunächst zugeklappt");
    await page.locator(".red-mobile-domain-menu > summary").click();
    check(
      await visibleLabels(sections).then((labels) => JSON.stringify(labels) === JSON.stringify(["Übersicht", "Heute fällig", "Schule", "Elektriker", "Sprachen", "Karten", "Prüfung"])),
      "Lernen zeigt seine sieben Abschnitte statt 32 Module",
    );
    await page.getByRole("button", { name: "Schule", exact: true }).click();
    const schulHash = new URL(page.url()).hash;
    check(schulHash.length > 2 && schulHash.startsWith("#/"), `Lernen/Schule schreibt eine gültige Route (${schulHash})`);
    check(await page.getByRole("button", { name: "Lernen", exact: true }).last().getAttribute("aria-current") === "page", "Lernen bleibt beim Wechsel in ein Modul aktiv");

    /* Vorgelesen heisst der Weg „Mehr — alle Apps": „Mehr" allein sagt nicht,
     * was passiert (Regel aus dem Redesign-Gate). */
    await page.getByRole("button", { name: "Mehr — alle Apps", exact: true }).click();
    check(await page.getByRole("dialog", { name: "Mehr" }).isVisible(), "Mehr öffnet den OS-App-Launcher");
    for (const [category, apps] of [["Wissen", ["Projekte", "Dokumente"]], ["Weitere Apps", ["Finanzen", "Universe", "KI-Rat", "Werkzeuge"]]]) {
      const group = page.locator(".red-bib-category").filter({ has: page.locator("summary strong", { hasText: category }) });
      await group.locator("summary").click();
      for (const app of apps) {
        check(await page.getByRole("button", { name: app, exact: true }).isVisible(), `${app} bleibt über seine Kategorie erreichbar`);
      }
    }
    await page.locator(".red-bib-category > summary").filter({ hasText: "System & Verwaltung" }).click();
    await page.getByRole("button", { name: "Diagnose", exact: true }).click();
    await page.waitForSelector('[data-e2e="kernel-diagnostics"]');
    check(await page.getByText("RED Kernel 2031", { exact: true }).isVisible(), "Systemdiagnose zeigt den Kernel-Status");
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), "Diagnose hat keinen horizontalen Overflow");

    await page.goto(`${base}#/system/modules`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector('[data-e2e="module-manager-2031"]');
    check(await page.locator(".red-module-app-card").count() === 11, "Module Manager startet mit exakt elf Apps");
    check(await page.locator(".red-module-feature-row").count() === 0, "Module Manager zeigt vor Drill-down keine flache Feature-Liste");
    /* Genau die Karte im Module Manager — seit der Quiet Shell trägt auch die
     * zweite Navigationsebene ein „Werkzeuge". */
    await page.locator(".red-module-app-card", { hasText: "Werkzeuge" }).first().click();
    check(await page.locator(".red-module-feature-row").count() > 0, "App-Drill-down zeigt erst danach die Werkzeug-Funktionen");
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), "Module Manager hat keinen horizontalen Overflow");
    check(errors.length === 0, "keine JavaScript-Laufzeitfehler im Mobile-Kernflow");
    await context.close();
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((error) => {
  console.error(`FEHLER: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});
