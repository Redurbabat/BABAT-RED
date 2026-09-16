/** Motion and keyboard regression checks, isolated synthetic browser profiles. */
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { ROOT, ladeChromium, setzeAuditSpeicher, starteReactServer } from "./redesign-browser-helpers.mjs";

const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const browser = await chromium.launch({ executablePath });
const output = join(ROOT, "artifacts", "quiet-motion");
await mkdir(output, { recursive: true });
try {
  for (const [name, width, mode, motion] of [
    ["desktop-dark", 1440, "dunkel", "normal"],
    ["mobile-light", 390, "hell", "normal"],
    ["desktop-reduced", 1440, "hell", "reduced"],
    ["mobile-low-power", 390, "dunkel", "low-power"],
    ["desktop-minimal", 1440, "dunkel", "minimal"],
  ]) {
    const context = await browser.newContext({ viewport: { width, height: width < 841 ? 844 : 900 }, reducedMotion: motion === "reduced" ? "reduce" : "no-preference" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await setzeAuditSpeicher(page, { mode });
    if (motion === "low-power") await page.addInitScript(() => {
      Object.defineProperty(navigator, "connection", { configurable: true, value: { saveData: true, effectiveType: "4g" } });
    });
    await page.goto(base + "#/dashboard", { waitUntil: "domcontentloaded" });
    await page.locator(".red-home-2031").waitFor();
    await page.evaluate((preference) => {
      document.querySelector(".red-os-shell").dataset.redEffects = preference === "minimal" ? "minimal" : "red";
    }, motion);
    const indicator = () => page.locator(".red-home-view-switch").evaluate((el) => {
      const style = getComputedStyle(el, "::before");
      return { transform: style.transform, duration: parseFloat(style.transitionDuration) };
    });
    const initial = await indicator();
    assert.equal(initial.duration > 0.01, motion === "normal", name + " indicator motion preference");
    await page.getByRole("button", { name: "Überblick", exact: true }).click();
    await page.waitForTimeout(250);
    assert.notEqual((await indicator()).transform, initial.transform);
    for (let index = 0; index < 3; index++) {
      await page.getByRole("button", { name: "Mein Tag", exact: true }).click();
      await page.getByRole("button", { name: "Überblick", exact: true }).click();
    }
    await page.getByRole("button", { name: "Mein Tag", exact: true }).click();
    assert.equal(await page.locator("#red-home-view .red-home-section").count(), 3);
    await page.waitForTimeout(250);
    await page.screenshot({ path: join(output, name + "-home.png") });
    const opener = page.getByRole("button", { name: "Mehr — alle Apps", exact: true }).first();
    await opener.click();
    const dialog = page.getByRole("dialog", { name: "Mehr", exact: true });
    await dialog.waitFor();
    const animation = await dialog.evaluate((el) => getComputedStyle(el).animationName);
    assert.equal(animation, motion === "normal" ? (width < 841 ? "red-sheet-rise" : "red-sheet-arrive") : "none", name);
    const close = page.getByRole("button", { name: "Mehr schließen", exact: true });
    const summaries = page.locator(".red-bib-category > summary");
    // Collapsed native summaries must participate in the focus trap.
    await close.focus();
    await page.keyboard.press("Shift+Tab");
    assert.equal(await summaries.last().evaluate((el) => el === document.activeElement), true, name + " backward wrap");
    await page.keyboard.press("Tab");
    assert.equal(await close.evaluate((el) => el === document.activeElement), true, name + " forward wrap");
    await summaries.nth(0).click();
    await summaries.nth(1).click();
    assert.equal(await page.locator(".red-bib-category[open]").count(), 1);
    assert.equal(await page.locator(".red-bib-category[open] > div").evaluate((el) => getComputedStyle(el).animationName), motion === "normal" ? "red-context-arrive" : "none");
    assert.equal(await page.locator(".red-bib-category[open] .red-launcher-app").first().evaluate((el) => {
      const icon = el.querySelector("span").getBoundingClientRect();
      const label = el.querySelector("strong").getBoundingClientRect();
      return icon.right + 4 <= label.left;
    }), true, name + " icon and label do not overlap");
    const search = page.getByRole("searchbox", { name: "In allen Funktionen suchen" });
    await search.focus();
    await search.pressSequentially("Rechner", { delay: 30 });
    assert.equal(await search.inputValue(), "Rechner");
    assert.equal(await search.evaluate((el) => el === document.activeElement), true, name + " search keeps focus");
    assert.ok(await page.locator(".red-bib-liste button").count() > 0);
    await search.fill("");
    await summaries.nth(1).click();
    await page.waitForTimeout(250);
    await page.screenshot({ path: join(output, name + "-more.png") });
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    assert.equal(await opener.evaluate((el) => el === document.activeElement), true, name + " focus restored");
    assert.notEqual(await page.evaluate(() => document.body.style.overflow), "hidden");
    await page.evaluate(() => { location.hash = "#/learning"; });
    await page.locator(".red-learning-calm").waitFor();
    const disclosure = page.locator(".red-disclosure").first();
    await disclosure.locator("summary").click();
    assert.equal(await disclosure.locator(".red-disclosure-content").evaluate((el) => getComputedStyle(el).animationName), motion === "normal" ? "red-context-arrive" : "none", name + JSON.stringify(await page.evaluate(() => ({ low: document.documentElement.dataset.redLowPower, effects: document.querySelector(".red-os-shell").dataset.redEffects }))));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2));
    assert.deepEqual(errors, []);
    console.log("OK " + name + ": motion, exclusive categories, typing, focus trap/restore, learning");
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}
