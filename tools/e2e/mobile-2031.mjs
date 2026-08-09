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
    await page.getByRole("button", { name: "Profil und Bereichswechsel öffnen" }).waitFor({ state: "visible" });
    await page.getByRole("button", { name: "Benachrichtigungen" }).waitFor({ state: "visible" });

    const mobileNav = page.locator(".red-mobile-nav > button");
    check(await visibleLabels(mobileNav).then((labels) => JSON.stringify(labels) === JSON.stringify(["Home", "Zeit", "Wissen", "Körper", "Mehr"])), "Bottom Navigation hat exakt fünf lesbare Ziele");
    check(await page.getByRole("button", { name: "Schnellerfassung öffnen" }).isVisible(), "Quick Capture ist global sichtbar");
    check(await page.getByRole("button", { name: "Profil und Bereichswechsel öffnen" }).isVisible(), "Profilanker ist unten rechts erreichbar");
    check(await page.getByRole("button", { name: "Benachrichtigungen" }).isVisible(), "Notification Center ist global erreichbar");
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), "Home hat keinen horizontalen Overflow");

    await page.getByRole("button", { name: "Schnellerfassung öffnen" }).click();
    check(await page.getByRole("dialog", { name: "Schnellerfassung" }).isVisible(), "Quick Capture öffnet als Bottom Sheet");
    await page.getByRole("button", { name: "Schnellerfassung schließen" }).click();

    await page.getByRole("button", { name: "Zeit", exact: true }).last().click();
    await page.waitForSelector('.red-mobile-domain-navigation[aria-label="Zeit Bereiche"]');
    const sections = page.locator(".red-mobile-domain-sections > button");
    check(await visibleLabels(sections).then((labels) => JSON.stringify(labels) === JSON.stringify(["Heute", "Kalender", "Aufgaben", "Plan"])), "Zeit zeigt nur die konsolidierten App-Abschnitte");

    await page.getByRole("button", { name: "Mehr", exact: true }).click();
    check(await page.getByRole("dialog", { name: "Mehr" }).isVisible(), "Mehr öffnet den OS-App-Launcher");
    for (const app of ["Finanzen", "Projekte", "Dateien", "Universe", "KI"]) {
      check(await page.getByRole("button", { name: app, exact: true }).isVisible(), `${app} ist im App-Launcher sichtbar`);
    }
    await page.getByRole("button", { name: "Diagnose", exact: true }).click();
    await page.waitForSelector('[data-e2e="kernel-diagnostics"]');
    check(await page.getByText("RED Kernel 2031", { exact: true }).isVisible(), "Systemdiagnose zeigt den Kernel-Status");
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), "Diagnose hat keinen horizontalen Overflow");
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
