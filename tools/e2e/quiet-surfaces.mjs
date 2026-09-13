/** Quiet UI acceptance: isolated browser profiles, synthetic/empty data only. */
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { ROOT, ladeChromium, setzeAuditSpeicher, starteReactServer } from "./redesign-browser-helpers.mjs";

const before = process.argv.includes("--before");
const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const browser = await chromium.launch({ executablePath });
const output = join(ROOT, "artifacts", "quiet-surfaces", before ? "before" : "after");
await mkdir(output, { recursive: true });
try {
  for (const [name, width, height, mode] of [
    ["desktop-dark", 1440, 900, "dunkel"],
    ["desktop-light", 1440, 900, "hell"],
    ["mobile-dark", 390, 844, "dunkel"],
    ["mobile-light", 390, 844, "hell"],
  ]) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await setzeAuditSpeicher(page, { mode });
    await page.goto(base + "#/dashboard", { waitUntil: "domcontentloaded" });
    await page.locator(".red-home-2031").waitFor();
    if (!before) {
      assert.equal(await page.locator("#red-home-view .red-home-section").count(), 3);
      assert.equal(await page.locator("#red-home-status").count(), 0);
      assert.equal(await page.locator(".red-home-favorites").count(), 0);
      await page.getByRole("button", { name: "Überblick", exact: true }).click();
      assert.equal(await page.locator("#red-home-view .red-home-section").count(), 2);
      assert.equal(await page.locator("#red-home-status").isVisible(), true);
      assert.equal(await page.locator("#red-home-money").isVisible(), true);
      await page.screenshot({ path: join(output, name + "-overview.png") });
      await page.getByRole("button", { name: "Mein Tag", exact: true }).click();
      await page.getByRole("button", { name: "Anpassen", exact: true }).click();
      const focusRow = page.locator("#red-home-editor > div").filter({ has: page.locator('span:text-is("Fokus")') });
      await focusRow.getByRole("button", { name: "Ausblenden", exact: true }).click();
      assert.equal(await page.locator("#red-home-focus").count(), 0);
      await focusRow.getByRole("button", { name: "Einblenden", exact: true }).click();
      assert.equal(await page.locator("#red-home-focus").isVisible(), true);
      await page.getByRole("button", { name: "Fertig", exact: true }).click();
      assert.equal(await page.locator("#red-home-view").evaluate((element) => getComputedStyle(element).animationName), "none");
    }
    await page.screenshot({ path: join(output, name + "-home.png") });
    await page.getByRole("button", { name: "Mehr — alle Apps", exact: true }).first().click();
    await page.getByRole("dialog", { name: "Mehr", exact: true }).waitFor();
    if (!before) {
      assert.equal(await page.locator(".red-bib-category[open]").count(), 0);
      assert.equal(await page.locator(".red-launcher-app").first().isHidden(), true);
    }
    await page.screenshot({ path: join(output, name + "-more.png") });
    if (!before) {
      await page.locator(".red-bib-category > summary").filter({ hasText: "Weitere Apps" }).click();
      assert.equal(await page.getByRole("dialog").getByRole("button", { name: "Werkzeuge", exact: true }).isVisible(), true);
      const search = page.getByRole("searchbox", { name: "In allen Funktionen suchen" });
      await search.fill("a");
      const results = page.locator(".red-bib-liste button");
      assert.equal(await results.count(), 20);
      await page.getByRole("button", { name: /Weitere Treffer anzeigen/ }).click();
      assert.equal(await results.count(), 40);
      await search.fill("Rechner");
      assert.ok(await results.count() > 0);
      await search.fill("xyz-keine-funktion");
      assert.equal(await page.getByText("Nichts gefunden", { exact: true }).isVisible(), true);
    }
    await page.keyboard.press("Escape");
    await page.evaluate(() => { location.hash = "#/learning"; });
    await page.locator('.red-main-content[data-active-tab="learning"]').waitFor();
    if (!before && width < 841) {
      const summary = page.locator(".red-mobile-domain-menu > summary");
      assert.equal(await page.locator(".red-mobile-domain-menu").getAttribute("open"), null);
      await summary.focus();
      await page.keyboard.press("Enter");
      assert.equal(await page.locator(".red-mobile-domain-sections > button").count(), 7);
      assert.equal(await page.locator(".red-mobile-domain-sections > button").first().isVisible(), true);
      await page.keyboard.press("Escape");
      assert.equal(await page.locator(".red-mobile-domain-menu").getAttribute("open"), null);
      assert.equal(await summary.evaluate((element) => element === document.activeElement), true);
      await summary.click();
      await page.locator(".red-mobile-domain-sections").getByRole("button", { name: "Schule", exact: true }).click();
      await page.locator('.red-main-content[data-active-tab="schule"]').waitFor();
      assert.equal(await page.locator(".red-mobile-domain-menu").getAttribute("open"), null);
    }
    await page.waitForTimeout(800);
    await page.screenshot({ path: join(output, name + "-learning.png") });
    assert.deepEqual(errors, []);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2));
    console.log("OK " + name);
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}
