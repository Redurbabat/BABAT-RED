/** Real settings controls in isolated browser storage. No user records are used. */
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { ROOT, ladeChromium, setzeAuditSpeicher, starteReactServer } from "./redesign-browser-helpers.mjs";

const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const browser = await chromium.launch({ executablePath });
const output = join(ROOT, "artifacts", "quiet-settings-controls");
await mkdir(output, { recursive: true });

const profiles = [
  ["desktop-dark", 1440, 960, "dunkel", "normal"],
  ["desktop-light", 1440, 960, "hell", "normal"],
  ["tablet", 820, 1180, "hell", "normal"],
  ["mobile-360", 360, 800, "hell", "normal"],
  ["mobile", 390, 844, "hell", "normal"],
  ["mobile-430", 430, 932, "dunkel", "normal"],
  ["reduced", 390, 844, "dunkel", "reduced"],
  ["minimal", 1440, 960, "dunkel", "minimal"],
  ["low-power", 390, 844, "hell", "low-power"],
];

async function category(page, id) {
  // A CSS locator can read the option labels even when the mobile picker is hidden.
  const picker = page.locator(".red-settings-category-picker select");
  if (await picker.isVisible()) await picker.selectOption(id);
  else {
    const label = await picker.locator(`option[value="${id}"]`).textContent();
    await page.getByRole("navigation", { name: "Einstellungskategorien", exact: true }).getByRole("button", { name: label, exact: true }).click();
  }
  await page.locator(`#settings-category-${id}`).waitFor();
}

async function assertTouchTargets(root, description) {
  const tooSmall = await root.locator('button, input:not([type="hidden"]), select, summary').evaluateAll((elements) => {
    return elements.flatMap((element) => {
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      if (!element.getClientRects().length || style.visibility === "hidden") return [];
      // Touch Kit's compact controls intentionally extend their pointer area via ::after.
      const hit = getComputedStyle(element, "::after");
      const extra = (value) => Math.max(0, -(Number.parseFloat(value) || 0));
      const extended = hit.content !== "none" && hit.content !== "normal" && hit.pointerEvents !== "none" && hit.position === "absolute";
      const width = rect.width + (extended ? extra(hit.left) + extra(hit.right) : 0);
      const height = rect.height + (extended ? extra(hit.top) + extra(hit.bottom) : 0);
      return width < 43.5 || height < 43.5 ? [{
        name: element.getAttribute("aria-label") || element.textContent?.trim().slice(0, 70) || element.tagName,
        width: Math.round(width * 10) / 10,
        height: Math.round(height * 10) / 10,
      }] : [];
    });
  });
  assert.deepEqual(tooSmall, [], description + ": minimum 44px effective targets");
}

async function assertMotion(root, motion, description) {
  const values = await root.locator(".red-settings-content").evaluate((element) => {
    const duration = (selector) => {
      const node = element.querySelector(selector);
      if (!node) throw new Error("Missing motion target: " + selector);
      const css = getComputedStyle(node);
      return Math.max(...css.transitionDuration.split(",").map((part) => {
        const value = part.trim();
        return Number.parseFloat(value) * (value.endsWith("ms") ? 1 : 1000);
      }));
    };
    return {
      category: getComputedStyle(element.querySelector(".red-settings-category")).animationName,
      thumb: duration(".ui-touch-segmented-thumb"),
      knob: duration(".ui-touch-toggle-knob"),
      track: duration(".ui-touch-toggle-track"),
    };
  });
  if (motion === "normal") {
    assert.ok(values.thumb > 0, description + ": normal segmented spring is available");
    assert.ok(values.knob > 0, description + ": normal toggle spring is available");
  } else {
    assert.equal(values.category, "none", description + ": no category entrance animation");
    for (const target of ["thumb", "knob", "track"]) {
      assert.ok(values[target] <= 0.011, `${description}: ${target} motion must be disabled (${values[target]}ms)`);
    }
  }
}

async function expectTheme(page, mode) {
  await page.waitForFunction((expected) => JSON.parse(localStorage.getItem("meinOrganizer_v4") || "{}").theme?.mode === expected, mode);
  assert.equal(await page.locator(".red-os-shell").getAttribute("data-theme-mode"), mode);
  assert.equal(await page.locator(".red-settings-control").getAttribute("data-ui-theme"), mode === "hell" ? "light" : mode === "dunkel" ? "dark" : "system");
}

try {
  for (const [name, width, height, mode, motion] of profiles) {
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: width <= 840,
      colorScheme: mode === "hell" ? "light" : "dark",
      reducedMotion: motion === "reduced" ? "reduce" : "no-preference",
    });
    const page = await context.newPage();
    page.setDefaultTimeout(10_000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await setzeAuditSpeicher(page, { mode });
    if (motion === "minimal") await page.addInitScript(() => localStorage.setItem("redOs.redLook", JSON.stringify({ anim: "off" })));
    if (motion === "low-power") await page.addInitScript(() => Object.defineProperty(navigator, "connection", { configurable: true, value: { saveData: true, effectiveType: "4g" } }));
    await page.goto(base + "#/settings/kontrolle", { waitUntil: "domcontentloaded" });
    const root = page.locator(".red-settings-control");
    await root.waitFor();
    await page.waitForTimeout(250);
    assert.ok(await root.evaluate((element) => !!element.closest(".red-touch-scope")), name + ": real settings use the kit scope");
    assert.equal(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches), motion === "reduced");
    assert.equal(await page.evaluate(() => matchMedia("(pointer: coarse)").matches), width <= 840);
    if (motion === "minimal") assert.equal(await page.locator(".red-os-shell").getAttribute("data-red-effects"), "minimal");
    if (motion === "low-power") assert.equal(await page.locator("html").getAttribute("data-red-low-power"), "true");
    assert.equal(await root.locator(".red-disclosure[open]").count(), 0, "utilities are initially quiet");
    assert.ok(await root.getByLabel("Einstellung suchen", { exact: true }).isVisible());
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), name + " initial overflow");
    await assertMotion(root, motion, name);
    if (width <= 840) await assertTouchTargets(root, name);
    await page.screenshot({ path: join(output, name + "-settings.png") });

    // Every former category remains reachable, including the data/permission controls.
    const ids = await root.locator(".red-settings-category-picker option").evaluateAll((options) => options.map((option) => option.value));
    assert.equal(ids.length, 11);
    for (const id of ids) {
      await category(page, id);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), name + ": " + id + " overflow");
      if (width <= 840) await assertTouchTargets(root, name + ": " + id);
    }

    // Search reaches a category other than the selected one and retains the previous category.
    const search = root.getByLabel("Einstellung suchen", { exact: true });
    await search.fill("Schriftgröße");
    assert.ok(await root.locator("#settings-category-darstellung").isVisible());
    await search.fill("kein_passender_settings_begriff");
    assert.ok(await root.getByRole("heading", { name: "Keine passende Einstellung" }).isVisible());
    await search.fill("");
    await category(page, "darstellung");
    const nextMode = mode === "hell" ? "Dunkel" : "Hell";
    const content = root.locator(".red-settings-content");
    const themeGroup = content.getByRole("radiogroup").filter({ has: page.getByRole("radio", { name: "Hell", exact: true }) });
    await themeGroup.getByRole("radio", { name: nextMode, exact: true }).click();
    await expectTheme(page, nextMode.toLowerCase());
    // Real radio keyboard semantics: selection, focus and persistence move together.
    await themeGroup.getByRole("radio", { checked: true }).press("Home");
    await expectTheme(page, "hell");
    await themeGroup.getByRole("radio", { name: "Hell", exact: true }).press("ArrowRight");
    await expectTheme(page, "dunkel");
    assert.ok(await themeGroup.getByRole("radio", { name: "Dunkel", exact: true }).evaluate((element) => element === document.activeElement));
    await themeGroup.getByRole("radio", { name: "Dunkel", exact: true }).press("ArrowRight");
    await expectTheme(page, "auto");
    await themeGroup.getByRole("radio", { name: "Auto", exact: true }).press("ArrowRight");
    await expectTheme(page, "hell");
    await themeGroup.getByRole("radio", { name: "Hell", exact: true }).press("ArrowLeft");
    await expectTheme(page, "auto");
    assert.equal(await themeGroup.locator('[role="radio"][tabindex="0"]').count(), 1);
    await themeGroup.getByRole("radio", { name: nextMode, exact: true }).click();
    await expectTheme(page, nextMode.toLowerCase());

    const glass = content.getByRole("switch", { name: "Glas reduzieren", exact: true });
    assert.equal(await glass.evaluate((element) => `${element.tagName}:${element.type}`), "INPUT:checkbox");
    const glassBefore = await glass.isChecked();
    await glass.press("Space");
    await page.waitForFunction((expected) => JSON.parse(localStorage.getItem("redOs.redLook") || "{}").glasReduziert === expected, !glassBefore);
    assert.equal(await glass.isChecked(), !glassBefore);
    assert.equal(await page.locator("html").getAttribute("data-glas"), glassBefore ? "voll" : "reduziert");
    await glass.press("Enter");
    await page.waitForFunction((expected) => JSON.parse(localStorage.getItem("redOs.redLook") || "{}").glasReduziert === expected, glassBefore);
    assert.equal(await glass.isChecked(), glassBefore);
    await assertMotion(root, motion, name + " after controls");

    if (name === "desktop-dark" || name === "mobile") {
      const disclosures = root.locator(".red-settings-utilities .red-disclosure");
      const openUtility = async (title) => {
        const disclosure = disclosures.filter({ has: page.locator("summary strong", { hasText: title }) });
        if (!await disclosure.evaluate((element) => element.open)) await disclosure.locator("summary").click();
        return disclosure;
      };
      const firstFavorite = content.locator("button.red-settings-favorite").first();
      await firstFavorite.click();
      assert.equal(await firstFavorite.getAttribute("aria-pressed"), "true");
      assert.ok((await page.evaluate(() => JSON.parse(localStorage.getItem("redOs.settingsFav") || "[]"))).includes("darstellung::Erscheinungsbild"));
      const favorites = await openUtility("Favoriten");
      assert.ok(await favorites.locator("[data-e2e=favoriten]").getByText("Erscheinungsbild", { exact: true }).isVisible());
      const profile = await openUtility("Profile & Übertragung");
      await profile.getByRole("button", { name: "Eigenes Profil speichern", exact: true }).click();
      await profile.getByLabel("Profil-Name", { exact: true }).fill("UI-Testsetup");
      await profile.locator("summary").click();
      await profile.locator("summary").click();
      assert.equal(await profile.getByLabel("Profil-Name", { exact: true }).inputValue(), "UI-Testsetup");
      await profile.getByRole("button", { name: "Aktuelles Setup speichern", exact: true }).click();
      assert.ok(await page.evaluate(() => JSON.parse(localStorage.getItem("redOs.settingsProfile") || "[]").some((entry) => entry.name === "UI-Testsetup")));
      const order = await openUtility("Kategorien anordnen");
      await order.getByRole("button", { name: "Darstellung nach unten", exact: true }).click();
      const savedOrder = await page.evaluate(() => JSON.parse(localStorage.getItem("redOs.settingsKatOrder") || "[]"));
      assert.equal(savedOrder[1], "darstellung");
      assert.equal(savedOrder.length, 11);
      const quick = await openUtility("Schnellschalter");
      assert.equal(await quick.locator("[data-e2e^=quick-]").count(), 6);
      const animation = quick.locator("[data-e2e=quick-Animation]");
      const before = await animation.getAttribute("aria-pressed");
      await animation.click();
      assert.notEqual(await animation.getAttribute("aria-pressed"), before);
      if (await animation.getAttribute("aria-pressed") === "false") await assertMotion(root, "minimal", name + ": animations switched off");
      if (width <= 840) await assertTouchTargets(root, name + ": utilities");
      await page.screenshot({ path: join(output, name + "-utilities.png") });
    }
    assert.deepEqual(errors, [], name + " browser errors");
    console.log("OK " + name + ": 11 categories, search, radio keyboard, native switch persistence, motion policy and responsive targets");
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}
