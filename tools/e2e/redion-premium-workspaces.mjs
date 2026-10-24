#!/usr/bin/env node
/** BABAT RED premium domain smoke – Finanzen, Projekte und Dokumente.
 * Uses only a local built web app, new isolated browser contexts and
 * synthetic preference values. No personal finance/document data is exported.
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
const output = process.env.RED_WORKSPACES_ARTIFACT_DIR || join(tmpdir(), "redion-premium-workspaces");
mkdirSync(output, { recursive: true });
const failures = [];
function check(ok, label) {
  console.log(`${ok ? "OK" : "FAIL"}: ${label}`);
  if (!ok) failures.push(label);
}

try {
  for (const [width, height, theme] of [
    [320, 740, "dark"], [390, 844, "dark"], [1440, 900, "dark"],
    [390, 844, "light"], [1440, 900, "light"],
  ]) {
    const name = `${width}-${theme}`;
    const mobile = width < 841;
    const context = await browser.newContext({
      viewport: { width, height }, isMobile: mobile, hasTouch: mobile,
      colorScheme: theme, reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const pageErrors = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    await page.addInitScript(() => {
      localStorage.setItem("redOs.paletteMix", "0");
      localStorage.setItem("redOs.redLook", JSON.stringify({
        nav: "sidebar", mode: "premium", akzent: "#20b5a6",
      }));
      localStorage.removeItem("redOs.appModus");
      sessionStorage.setItem("redOs.booted", "1");
    });

    for (const [route, root] of [
      ["finance", ".red-finance-calm .red-page[data-appearance='premium']"],
      ["projects", ".red-projects-calm .red-page[data-appearance='premium']"],
      ["documents", ".red-documents-calm .red-page[data-appearance='premium']"],
    ]) {
      await page.goto(`${base}#/${route}`, { waitUntil: "domcontentloaded" });
      await page.locator(root).waitFor({ state: "visible", timeout: 20_000 });
      check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2),
        `${name}/${route}: no horizontal overflow`);
      check(await page.locator(`${root} .red-page-head h1`).count() === 1,
        `${name}/${route}: one premium page heading`);

      if (route === "finance") {
        check(await page.locator(".red-finance-calm .red-page-metric").count() === 3,
          `${name}/finance: real financial metrics preserved`);
        check(await page.locator('[data-e2e="schnell-ausgabe"]').count() === 1,
          `${name}/finance: existing quick expense flow preserved`);
        await page.getByRole("button", { name: "Raumansicht" }).click();
        await page.locator(".red-finance-spatial, .red-domain-spatial .space-command-view").first().waitFor({ state: "visible" });
        await page.getByRole("button", { name: "Zur Finanzübersicht" }).click();
        await page.locator(".red-finance-calm").waitFor({ state: "visible" });
        check(true, `${name}/finance: spatial view round-trip works`);
      }
      if (route === "projects") {
        check(await page.locator(".red-projects-calm .red-page-metric").count() === 3,
          `${name}/projects: goal and calendar summary visible`);
        await page.getByRole("button", { name: "Raumansicht", exact: true }).click();
        await page.locator(".red-domain-spatial .space-command-view").waitFor({ state: "visible" });
        await page.getByRole("button", { name: "Zur Projektübersicht" }).click();
        await page.locator(".red-projects-calm").waitFor({ state: "visible" });
        check(true, `${name}/projects: spatial view round-trip works`);
      }
      if (route === "documents") {
        check(await page.getByRole("navigation", { name: "Dokumentbereiche" }).isVisible(),
          `${name}/documents: document and PDF routes still present`);
        check(await page.getByRole("button", { name: /Bibliothek öffnen/ }).count() >= 1,
          `${name}/documents: document library is reachable`);
      }
      await page.screenshot({ path: join(output, `${name}-${route}.png`), fullPage: true });
    }
    check(pageErrors.length === 0, `${name}: no browser runtime errors`);
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}
if (failures.length) {
  console.error(`Premium workspace smoke failed: ${failures.length} issue(s). Screenshots: ${output}`);
  process.exitCode = 1;
} else {
  console.log(`Premium workspace smoke passed. Screenshots: ${output}`);
}
