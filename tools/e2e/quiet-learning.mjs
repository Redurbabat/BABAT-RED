/** UI-only regression: synthetic school data, no external services or device access. */
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { ROOT, ladeChromium, setzeAuditSpeicher, starteReactServer } from "./redesign-browser-helpers.mjs";
const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const browser = await chromium.launch({ executablePath });
const output = join(ROOT, "artifacts", "quiet-learning");
await mkdir(output, { recursive: true });
try {
  for (const [name, width, height, mode] of [
    ["desktop-dark", 1440, 900, "dunkel"], ["desktop-light", 1440, 900, "hell"],
    ["laptop", 1366, 768, "dunkel"], ["tablet", 820, 1180, "hell"],
    ["mobile-dark", 390, 844, "dunkel"], ["mobile-light", 390, 844, "hell"],
  ]) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await setzeAuditSpeicher(page, { mode });
    await page.goto(base + "#/learning", { waitUntil: "domcontentloaded" });
    await page.locator(".red-learning-calm").waitFor();
    assert.equal(await page.locator(".red-learning-calm details[open]").count(), 0);
    assert.equal(await page.locator(".space-command-scene").count(), 0, "No automatic 3D on calm entry");
    await page.screenshot({ path: join(output, name + "-learning.png") });
    const extra = page.locator(".red-disclosure > summary").filter({ hasText: "Weitere Lernwege" });
    await extra.focus();
    await page.keyboard.press("Enter");
    assert.equal(await page.getByRole("button", { name: "KI-Tutor", exact: true }).isVisible(), true);
    await extra.click();
    await page.getByRole("button", { name: "Jetzt üben", exact: true }).click();
    await page.locator('.red-main-content[data-active-tab="recall"]').waitFor();
    await page.evaluate(() => { location.hash = "#/learning"; });
    await page.locator(".red-learning-calm").waitFor();
    if (name === "desktop-dark") {
      await page.locator(".red-disclosure > summary").filter({ hasText: "Weitere Lernwege" }).click();
      await page.getByRole("button", { name: "Raumansicht", exact: true }).click();
      await page.locator(".space-command-view").waitFor();
      assert.equal(await page.locator(".space-module-grid button").count(), 6);
      await page.getByRole("button", { name: "Zur Lernübersicht", exact: true }).click();
      await page.locator(".red-learning-calm").waitFor();
    }
    await page.locator(".red-learning-choices").getByRole("button", { name: /Schule/ }).click();
    await page.locator(".red-school-calm").waitFor();
    await page.waitForTimeout(300);
    if (width <= 840) {
      const header = await page.locator(".red-sidebar").boundingBox();
      assert.ok(header && header.height <= 80, "Short mobile pages keep a compact header");
    }
    const view = page.getByRole("combobox", { name: "Ansicht", exact: true });
    assert.equal(await view.locator("option").count(), 9);
    assert.equal(await page.locator(".red-school-calm details[open]").count(), 0);
    await page.screenshot({ path: join(output, name + "-school.png") });
    for (const selected of ["notentabelle", "board", "kalender", "stundenplan", "hausaufgaben", "todos", "bericht", "pruefungen", "faecher"]) {
      await view.selectOption(selected);
      assert.equal(await view.inputValue(), selected);
    }
    const addSubject = page.locator(".red-school-calm .red-disclosure > summary").filter({ hasText: "Fach hinzufügen" });
    await addSubject.click();
    await page.getByRole("textbox", { name: "Fachname", exact: true }).fill("UI-Testfach");
    await page.getByRole("button", { name: "＋ Fach", exact: true }).click();
    await page.getByRole("button", { name: "Fach UI-Testfach öffnen", exact: true }).waitFor();
    await addSubject.click();
    assert.equal(await page.getByRole("button", { name: "Fach UI-Testfach öffnen", exact: true }).isVisible(), true);
    assert.ok(await page.evaluate(() => JSON.parse(localStorage.getItem("meinOrganizer_v4")).faecher.some((item) => item.name === "UI-Testfach")));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2));
    assert.deepEqual(errors, []);
    console.log("OK " + name + ": calm entry, learning routes, keyboard, nine school views, subject creation");
    await context.close();
  }
} finally { await browser.close(); server.close(); }
