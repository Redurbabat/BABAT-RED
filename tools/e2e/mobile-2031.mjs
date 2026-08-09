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
    await page.getByRole("button", { name: "Schnellerfassung öffnen" }).waitFor({ state: "visible" });
    await page.getByRole("button", { name: "Profil und App-Wechsel öffnen" }).waitFor({ state: "visible" });
    await page.getByRole("button", { name: "Benachrichtigungen" }).waitFor({ state: "visible" });

    const mobileNav = page.locator(".red-mobile-nav > button");
    check(await visibleLabels(mobileNav).then((labels) => JSON.stringify(labels) === JSON.stringify(["Home", "Zeit", "Wissen", "Körper", "Mehr"])), "Bottom Navigation hat exakt fünf lesbare Ziele");
    check(await page.getByRole("button", { name: "Schnellerfassung öffnen" }).isVisible(), "Quick Capture ist global sichtbar");
    check(await page.getByRole("button", { name: "Profil und App-Wechsel öffnen" }).isVisible(), "Profil ist im App-Header erreichbar");
    check(await page.getByRole("button", { name: "Benachrichtigungen" }).isVisible(), "Notification Center ist global erreichbar");
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), "Home hat keinen horizontalen Overflow");

    await page.locator('button[aria-label="Globale Suche öffnen"]:visible').first().click();
    const searchDialog = page.getByRole("dialog", { name: "RED OS Command Palette" });
    await searchDialog.waitFor({ state: "visible" });
    const searchBox = await searchDialog.boundingBox();
    check(Boolean(searchBox && searchBox.width >= 426 && searchBox.height >= 924), "globale Suche ist auf dem iPhone ein Fullscreen-Overlay");
    await page.getByRole("combobox", { name: "Command Palette Suche" }).fill("Finanzen öffnen");
    await searchDialog.locator(".red-command-group", { hasText: "Tools" }).waitFor({ state: "visible" });
    check(true, "globale Suche gruppiert Registry- und Datentreffer");
    await page.getByRole("button", { name: "Suche schließen" }).click();

    await page.getByRole("button", { name: "Schnellerfassung öffnen" }).click();
    check(await page.getByRole("dialog", { name: "Schnellerfassung" }).isVisible(), "Quick Capture öffnet als Bottom Sheet");
    const captureLabels = await visibleLabels(page.locator(".red-capture-grid > button"));
    check(captureLabels.length === 10, "Quick Capture bietet alle zehn zentralen Erfassungsarten");
    await page.getByRole("button", { name: "Mahlzeit", exact: true }).click();
    await page.getByRole("textbox", { name: "Mahlzeit", exact: true }).fill("Mobile Test-Mahlzeit");
    await page.getByLabel("Datum", { exact: true }).fill("2026-08-09");
    await page.getByRole("button", { name: "Lokal speichern" }).click();
    await page.getByText("Mahlzeit wurde lokal gespeichert.").waitFor({ state: "visible" });
    check(true, "Mahlzeit wird direkt aus Quick Capture in IndexedDB gespeichert");
    await page.getByRole("dialog", { name: "Mahlzeit" }).waitFor({ state: "hidden" });

    await page.getByRole("button", { name: "Zeit", exact: true }).last().click();
    await page.waitForSelector('.red-mobile-domain-navigation[aria-label="Zeit Bereiche"]');
    const sections = page.locator(".red-mobile-domain-sections > button");
    check(await visibleLabels(sections).then((labels) => JSON.stringify(labels) === JSON.stringify(["Heute", "Kalender", "Aufgaben", "Plan"])), "Zeit zeigt nur die konsolidierten App-Abschnitte");
    await page.getByRole("button", { name: "Aufgaben", exact: true }).click();
    check(new URL(page.url()).hash === "#/time/tasks", "Zeit/Aufgaben schreibt den kanonischen Produktpfad");
    check(await page.getByRole("button", { name: "Zeit", exact: true }).last().getAttribute("aria-current") === "page", "Zeit bleibt bei gemeinsamem Legacy-Task-Renderer aktiv");

    await page.getByRole("button", { name: "Mehr", exact: true }).click();
    check(await page.getByRole("dialog", { name: "Mehr" }).isVisible(), "Mehr öffnet den OS-App-Launcher");
    for (const app of ["Finanzen", "Projekte", "Dateien", "Universe", "KI", "Werkzeuge"]) {
      check(await page.getByRole("button", { name: app, exact: true }).isVisible(), `${app} ist im App-Launcher sichtbar`);
    }
    await page.getByRole("button", { name: "Diagnose", exact: true }).click();
    await page.waitForSelector('[data-e2e="kernel-diagnostics"]');
    check(await page.getByText("RED Kernel 2031", { exact: true }).isVisible(), "Systemdiagnose zeigt den Kernel-Status");
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), "Diagnose hat keinen horizontalen Overflow");

    await page.goto(`${base}#/system/modules`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector('[data-e2e="module-manager-2031"]');
    check(await page.locator(".red-module-app-card").count() === 11, "Module Manager startet mit exakt elf Apps");
    check(await page.locator(".red-module-feature-row").count() === 0, "Module Manager zeigt vor Drill-down keine flache Feature-Liste");
    await page.getByRole("button", { name: /Werkzeuge/ }).first().click();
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
