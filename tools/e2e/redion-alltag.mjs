#!/usr/bin/env node
/** BABAT RED – Alltag overview on iPhone/desktop, with local test preferences.
 * Requires the built React app; this is a smoke suite, not an iOS app test.
 */
import { existsSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ROOT, ladeChromium, starteReactServer } from "./redesign-browser-helpers.mjs";

if (!existsSync(join(ROOT, "react", "index.html"))) {
  throw new Error("React-Build fehlt: cd app && npm run build");
}
const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const browser = await chromium.launch({ executablePath, args: ["--no-sandbox"] });
const output = process.env.RED_ALLTAG_ARTIFACT_DIR || join(tmpdir(), "redion-alltag");
mkdirSync(output, { recursive: true });
const failures = [];
function check(ok, description) {
  console.log(`${ok ? "OK" : "FAIL"}: ${description}`);
  if (!ok) failures.push(description);
}

try {
  for (const [label, width, height, mode] of [
    ["phone-small", 320, 740, "dark"],
    ["phone", 390, 844, "dark"],
    ["desktop", 1440, 900, "dark"],
    ["desktop-light", 1440, 900, "light"],
  ]) {
    const phone = width < 841;
    const context = await browser.newContext({
      viewport: { width, height }, colorScheme: mode, reducedMotion: "reduce",
      isMobile: phone, hasTouch: phone,
    });
    const page = await context.newPage();
    const pageErrors = [];
    page.on("pageerror", (e) => pageErrors.push(e.message));
    await page.addInitScript(() => {
      localStorage.setItem("redOs.paletteMix", "0");
      localStorage.setItem("redOs.redLook", JSON.stringify({
        akzent: "#20b5a6", nav: "sidebar", mode: "premium",
      }));
      localStorage.removeItem("redOs.appModus");
      sessionStorage.setItem("redOs.booted", "1");
    });

    await page.goto(`${base}#/alltag`, { waitUntil: "domcontentloaded" });
    const home = page.locator(".red-alltag-calm .red-page[data-appearance='premium']");
    await home.waitFor({ state: "visible", timeout: 20000 });
    check(await home.getByRole("heading", { name: "Dein Alltag" }).isVisible(),
      `${label}: familiar main area`);
    check(await home.locator(".red-page-metric").count() === 3,
      `${label}: three data-backed daily metrics`);
    check(await home.locator(".red-alltag-shortcuts > button").count() === 7,
      `${label}: seven existing modules retained`);
    check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2),
      `${label}: no horizontal overflow`);
    check(await page.locator('.red-quick-capture-fab[data-placement="floating"]').count() === 0,
      `${label}: removed floating-plus button stays absent`);
    await page.screenshot({ path: join(output, `${label}-overview.png`), fullPage: true });

    await home.getByRole("button", { name: "Raumansicht", exact: true }).click();
    const spatial = page.locator(".red-alltag-spatial");
    await spatial.waitFor({ state: "visible" });
    check(await spatial.getByRole("button", { name: "Zur Alltagsübersicht" }).isVisible(),
      `${label}: existing spatial overview reachable`);
    await spatial.getByRole("button", { name: "Zur Alltagsübersicht" }).click();
    await home.waitFor({ state: "visible" });
    check(pageErrors.length === 0, `${label}: no uncaught runtime errors`);
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}

if (failures.length) {
  console.error(`Alltag smoke has ${failures.length} failure(s). Screenshots: ${output}`);
  process.exitCode = 1;
} else {
  console.log(`Alltag smoke passed. Screenshots: ${output}`);
}
