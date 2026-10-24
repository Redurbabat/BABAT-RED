/** System-like search/capture motion, keyboard and disclosure; synthetic profiles only. */
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { ROOT, ladeChromium, setzeAuditSpeicher, starteReactServer } from "./redesign-browser-helpers.mjs";

const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const browser = await chromium.launch({ executablePath });
const output = join(ROOT, "artifacts", "quiet-command-capture");
await mkdir(output, { recursive: true });
try {
  for (const [name, width, mode, preference] of [
    ["desktop-dark", 1440, "dunkel", "normal"], ["desktop-light", 1440, "hell", "normal"],
    ["tablet", 820, "hell", "normal"], ["mobile", 390, "hell", "normal"],
    ["reduced", 390, "dunkel", "reduced"], ["minimal", 1440, "dunkel", "minimal"],
    ["low-power", 390, "hell", "low-power"],
  ]) {
    const context = await browser.newContext({ viewport: { width, height: width < 841 ? 900 : 960 }, reducedMotion: preference === "reduced" ? "reduce" : "no-preference" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await setzeAuditSpeicher(page, { mode });
    if (preference === "low-power") await page.addInitScript(() => {
      Object.defineProperty(navigator, "connection", { configurable: true, value: { saveData: true, effectiveType: "4g" } });
    });
    await page.goto(base + "#/dashboard", { waitUntil: "domcontentloaded" });
    await page.locator(".red-home-2031").waitFor();
    await page.evaluate((value) => { document.querySelector(".red-os-shell").dataset.redEffects = value === "minimal" ? "minimal" : "red"; }, preference);
    const opener = page.locator('button[aria-label="Globale Suche öffnen"]:visible, .red-command-search:visible').first();
    await opener.click();
    const palette = page.getByRole("dialog", { name: "RED OS Command Palette", exact: true });
    await palette.waitFor();
    const input = palette.getByRole("combobox");
    await input.focus();
    assert.equal(await palette.evaluate((el) => getComputedStyle(el).animationName), preference === "normal" ? "red-command-arrive" : "none", name + " palette motion");
    const surface = await palette.evaluate((el) => getComputedStyle(el).backgroundColor.match(/\d+/g).slice(0, 3).map(Number));
    assert.ok(surface.every((channel) => mode === "hell" ? channel > 230 : channel < 70), name + " palette surface: " + surface);
    for (let step = 0; step < 12; step++) await input.press("ArrowDown");
    assert.equal(await palette.locator('[role="option"][aria-selected="true"]').evaluate((el) => {
      const item = el.getBoundingClientRect(), list = el.parentElement.getBoundingClientRect();
      return item.top >= list.top - 1 && item.bottom <= list.bottom + 1;
    }), true, name + " active option stays in view");
    await input.fill("keintrefferxyz123");
    await palette.getByText("Keine Aktion gefunden.", { exact: true }).waitFor();
    await input.press("ArrowDown");
    assert.equal(await input.getAttribute("aria-activedescendant"), null);
    await input.fill("Rechner");
    await palette.getByRole("option").first().waitFor();
    await page.waitForTimeout(250);
    assert.equal(await input.evaluate((el) => el === document.activeElement), true);
    if (preference !== "normal") assert.ok(await palette.getByRole("option").first().evaluate((el) => getComputedStyle(el).transitionDuration.split(",").every((value) => parseFloat(value) < .001)), "quiet preference disables result transitions");
    const badRows = await palette.getByRole("option").evaluateAll((elements) => elements.flatMap((el) => {
      const row = el.getBoundingClientRect();
      const title = el.querySelector("strong").getBoundingClientRect();
      const detail = el.querySelector("small").getBoundingClientRect();
      return row.height >= 64 && title.bottom <= detail.top + 1 && detail.bottom <= row.bottom ? [] : [{ text: el.textContent, row: row.toJSON(), title: title.toJSON(), detail: detail.toJSON(), minHeight: getComputedStyle(el).minHeight }];
    }));
    assert.deepEqual(badRows, [], name + " two-line results never overlap");
    assert.notEqual(await palette.locator('[role="option"][aria-selected="true"]').evaluate((el) => getComputedStyle(el).backgroundColor), "rgba(0, 0, 0, 0)", "selected result has a visible surface as well as the arrow");
    await page.screenshot({ path: join(output, name + "-search.png") });
    const routeBefore = page.url();
    await palette.getByRole("button", { name: "Suche schließen", exact: true }).focus();
    await page.keyboard.press("Enter");
    await palette.waitFor({ state: "hidden" });
    assert.equal(page.url(), routeBefore, "Enter on Close must not execute a search result");
    assert.equal(await opener.evaluate((el) => el === document.activeElement), true);
    assert.notEqual(await page.evaluate(() => document.body.style.overflow), "hidden");
    await opener.click();
    await palette.waitFor();
    await input.focus();
    await page.keyboard.press("Shift+Tab");
    assert.equal(await palette.getByRole("button", { name: "Suche schließen" }).evaluate((el) => el === document.activeElement), true);
    await page.keyboard.press("Escape");
    let captureOpener;
    if (width < 841) {
      assert.equal(await page.locator('.red-quick-capture-fab[data-placement="floating"]').count(), 0,
        "floating capture button does not exist on mobile");
      const moreTab = page.locator(".redion-mobile-dock .ui-touch-tabbar-tab").last();
      await moreTab.click();
      const library = page.getByRole("dialog", { name: "Mehr" });
      await library.waitFor({ state: "visible" });
      captureOpener = library.getByRole("button", { name: "Schnellerfassung öffnen" });
    } else {
      captureOpener = page.locator('.red-quick-capture-fab[data-placement="topbar"]:visible');
    }
    await captureOpener.click();
    const capture = page.locator(".red-capture-sheet");
    await capture.waitFor();
    assert.equal(await capture.locator('[data-capture-action]:visible').count(), 4);
    if (preference !== "normal") assert.ok(await capture.locator('[data-capture-action="note"]').evaluate((el) => getComputedStyle(el).transitionDuration.split(",").every((value) => parseFloat(value) < .001)), "quiet preference disables capture transitions");
    const grid = capture.locator(".red-capture-choices > .red-capture-grid");
    assert.equal(await grid.evaluate((el) => getComputedStyle(el).animationName), preference === "normal" ? "red-capture-step" : "none");
    await page.waitForTimeout(250);
    await page.screenshot({ path: join(output, name + "-capture.png") });
    await capture.getByRole("button", { name: "Neue Notiz", exact: true }).click();
    await capture.getByRole("textbox", { name: "Titel der Notiz", exact: true }).fill("Synthetischer UI-Entwurf");
    assert.equal(await capture.locator("form").evaluate((el) => getComputedStyle(el).animationName), preference === "normal" ? "red-capture-step" : "none");
    await capture.getByRole("button", { name: "Auswahl ändern" }).click();
    await page.waitForTimeout(50);
    assert.equal(await capture.getByRole("button", { name: "Neue Notiz", exact: true }).evaluate((el) => el === document.activeElement), true);
    await capture.getByRole("button", { name: "Neue Notiz", exact: true }).click();
    assert.equal(await capture.getByRole("textbox", { name: "Titel der Notiz", exact: true }).inputValue(), "Synthetischer UI-Entwurf");
    await capture.getByRole("button", { name: "Auswahl ändern" }).click();
    await capture.locator("summary").click();
    assert.equal(await capture.locator('[data-capture-action]:visible').count(), 10);
    await capture.getByRole("button", { name: "Wasser", exact: true }).click();
    await capture.getByRole("button", { name: "Auswahl ändern" }).click();
    await page.waitForTimeout(50);
    assert.equal(await capture.getByRole("button", { name: "Wasser", exact: true }).evaluate((el) => el === document.activeElement), true);
    await page.keyboard.press("Escape");
    await capture.waitFor({ state: "hidden" });
    if (width < 841) {
      assert.equal(await page.locator('.redion-mobile-dock .ui-touch-tabbar-tab[aria-current="page"]')
        .evaluate((el) => el === document.activeElement), true,
        "capture focus returns to persistent dock instead of unmounted library");
    } else {
      assert.equal(await captureOpener.evaluate((el) => el === document.activeElement), true);
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2));
    assert.deepEqual(errors, []);
    console.log("OK " + name + ": search keyboard, scrolling, theme, motion, four/ten capture choices, draft and focus");
    await context.close();
  }
} finally { await browser.close(); server.close(); }
