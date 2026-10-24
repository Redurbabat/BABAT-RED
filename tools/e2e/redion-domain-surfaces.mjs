#!/usr/bin/env node
/** BABAT RED domain visual smoke – Gesundheit, Lernen und Wissen.
 * Run against a built local React output. Synthetic device-local data only.
 */
import { existsSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ROOT, ladeChromium, starteReactServer } from "./redesign-browser-helpers.mjs";

if (!existsSync(join(ROOT, "react", "index.html"))) throw new Error("React build fehlt: cd app && npm run build");
const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const browser = await chromium.launch({ executablePath, args: ["--no-sandbox"] });
const output = process.env.RED_DOMAIN_ARTIFACT_DIR || join(tmpdir(), "redion-domain-surfaces");
mkdirSync(output, { recursive: true });
const errors = [];
function verify(ok, note) {
  console.log(`${ok ? "OK" : "FAIL"}: ${note}`);
  if (!ok) errors.push(note);
}

try {
  for (const [name, width, height] of [
    ["phone-320", 320, 740],
    ["phone-390", 390, 844],
    ["desktop", 1440, 900],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height }, isMobile: width < 841,
      hasTouch: width < 841, colorScheme: "dark", reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const thrown = [];
    page.on("pageerror", (e) => thrown.push(e.message));
    await page.addInitScript(() => {
      localStorage.setItem("redOs.paletteMix", "0");
      localStorage.setItem("redOs.redLook", JSON.stringify({ mode: "premium", nav: "sidebar", akzent: "#20b5a6" }));
      localStorage.removeItem("redOs.appModus");
      sessionStorage.setItem("redOs.booted", "1");
    });

    // Route names are registry-backed; no hand-coded mock components.
    for (const [route, surface] of [
      ["learning", ".red-learning-calm .red-page[data-appearance='premium']"],
      ["knowledge", ".red-brain-calm .red-page[data-appearance='premium']"],
      ["gesundheit", ".red-health-view"],
    ]) {
      await page.goto(`${base}#/${route}`, { waitUntil: "domcontentloaded" });
      await page.locator(surface).waitFor({ state: "visible", timeout: 20_000 });
      verify(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2),
        `${name}/${route}: no horizontal overflow`);
      if (route === "gesundheit") {
        const health = page.locator(".red-health-view");
        verify(await health.locator(".red-health-hero").isVisible(), `${name}: health header`);
        verify(await health.locator(".red-health-panel").count() === 7, `${name}: seven original health panels remain`);
        const first = health.locator(".red-health-panel").first();
        const border = await first.evaluate((el) => getComputedStyle(el).borderTopColor);
        verify(border !== "rgb(229, 228, 231)", `${name}: health surfaces no longer use hardcoded light grey border`);
        await health.getByRole("button", { name: /Tabelle/ }).click();
        verify(await health.getByRole("button", { name: /Tabelle/ }).getAttribute("aria-pressed") === "true",
          `${name}: view switch to table remains functional`);
        await health.getByRole("button", { name: /Erfassen/ }).click();
      } else {
        verify(await page.locator(`${surface} .red-page-head`).isVisible(),
          `${name}/${route}: shared premium header`);
      }
      await page.screenshot({ path: join(output, `${name}-${route}.png`), fullPage: true });
    }
    verify(thrown.length === 0, `${name}: no JavaScript runtime errors`);
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}
if (errors.length) {
  console.error(`Redion domain smoke: ${errors.length} errors. Screenshots: ${output}`);
  process.exitCode = 1;
} else console.log(`Redion domain smoke passed. Screenshots: ${output}`);
