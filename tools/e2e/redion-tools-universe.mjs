#!/usr/bin/env node
/**
 * BABAT RED × Redion – Tools and Universe responsive smoke.
 * Requires a locally compiled React app. Browser contexts are isolated and
 * use only synthetic appearance preferences; no user's data is exported.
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
const output = process.env.RED_TOOLS_UNIVERSE_ARTIFACT_DIR || join(tmpdir(), "redion-tools-universe");
mkdirSync(output, { recursive: true });
const problems = [];
function check(condition, label) {
  console.log(`${condition ? "OK" : "FAIL"}: ${label}`);
  if (!condition) problems.push(label);
}

try {
  for (const [label, width, height, scheme] of [
    ["iphone-320", 320, 740, "dark"],
    ["iphone-390", 390, 844, "dark"],
    ["desktop-dark", 1440, 900, "dark"],
    ["desktop-light", 1440, 900, "light"],
  ]) {
    const mobile = width < 841;
    const context = await browser.newContext({
      viewport: { width, height }, colorScheme: scheme,
      isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const exceptions = [];
    page.on("pageerror", (error) => exceptions.push(error.message));
    await page.addInitScript(() => {
      localStorage.setItem("redOs.paletteMix", "0");
      localStorage.setItem("redOs.redLook", JSON.stringify({
        nav: "sidebar", mode: "premium", akzent: "#20b5a6",
      }));
      localStorage.removeItem("redOs.appModus");
      sessionStorage.setItem("redOs.booted", "1");
    });

    for (const [route, prefix, heading] of [
      ["tools", "red-tools", "Deine Werkzeuge"],
      ["universe", "red-universe", "Dein Universe"],
    ]) {
      await page.goto(`${base}#/${route}`, { waitUntil: "domcontentloaded" });
      const calm = page.locator(`.${prefix}-calm .red-page[data-appearance="premium"]`);
      await calm.waitFor({ state: "visible", timeout: 20000 });
      check(await calm.getByRole("heading", { name: heading }).isVisible(),
        `${label}/${route}: premium heading`);
      check(await calm.locator(".red-domain-shortcuts > button").count() === 8,
        `${label}/${route}: all eight existing domain routes available`);
      check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2),
        `${label}/${route}: no horizontal overflow`);

      if (route === "tools") {
        const status = calm.getByRole("status");
        check(await status.isVisible(), `${label}/tools: browser environment described`);
        check((await status.textContent())?.includes("Bridge") === true,
          `${label}/tools: HTTPS is not falsely called a connected bridge`);
      } else {
        check(await calm.locator(".red-page-metric").count() === 3,
          `${label}/universe: local notes, goals and record metrics`);
      }

      await page.screenshot({ path: join(output, `${label}-${route}-calm.png`) });
      await calm.getByRole("button", { name: "Raumansicht", exact: true }).click();
      const spatial = page.locator(`.${prefix}-spatial`);
      await spatial.waitFor({ state: "visible" });
      check(await spatial.getByRole("button", { name: route === "tools" ? "Zur Werkzeugübersicht" : "Zur Universe-Übersicht" }).isVisible(),
        `${label}/${route}: spatial mode remains reversible`);
      await spatial.getByRole("button", { name: route === "tools" ? "Zur Werkzeugübersicht" : "Zur Universe-Übersicht" }).click();
      await calm.waitFor({ state: "visible" });
      check(true, `${label}/${route}: spatial round trip`);
    }
    check(exceptions.length === 0, `${label}: no runtime errors`);
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}

if (problems.length) {
  console.error(`Tools/Universe smoke: ${problems.length} checks failed; screenshots: ${output}`);
  process.exitCode = 1;
} else {
  console.log(`Tools/Universe smoke passed; screenshots: ${output}`);
}
