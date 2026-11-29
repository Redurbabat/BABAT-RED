#!/usr/bin/env node
/**
 * RED Morph visual behaviour contract (real Chromium, built app, synthetic data).
 *
 * Unlike the historical pixel/geometry baseline this checks what the new design
 * must guarantee across platforms: responsive navigation, readable theme tokens,
 * body-mounted dialogs and absence of viewport overflow. It does not write data.
 */
import assert from "node:assert/strict";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ROOT, ladeChromium, setzeAuditSpeicher, starteReactServer } from "./redesign-browser-helpers.mjs";

const output = process.env.RED_MORPH_ARTIFACT_DIR || join(tmpdir(), "red-morph-browser");
const variants = [
  { id: "iphone-dark", width: 390, height: 844, mode: "dunkel", scheme: "dark", mobile: true, surface: "#141920", dialogs: true },
  { id: "compact-phone-light", width: 320, height: 700, mode: "hell", scheme: "light", mobile: true, surface: "#fffcf8", dialogs: false },
  { id: "tablet-auto-light", width: 1024, height: 768, mode: "auto", scheme: "light", mobile: false, surface: "#fffcf8", dialogs: true },
  { id: "desktop-light", width: 1440, height: 900, mode: "hell", scheme: "light", mobile: false, surface: "#fffcf8", dialogs: true },
];

function check(condition, description) {
  assert.ok(condition, description);
  console.log("OK: " + description);
}

function contrastRatio(ink, fill) {
  const luminance = (hex) => {
    assert.match(hex, /^#[a-f0-9]{6}$/i, "Expected an sRGB hex theme token");
    const linear = [1, 3, 5].map((start) => {
      const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  };
  const [lower, upper] = [luminance(ink), luminance(fill)].sort((a, b) => a - b);
  return (upper + 0.05) / (lower + 0.05);
}

function checkBrandContrast(tokens, label) {
  for (const [state, background] of [["default", tokens.brand], ["hover", tokens.brandHover]]) {
    const ratio = contrastRatio(tokens.onBrand, background);
    check(ratio >= 4.5, `${label} red brand ${state} text passes AA (${ratio.toFixed(2)}:1)`);
  }
}

function themeTokens(locator) {
  return locator.evaluate((node) => {
    const style = getComputedStyle(node);
    return {
      design: node.getAttribute("data-red-design"),
      mode: node.getAttribute("data-theme-mode"),
      surface: style.getPropertyValue("--red-bg-2").trim().toLowerCase(),
      brand: style.getPropertyValue("--red-brand").trim().toLowerCase(),
      brandHover: style.getPropertyValue("--red-brand-hover").trim().toLowerCase(),
      onBrand: style.getPropertyValue("--red-on-brand").trim().toLowerCase(),
      colorScheme: style.colorScheme,
      isBodyPortal: node.parentElement === document.body,
    };
  });
}

async function checkPortal(page, rootSelector, visibleDialogSelector, scenario) {
  const element = page.locator(rootSelector);
  // Body-mounted portal hosts can be zero-height: their fixed-position
  // children are visible while the host itself has no layout box.
  await element.waitFor({ state: "attached" });
  await page.locator(visibleDialogSelector).waitFor({ state: "visible" });
  const tokens = await themeTokens(element);
  assert.equal(tokens.design, "morph", "Portal has no RED Morph theme marker: " + rootSelector);
  assert.equal(tokens.mode, scenario.mode, "Portal does not follow the selected theme");
  assert.equal(tokens.surface, scenario.surface, "Portal uses stale surface: " + rootSelector);
  assert.equal(tokens.brand, scenario.mode === "dunkel" ? "#ef2d36" : "#b92530");
  assert.equal(tokens.colorScheme, scenario.scheme);
  checkBrandContrast(tokens, scenario.id + " " + rootSelector);
  assert.ok(tokens.isBodyPortal, "Expected a real body portal");
  console.log(`OK: ${scenario.id} ${rootSelector} follows RED Morph`);
}

/* Verify the actual rendered button foreground and background, not only tokens.
 * Both module entry views are read-only here: no cards or notes get created. */
async function checkModulePrimaryAction(page, selector, name) {
  const button = page.locator(selector);
  await button.waitFor({ state: "visible" });
  const paint = await button.evaluate((element) => {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return { color: style.color, background: style.backgroundColor, height: rect.height };
  });
  const rgbToHex = (css) => {
    // Computed styles may be rgba(..., 0.2). Dropping alpha would compare
    // an invented opaque fill and could falsely pass WCAG AA.
    // Primary CTAs have solid brand fills; fail closed if not truly opaque.
    const match = css.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/i);
    assert.ok(match, name + ": expected an sRGB color from computed style, got " + css);
    const alpha = match[4] === undefined ? 1 : Number(match[4]);
    assert.ok(alpha >= 0.999, name + ": translucent color needs compositing before WCAG check: " + css);
    const channels = match.slice(1, 4).map(Number);
    assert.ok(channels.every((value) => Number.isFinite(value) && value >= 0 && value <= 255),
      name + ": computed sRGB channel outside 0...255: " + css);
    return "#" + channels.map((part) => Math.round(part).toString(16).padStart(2, "0")).join("");
  };
  const ratio = contrastRatio(rgbToHex(paint.color), rgbToHex(paint.background));
  check(paint.height >= 44, name + " has 44px touch height");
  check(ratio >= 4.5, name + " has WCAG AA contrast (" + ratio.toFixed(2) + ":1)");
}

/** A context teardown failure must not abort other device profiles or hide
 * the assertion that caused a screenshot/report entry. */
async function closeProfileContext(context, scenario, results, log = console) {
  if (!context) return;
  try {
    await context.close();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const record = results.findLast((entry) => entry.profile === scenario.id);
    if (record) {
      if (record.status === "passed") {
        record.status = "failed";
        record.stage = "context-close";
        record.message = message;
      } else {
        record.cleanupError = message;
      }
    } else {
      results.push({ profile: scenario.id, status: "failed", stage: "context-close", message });
    }
    log.error("FAIL: " + scenario.id + " (context-close): " + message);
  }
}

if (!existsSync(join(ROOT, "react", "index.html"))) {
  throw new Error("React-Build fehlt – zuerst npm run build --prefix app ausführen.");
}
mkdirSync(output, { recursive: true });
const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const profileResults = [];
let browserCleanupError = null;
let browser;
try {
  browser = await chromium.launch({ executablePath, args: ["--no-sandbox"] });

  for (const scenario of variants) {
    let context;
    let page;
    let stage = "context";
    const errors = [];
    try {
      context = await browser.newContext({
        viewport: { width: scenario.width, height: scenario.height },
        colorScheme: scenario.scheme,
        reducedMotion: "reduce",
        isMobile: scenario.mobile,
        hasTouch: scenario.mobile,
        deviceScaleFactor: scenario.mobile ? 2 : 1,
      });
      stage = "new-page";
      page = await context.newPage();
      page.on("pageerror", (error) => errors.push(error.message));
      stage = "dashboard";
      await setzeAuditSpeicher(page, { mode: scenario.mode, morphFixtures: true });
      await page.goto(base + "#/dashboard", { waitUntil: "domcontentloaded" });
      await page.locator(".red-os-shell[data-red-design='morph']").waitFor();
      await page.locator(".red-main-content").waitFor({ state: "visible" });
      await page.locator(".red-home-2031").waitFor({ state: "visible" });
      // Startseite, Welle 2: the calm layout must be as usable as glass mode.
      // Read the actually rendered control rather than trusting CSS source.
      const homeCustomize = page.locator(".red-home-header > button");
      const homeCustomizeBox = await homeCustomize.boundingBox();
      check(Boolean(homeCustomizeBox && homeCustomizeBox.height >= 44),
        scenario.id + " Home customize target >= 44px");
      const insightAction = page.locator(".red-home-insight > button");
      if (await insightAction.count()) {
        const insight = await insightAction.evaluate((button) => {
          const css = getComputedStyle(button);
          const reference = document.createElement("span");
          reference.style.color = css.getPropertyValue("--red-on-brand").trim();
          button.append(reference);
          const expectedInk = getComputedStyle(reference).color;
          reference.remove();
          return { actualInk: css.color, expectedInk, height: button.getBoundingClientRect().height };
        });
        check(insight.actualInk === insight.expectedInk && insight.height >= 44,
          scenario.id + " Insight CTA uses brand ink and 44px target");
      }

      // Exercise both Home tabs without writing personal data. Körper has a
      // section-header action even when the synthetic database is empty.
      const homeView = page.locator(".red-home-view-switch");
      await homeView.getByRole("button", { name: "Überblick", exact: true }).click();
      const bodyAction = page.locator(".red-home-section[aria-labelledby='red-home-status'] > header button");
      await bodyAction.waitFor({ state: "visible" });
      const bodyRect = await bodyAction.boundingBox();
      check(Boolean(bodyRect && bodyRect.width >= 44 && bodyRect.height >= 44),
        scenario.id + " Home section action has 44px target");
      await bodyAction.focus();
      // Focus visibility is checked after keyboard navigation to avoid
      // pointer-mode heuristics suppressing :focus-visible.
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      check(await bodyAction.evaluate((el) =>
        document.activeElement === el && getComputedStyle(el).outlineStyle !== "none" &&
        Number.parseFloat(getComputedStyle(el).outlineWidth) >= 2),
        scenario.id + " Home section keyboard focus visible");
      await homeView.getByRole("button", { name: "Mein Tag", exact: true }).click();

      const shell = await themeTokens(page.locator(".red-os-shell"));
      assert.equal(shell.surface, scenario.surface, scenario.id + " shell has wrong surface");
      assert.equal(shell.brand, scenario.mode === "dunkel" ? "#ef2d36" : "#b92530");
      assert.equal(shell.colorScheme, scenario.scheme);
      checkBrandContrast(shell, scenario.id + " shell");
      const bounds = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > innerWidth + 2,
        topbarVisible: getComputedStyle(document.querySelector(".red-topbar")).display !== "none",
        sidebarVisible: getComputedStyle(document.querySelector(".red-sidebar")).display !== "none",
      }));
      check(!bounds.overflow, scenario.id + " has no horizontal viewport overflow");
      check(bounds.topbarVisible !== scenario.mobile, scenario.id + " uses correct topbar layout");
      check(bounds.sidebarVisible, scenario.id + " has global navigation");

      // Apple-inspired chrome: verify live token resolution and actionable
      // touch targets, rather than screenshot appearance alone.
      const chrome = await page.evaluate(() => {
        const shell = document.querySelector(".red-os-shell");
        const style = getComputedStyle(shell);
        const token = document.createElement("span");
        token.style.color = style.getPropertyValue("--red-text-secondary").trim();
        shell.append(token);
        const secondary = getComputedStyle(token).color;
        token.remove();
        const sidebar = shell.querySelector(".red-sidebar");
        const inactive = sidebar.querySelector(".red-space-item:not(.active)");
        const controls = [...sidebar.querySelectorAll('[data-brand="mobil"] :is(.red-brand-search,.red-mobile-trigger,.red-mobile-profile-button)')]
          .filter((el) => el.getClientRects().length > 0)
          .map((el) => {
            const rect = el.getBoundingClientRect();
            return { width: rect.width, height: rect.height, left: rect.left, right: rect.right };
          });
        return {
          navInk: inactive ? getComputedStyle(inactive).color : null,
          secondary,
          controls,
          width: innerWidth,
        };
      });
      check(chrome.navInk === chrome.secondary, scenario.id + " inactive navigation follows the selected theme");
      if (scenario.mobile) {
        check(chrome.controls.length >= 3 && chrome.controls.every((r) =>
          r.width >= 44 && r.height >= 44 && r.left >= -1 && r.right <= chrome.width + 1),
          scenario.id + " header controls fit the viewport with 44px touch targets");
      }

      if (scenario.mobile) {
        const dock = page.locator(".redion-mobile-dock .ui-touch-tabbar-tab:visible");
        await dock.first().waitFor({ state: "visible" });
        assert.equal(await dock.count(), 5, "Mobile dock must retain exactly five navigation goals");
        const profile = page.getByRole("button", { name: "Profil und App-Wechsel öffnen" }).filter({ visible: true });
        await profile.first().waitFor();
        const rect = await profile.first().boundingBox();
        check(Boolean(rect && rect.width >= 44 && rect.height >= 44), scenario.id + " profile touch target >= 44px");

        // Exercise the actual secondary dock in Chromium, not just its source:
        // ArrowUp opens the focused area's registered destinations, Escape
        // closes them and restores keyboard focus without navigating.
        await dock.first().press("ArrowUp");
        const shelf = page.locator(".redion-mobile-dock .redion-dock-shelf[role='menu']");
        await shelf.waitFor({ state: "visible" });
        const targets = shelf.locator('[role="menuitem"][data-redion-target]');
        const shelfState = await shelf.evaluate((root) => {
          const buttons = [...root.querySelectorAll('[role="menuitem"][data-redion-target]')];
          return {
            label: root.getAttribute("aria-label") || "",
            targets: buttons.length,
            actionsValid: buttons.every((button) => {
              const box = button.getBoundingClientRect();
              return box.width >= 44 && box.height >= 44 &&
                Boolean(button.getAttribute("aria-label")?.trim());
            }),
          };
        });
        check(shelfState.label.includes("Heute") && shelfState.targets === 5 &&
          shelfState.actionsValid && (await targets.count()) === 5,
          scenario.id + " mobile second dock has five accessible quick targets");
        await page.screenshot({ path: join(output, scenario.id + "-second-dock.png") });
        await page.keyboard.press("Escape");
        await shelf.waitFor({ state: "detached" });
        await page.waitForFunction(() => document.activeElement?.classList.contains("ui-touch-tabbar-tab"));
        check(await dock.first().evaluate((tab) => document.activeElement === tab),
          scenario.id + " second dock Escape restores origin focus");
      } else {
        const rail = page.locator(".red-sidebar");
        const box = await rail.boundingBox();
        check(Boolean(box && box.width > 100), scenario.id + " has usable desktop/tablet navigation");
      }
      await page.screenshot({ path: join(output, scenario.id + "-shell.png") });

      stage = "app-library";
      const more = scenario.mobile
        ? page.locator(".redion-mobile-dock .ui-touch-tabbar-tab").last()
        : page.locator(".red-sidebar").getByRole("button", { name: "Mehr — alle Apps", exact: true });
      await more.click();
      const library = page.getByRole("dialog", { name: "Mehr", exact: true });
      await library.waitFor({ state: "visible" });
      const librarySearch = library.getByRole("searchbox", { name: "In allen Funktionen suchen" });
      await librarySearch.fill("Kalender");
      const results = library.locator(".red-bib-liste button");
      await results.first().waitFor({ state: "visible" });
      const layout = await library.evaluate((sheet) => {
        const content = sheet.querySelector(".red-sheet-content");
        const rect = sheet.getBoundingClientRect();
        const bodyRect = content.getBoundingClientRect();
        const actions = [...sheet.querySelectorAll(".red-bib-liste button")];
        return {
          flex: getComputedStyle(sheet).flexDirection,
          withinViewport: rect.left >= -1 && rect.right <= innerWidth + 1,
          contentFits: bodyRect.bottom <= rect.bottom + 1 && content.scrollWidth <= content.clientWidth + 1,
          actionsFit: actions.length > 0 && actions.every((button) => {
            const box = button.getBoundingClientRect();
            return box.height >= 44 && box.width >= 44 &&
              getComputedStyle(button.querySelector("strong")).whiteSpace === "normal";
          }),
        };
      });
      check(layout.flex === "column" && layout.withinViewport && layout.contentFits && layout.actionsFit,
        scenario.id + " library search results fit and scroll inside sheet");
      await page.screenshot({ path: join(output, scenario.id + "-library.png") });
      await page.keyboard.press("Escape");
      await library.waitFor({ state: "detached" });

      stage = "learning";
      await page.goto(base + "#/learning", { waitUntil: "domcontentloaded" });
      await checkModulePrimaryAction(page, ".red-learning-calm .red-learning-start",
        scenario.id + " Learning / Jetzt üben");
      await page.screenshot({ path: join(output, scenario.id + "-learning.png") });

      stage = "wissen";
      await page.goto(base + "#/wissen", { waitUntil: "domcontentloaded" });
      await checkModulePrimaryAction(page, ".red-notes-controls .red-notes-create",
        scenario.id + " Knowledge / Notiz erstellen");
      await page.screenshot({ path: join(output, scenario.id + "-knowledge.png") });

      // Financial booking data stays read-only during this test. On compact
      // screens only the table scrolls horizontally, never the whole document.
      stage = "finanzen";
      await page.goto(base + "#/finanzen", { waitUntil: "domcontentloaded" });
      const bookingRegion = page.locator(".red-finance-booking-scroll");
      await bookingRegion.waitFor({ state: "visible" });
      const financeLayout = await bookingRegion.evaluate((element) => ({
        regionWidth: element.clientWidth,
        contentWidth: element.scrollWidth,
        viewportWidth: innerWidth,
        pageWidth: document.documentElement.scrollWidth,
        keyboardTabStop: element.tabIndex,
        scrollMode: getComputedStyle(element).overflowX,
        tableWidth: element.querySelector("table")?.getBoundingClientRect().width ?? 0,
      }));
      check(financeLayout.pageWidth <= financeLayout.viewportWidth + 2,
        scenario.id + " Finance page has no horizontal viewport overflow");
      check(financeLayout.keyboardTabStop === 0 && financeLayout.scrollMode === "auto",
        scenario.id + " Finance bookings are keyboard-scrollable");
      if (scenario.width < 640) {
        check(financeLayout.contentWidth > financeLayout.regionWidth,
          scenario.id + " Finance wide table scrolls within its region");
      }
      check(financeLayout.tableWidth >= 640,
        scenario.id + " Finance table keeps readable columns");
      await page.screenshot({ path: join(output, scenario.id + "-finance.png") });

      // Projects: the four Kanban lanes must reflow on compact phones. Only
      // inspect the creation controls and lanes; do not create or move cards.
      stage = "board";
      await page.goto(base + "#/board", { waitUntil: "domcontentloaded" });
      const board = page.locator(".red-projects-board");
      await board.waitFor({ state: "visible" });
      const boardLayout = await board.evaluate((root) => {
        const create = root.querySelector(".red-projects-board-create");
        const input = create?.querySelector("input");
        const add = create?.querySelector("button");
        const columns = [...root.querySelectorAll(".red-projects-board-column")];
        const cards = [...root.querySelectorAll(".red-projects-board-card")];
        const cardActions = cards.flatMap((card) => [...card.querySelectorAll(".red-projects-board-card-actions > button")]);
        const laneBounds = columns.map((lane) => lane.getBoundingClientRect());
        return {
          pageOverflow: document.documentElement.scrollWidth > innerWidth + 2,
          rootWidth: root.getBoundingClientRect().width,
          viewportWidth: innerWidth,
          lanes: columns.length,
          fixtureCard: cards.some((card) => card.textContent?.includes("RED Morph Testkarte")),
          actionCount: cardActions.length,
          cardActionsValid: cardActions.every((action) => {
            const box = action.getBoundingClientRect();
            return box.width >= 44 && box.height >= 44 &&
              Boolean(action.getAttribute("aria-label")?.includes("RED Morph Testkarte"));
          }),
          laneOverflow: laneBounds.some((box) => box.right > innerWidth + 2 || box.left < -2),
          inputHeight: input?.getBoundingClientRect().height ?? 0,
          addHeight: add?.getBoundingClientRect().height ?? 0,
          inputLabel: input?.getAttribute("aria-label"),
        };
      });
      check(!boardLayout.pageOverflow && !boardLayout.laneOverflow &&
        boardLayout.rootWidth <= boardLayout.viewportWidth + 2,
        scenario.id + " Projects board has no horizontal overflow");
      check(boardLayout.lanes === 4, scenario.id + " Projects board keeps all four Kanban lanes");
      check(boardLayout.fixtureCard && boardLayout.actionCount >= 3 && boardLayout.cardActionsValid,
        scenario.id + " Projects seeded card actions are actually rendered and accessible");
      check(boardLayout.inputHeight >= 44 && boardLayout.addHeight >= 44 &&
        boardLayout.inputLabel === "Neues Vorhaben",
        scenario.id + " Projects creation controls meet touch and label requirements");
      await page.screenshot({ path: join(output, scenario.id + "-projects-board.png") });

      // RED Fokus: inspect creation controls in every profile and any existing
      // synthetic To-do controls without ticking items or changing stored data.
      stage = "fokus";
      await page.goto(base + "#/fokus", { waitUntil: "domcontentloaded" });
      const focus = page.locator(".red-focus-view");
      await focus.waitFor({ state: "visible" });
      const focusLayout = await focus.evaluate((root) => {
        const create = root.querySelector(".red-focus-create");
        const input = create?.querySelector("input");
        const add = create?.querySelector("button");
        const completionButtons = [...root.querySelectorAll(".red-focus-complete")];
        const actions = [...root.querySelectorAll(".red-focus-item")].flatMap((item) =>
          [...item.querySelectorAll(".red-focus-complete, .red-focus-open")]);
        return {
          pageOverflow: document.documentElement.scrollWidth > innerWidth + 2,
          inputHeight: input?.getBoundingClientRect().height ?? 0,
          addHeight: add?.getBoundingClientRect().height ?? 0,
          inputLabel: input?.getAttribute("aria-label"),
          fixtureTodoPresent: completionButtons.some((button) => button.getAttribute("aria-label")?.includes("RED Morph Prüfaufgabe")),
          completionCount: completionButtons.length,
          actionCount: actions.length,
          actionsValid: actions.every((action) => {
            const box = action.getBoundingClientRect();
            return box.width >= 44 && box.height >= 44 &&
              Boolean(action.getAttribute("aria-label")?.trim());
          }),
        };
      });
      check(!focusLayout.pageOverflow, scenario.id + " Fokus page has no horizontal overflow");
      check(focusLayout.inputHeight >= 44 && focusLayout.addHeight >= 44 &&
        focusLayout.inputLabel === "Neue Aufgabe",
        scenario.id + " Fokus creation controls meet 44px and label requirements");
      check(focusLayout.fixtureTodoPresent && focusLayout.completionCount >= 1 &&
        focusLayout.actionCount >= 2 && focusLayout.actionsValid,
        scenario.id + " Fokus completion and navigation controls are accessible (seeded)");
      await page.screenshot({ path: join(output, scenario.id + "-fokus.png") });

      // Health: two synthetic measurements make keyboard sorting observable.
      // No personal health information is read, written or uploaded.
      stage = "gesundheit";
      await page.goto(base + "#/gesundheit", { waitUntil: "domcontentloaded" });
      // The two synthetic weight records must have distinguishable, tappable
      // Delete actions. Do not activate either destructive button.
      const weightDeleteActions = page.getByRole("button", { name: /^Gewichtseintrag vom .* kg löschen$/ });
      await weightDeleteActions.first().waitFor({ state: "visible" });
      const healthRecordActions = await weightDeleteActions.evaluateAll((buttons) => ({
        count: buttons.length,
        names: buttons.map((button) => button.getAttribute("aria-label") || ""),
        touchTargetsValid: buttons.every((button) => {
          const box = button.getBoundingClientRect();
          return box.width >= 44 && box.height >= 44;
        }),
      }));
      check(healthRecordActions.count === 2 && new Set(healthRecordActions.names).size === 2 &&
        healthRecordActions.touchTargetsValid,
        scenario.id + " Health weight-record deletion controls are unique and 44px");
      const tableMode = page.locator(".red-health-modes").getByRole("button", { name: /Tabelle/ });
      await tableMode.waitFor({ state: "visible" });
      await tableMode.click();
      const healthTable = page.locator(".red-health-table-scroll");
      await healthTable.waitFor({ state: "visible" });
      const healthLayout = await healthTable.evaluate((root) => {
        const headers = [...root.querySelectorAll("thead th")];
        const buttons = headers.map((th) => th.querySelector("button"));
        return {
          pageOverflow: document.documentElement.scrollWidth > innerWidth + 2,
          keyboardScroll: root.tabIndex === 0 && getComputedStyle(root).overflowX === "auto",
          tableWidth: root.querySelector("table")?.getBoundingClientRect().width ?? 0,
          headerCount: headers.length,
          dateSort: headers[0]?.getAttribute("aria-sort"),
          sortActionsValid: buttons.every((button) => {
            if (!button) return false;
            const rect = button.getBoundingClientRect();
            return rect.width >= 44 && rect.height >= 44;
          }),
        };
      });
      check(!healthLayout.pageOverflow && healthLayout.keyboardScroll &&
        healthLayout.tableWidth >= 640 && healthLayout.headerCount === 6 &&
        healthLayout.dateSort === "descending" && healthLayout.sortActionsValid,
        scenario.id + " Health has six accessible sorting buttons and locally scrollable measurements");
      const weightHeader = healthTable.locator("thead th").nth(1);
      const sortWeight = weightHeader.getByRole("button", { name: /Gewicht/ });
      await sortWeight.click();
      check(await weightHeader.getAttribute("aria-sort") === "ascending",
        scenario.id + " Health announces ascending weight order");
      const firstWeightAscending = await healthTable.locator("tbody tr").first().locator("td").nth(1).textContent();
      check(/\b70\b/.test(firstWeightAscending ?? ""),
        scenario.id + " Health ascending weight order uses the synthetic measurement rows");
      await sortWeight.click();
      check(await weightHeader.getAttribute("aria-sort") === "descending",
        scenario.id + " Health announces descending weight order");
      const firstWeightDescending = await healthTable.locator("tbody tr").first().locator("td").nth(1).textContent();
      check(/\b72\b/.test(firstWeightDescending ?? ""),
        scenario.id + " Health descending weight order uses the synthetic measurement rows");
      await page.screenshot({ path: join(output, scenario.id + "-health-table.png") });

      // Seven-day cockpit on 320px: retain seven accessible 44px date
      // buttons and scroll inside the horizon, not the entire calendar.
      stage = "kalender";
      await page.goto(base + "#/kalender", { waitUntil: "domcontentloaded" });
      const horizon = page.locator(".redion-calendar .calendar-horizon");
      await horizon.waitFor({ state: "visible" });
      const horizonLayout = await horizon.evaluate((root) => {
        const days = [...root.querySelectorAll(":scope > button")];
        return {
          role: root.getAttribute("role"),
          tabStop: root.tabIndex,
          regionWidth: root.clientWidth,
          contentWidth: root.scrollWidth,
          scrollMode: getComputedStyle(root).overflowX,
          pageWidth: document.documentElement.scrollWidth,
          viewportWidth: innerWidth,
          dates: days.map((day) => ({
            role: day.getAttribute("role"),
            name: day.getAttribute("aria-label") || "",
            width: day.getBoundingClientRect().width,
          })),
        };
      });
      check(horizonLayout.pageWidth <= horizonLayout.viewportWidth + 2,
        scenario.id + " Calendar cockpit has no horizontal viewport overflow");
      check(horizonLayout.role === "group" && horizonLayout.tabStop === 0 &&
        horizonLayout.dates.length === 7,
        scenario.id + " Calendar horizon is a keyboard-focusable seven-day group");
      check(horizonLayout.dates.every((day) =>
        day.role === null && day.name.includes("Termin") && day.width >= 44),
        scenario.id + " Calendar dates retain native 44px buttons and spoken labels");
      if (scenario.width <= 500) {
        check(horizonLayout.scrollMode === "auto",
          scenario.id + " Calendar seven-day horizon is locally scrollable");
        if (horizonLayout.regionWidth < 336) {
          check(horizonLayout.contentWidth > horizonLayout.regionWidth,
            scenario.id + " Calendar day columns scroll instead of shrinking");
        }
      }
      await page.screenshot({ path: join(output, scenario.id + "-calendar-horizon.png") });

      if (scenario.dialogs) {
        // Read-only UI flow; do not submit forms or upload files.
        const newEvent = page.locator(".calendar-toolbar .calendar-primary-action");
        await newEvent.waitFor({ state: "visible" });
        await newEvent.click();
        await checkPortal(page, ".calendar-modal-backdrop.red-themed-portal", ".calendar-event-dialog[role='dialog']", scenario);
        await page.screenshot({ path: join(output, scenario.id + "-calendar.png") });
        await page.getByRole("button", { name: "Dialog schließen" }).click();
        await page.locator(".calendar-modal-backdrop.red-themed-portal").waitFor({ state: "detached" });

        stage = "documents";
        await page.goto(base + "#/documents", { waitUntil: "domcontentloaded" });
        const addFiles = page.locator(".red-documents-primary").first();
        await addFiles.waitFor({ state: "visible" });
        await addFiles.click();
        await checkPortal(page, ".red-document-portals.red-themed-portal", ".red-document-portals .red-bottom-sheet[role='dialog']", scenario);
        await page.getByRole("dialog", { name: "Dateien hinzufügen" }).waitFor({ state: "visible" });
        await page.screenshot({ path: join(output, scenario.id + "-documents.png") });
        await page.getByRole("button", { name: "Dateien hinzufügen schließen" }).click();
        await page.getByRole("dialog", { name: "Dateien hinzufügen" }).waitFor({ state: "detached" });
      }
      // Documents: audit the real primary CTA and keyboard focus in all
      // viewports, without opening an upload picker or writing user files.
      stage = "documents-overview";
      await page.goto(base + "#/documents", { waitUntil: "domcontentloaded" });
      await checkModulePrimaryAction(page, ".red-documents-calm .red-documents-primary",
        scenario.id + " Documents / Dateien hinzufügen");
      const documentSearch = page.locator(".red-documents-calm .red-documents-search input");
      await documentSearch.waitFor({ state: "visible" });
      await documentSearch.focus();
      const focusStyle = await documentSearch.evaluate((element) => {
        const style = getComputedStyle(element);
        const rect = element.getBoundingClientRect();
        return {
          outlineStyle: style.outlineStyle,
          outlineWidth: Number.parseFloat(style.outlineWidth),
          height: rect.height,
          active: document.activeElement === element,
        };
      });
      check(focusStyle.active && focusStyle.height >= 44 &&
        focusStyle.outlineStyle !== "none" && focusStyle.outlineWidth >= 2,
        scenario.id + " Documents search input has visible keyboard focus");
      await page.screenshot({ path: join(output, scenario.id + "-documents-library.png") });

      // PDF tools: the test fixture has no Stirling endpoint configured.
      // Never select a real file or trigger the sidecar network operation.
      stage = "pdftools";
      await page.goto(base + "#/pdftools", { waitUntil: "domcontentloaded" });
      const pdfPanel = page.locator(".red-pdf-tools");
      await pdfPanel.waitFor({ state: "visible" });
      const pdfState = await pdfPanel.evaluate((root) => {
        const status = root.querySelector('[role="status"]');
        const sidecarsLink = root.querySelector(".red-pdf-tools-unavailable button");
        const linkBounds = sidecarsLink?.getBoundingClientRect();
        return {
          pageOverflow: document.documentElement.scrollWidth > innerWidth + 2,
          statusText: status?.textContent || "",
          linkText: sidecarsLink?.textContent || "",
          linkHeight: linkBounds?.height ?? 0,
          privacyText: root.querySelector(".red-pdf-tools-privacy")?.textContent || "",
          activeForm: Boolean(root.querySelector(".red-pdf-tools-form")),
        };
      });
      check(!pdfState.pageOverflow && !pdfState.activeForm &&
        pdfState.statusText.includes("Stirling-PDF ist nicht verbunden") &&
        pdfState.linkText.includes("RED Sidecars") && pdfState.linkHeight >= 44,
        scenario.id + " PDF tools respect disconnected sidecar state and accessible setup target");
      check(pdfState.privacyText.includes("konfigurierten Stirling-PDF-Dienst") &&
        pdfState.privacyText.includes("externen Servern"),
        scenario.id + " PDF tools clearly disclose the configured processing destination");
      await page.screenshot({ path: join(output, scenario.id + "-pdf-tools.png") });

      // Datenschutz: inspect the real consent controls and data-flow copy in
      // four viewport profiles. No switch is toggled and no data is exported.
      stage = "datenschutz";
      await page.goto(base + "#/datenschutz", { waitUntil: "domcontentloaded" });
      const privacyPage = page.locator(".red-privacy");
      await privacyPage.waitFor({ state: "visible" });
      const privacyState = await privacyPage.evaluate((root) => {
        const switches = [...root.querySelectorAll('.red-privacy-consent-row [role="switch"]')];
        const regions = [...root.querySelectorAll('.red-privacy-panel[aria-labelledby]')];
        return {
          pageOverflow: document.documentElement.scrollWidth > innerWidth + 2,
          switchCount: switches.length,
          switchTargetsValid: switches.every((button) => {
            const bounds = button.getBoundingClientRect();
            return bounds.width >= 44 && bounds.height >= 44 &&
              Boolean(button.getAttribute("aria-label")?.trim()) &&
              ["true", "false"].includes(button.getAttribute("aria-checked") || "");
          }),
          regionCount: regions.length,
          flows: root.querySelectorAll(".red-privacy-dataflows li").length,
          copy: root.textContent || "",
        };
      });
      check(!privacyState.pageOverflow && privacyState.regionCount === 4 &&
        privacyState.switchCount === 4 && privacyState.switchTargetsValid,
        scenario.id + " Privacy consent controls are labelled 44px switches without viewport overflow");
      check(privacyState.flows === 4 &&
        privacyState.copy.includes("PDF- und andere Sidecars") &&
        privacyState.copy.includes("Cloud-KI") &&
        privacyState.copy.includes("Komplett-Backup (JSON)") &&
        privacyState.copy.includes("standardmässig an"),
        scenario.id + " Privacy copy discloses separate data paths and legacy-on consent");
      await page.screenshot({ path: join(output, scenario.id + "-privacy.png") });

      // Backup/restore: check the real data-control form without downloading,
      // importing, replacing, or changing the current browser database.
      stage = "datenkontrolle";
      const dataControl = privacyPage.locator(".red-data-control");
      await dataControl.waitFor({ state: "visible" });
      const backupControls = await dataControl.evaluate((root) => {
        const exportButton = root.querySelector('button[aria-label="Vollständiges Backup exportieren"]');
        const fileButton = [...root.querySelectorAll("button")].find((button) =>
          button.textContent?.includes("Datei wählen"));
        const input = root.querySelector('textarea[aria-label="Import-JSON"]');
        const bounds = [exportButton, fileButton].map((element) => element?.getBoundingClientRect());
        const area = input?.getBoundingClientRect();
        return {
          exportAndFileTargets: bounds.every((rect) =>
            Boolean(rect && rect.width >= 44 && rect.height >= 44)),
          textareaFits: Boolean(area && area.width > 0 && area.right <= innerWidth + 2 &&
            area.height >= 90),
          initialApplyVisible: [...root.querySelectorAll("button")].some((button) =>
            button.textContent?.trim() === "Anwenden"),
          fullExportLocked: exportButton?.disabled === true,
          warningVisible: (root.querySelector("#red-data-control-export-warning")?.textContent || "")
            .includes("API-Schlüssel") &&
            (root.querySelector("#red-data-control-export-warning")?.textContent || "")
            .includes("Sync-Zugangsdaten"),
        };
      });
      check(backupControls.exportAndFileTargets && backupControls.textareaFits &&
        !backupControls.initialApplyVisible && backupControls.fullExportLocked &&
        backupControls.warningVisible,
        scenario.id + " Backup form has 44px targets, protected export and no premature apply");
      // Exercise the opt-in without triggering a download or exposing backup data.
      const exportCheckbox = dataControl.locator(".red-data-control-export-confirm input[type='checkbox']");
      const exportAction = dataControl.getByRole("button", { name: "Vollständiges Backup exportieren" });
      check(!(await exportCheckbox.isChecked()) && (await exportAction.isDisabled()),
        scenario.id + " Sensitive full backup starts disabled");
      await exportCheckbox.check();
      check(await exportAction.isEnabled(),
        scenario.id + " Sensitive full backup requires explicit acknowledgement");
      await exportCheckbox.uncheck();
      check(await exportAction.isDisabled(),
        scenario.id + " Revoked backup acknowledgement disables export again");
      const importTextArea = dataControl.getByRole("textbox", { name: "Import-JSON" });
      const checkBackup = dataControl.getByRole("button", { name: "Backup prüfen" });
      check(await checkBackup.isDisabled(),
        scenario.id + " Backup verification requires content");
      await importTextArea.fill('{"invalid":true}');
      await checkBackup.click();
      await dataControl.getByRole("alert").waitFor({ state: "visible" });
      check(await dataControl.getByRole("button", { name: "Anwenden" }).count() === 0,
        scenario.id + " Invalid backup never exposes apply action");
      await page.screenshot({ path: join(output, scenario.id + "-data-control.png") });

      assert.deepEqual(errors, [], scenario.id + " had unexpected page errors");
      profileResults.push({ profile: scenario.id, status: "passed" });
      console.log("OK: " + scenario.id);
    } catch (error) {
      // Do not abandon the other viewports when one assertion fails. Preserve
      // the original error even if a screenshot itself cannot be captured.
      const message = error instanceof Error ? error.message : String(error);
      let screenshot = null;
      let screenshotError = null;
      try {
        if (page && !page.isClosed()) {
          screenshot = scenario.id + "-failure.png";
          await page.screenshot({
            path: join(output, screenshot), fullPage: true, timeout: 5000,
            animations: "disabled",
          });
        }
      } catch (captureError) {
        screenshot = null;
        screenshotError = captureError instanceof Error ? captureError.message : String(captureError);
      }
      profileResults.push({
        profile: scenario.id, status: "failed", stage, message, screenshot,
        ...(screenshotError ? { screenshotError } : {}),
        ...(errors.length ? { pageErrors: errors } : {}),
      });
      console.error("FAIL: " + scenario.id + " (" + stage + "): " + message);
    } finally {
      await closeProfileContext(context, scenario, profileResults);
    }
  }
} finally {
  try {
    await browser?.close();
  } catch (error) {
    browserCleanupError = error instanceof Error ? error.message : String(error);
  } finally {
    server.close();
  }
}
writeFileSync(join(output, "report.json"), JSON.stringify({
  profiles: profileResults,
  ...(browserCleanupError ? { browserCleanupError } : {}),
}, null, 2) + "\n");
const failures = profileResults.filter((result) => result.status === "failed");
if (failures.length > 0 || browserCleanupError) {
  throw new Error(
    "RED MORPH BROWSER: " + failures.length + "/" + variants.length +
    " device profiles failed" + (browserCleanupError ? " (browser cleanup also failed)" : "") +
    ". Diagnostics: " + join(output, "report.json")
  );
}
console.log("RED MORPH BROWSER: " + variants.length +
  " device profiles passed. Screenshots and report: " + output);
