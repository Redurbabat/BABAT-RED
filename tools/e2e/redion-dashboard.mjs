#!/usr/bin/env node
/* BABAT RED home – same preference and accent on a phone-sized and a desktop
 * browser. Requires an existing local Vite build (react/) plus Chromium.
 * Screenshots are created only in RED_HOME_ARTIFACT_DIR or the OS temp folder.
 */
import { existsSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ROOT, ladeChromium, starteReactServer } from "./redesign-browser-helpers.mjs";

if (!existsSync(join(ROOT, "react", "index.html"))) {
  throw new Error("React-Build fehlt. Zuerst in app/: npm run build");
}

const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const browser = await chromium.launch({ executablePath, args: ["--no-sandbox"] });
const output = process.env.RED_HOME_ARTIFACT_DIR || join(tmpdir(), "red-home-premium");
mkdirSync(output, { recursive: true });
const errors = [];
function assert(value, label) {
  if (!value) errors.push(label);
  console.log(`${value ? "OK" : "FEHLER"}: ${label}`);
}

try {
  for (const [name, width, height] of [
    ["iphone-320", 320, 740],
    ["iphone-390", 390, 844],
    ["iphone-428", 428, 926],
    ["desktop", 1440, 900],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height }, isMobile: width < 841,
      hasTouch: width < 841, colorScheme: "dark",
      reducedMotion: "reduce", deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    const pageErrors = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    await page.addInitScript(() => {
      localStorage.setItem("meinOrganizer_v4", JSON.stringify({ schemaVersion: 2, theme: { mode: "dunkel" } }));
      localStorage.setItem("redOs.home2031.appearance", "glas");
      localStorage.setItem("redOs.paletteMix", "0");
      localStorage.removeItem("redOs.appModus");
      sessionStorage.setItem("redOs.booted", "1");
    });
    await page.goto(`${base}#/dashboard`, { waitUntil: "domcontentloaded" });
    const home = page.locator(".red-home-2031");
    await home.waitFor({ state: "visible", timeout: 20_000 });
    assert(await home.getAttribute("data-appearance") === "glas", `${name}: Glasstandard geladen`);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2),
      `${name}: kein horizontaler Überlauf`);
    await page.screenshot({ path: join(output, `${name}-glas.png`), fullPage: true });

    await page.getByRole("button", { name: "Anpassen" }).click();
    await page.locator('input[name="red-home-appearance"][value="ruhig"]').check();
    assert(await home.getAttribute("data-appearance") === "ruhig",
      `${name}: ruhiges Erscheinungsbild umgeschaltet`);
    await page.reload({ waitUntil: "domcontentloaded" });
    await home.waitFor({ state: "visible" });
    assert(await home.getAttribute("data-appearance") === "ruhig",
      `${name}: Stil nach Neuladen erhalten`);
    await page.screenshot({ path: join(output, `${name}-ruhig.png`), fullPage: true });
    assert(pageErrors.length === 0, `${name}: keine JavaScript-Laufzeitfehler`);
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}
if (errors.length) {
  console.error(`${errors.length} RED-Home-Prüfungen fehlgeschlagen. Bilder: ${output}`);
  process.exitCode = 1;
} else {
  console.log(`RED-Home-Prüfungen erfolgreich. Bilder: ${output}`);
}
