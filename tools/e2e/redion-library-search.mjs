#!/usr/bin/env node
/**
 * BABAT RED – visual / navigation smoke for the Redion library & command palette.
 * Run after the local built React app is available. No personal information is
 * sent or exported; each browser context uses test-only localStorage.
 */
import { existsSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ROOT, ladeChromium, starteReactServer } from "./redesign-browser-helpers.mjs";

if (!existsSync(join(ROOT, "react", "index.html"))) throw new Error("React-Build fehlt: zuerst app/npm run build");
const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const browser = await chromium.launch({ executablePath, args: ["--no-sandbox"] });
const output = process.env.RED_LIBRARY_ARTIFACT_DIR || join(tmpdir(), "redion-library");
mkdirSync(output, { recursive: true });
const issues = [];
const check = (ok, description) => {
  console.log(`${ok ? "OK" : "FAIL"}: ${description}`);
  if (!ok) issues.push(description);
};

try {
  for (const [kind, width, height] of [
    ["phone-320", 320, 740],
    ["phone-390", 390, 844],
    ["desktop", 1440, 900],
  ]) {
    const mobile = width < 841;
    const context = await browser.newContext({
      viewport: { width, height }, colorScheme: "dark", reducedMotion: "reduce",
      hasTouch: mobile, isMobile: mobile, deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    const jsErrors = [];
    page.on("pageerror", (error) => jsErrors.push(error.message));
    await page.addInitScript(() => {
      localStorage.setItem("meinOrganizer_v4", JSON.stringify({ schemaVersion: 2, theme: { mode: "dunkel" } }));
      localStorage.setItem("redOs.paletteMix", "0");
      localStorage.setItem("redOs.redLook", JSON.stringify({ mode: "premium", nav: "sidebar", akzent: "#20b5a6" }));
      localStorage.removeItem("redOs.appModus");
      sessionStorage.setItem("redOs.booted", "1");
    });
    await page.goto(`${base}#/dashboard`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector(".red-os-shell");

    if (mobile) {
      const dock = page.locator(".redion-mobile-dock .ui-touch-tabbar-tab");
      await dock.last().click();
      const lib = page.getByRole("dialog", { name: "Mehr" });
      await lib.waitFor({ state: "visible" });
      const quick = lib.locator(".red-bib-quick-paths > button");
      check(await quick.count() === 6, `${kind}: four domains plus Erfassen and Alle suchen`);
      check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), `${kind}: no horizontal overflow`);
      await page.screenshot({ path: join(output, `${kind}-library.png`) });
      // No centre plus is mounted. The capture sheet is reached from More.
      check(await page.locator('.red-quick-capture-fab[data-placement="floating"]').count() === 0,
        `${kind}: no floating plus remains`);
      await lib.getByRole("button", { name: "Schnellerfassung öffnen" }).click();
      const capture = page.getByRole("dialog", { name: "Schnellerfassung" });
      await capture.waitFor({ state: "visible" });
      check(await capture.locator("[data-capture-action]").count() >= 4,
        `${kind}: Mehr opens the original Quick Capture form`);
      await capture.getByRole("button", { name: "Schnellerfassung schließen" }).click();
      await capture.waitFor({ state: "hidden" });
      await dock.last().click();
      await lib.waitFor({ state: "visible" });


      // A quick path must navigate through the real app router and close
      // the library, not just highlight a decorative card.
      await lib.getByRole("button", { name: "Lernen öffnen" }).click();
      await lib.waitFor({ state: "hidden" });
      check(new URL(page.url()).hash.includes("learning"), `${kind}: Lernen quick path navigates`);
      await dock.last().click();
      await lib.waitFor({ state: "visible" });

      const searchField = lib.getByRole("searchbox", { name: "In allen Funktionen suchen" });
      await searchField.fill("Kalender");
      check((await lib.locator(".red-launcher-section").count()) === 1, `${kind}: module search shows actual results`);
      await searchField.fill("");
      await lib.getByRole("button", { name: "Alle Funktionen und Inhalte durchsuchen" }).click();
      const palette = page.getByRole("dialog", { name: "RED OS Command Palette" });
      await palette.waitFor({ state: "visible" });
      check(await palette.locator(".red-command-results").count() === 1, `${kind}: global search opens from library`);
      await page.screenshot({ path: join(output, `${kind}-search.png`) });
      await palette.getByRole("button", { name: "Suche schließen" }).click();
    } else {
      await page.getByRole("button", { name: "Globale Suche öffnen" }).first().click();
      const palette = page.getByRole("dialog", { name: "RED OS Command Palette" });
      await palette.waitFor({ state: "visible" });
      check((await palette.locator(".red-command-results").count()) === 1, "Desktop: existing command results preserved");
      await page.screenshot({ path: join(output, `${kind}-search.png`) });
    }
    check(jsErrors.length === 0, `${kind}: no runtime JavaScript errors`);
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}
if (issues.length) {
  console.error(`${issues.length} visual/navigation checks failed. Screenshots: ${output}`);
  process.exitCode = 1;
} else {
  console.log(`Library and search checks passed. Screenshots: ${output}`);
}
