#!/usr/bin/env node
/**
 * Redion premium wave – Council, Calendar and Settings.
 * Browser-only smoke against the locally built application. Screenshots are
 * optional artifacts in the OS temp directory, not a substitute for iOS tests.
 */
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { ROOT, ladeChromium, starteReactServer } from "./redesign-browser-helpers.mjs";

if (!existsSync(join(ROOT, "react", "index.html"))) {
  throw new Error("React-Build fehlt: zuerst cd app && npm run build");
}
const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const browser = await chromium.launch({ executablePath, args: ["--no-sandbox"] });
const output = process.env.RED_AI_CALENDAR_ARTIFACT_DIR || join(tmpdir(), "redion-ai-calendar-settings");
mkdirSync(output, { recursive: true });
const failures = [];
function check(ok, message) {
  console.log(`${ok ? "OK" : "FAIL"}: ${message}`);
  if (!ok) failures.push(message);
}

try {
  for (const [label, width, height, theme] of [
    ["iphone320-dark", 320, 740, "dark"],
    ["iphone390-dark", 390, 844, "dark"],
    ["desktop-dark", 1440, 900, "dark"],
    ["desktop-light", 1440, 900, "light"],
  ]) {
    const mobile = width < 841;
    const context = await browser.newContext({
      viewport: { width, height }, isMobile: mobile, hasTouch: mobile,
      colorScheme: theme, reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const pageErrors = [];
    page.on("pageerror", (e) => pageErrors.push(e.message));
    await page.addInitScript(() => {
      localStorage.setItem("redOs.redLook", JSON.stringify({
        akzent: "#20b5a6", nav: "sidebar", mode: "premium",
      }));
      localStorage.setItem("redOs.paletteMix", "0");
      localStorage.removeItem("redOs.appModus");
      sessionStorage.setItem("redOs.booted", "1");
    });

    await page.goto(`${base}#/council`, { waitUntil: "domcontentloaded" });
    await page.locator(".red-ai-calm .red-page[data-appearance='premium']").waitFor({ state: "visible", timeout: 20000 });
    check(await page.locator(".red-ai-shortcuts > button").count() === 5,
      `${label}: all five AI destinations remain`);
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2),
      `${label}/council: no horizontal overflow`);
    await page.screenshot({ path: join(output, `${label}-council.png`) });
    await page.getByRole("button", { name: "Raumansicht", exact: true }).click();
    await page.locator(".red-ai-spatial .space-command-view").waitFor({ state: "visible", timeout: 20000 });
    await page.getByRole("button", { name: "Zur KI-Übersicht" }).click();
    await page.locator(".red-ai-calm").waitFor({ state: "visible" });
    check(true, `${label}: old spatial AI/Council is reachable and reversible`);

    await page.goto(`${base}#/kalender`, { waitUntil: "domcontentloaded" });
    await page.locator(".calendar-app.redion-calendar").waitFor({ state: "visible", timeout: 20000 });
    check(await page.locator(".redion-calendar .calendar-command-stage").isVisible(),
      `${label}: calendar premium header remains visible`);
    check(await page.locator(".redion-calendar .calendar-control-deck").count() === 1,
      `${label}: original calendar controls remain mounted`);
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2),
      `${label}/calendar: no horizontal overflow`);
    await page.screenshot({ path: join(output, `${label}-calendar.png`) });

    await page.goto(`${base}#/settings`, { waitUntil: "domcontentloaded" });
    const settings = page.locator(".red-settings-overview .red-page[data-appearance='premium']");
    await settings.waitFor({ state: "visible", timeout: 20000 });
    check(await settings.getByRole("heading", { name: "System & Präferenzen" }).isVisible(),
      `${label}: settings premium overview`);
    check(await settings.locator(".red-settings-overview-direct .red-settings-overview-row").count() === 3,
      `${label}: the three original quick settings stay available`);
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2),
      `${label}/settings: no horizontal overflow`);
    await page.screenshot({ path: join(output, `${label}-settings.png`) });
    check(pageErrors.length === 0, `${label}: no browser runtime errors`);
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}
if (failures.length) {
  console.error(`${failures.length} smoke checks failed. Screenshots: ${output}`);
  process.exitCode = 1;
} else {
  console.log(`AI/Calendar/Settings smoke passed. Screenshots: ${output}`);
}
