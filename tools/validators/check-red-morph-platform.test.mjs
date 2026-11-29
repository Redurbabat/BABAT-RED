import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const root = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const shell = read("app/src/app/RedOsShell.tsx");
const css = read("app/src/app/shell/red-morph-platform.css");
const native = read("tools/ios-webview-app/MeineApp/App/RootView.swift");
const webView = read("tools/ios-webview-app/MeineApp/WebView/WebsiteWebView.swift");
const launch = JSON.parse(read("tools/ios-webview-app/MeineApp/Resources/Assets.xcassets/LaunchBackground.colorset/Contents.json"));

test("RED Morph stays a scoped adapter over the existing shell and registries", () => {
  assert.match(shell, /import "\.\/shell\/red-morph-platform\.css";/);
  assert.match(shell, /data-shell-version="2"\s+data-red-design="morph"/);
  assert.match(css, /\.red-os-shell\[data-shell-version="2"\]\[data-red-design="morph"\]/);
  assert.match(shell, /<RedionMobileDock/);
  assert.match(shell, /<RedDesktopDomainNavigation/);
  assert.match(shell, /<RedMobileDomainNavigation/);
  assert.match(shell, /<RedAppBibliothek/);
});

test("The adapter has readable light and dark themes, not a permanently purple accent", () => {
  assert.match(css, /--red-brand:\s*#ef2d36;/);
  assert.match(css, /\[data-theme-mode="hell"\]/);
  assert.match(css, /@media \(prefers-color-scheme: light\)/);
  assert.match(css, /\[data-theme-mode="auto"\]/);
  assert.match(css, /--red-brand-ink:\s*#a21e29;/);
  assert.match(css, /--red-text-secondary:\s*#4e5863;/);
});

test("Desktop, tablet and mobile remain adaptive without rerouting product domains", () => {
  assert.match(css, /@media \(min-width: 841px\)/);
  assert.match(css, /@media \(min-width: 841px\) and \(max-width: 1100px\)/);
  assert.match(css, /@media \(max-width: 840px\)/);
  assert.match(css, /grid-template-columns:\s*56px minmax\(0, 1fr\)/);
  assert.match(css, /safe-area-inset-top/);
  assert.match(css, /safe-area-inset-bottom/);
  assert.match(css, /\.redion-mobile-dock \.ui-touch-tabbar-material-fill/);
});

test("Effects are bounded and honour reduced motion, transparency and power", () => {
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /@media \(prefers-reduced-transparency: reduce\)/);
  assert.match(css, /html\[data-red-low-power="true"\]/);
  assert.doesNotMatch(css, /transition:\s*all\b|animation:[^;]*infinite/i);
  assert.match(native, /@Environment\(\\\.accessibilityReduceMotion\)/);
  assert.match(native, /scaleEffect\(reduceMotion \? 1/);
  assert.match(native, /\.safeAreaInset\(edge: \.bottom, spacing: 0\)/);
});

test("Native launch screen, WebView and SwiftUI toolbar share the same dark substrate", () => {
  const colors = launch.colors[0].color.components;
  assert.deepEqual([colors.red, colors.green, colors.blue], ["0.051", "0.063", "0.078"]);
  assert.match(native, /Color\(red: 0\.051, green: 0\.063, blue: 0\.078\)/);
  assert.match(webView, /red: 0\.051,\s+green: 0\.063,\s+blue: 0\.078,/);
  assert.match(native, /Button\s*\{\s*UISelectionFeedbackGenerator\(\)\.selectionChanged\(\)\s*showCleanStudio = true\s*\}/);
  assert.match(native, /Button\s*\{\s*UISelectionFeedbackGenerator\(\)\.selectionChanged\(\)\s*showAppleHealth = true\s*\}/);
  assert.match(native, /\.buttonStyle\(RedNativeToolButtonStyle\(\)\)/);
});

/* Check actual palette values, not just the presence of light/dark selectors.
 * WCAG AA requires a >= 4.5:1 ratio for ordinary text. */
function paletteBlock(selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = css.match(new RegExp(escaped + "\\s*\\{([^}]*)\\}"));
  assert.ok(match, "Missing palette: " + selector);
  return match[1];
}

function paletteColor(block, token) {
  const match = block.match(new RegExp("--" + token + ":\\s*(#[0-9a-fA-F]{6})\\s*;"));
  assert.ok(match, "Missing literal token: --" + token);
  return match[1];
}

function luminance(hex) {
  const channels = hex.slice(1).match(/.{2}/g).map((part) => parseInt(part, 16) / 255);
  const [r, g, b] = channels.map((value) =>
    value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(left, right) {
  const [high, low] = [luminance(left), luminance(right)].sort((a, b) => b - a);
  return (high + 0.05) / (low + 0.05);
}

test("RED Morph main text, secondary text and brand ink pass AA contrast in both themes", () => {
  const themes = [
    ["dunkel", paletteBlock('.red-os-shell[data-shell-version="2"][data-red-design="morph"]')],
    ["hell", paletteBlock('.red-os-shell[data-red-design="morph"][data-theme-mode="hell"]')],
  ];
  for (const [theme, body] of themes) {
    const surface = paletteColor(body, "red-bg-2");
    for (const inkToken of ["red-text", "red-text-secondary", "red-brand-ink"]) {
      const ink = paletteColor(body, inkToken);
      assert.ok(contrastRatio(ink, surface) >= 4.5, theme + ": " + inkToken + " falls below WCAG AA");
    }
  }
});

test("Kalender und Dokumente behalten RED Morph auch in body-Portalen", () => {
  const calendar = read("app/src/apps/projects/kalender/components/EventForm.tsx");
  const documents = read("app/src/apps/documents/dokumente/components/DokumenteView.tsx");
  assert.match(calendar, /className="calendar-modal-backdrop red-themed-portal"\s+data-red-design="morph"\s+data-theme-mode=/);
  assert.match(documents, /className="red-document-portals red-themed-portal" data-red-design="morph" data-theme-mode=/);
  assert.match(documents, /className="red-document-preview red-themed-portal" data-red-design="morph" data-theme-mode=/);
  assert.match(css, /\.red-document-preview\.red-themed-portal\[data-red-design="morph"\]/);
});

test("Body-Portale erhalten eigene, kontrastreiche Dunkel-, Hell- und System-Paletten", () => {
  const blocks = [
    ["dunkel", paletteBlock('.red-themed-portal[data-red-design="morph"]')],
    ["hell", paletteBlock('.red-themed-portal[data-red-design="morph"][data-theme-mode="hell"]')],
    ["auto-light", paletteBlock('.red-themed-portal[data-red-design="morph"][data-theme-mode="auto"]')],
  ];
  for (const [theme, body] of blocks) {
    const surface = paletteColor(body, "red-bg-2");
    for (const token of ["red-text", "red-text-secondary", "red-brand-ink"]) {
      const ink = paletteColor(body, token);
      assert.ok(contrastRatio(ink, surface) >= 4.5, `${theme}: ${token} falls below WCAG AA`);
    }
  }
  assert.match(css, /@media \(prefers-color-scheme: light\)/);
});

test("Browser gate waits for rendered portal dialogs, not zero-height portal hosts", () => {
  const browser = read("tools/e2e/red-morph-browser.mjs");
  assert.match(browser, /element\.waitFor\(\{ state: "attached" \}\)/);
  assert.match(browser, /page\.locator\(visibleDialogSelector\)\.waitFor\(\{ state: "visible" \}\)/);
  assert.doesNotMatch(browser, /element\.waitFor\(\{ state: "visible" \}\)/);
  assert.match(browser, /"\.red-document-portals \.red-bottom-sheet\[role='dialog'\]"/);
  assert.match(browser, /"\.calendar-event-dialog\[role='dialog'\]"/);
});

test("Brand buttons and hover states satisfy WCAG AA in shell and body portals", () => {
  const modes = [
    ["shell-dark", paletteBlock('.red-os-shell[data-shell-version="2"][data-red-design="morph"]')],
    ["shell-light", paletteBlock('.red-os-shell[data-red-design="morph"][data-theme-mode="hell"]')],
    ["shell-auto-light", paletteBlock('.red-os-shell[data-red-design="morph"][data-theme-mode="auto"]')],
    ["portal-dark", paletteBlock('.red-themed-portal[data-red-design="morph"]')],
    ["portal-light", paletteBlock('.red-themed-portal[data-red-design="morph"][data-theme-mode="hell"]')],
    ["portal-auto-light", paletteBlock('.red-themed-portal[data-red-design="morph"][data-theme-mode="auto"]')],
  ];
  for (const [mode, body] of modes) {
    const foreground = paletteColor(body, "red-on-brand");
    for (const token of ["red-brand", "red-brand-hover"]) {
      const background = paletteColor(body, token);
      assert.ok(contrastRatio(foreground, background) >= 4.5,
        `${mode} ${token}: label fails WCAG AA (${contrastRatio(foreground, background).toFixed(2)}:1)`);
    }
  }
  assert.match(css, /\.red-os-shell\[data-red-design="morph"\] \.red-brand-mark\s*\{[^}]*color:var\(--red-on-brand\)/);
  assert.doesNotMatch(css, /--red-brand-hover:\s*#7550ff/);
});

test("Chromium gate checks resolved CTA foreground and hover contrast", () => {
  const browser = read("tools/e2e/red-morph-browser.mjs");
  assert.match(browser, /style\.getPropertyValue\("--red-brand-hover"\)/);
  assert.match(browser, /style\.getPropertyValue\("--red-on-brand"\)/);
  assert.match(browser, /function checkBrandContrast\(tokens, label\)/);
  assert.match(browser, /checkBrandContrast\(shell, scenario\.id \+ " shell"\)/);
  assert.match(browser, /checkBrandContrast\(tokens, scenario\.id \+ " " \+ rootSelector\)/);
});

test("Home actions use AA-safe brand ink and 44px touch targets", () => {
  const home = read("app/src/apps/home/home/components/RedHome2031.css");
  const rule = (selector) => {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = home.match(new RegExp(escaped + "\\s*\\{([^}]*)\\}"));
    assert.ok(match, "Missing Home selector: " + selector);
    return match[1];
  };
  assert.match(rule(".red-home-insight > button"), /color:\s*var\(--red-on-brand,\s*#fff\)/);
  for (const selector of [".red-home-header > button", ".red-home-insight > button",
    ".red-home-inline", ".red-home-editor button"]) {
    assert.match(rule(selector), /min-height:\s*var\(--red-touch,\s*44px\)/,
      selector + " needs at least 44px touch height");
  }
  assert.match(rule(".red-home-header > div"), /min-width:\s*0/);
  assert.match(rule(".red-home-header h1"), /overflow-wrap:\s*anywhere/);
  assert.match(home, /@media \(max-width: 420px\)\s*\{\s*\.red-home-header\s*\{\s*flex-wrap:\s*wrap;/);
});

test("Learning and Knowledge primary actions use theme-safe brand ink", () => {
  const learning = read("app/src/apps/learning/overview/LearningOsOverview.css");
  const knowledge = read("app/src/apps/brain/wissen/components/WissenView.css");
  const notes = read("app/src/apps/brain/wissen/components/WissenView.tsx");

  assert.match(learning, /\.red-learning-calm \.red-learning-start\s*\{[^}]*background:\s*var\(--red-brand\);\s*color:\s*var\(--red-on-brand\)/);
  assert.match(knowledge, /\.red-notes-controls \.red-notes-create\s*\{[^}]*background:\s*var\(--red-brand\);\s*color:\s*var\(--red-on-brand\)/);
  const coloredNotesActions = notes.match(/background: "var\(--accent-c\)", color: "var\(--red-on-brand\)"/g) ?? [];
  assert.equal(coloredNotesActions.length, 2, "Template and active edit actions must be readable");
  assert.doesNotMatch(notes, /background: "var\(--accent-c\)", color: "#fff"/);
  // The separate fixed #8f2d38 empty-state CTA already has sufficient
  // white contrast and must not be conflated with dynamic brand red.
  assert.ok(contrastRatio("#ffffff", "#8f2d38") >= 4.5);
  assert.match(learning, /\.red-learning-next > div\s*\{\s*min-width:\s*0/);
  assert.match(learning, /\.red-learning-next h2\s*\{[^}]*overflow-wrap:\s*anywhere/);
});

test("Chromium device matrix audits actual Learning and Knowledge CTAs", () => {
  const browser = read("tools/e2e/red-morph-browser.mjs");
  assert.match(browser, /async function checkModulePrimaryAction\(page, selector, name\)/);
  assert.match(browser, /contrastRatio\(rgbToHex\(paint\.color\), rgbToHex\(paint\.background\)\)/);
  assert.match(browser, /check\(paint\.height >= 44/);
  assert.match(browser, /page\.goto\(base \+ "#\/learning"/);
  assert.match(browser, /page\.goto\(base \+ "#\/wissen"/);
  assert.match(browser, /"\.red-learning-calm \.red-learning-start"/);
  assert.match(browser, /"\.red-notes-controls \.red-notes-create"/);
});

test("Finance booking table stays keyboard-scrollable within the viewport", () => {
  const finance = read("app/src/apps/finance/finanzen/components/FinanzUebersicht.tsx");
  const styles = read("app/src/apps/finance/finanzen/components/FinanzUebersicht.css");
  const browser = read("tools/e2e/red-morph-browser.mjs");
  assert.match(finance, /import "\.\/FinanzUebersicht\.css"/);
  assert.match(finance, /className="red-finance-booking-scroll" role="region" aria-label="[^"]+" tabIndex=\{0\}/);
  assert.match(finance, /<div className="red-finance-booking-scroll"[^>]*>\s*<table>/);
  assert.equal((finance.match(/className="red-finance-overview-panel"/g) ?? []).length, 2);
  assert.doesNotMatch(finance, /#e5e4e7/);
  assert.match(styles, /\.red-finance-overview-panel\s*\{[^}]*border:\s*1px solid var\(--red-border\)/);
  assert.match(styles, /\.red-finance-booking-scroll\s*\{[^}]*overflow-x:\s*auto/);
  assert.match(styles, /\.red-finance-booking-scroll:focus-visible\s*\{[^}]*outline:\s*var\(--red-focus-ring\)/);
  assert.match(styles, /\.red-finance-booking-scroll > table\s*\{[^}]*min-width:\s*640px/);
  assert.match(styles, /\.red-finance-booking-scroll td button\s*\{[^}]*min-width:\s*44px;[^}]*min-height:\s*44px/);
  assert.match(browser, /page\.goto\(base \+ "#\/finanzen"/);
  assert.match(browser, /Finance page has no horizontal viewport overflow/);
  assert.match(browser, /Finance bookings are keyboard-scrollable/);
});

test("Projects Kanban stays responsive with 44px actions and descriptive labels", () => {
  const board = read("app/src/apps/projects/board/RedBoard.tsx");
  const css = read("app/src/apps/projects/board/RedBoard.css");
  const browser = read("tools/e2e/red-morph-browser.mjs");
  assert.match(board, /import "\.\/RedBoard\.css"/);
  assert.match(board, /className="red-projects-board-columns"/);
  assert.match(board, /className="red-projects-board-card" data-status=\{sp\}/);
  assert.match(board, /aria-label=\{`Karte „\$\{k\.titel\}“ zurück verschieben`\}/);
  assert.match(board, /aria-label=\{`Karte „\$\{k\.titel\}“ weiter verschieben`\}/);
  assert.match(board, /aria-label=\{`Notiz zu „\$\{k\.titel\}“ bearbeiten`\}/);
  assert.match(board, /aria-label=\{`Karte „\$\{k\.titel\}“ löschen`\}/);
  assert.doesNotMatch(board, /fontSize:\s*10,\s*padding:\s*"2px 6px"/);
  assert.doesNotMatch(board, /opacity:\s*sp === "fertig"/);
  assert.match(css, /grid-template-columns:\s*repeat\(auto-fit, minmax\(min\(220px, 100%\), 1fr\)\)/);
  assert.match(css, /\.red-projects-board-card\s*\{[^}]*border:\s*1px solid var\(--red-border\)/);
  assert.match(css, /\.red-projects-board-card-actions > button\s*\{[^}]*background:\s*var\(--red-bg-3\)/);
  assert.match(css, /\.red-main-content \.red-projects-board-card-actions > button\s*\{[^}]*min-width:\s*44px !important;[^}]*min-height:\s*44px !important/);
  assert.match(css, /\.red-main-content \.red-projects-board-create > :is\(button, input\)\s*\{[^}]*min-height:\s*44px !important/);
  assert.match(css, /:focus-visible\s*\{\s*outline:\s*var\(--red-focus-ring\)/);
  assert.match(browser, /page\.goto\(base \+ "#\/board"/);
  assert.match(browser, /Projects board keeps all four Kanban lanes/);
  assert.match(browser, /Projects creation controls meet touch and label requirements/);
});

test("Fokus task controls have 44px targets and item-specific screenreader labels", () => {
  const focus = read("app/src/apps/projects/fokus/RedFokus.tsx");
  const styles = read("app/src/apps/projects/fokus/RedFokus.css");
  const browser = read("tools/e2e/red-morph-browser.mjs");
  assert.match(focus, /import "\.\/RedFokus\.css"/);
  assert.match(focus, /className="red-focus-view"/);
  assert.match(focus, /className="wow-card red-focus-create"/);
  assert.match(focus, /className="red-focus-complete"/);
  assert.match(focus, /aria-label=\{`Aufgabe „\$\{p\.text\}“ als erledigt markieren`\}/);
  assert.match(focus, /aria-label=\{`„\$\{p\.text\}“ öffnen`\}/);
  assert.match(focus, /update\(toggleTodo\(p\.id\.slice\(5\)\)\)/);
  assert.match(focus, /onNavigate\(p\.tab\)/);
  assert.doesNotMatch(focus, /width:\s*22,\s*height:\s*22/);
  assert.match(styles, /\.red-focus-complete\s*\{[^}]*width:\s*44px;[^}]*height:\s*44px/);
  assert.match(styles, /\.red-main-content :is\([\s\S]*?\.red-focus-complete,[\s\S]*?\)\s*\{[^}]*min-width:\s*44px !important;[^}]*min-height:\s*44px !important/);
  assert.match(styles, /\.red-focus-create\s*\{[^}]*flex-wrap:\s*wrap/);
  assert.match(styles, /\.red-focus-item-copy\s*\{[^}]*overflow-wrap:\s*anywhere/);
  assert.match(styles, /\.red-focus-view :is\(button, input\):focus-visible\s*\{[^}]*outline:\s*var\(--red-focus-ring\)/);
  assert.match(browser, /page\.goto\(base \+ "#\/fokus"/);
  assert.match(browser, /Fokus completion and navigation controls are accessible/);
});

test("Calendar seven-day cockpit scrolls locally with native labelled buttons", () => {
  const calendar = read("app/src/apps/projects/kalender/components/CalendarOverview.tsx");
  const premium = read("app/src/apps/projects/kalender/components/CalendarPremium.css");
  const legacy = read("app/src/apps/projects/kalender/components/CalendarApp.css");
  const browser = read("tools/e2e/red-morph-browser.mjs");
  assert.match(legacy, /grid-template-columns:\s*repeat\(7, minmax\(44px, 1fr\)\)/);
  assert.match(premium, /@media\(max-width:500px\)\s*\{\s*\.redion-calendar \.calendar-horizon\s*\{/);
  assert.match(premium, /\.redion-calendar \.calendar-horizon\s*\{[^}]*max-width:100%;[^}]*grid-template-columns:repeat\(7,minmax\(44px,1fr\)\);[^}]*overflow-x:auto;/);
  assert.match(premium, /\.redion-calendar \.calendar-horizon > button\s*\{\s*min-width:44px;/);
  assert.match(calendar, /className="calendar-horizon" role="group" aria-label="[^"]+" tabIndex=\{0\}/);
  assert.match(calendar, /<motion\.button\s+key=\{date\}\s+type="button"/);
  assert.match(calendar, /aria-label=\{\x60\$\{new Date\(/);
  assert.match(calendar, /count === 1 \? "Termin" : "Termine"/);
  assert.doesNotMatch(calendar, /role="listitem"/);
  assert.match(browser, /page\.goto\(base \+ "#\/kalender"/);
  assert.match(browser, /Calendar cockpit has no horizontal viewport overflow/);
  assert.match(browser, /Calendar day columns scroll instead of shrinking/);
  assert.match(browser, /Calendar dates retain native 44px buttons and spoken labels/);
});

test("Cloudflare Pages build gates RED Morph Node contracts before packaging", () => {
  const packageJson = JSON.parse(read("package.json"));
  const command = packageJson.scripts["build:cloudflare"];
  assert.match(command, /^npm run test:red-morph-platform && node --check tools\/e2e\/red-morph-browser\.mjs && /);
  assert.match(command, /&& node tools\/ensure-app-deps\.mjs && npm run build --prefix app && node tools\/build-cloudflare\.mjs$/);
  assert.equal(packageJson.scripts.build, "npm run build:cloudflare");
  assert.equal(packageJson.scripts["test:red-morph-platform"],
    "node --test tools/validators/check-red-morph-platform.test.mjs tools/e2e/redesign-browser-helpers.test.mjs");
});

test("Browser Board and Fokus checks cannot pass with empty fixture data", () => {
  const helpers = read("tools/e2e/redesign-browser-helpers.mjs");
  const browser = read("tools/e2e/red-morph-browser.mjs");
  assert.match(helpers, /setzeAuditSpeicher\(page, \{ mode = "dunkel", appRoute = null, morphFixtures = false \}/);
  assert.match(helpers, /if \(seedMorph\)\s*\{/);
  assert.match(helpers, /id: "red-morph-audit-todo", text: "RED Morph Prüfaufgabe"/);
  assert.match(helpers, /id: "red-morph-audit-card", titel: "RED Morph Testkarte"/);
  assert.match(helpers, /seedMorph: morphFixtures/);
  assert.match(browser, /setzeAuditSpeicher\(page, \{ mode: scenario\.mode, morphFixtures: true \}\)/);
  assert.match(browser, /fixtureCard: cards\.some\(/);
  assert.match(browser, /boardLayout\.fixtureCard && boardLayout\.actionCount >= 3 && boardLayout\.cardActionsValid/);
  assert.match(browser, /fixtureTodoPresent: completionButtons\.some\(/);
  assert.match(browser, /focusLayout\.fixtureTodoPresent && focusLayout\.completionCount >= 1 &&/);
  assert.match(browser, /focusLayout\.actionCount >= 2 && focusLayout\.actionsValid/);
});

test("WCAG browser color parser rejects alpha instead of treating it as opaque", () => {
  const browser = read("tools/e2e/red-morph-browser.mjs");
  const start = browser.indexOf("  const rgbToHex = (css) => {");
  const end = browser.indexOf("\n  const ratio = contrastRatio(", start);
  assert.ok(start > 0 && end > start, "Expected CTA RGB parser before contrast check");
  const parser = new Function("assert", "name",
    browser.slice(start, end) + "\nreturn rgbToHex;")(assert, "WCAG parser");
  assert.equal(parser("rgb(239, 45, 54)"), "#ef2d36");
  assert.equal(parser("rgb(239 45 54)"), "#ef2d36");
  assert.equal(parser("rgba(239, 45, 54, 1)"), "#ef2d36");
  assert.equal(parser("rgba(239, 45, 54, 0.9999)"), "#ef2d36");
  assert.throws(() => parser("rgba(239, 45, 54, 0.2)"), /translucent/);
  assert.throws(() => parser("rgba(239, 45, 54, 0)"), /translucent/);
  assert.throws(() => parser("rgb(239 45 54 \/ 0.3)"), /translucent/);
  assert.throws(() => parser("rgba(300, 45, 54, 1)"), /outside 0\.\.\.255/);
  assert.throws(() => parser("transparent"), /expected an sRGB/);
});

test("Chromium mobile matrix exercises the second Dock and restores keyboard focus", () => {
  const browser = read("tools/e2e/red-morph-browser.mjs");
  const dock = read("app/src/app/shell/RedionMobileDock.tsx");
  const model = read("app/src/app/shell/quietAreas.ts");
  assert.match(browser, /await dock\.first\(\)\.press\("ArrowUp"\)/);
  assert.match(browser, /\.redion-dock-shelf\[role='menu'\]/);
  assert.match(browser, /\[role="menuitem"\]\[data-redion-target\]/);
  assert.match(browser, /shelfState\.targets === 5/);
  assert.match(browser, /box\.width >= 44 && box\.height >= 44/);
  assert.match(browser, /await page\.keyboard\.press\("Escape"\)/);
  assert.match(browser, /shelf\.waitFor\(\{ state: "detached" \}\)/);
  assert.match(browser, /second dock Escape restores origin focus/);
  assert.match(dock, /event\.key !== "ArrowUp"/);
  assert.match(dock, /if \(event\.key === "Escape" && shelfAreaRef\.current\)/);
  assert.match(dock, /role="menuitem" data-redion-target=\{entry\.tab\}/);
  assert.match(model, /id: "heute"[\s\S]*?entries: \[/);
});

test("Chromium gate preserves per-profile failures, screenshots and machine-readable results", () => {
  const browser = read("tools/e2e/red-morph-browser.mjs");
  assert.match(browser, /const profileResults = \[\];/);
  assert.match(browser, /for \(const scenario of variants\)/);
  assert.match(browser, /profileResults\.push\(\{ profile: scenario\.id, status: "passed" \}\)/);
  assert.match(browser, /catch \(error\) \{[\s\S]*?scenario\.id \+ "-failure\.png"/);
  assert.match(browser, /fullPage: true, timeout: 5000/);
  assert.match(browser, /screenshotError = captureError instanceof Error/);
  assert.match(browser, /profileResults\.push\(\{[\s\S]*?profile: scenario\.id, status: "failed", stage, message, screenshot/);
  assert.match(browser, /await closeProfileContext\(context, scenario, profileResults\)/);
  assert.match(browser, /stage = "dashboard"/);
  assert.match(browser, /stage = "documents"/);

  // Execute the REAL reporting/exit logic, not a copied implementation.
  // The other devices must not mask the failure of any single profile.
  const start = browser.indexOf('writeFileSync(join(output, "report.json")');
  assert.ok(start > 0, "Missing machine-readable diagnostics");
  const snippet = browser.slice(start);
  const files = [];
  const fakeWrite = (path, body) => { files.push({ path, body }); };
  const fakeJoin = (...parts) => parts.join("/");
  const fakeLog = { log: () => undefined };
  const finish = (results, cleanupError = null) => new Function(
    "writeFileSync", "join", "output", "profileResults", "variants", "console", "browserCleanupError",
    snippet,
  )(fakeWrite, fakeJoin, "/audit", results, [1, 2, 3, 4], fakeLog, cleanupError);

  const passing = ["iphone-dark", "compact-phone-light", "tablet-auto-light", "desktop-light"]
    .map((profile) => ({ profile, status: "passed" }));
  assert.doesNotThrow(() => finish(passing));
  assert.equal(files.at(-1).path, "/audit/report.json");
  assert.equal(JSON.parse(files.at(-1).body).profiles.length, 4);
  const failed = passing.map((entry, index) => index === 1
    ? { profile: entry.profile, status: "failed", stage: "board", message: "Missing button", screenshot: "failure.png" }
    : entry);
  assert.throws(() => finish(failed), /1\/4 device profiles failed/);
  const report = JSON.parse(files.at(-1).body);
  assert.equal(report.profiles[1].stage, "board");
  assert.equal(report.profiles[1].screenshot, "failure.png");
  assert.throws(() => finish(passing, "browser disconnected"), /browser cleanup also failed/);
  assert.equal(JSON.parse(files.at(-1).body).browserCleanupError, "browser disconnected");
});

test("Chromium context cleanup failure preserves earlier failure and remaining device reports", async () => {
  const browser = read("tools/e2e/red-morph-browser.mjs");
  const begin = browser.indexOf("async function closeProfileContext(");
  const end = browser.indexOf("\nif (!existsSync(", begin);
  assert.ok(begin > 0 && end > begin, "Expected isolated context lifecycle helper");
  const close = new Function(browser.slice(begin, end) + "\nreturn closeProfileContext;")();
  const errors = [];
  const log = { error: (message) => errors.push(message) };
  const failsClose = { close: async () => { throw new Error("renderer disconnected"); } };
  const successful = [{ profile: "iphone-dark", status: "passed" }];
  await close(failsClose, { id: "iphone-dark" }, successful, log);
  assert.equal(successful[0].status, "failed");
  assert.equal(successful[0].stage, "context-close");
  assert.equal(successful[0].message, "renderer disconnected");

  const failed = [{ profile: "compact-phone-light", status: "failed",
    stage: "board", message: "Original accessibility assertion failed" }];
  await close(failsClose, { id: "compact-phone-light" }, failed, log);
  assert.equal(failed[0].stage, "board");
  assert.equal(failed[0].message, "Original accessibility assertion failed");
  assert.equal(failed[0].cleanupError, "renderer disconnected");

  const absent = [];
  await close(failsClose, { id: "tablet-auto-light" }, absent, log);
  assert.equal(absent[0].status, "failed");
  assert.equal(absent[0].stage, "context-close");
  await close(null, { id: "desktop-light" }, absent, log);
  assert.equal(absent.length, 1);
  assert.equal(errors.length, 3);
});

test("Health measurement table exposes keyboard sorting, aria-sort and responsive scrolling", () => {
  const table = read("app/src/apps/health/gesundheit/components/GesundheitTabelle.tsx");
  const css = read("app/src/apps/health/gesundheit/components/GesundheitTabelle.css");
  const helpers = read("tools/e2e/redesign-browser-helpers.mjs");
  const browser = read("tools/e2e/red-morph-browser.mjs");

  assert.match(table, /import "\.\/GesundheitTabelle\.css"/);
  assert.equal((table.match(/aria-sort=\{sortAria\(/g) ?? []).length, 6);
  assert.equal((table.match(/className="red-health-table-sort"/g) ?? []).length, 6);
  assert.doesNotMatch(table, /<th[^>]*onClick=/);
  assert.match(table, /sortRichtung === "asc" \? "ascending" : "descending"/);
  assert.match(table, /className="panel red-health-table-scroll" role="region" aria-label="[^"]+" tabIndex=\{0\}/);
  assert.match(css, /\.red-health-table-sort\s*\{[^}]*min-width:\s*44px;[^}]*min-height:\s*44px/);
  assert.match(css, /\.red-health-table-sort:focus-visible\s*\{[^}]*outline:\s*var\(--red-focus-ring\)/);
  assert.match(css, /\.red-health-table-scroll\s*\{[^}]*overflow-x:\s*auto/);
  assert.match(helpers, /seed\.gesundheit = \{/);
  assert.match(helpers, /id: "red-morph-weight-today"/);
  assert.match(helpers, /id: "red-morph-weight-yesterday"/);
  assert.match(browser, /page\.goto\(base \+ "#\/gesundheit"/);
  assert.match(browser, /Health announces ascending weight order/);
  assert.match(browser, /Health announces descending weight order/);
  assert.match(browser, /Health has six accessible sorting buttons and locally scrollable measurements/);
  assert.match(browser, /\/\\b70\\b\//);
  assert.match(browser, /\/\\b72\\b\//);
});

test("Health record and medication actions have contextual labels and 44px targets", () => {
  const view = read("app/src/apps/health/gesundheit/components/GesundheitView.tsx");
  const styles = read("app/src/apps/health/gesundheit/components/GesundheitPremium.css");
  const browser = read("tools/e2e/red-morph-browser.mjs");
  assert.equal((view.match(/className="red-health-record-action"/g) ?? []).length, 6);
  assert.equal((view.match(/className="red-health-record-row"/g) ?? []).length, 4);
  assert.match(view, /aria-label=\{`Gewichtseintrag vom \$\{fmtDate\(e\.date\)\}, \$\{e\.kg\} kg löschen`\}/);
  assert.match(view, /aria-label=\{`Schlafeintrag vom \$\{fmtDate\(s\.date\)\}, \$\{s\.ein\} bis \$\{s\.auf\} löschen`\}/);
  assert.match(view, /aria-label=\{`Blutdruckeintrag vom \$\{fmtDate\(b\.date\)\}, \$\{b\.sys\}\/\$\{b\.dia\} mmHg löschen`\}/);
  assert.match(view, /aria-label=\{`Vorrat von \$\{m\.name\} um ein Stück verringern`\}/);
  assert.match(view, /aria-label=\{`Vorrat von \$\{m\.name\} um 30 Stück erhöhen`\}/);
  assert.match(view, /aria-label=\{`Medikament \$\{m\.name\} löschen`\}/);
  assert.doesNotMatch(view, /aria-label="Löschen"/);
  assert.match(view, /update\(deleteGewicht\(e\.id\)\)/);
  assert.match(view, /update\(deleteSchlaf\(s\.id\)\)/);
  assert.match(view, /update\(deleteBlutdruck\(b\.id\)\)/);
  assert.match(view, /update\(aenderMedikamentVorrat\(m\.id, -1\)\)/);
  assert.match(view, /update\(aenderMedikamentVorrat\(m\.id, 30\)\)/);
  assert.match(view, /update\(deleteMedikament\(m\.id\)\)/);
  assert.match(styles, /\.red-health-panel \.red-health-record-action\s*\{[^}]*min-width:\s*44px;[^}]*min-height:\s*44px/);
  assert.match(styles, /\.red-health-panel \.red-health-record-row\s*\{[^}]*flex-wrap:\s*wrap/);
  assert.match(browser, /healthRecordActions\.count === 2 && new Set\(healthRecordActions\.names\)\.size === 2/);
  assert.match(browser, /Health weight-record deletion controls are unique and 44px/);
});

test("Documents primary action and search focus follow accessible Morph tokens", () => {
  const styles = read("app/src/apps/documents/dokumente/components/DokumenteView.css");
  const view = read("app/src/apps/documents/dokumente/components/DokumenteView.tsx");
  const browser = read("tools/e2e/red-morph-browser.mjs");

  assert.match(styles, /\.red-documents-primary\s*\{[^}]*background:\s*var\(--red-brand\);\s*color:\s*var\(--red-on-brand\)/);
  assert.doesNotMatch(styles, /\.red-documents-primary\s*\{[^}]*color:\s*white/);
  assert.match(styles, /\.red-documents-calm :is\(button, input, select\):focus-visible\s*\{[^}]*outline:\s*var\(--red-focus-ring\)/);
  assert.match(styles, /\.red-documents-search:focus-within\s*\{[^}]*border-color:\s*var\(--red-brand\)/);
  assert.match(view, /className="red-documents-primary" onClick=\{\(\) => setUploadOpen\(true\)\}/);
  assert.match(view, /aria-label="Dokumente durchsuchen"/);
  assert.match(browser, /stage = "documents-overview";/);
  assert.match(browser, /checkModulePrimaryAction\(page, "\.red-documents-calm \.red-documents-primary"/);
  assert.match(browser, /Documents search input has visible keyboard focus/);
  assert.match(browser, /outlineStyle !== "none" && focusStyle\.outlineWidth >= 2/);
  assert.match(browser, /scenario\.id \+ "-documents-library\.png"/);
});

test("PDF tools respect disabled Sidecars, announce transfer destination and keep 44px controls", () => {
  const view = read("app/src/apps/documents/pdftools/RedPdfTools.tsx");
  const styles = read("app/src/apps/documents/pdftools/RedPdfTools.css");
  const service = read("app/src/apps/documents/pdftools/services/StirlingService.ts");
  const browser = read("tools/e2e/red-morph-browser.mjs");

  assert.match(view, /import "\.\/RedPdfTools\.css"/);
  const connectedExpression = view.match(/const verbunden = ([^;]+);/);
  assert.ok(connectedExpression, "Stirling connection predicate must remain explicit");
  const isConnected = new Function("stirling", "return " + connectedExpression[1] + ";");
  assert.equal(isConnected(undefined), false);
  assert.equal(isConnected({ url: "" }), false);
  assert.equal(isConnected({ url: "http://localhost:8080", enabled: false }), false);
  assert.equal(isConnected({ url: "http://localhost:8080", enabled: true }), true);
  assert.equal(isConnected({ url: "http://localhost:8080" }), true);
  assert.match(view, /Stirling-PDF ist deaktiviert/);
  assert.match(view, /role="status"/);
  assert.match(view, /role="alert"/);
  assert.match(view, /<label>PDF-Datei auswählen/);
  assert.match(view, /accept="application\/pdf,\.pdf"/);
  assert.match(view, /Beim Ausführen wird deine PDF-Datei an den unter RED Sidecars konfigurierten Stirling-PDF-Dienst übertragen/);
  assert.doesNotMatch(view, /kein externer Upload/);
  assert.match(service, /sidecarFetch\(cfg, op\.pfad, \{ method: "POST", body: fd/);
  assert.match(styles, /\.red-pdf-tools-form :is\(input, select\)\s*\{[^}]*min-height:\s*44px/);
  assert.match(styles, /\.red-pdf-tools-primary\s*\{[^}]*background:\s*var\(--red-brand\);\s*color:\s*var\(--red-on-brand\)/);
  assert.match(styles, /\.red-pdf-tools :is\(button, input, select\):focus-visible\s*\{[^}]*outline:\s*var\(--red-focus-ring\)/);
  assert.match(browser, /page\.goto\(base \+ "#\/pdftools"/);
  assert.match(browser, /PDF tools respect disconnected sidecar state and accessible setup target/);
  assert.match(browser, /PDF tools clearly disclose the configured processing destination/);
});

test("Privacy explains independent data transfers and exposes accessible consent switches", () => {
  const view = read("app/src/apps/documents/datenschutz/RedDatenschutz.tsx");
  const styles = read("app/src/apps/documents/datenschutz/RedDatenschutz.css");
  const consent = read("app/src/apps/documents/datenschutz/services/ConsentService.ts");
  const toggle = read("app/src/components/wow/WowBits.tsx");
  const browser = read("tools/e2e/red-morph-browser.mjs");

  assert.match(view, /import "\.\/RedDatenschutz\.css"/);
  assert.equal((view.match(/className="wow-card red-privacy-panel"/g) ?? []).length, 4);
  assert.equal((view.match(/<li><strong>/g) ?? []).length, 4);
  assert.match(view, /Komplett-Backup \(JSON\)/);
  assert.match(view, /Cloud-Backup/);
  assert.match(view, /Cloud-KI/);
  assert.match(view, /PDF- und andere Sidecars/);
  assert.match(view, /eigene Datenwege/);
  assert.match(view, /Bisherige Voreinstellung: an/);
  assert.match(view, /Aus Rückwärtskompatibilität standardmässig an/);
  assert.doesNotMatch(view, /<strong>Nur<\/strong> beim Cloud-Backup/);
  assert.doesNotMatch(view, /verlassen das Gerät NIE|gehen NIE/);
  assert.match(view, /<Toggle label=\{s\.label\} on=\{c\[s\.key\]\} onChange=/);
  assert.match(toggle, /role="switch"/);
  assert.match(toggle, /aria-checked=\{on\}/);
  assert.match(styles, /\.red-privacy \.wow-toggle\s*\{[^}]*min-width:\s*50px;[^}]*min-height:\s*44px;[^}]*height:\s*44px/);
  assert.match(styles, /\.red-privacy :is\(button, input, select, textarea\):focus-visible\s*\{[^}]*outline:\s*var\(--red-focus-ring\)/);
  assert.match(styles, /\.red-privacy-class-row\s*\{[^}]*min-width:\s*0/);
  assert.match(consent, /aiExtern:\s*c\.aiExtern \?\? true/);
  assert.match(consent, /finanzen:\s*c\.finanzen \?\? ceo\.finanzen \?\? true/);
  assert.match(consent, /Gesundheitsdaten|Gesundheit/);
  assert.match(consent, /Für bestehende CEO-Briefings standardmässig erlaubt/);
  assert.match(browser, /page\.goto\(base \+ "#\/datenschutz"/);
  assert.match(browser, /Privacy consent controls are labelled 44px switches without viewport overflow/);
  assert.match(browser, /Privacy copy discloses separate data paths and legacy-on consent/);
  assert.match(browser, /scenario\.id \+ "-privacy\.png"/);
});

test("Backup replace demands explicit confirmation and serializes restore operations", async () => {
  const view = read("app/src/apps/documents/datenkontrolle/DatenKontrolle.tsx");
  const css = read("app/src/apps/documents/datenkontrolle/DatenKontrolle.css");
  const browser = read("tools/e2e/red-morph-browser.mjs");

  assert.match(view, /import "\.\/DatenKontrolle\.css"/);
  assert.match(view, /type="checkbox" checked=\{ersetzenBestaetigt\}/);
  assert.match(view, /setModus\(e\.target\.value as ImportModus\);\s*setErsetzenBestaetigt\(false\);/);
  assert.match(view, /onClick=\{anwenden\} disabled=\{!importFreigegeben\}/);
  assert.match(view, /Vorher wird ein Sicherheits-Snapshot gespeichert/);
  assert.match(view, /role="status"/);
  assert.match(view, /role="alert"/);
  assert.match(view, /if \(lesung !== dateiLeseVersion\.current \|\| importSperre\.current\) return/);
  assert.match(view, /\+\+dateiLeseVersion\.current;\s*setDateiWirdGelesen\(false\);\s*setText\(e\.target\.value\)/);
  assert.match(css, /\.red-data-control :is\(button, select\)\s*\{[^}]*min-height:\s*44px/);
  assert.match(css, /\.red-data-control-json\s*\{[^}]*width:\s*100%;[^}]*max-width:\s*100%/);
  assert.match(css, /\.red-data-control :is\(button, input, select, textarea\):focus-visible\s*\{[^}]*outline:\s*var\(--red-focus-ring\)/);
  assert.match(browser, /stage = "datenkontrolle"/);
  assert.match(browser, /Backup form has 44px targets, protected export and no premature apply/);
  assert.match(browser, /Invalid backup never exposes apply action/);

  // Execute the same conditions used by the actual React button.
  const expression = view.match(/const importFreigegeben = ([\s\S]*?);/);
  assert.ok(expression, "Missing restore gate");
  const allowed = new Function("befund", "dateiWirdGelesen", "importLaeuft", "importSperre", "modus", "ersetzenBestaetigt",
    "return " + expression[1] + ";");
  const valid = { ok: true, daten: { todos: [] } };
  const idle = { current: false };
  assert.equal(allowed(valid, false, false, idle, "zusammenfuehren", false), true);
  assert.equal(allowed(valid, false, false, idle, "ersetzen", false), false);
  assert.equal(allowed(valid, false, false, idle, "ersetzen", true), true);
  assert.equal(allowed({ ok: false }, false, false, idle, "ersetzen", true), false);
  assert.equal(allowed(valid, false, true, idle, "ersetzen", true), false);
  assert.equal(allowed(valid, false, false, { current: true }, "ersetzen", true), false);
  assert.equal(allowed(valid, true, false, idle, "ersetzen", true), false);

  // Execute the actual async action body with injected no-op DB dependencies:
  // only one snapshot may begin while a second click races with the first.
  const handlerSource = view.match(/const anwenden = async \(\) => \{[\s\S]*?\n  \};/);
  assert.ok(handlerSource, "Missing async restore handler");
  const makeHandler = (isConfirmed, lock, snapshot, updated, uiState) => new Function(
    "befund", "modus", "ersetzenBestaetigt", "importSperre", "dateiWirdGelesen",
    "setImportLaeuft", "setDateiWirdGelesen", "sichereSnapshotMitRevisionJetzt", "dbStore",
    "wendeImportAn", "showToast", "setText", "setBefund", "setErsetzenBestaetigt", "dateiLeseVersion", "crypto",
    handlerSource[0] + "\nreturn anwenden;"
  )(
    valid, "ersetzen", isConfirmed, lock, false, (x) => uiState.push(x), () => undefined, snapshot,
    { updateBestaetigt: (_fn, revision) => { assert.equal(revision, "rev1"); updated.push(true); return true; } },
    () => () => undefined, () => undefined, () => undefined, () => undefined, () => undefined,
    { current: 0 }, { randomUUID: () => "test-uuid" },
  );
  const unconfirmed = [];
  await makeHandler(false, { current: false }, async () => { unconfirmed.push("snapshot"); }, [], [])();
  assert.deepEqual(unconfirmed, []);

  let resolveSnapshot;
  const waiting = new Promise((resolve) => { resolveSnapshot = resolve; });
  let snapshots = 0;
  const applied = [];
  const uiState = [];
  const lock = { current: false };
  const action = makeHandler(true, lock, () => { snapshots++; return waiting; }, applied, uiState);
  const first = action();
  await action();
  assert.equal(snapshots, 1);
  assert.equal(applied.length, 0);
  resolveSnapshot({ ok: true, revision: "rev1" });
  await first;
  assert.equal(applied.length, 1);
  assert.deepEqual(uiState, [true, false]);
  assert.equal(lock.current, false);
  // No store mutation when the safety snapshot fails.
  let failedApplied = false;
  const failedHandler = new Function(
    "befund", "modus", "ersetzenBestaetigt", "importSperre", "dateiWirdGelesen",
    "setImportLaeuft", "setDateiWirdGelesen", "sichereSnapshotMitRevisionJetzt", "dbStore",
    "wendeImportAn", "showToast", "setText", "setBefund", "setErsetzenBestaetigt", "dateiLeseVersion", "crypto",
    handlerSource[0] + "\nreturn anwenden;"
  )(
    valid, "ersetzen", true, { current: false }, false, () => undefined, () => undefined, async () => ({ ok: false }),
    { updateBestaetigt: () => { failedApplied = true; return true; } },
    () => () => undefined, () => undefined, () => undefined, () => undefined, () => undefined,
    { current: 0 }, { randomUUID: () => "test-uuid" },
  );
  await failedHandler();
  assert.equal(failedApplied, false);
});

test("Backup file selection discards stale JSON and ignores out-of-order FileReaders", () => {
  const view = read("app/src/apps/documents/datenkontrolle/DatenKontrolle.tsx");
  const match = view.match(/const dateiGewaehlt = \(f: File \| undefined\) => \{[\s\S]*?\n  \};/);
  assert.ok(match, "Missing file-selection handler");
  assert.match(view, /disabled=\{!text\.trim\(\) \|\| dateiWirdGelesen \|\| importLaeuft\}/);
  assert.match(view, /if \(dateiWirdGelesen \|\| importSperre\.current\) return;/);

  const readers = [];
  class FakeFileReader {
    constructor() { readers.push(this); }
    readAsText(file) {
      if (file.throwOnRead) throw new Error("read failed");
      this.file = file;
    }
  }
  const state = {
    text: "OLD_VALID_JSON", befund: { ok: true }, confirmed: true,
    reading: false, messages: [],
  };
  const version = { current: 0 };
  const lock = { current: false };
  const selectFile = new Function(
    "FileReader", "dateiLeseVersion", "importSperre",
    "setText", "setBefund", "setErsetzenBestaetigt", "setDateiWirdGelesen",
    "pruefeImport", "showToast",
    match[0].replace("(f: File | undefined)", "(f)") + "\nreturn dateiGewaehlt;",
  )(
    FakeFileReader, version, lock,
    (x) => { state.text = x; },
    (x) => { state.befund = x; },
    (x) => { state.confirmed = x; },
    (x) => { state.reading = x; },
    (x) => ({ ok: true, daten: { text: x } }),
    (x) => { state.messages.push(x); },
  );

  selectFile({ name: "one.json" });
  assert.equal(state.text, "");
  assert.equal(state.befund, null);
  assert.equal(state.confirmed, false);
  assert.equal(state.reading, true);
  selectFile({ name: "two.json" });
  readers[0].result = "STALE";
  readers[0].onload();
  assert.equal(state.text, "");
  assert.equal(state.reading, true);
  readers[1].result = "LATEST";
  readers[1].onload();
  assert.equal(state.text, "LATEST");
  assert.equal(state.befund.daten.text, "LATEST");
  assert.equal(state.reading, false);

  // An old onload must not overwrite newly typed contents after version bump.
  selectFile({ name: "three.json" });
  version.current++;
  state.text = "MANUALLY_TYPED";
  readers[2].result = "STALE_AFTER_EDIT";
  readers[2].onload();
  assert.equal(state.text, "MANUALLY_TYPED");
  selectFile({ name: "broken.json", throwOnRead: true });
  assert.equal(state.reading, false);
  assert.equal(state.befund, null);
  assert.equal(state.messages.length, 1);
  selectFile({ name: "error.json" });
  readers[4].onerror();
  assert.equal(state.reading, false);
  assert.equal(state.messages.length, 2);
  lock.current = true;
  selectFile({ name: "during-import.json" });
  assert.equal(readers.length, 5);
});

test("Complete JSON export requires consent and keeps iOS blob URL until after download starts", () => {
  const view = read("app/src/apps/documents/datenkontrolle/DatenKontrolle.tsx");
  const styles = read("app/src/apps/documents/datenkontrolle/DatenKontrolle.css");
  const browser = read("tools/e2e/red-morph-browser.mjs");
  const envelope = read("app/src/database/backupEnvelope.ts");
  const defaults = read("app/src/database/schema.ts");

  assert.match(envelope, /return JSON\.stringify\(erstelleBackupEnvelope\(db, metadaten\), null, 2\)/);
  assert.match(defaults, /openaiKey:\s*""/);
  assert.match(defaults, /sync:\s*\{\s*url:\s*"", key:\s*""/);
  assert.match(view, /API-Schlüssel sowie Sync-Zugangsdaten im Klartext enthalten/);
  assert.match(view, /aria-describedby="red-data-control-export-warning"/);
  assert.match(view, /type="checkbox" checked=\{exportBestaetigt\}/);
  assert.match(view, /disabled=\{!exportBestaetigt \|\| importLaeuft\}/);
  assert.match(view, /if \(!exportBestaetigt \|\| importSperre\.current\) return;/);
  assert.match(view, /window\.setTimeout\(\(\) => URL\.revokeObjectURL\(urlForCleanup\), 60_000\)/);
  assert.doesNotMatch(view, /showToast\("Backup heruntergeladen"\)/);
  assert.match(styles, /\.red-data-control-export-actions\s*\{[^}]*flex-wrap:\s*wrap/);
  assert.match(browser, /Sensitive full backup starts disabled/);
  assert.match(browser, /Sensitive full backup requires explicit acknowledgement/);
  assert.match(browser, /Revoked backup acknowledgement disables export again/);

  // Execute the actual component's export function with simulated browser
  // objects, verifying both timing and failure cleanup, without a real file.
  const match = view.match(/const exportieren = \(\) => \{[\s\S]*?\n  \};/);
  assert.ok(match, "Missing export handler");
  const handler = match[0]
    .replace("let objectUrl: string | null = null;", "let objectUrl = null;")
    .replace("let link: HTMLAnchorElement | null = null;", "let link = null;");
  const make = (ack, throwOnClick = false, locked = false) => {
    const calls = [];
    const messages = [];
    const revoked = [];
    const scheduled = [];
    let resetConsent = false;
    const link = {
      href: "", download: "",
      click: () => { calls.push("click"); if (throwOnClick) throw Error("download blocked"); },
      remove: () => calls.push("remove"),
    };
    const fakeUrl = {
      createObjectURL: () => { calls.push("create"); return "blob:mock"; },
      revokeObjectURL: (url) => revoked.push(url),
    };
    const fakeDocument = {
      createElement: (tag) => { assert.equal(tag, "a"); return link; },
      body: { appendChild: (a) => { assert.equal(a, link); calls.push("append"); } },
    };
    const fakeWindow = {
      setTimeout: (cb, ms) => { scheduled.push({ cb, ms }); return 1; },
    };
    const fakeBlob = class {
      constructor(parts, type) {
        assert.ok(parts[0].includes("fake-key"));
        assert.equal(type.type, "application/json");
      }
    };
    const exportieren = new Function(
      "exportBestaetigt", "importSperre", "db", "exportiereAlles",
      "Blob", "URL", "document", "iso", "showToast",
      "setExportBestaetigt", "window",
      handler + "\nreturn exportieren;"
    )(
      ack, { current: locked }, { redOs: { openaiKey: "fake-key" } },
      (db) => JSON.stringify(db), fakeBlob, fakeUrl, fakeDocument,
      () => "2026-11-09", (text) => messages.push(text),
      (v) => { assert.equal(v, false); resetConsent = true; }, fakeWindow,
    );
    return { exportieren, calls, messages, revoked, scheduled, getReset: () => resetConsent, link };
  };

  const noConsent = make(false);
  noConsent.exportieren();
  assert.deepEqual(noConsent.calls, []);
  assert.deepEqual(noConsent.messages, []);
  const importLocked = make(true, false, true);
  importLocked.exportieren();
  assert.deepEqual(importLocked.calls, []);

  const success = make(true);
  success.exportieren();
  assert.deepEqual(success.calls, ["create", "append", "click", "remove"]);
  assert.equal(success.scheduled.length, 1);
  assert.equal(success.scheduled[0].ms, 60_000);
  assert.deepEqual(success.revoked, []); // Must not revoke before browser consumes the download.
  assert.match(success.messages[0], /Backup-Download gestartet/);
  assert.equal(success.link.download, "babat-red-backup-2026-11-09.json");
  assert.equal(success.getReset(), true);
  success.scheduled[0].cb();
  assert.deepEqual(success.revoked, ["blob:mock"]);

  const failed = make(true, true);
  failed.exportieren();
  assert.deepEqual(failed.calls, ["create", "append", "click", "remove"]);
  assert.deepEqual(failed.revoked, ["blob:mock"]);
  assert.equal(failed.scheduled.length, 0);
  assert.match(failed.messages[0], /nicht für den Download vorbereitet/);
  assert.equal(failed.getReset(), true);
});

test("Local data package export fails closed when excluded sensitive files remain", async () => {
  const service = read("app/src/apps/settings/einstellungen/services/DatenpaketExport.ts");
  const types = read("app/src/apps/brain/wissen/services/VaultSync.ts");
  const view = read("app/src/apps/settings/einstellungen/components/DatenpaketExport.tsx");
  const styles = read("app/src/apps/settings/einstellungen/components/DatenpaketExport.css");
  assert.match(view, /import "\.\/DatenpaketExport\.css"/);
  assert.match(view, /Falls das Entfernen scheitert, wird der Export aus Datenschutzgründen abgebrochen/);
  assert.match(view, /className="red-data-package-primary"/);
  assert.match(styles, /\.red-data-package \.red-data-package-primary\s*\{[^}]*background:\s*var\(--red-brand\);[^}]*color:\s*var\(--red-on-brand\)/);
  assert.match(styles, /\.red-data-package \.red-data-package-option\s*\{[^}]*min-height:\s*44px/);
  assert.match(view, /showToast\(e instanceof Error \? e\.message : "Export fehlgeschlagen\."\)/);
  assert.match(types, /removeEntry\?\(name: string, opts\?: \{ recursive\?: boolean \}\): Promise<void>/);
  assert.doesNotMatch(service, /removeEntry\?\.\("finanzen\.json"\)\.catch\(\(\) => \{\}\)/);
  const helper = service.match(/async function entferneAbgewaehlteDatei\(handle: FSDirHandle, name: string\): Promise<void> \{[\s\S]*?\n\}/);
  const handler = service.match(/export async function exportiereDatenpaket\(handle: FSDirHandle, db: DB, opt: DatenpaketOptionen\): Promise<number> \{[\s\S]*?\n\}/);
  assert.ok(helper && handler, "Expected the actual exported function and removal helper");
  const helperJs = helper[0].replace("(handle: FSDirHandle, name: string): Promise<void>", "(handle, name)");
  const handlerJs = handler[0]
    .replace("export async function exportiereDatenpaket(handle: FSDirHandle, db: DB, opt: DatenpaketOptionen): Promise<number>",
      "async function exportiereDatenpaket(handle, db, opt)")
    .replace('const opts = { mode: "readwrite" as const };', 'const opts = { mode: "readwrite" };');
  const history = [];
  const runExport = new Function("stelleSicheresDatenpaketZusammen", "schreibeVault",
    helperJs + "\n" + handlerJs + "\nreturn exportiereDatenpaket;"
  )(
    (_db, options) => [{ pfad: "readme.md", inhalt: JSON.stringify(options) }],
    async (_handle, files) => { history.push("write:" + files.length); return files.length; },
  );
  const db = {};
  const noSensitive = { mitFinanzen: false, mitGesundheit: false };
  const handle = (removeEntry, permission = "granted") => ({
    queryPermission: async () => permission,
    requestPermission: async () => permission,
    ...(removeEntry ? { removeEntry } : {}),
  });

  await assert.rejects(runExport(handle(null), db, noSensitive),
    /Browser unterstützt das Entfernen alter sensibler Dateien nicht/);
  assert.deepEqual(history, []); // No write even when the API itself is missing.

  const denied = [];
  await assert.rejects(runExport({
    queryPermission: async () => "denied",
    requestPermission: async () => "denied",
    removeEntry: async (name) => { denied.push(name); },
  }, db, noSensitive), /Kein Schreibrecht/);
  assert.deepEqual(denied, []);

  const forbidden = [];
  await assert.rejects(runExport(handle(async (name) => {
    forbidden.push(name);
    throw Object.assign(new Error("blocked"), { name: "NotAllowedError" });
  }), db, noSensitive), /finanzen\.json konnte nicht entfernt werden/);
  assert.deepEqual(forbidden, ["finanzen.json"]);
  assert.deepEqual(history, []);

  const secondBlocked = [];
  await assert.rejects(runExport(handle(async (name) => {
    secondBlocked.push(name);
    if (name === "gesundheit.json") throw Error("permission revoked");
  }), db, noSensitive), /gesundheit\.json konnte nicht entfernt werden/);
  assert.deepEqual(secondBlocked, ["finanzen.json", "gesundheit.json"]);
  assert.deepEqual(history, []);

  const removed = [];
  const count = await runExport(handle(async (name) => {
    removed.push(name);
    throw Object.assign(new Error("not found"), { name: "NotFoundError" });
  }), db, noSensitive);
  assert.equal(count, 1);
  assert.deepEqual(removed, ["finanzen.json", "gesundheit.json"]);
  assert.deepEqual(history, ["write:1"]);

  history.length = 0;
  const optedIn = await runExport(handle(null), db, { mitFinanzen: true, mitGesundheit: true });
  assert.equal(optedIn, 1);
  assert.deepEqual(history, ["write:1"]);

  history.length = 0;
  const oneExcluded = [];
  await runExport(handle(async (name) => { oneExcluded.push(name); }),
    db, { mitFinanzen: true, mitGesundheit: false });
  assert.deepEqual(oneExcluded, ["gesundheit.json"]);
  assert.deepEqual(history, ["write:1"]);
});

test("Mobile JSON data-package fallback preserves Blob URL and reports errors without changing selected data", () => {
  const service = read("app/src/apps/settings/einstellungen/services/DatenpaketExport.ts");
  const view = read("app/src/apps/settings/einstellungen/components/DatenpaketExport.tsx");
  const css = read("app/src/apps/settings/einstellungen/components/DatenpaketExport.css");
  const match = service.match(/export function ladeDatenpaketHerunter\(db: DB, opt: DatenpaketOptionen\): void \{[\s\S]*?\n\}/);
  assert.ok(match, "Expected actual fallback download handler");
  const handler = match[0]
    .replace("export function ladeDatenpaketHerunter(db: DB, opt: DatenpaketOptionen): void",
      "function ladeDatenpaketHerunter(db, opt)")
    .replace("const paket: Record<string, unknown> = {};", "const paket = {};")
    .replace("let url: string | null = null;", "let url = null;")
    .replace("let link: HTMLAnchorElement | null = null;", "let link = null;");

  const run = ({ clickError = null, urlError = null, options = { mitFinanzen: false, mitGesundheit: false } } = {}) => {
    const events = [];
    const scheduled = [];
    const blobParts = [];
    const selection = [];
    const link = {
      href: "", download: "",
      click: () => {
        events.push("click");
        if (clickError) throw clickError;
      },
      remove: () => events.push("remove"),
    };
    const fakeBlob = class {
      constructor(parts, opts) {
        assert.equal(opts.type, "application/json");
        blobParts.push(...parts);
      }
    };
    const fakeURL = {
      createObjectURL: () => {
        if (urlError) throw urlError;
        events.push("create");
        return "blob:mobile-test";
      },
      revokeObjectURL: (url) => events.push("revoke:" + url),
    };
    const fakeDocument = {
      createElement: (name) => {
        assert.equal(name, "a");
        return link;
      },
      body: { appendChild: (node) => {
        assert.equal(node, link);
        events.push("append");
      } },
    };
    const fakeWindow = { setTimeout: (fn, ms) => {
      scheduled.push({ fn, ms });
      return 1;
    } };
    const fn = new Function("stelleSicheresDatenpaketZusammen", "Blob", "URL", "document", "window",
      handler + "\nreturn ladeDatenpaketHerunter;")(
      (_db, opts) => {
        selection.push({ ...opts });
        return [
          { pfad: "README.md", inhalt: "test notes" },
          { pfad: "todos.json", inhalt: '[{"id":"mock"}]' },
          ...(opts.mitFinanzen ? [{ pfad: "finanzen.json", inhalt: '{"summe":123}' }] : []),
          ...(opts.mitGesundheit ? [{ pfad: "gesundheit.json", inhalt: '{"test":true}' }] : []),
        ];
      },
      fakeBlob, fakeURL, fakeDocument, fakeWindow);
    return { fn: () => fn({}, options), events, scheduled, blobParts, link, selection };
  };

  const defaultCase = run();
  defaultCase.fn();
  assert.deepEqual(defaultCase.events, ["create", "append", "click", "remove"]);
  assert.equal(defaultCase.link.download, "red-datenpaket.json");
  assert.equal(defaultCase.scheduled.length, 1);
  assert.equal(defaultCase.scheduled[0].ms, 60_000);
  const payload = JSON.parse(defaultCase.blobParts[0]);
  assert.equal(payload["README.md"], "test notes");
  assert.deepEqual(payload["todos.json"], [{ id: "mock" }]);
  assert.equal(payload["finanzen.json"], undefined);
  assert.equal(payload["gesundheit.json"], undefined);
  assert.deepEqual(defaultCase.selection, [{ mitFinanzen: false, mitGesundheit: false }]);
  defaultCase.scheduled[0].fn();
  assert.deepEqual(defaultCase.events, ["create", "append", "click", "remove", "revoke:blob:mobile-test"]);

  const optIn = run({ options: { mitFinanzen: true, mitGesundheit: true } });
  optIn.fn();
  const withSensitive = JSON.parse(optIn.blobParts[0]);
  assert.deepEqual(withSensitive["finanzen.json"], { summe: 123 });
  assert.deepEqual(withSensitive["gesundheit.json"], { test: true });

  const clickFailure = run({ clickError: Error("download blocked") });
  assert.throws(() => clickFailure.fn(), /download blocked/);
  assert.deepEqual(clickFailure.events, ["create", "append", "click", "revoke:blob:mobile-test", "remove"]);
  assert.equal(clickFailure.scheduled.length, 0);

  const urlFailure = run({ urlError: Error("Blob URL unavailable") });
  assert.throws(() => urlFailure.fn(), /Blob URL unavailable/);
  assert.deepEqual(urlFailure.events, []);
  assert.equal(urlFailure.scheduled.length, 0);

  assert.match(view, /red-datenpaket\.json: Download gestartet/);
  assert.match(view, /Datenpaket konnte nicht heruntergeladen werden/);
  assert.doesNotMatch(view, /red-datenpaket\.json heruntergeladen/);
  assert.match(view, /className="red-data-package-primary" onClick=\{\(\) => \{/);
  assert.match(css, /\.red-data-package \.red-data-package-primary\s*\{[^}]*background:\s*var\(--red-brand\);[^}]*color:\s*var\(--red-on-brand\)/);
});

test("Data package self-test blocks nested secret keys on both export paths without certifying free text", async () => {
  const service = read("app/src/apps/settings/einstellungen/services/DatenpaketExport.ts");
  const view = read("app/src/apps/settings/einstellungen/components/DatenpaketExport.tsx");
  const keySet = service.match(/const GESPERRTE_DATENPAKET_FELDER = new Set\(\[[\s\S]*?\]\);/);
  const scan = service.match(/export function pruefeDatenpaketAufSensibleSchluessel\(dateien: VaultDatei\[\]\): string\[\] \{[\s\S]*?\n\}/);
  const safe = service.match(/function stelleSicheresDatenpaketZusammen\(db: DB, opt: DatenpaketOptionen\): VaultDatei\[\] \{[\s\S]*?\n\}/);
  assert.ok(keySet && scan && safe, "Missing structural secret-key gate");

  const jsScan = scan[0]
    .replace("export function pruefeDatenpaketAufSensibleSchluessel(dateien: VaultDatei[]): string[]",
      "function pruefeDatenpaketAufSensibleSchluessel(dateien)")
    .replace("new Set<string>()", "new Set()")
    .replace("const wurzel: unknown =", "const wurzel =")
    .replace("const offen: unknown[] =", "const offen =");
  const jsSafe = safe[0].replace(
    "function stelleSicheresDatenpaketZusammen(db: DB, opt: DatenpaketOptionen): VaultDatei[]",
    "function stelleSicheresDatenpaketZusammen(db, opt)",
  );
  const build = (db, options) => [
    { pfad: "README.md", inhalt: "README may mention openaiKey as ordinary text." },
    { pfad: "kontakte.json", inhalt: JSON.stringify(db.kontakte ?? []) },
    ...(options.mitFinanzen
      ? [{ pfad: "finanzen.json", inhalt: JSON.stringify(db.finanzen ?? {}) }]
      : []),
  ];
  const exports = new Function("baueDatenpaket",
    keySet[0] + "\n" + jsScan + "\n" + jsSafe +
      "\nreturn { pruefeDatenpaketAufSensibleSchluessel, stelleSicheresDatenpaketZusammen };",
  )(build);
  const { pruefeDatenpaketAufSensibleSchluessel: scanKeys,
    stelleSicheresDatenpaketZusammen: safeBuild } = exports;
  const options = { mitFinanzen: false, mitGesundheit: false };
  const ordinaryText = { kontakte: [{ name: "The word openaiKey is not a JSON key" }] };
  const innocent = safeBuild(ordinaryText, options);
  assert.deepEqual(scanKeys(innocent), []);
  const nested = { kontakte: [{ name: "Sample", extra: [{ OPENAIKEY: "mock-api-value" }] }] };
  const findings = scanKeys(build(nested, options));
  assert.deepEqual(findings, ["kontakte.json → OPENAIKEY"]);
  assert.ok(!findings.join(" ").includes("mock-api-value"));
  assert.throws(() => safeBuild(nested, options), /Export abgebrochen: 1 gesperrte Schlüsselfelder/);
  assert.deepEqual(scanKeys(build({ kontakte: [{ token: "mock-credential" }] }, options)),
    ["kontakte.json → token"]);
  const optedIn = { kontakte: [], finanzen: { meta: { api_key: "mock-key" } } };
  assert.throws(() => safeBuild(optedIn, { mitFinanzen: true, mitGesundheit: false }),
    /finanzen\.json → api_key/);

  // Both real exports must validate before permissions, file mutations, or
  // creation of a browser Blob URL.
  const folderSource = service.match(/export async function exportiereDatenpaket\(handle: FSDirHandle, db: DB, opt: DatenpaketOptionen\): Promise<number> \{[\s\S]*?\n\}/);
  assert.ok(folderSource);
  const folderJs = folderSource[0]
    .replace("export async function exportiereDatenpaket(handle: FSDirHandle, db: DB, opt: DatenpaketOptionen): Promise<number>",
      "async function exportiereDatenpaket(handle, db, opt)")
    .replace('const opts = { mode: "readwrite" as const };', 'const opts = { mode: "readwrite" };');
  let filesystemCalls = 0;
  const folderExport = new Function("stelleSicheresDatenpaketZusammen", "entferneAbgewaehlteDatei", "schreibeVault",
    folderJs + "\nreturn exportiereDatenpaket;",
  )(safeBuild,
    async () => { filesystemCalls++; },
    async () => { filesystemCalls++; return 1; });
  await assert.rejects(folderExport({
    queryPermission: async () => { filesystemCalls++; return "granted"; },
  }, nested, options), /gesperrte Schlüsselfelder/);
  assert.equal(filesystemCalls, 0);

  const mobileSource = service.match(/export function ladeDatenpaketHerunter\(db: DB, opt: DatenpaketOptionen\): void \{[\s\S]*?\n\}/);
  assert.ok(mobileSource);
  const mobileJs = mobileSource[0]
    .replace("export function ladeDatenpaketHerunter(db: DB, opt: DatenpaketOptionen): void",
      "function ladeDatenpaketHerunter(db, opt)")
    .replace("const paket: Record<string, unknown> = {};", "const paket = {};")
    .replace("let url: string | null = null;", "let url = null;")
    .replace("let link: HTMLAnchorElement | null = null;", "let link = null;");
  let blobCalls = 0;
  const download = new Function("stelleSicheresDatenpaketZusammen", "Blob", "URL", "document", "window",
    mobileJs + "\nreturn ladeDatenpaketHerunter;",
  )(safeBuild,
    class { constructor() { blobCalls++; } },
    { createObjectURL: () => { blobCalls++; return "blob:unreachable"; } }, {}, {});
  assert.throws(() => download(nested, options), /gesperrte Schlüsselfelder/);
  assert.equal(blobCalls, 0);

  assert.match(view, /pruefeDatenpaketAufSensibleSchluessel\(vorschau\.dateien\)/);
  assert.match(view, /Freitexte, Kontakte und Termine können trotzdem persönliche Angaben enthalten/);
  assert.doesNotMatch(view, /Sauber — keine privaten Felder/);
  assert.match(view, /role=\{selbsttest\.startsWith\("⛔"\) \? "alert" : "status"\}/);
  assert.match(view, /setMitFinanzen\(e\.target\.checked\); setSelbsttest\(null\)/);
  assert.match(view, /setMitGesundheit\(e\.target\.checked\); setSelbsttest\(null\)/);
});

test("Apple-inspired shell uses shared theme tokens and retains actual navigation controls", () => {
  const polish = css.slice(css.indexOf("/* Apple-inspired product polish."));
  assert.match(polish, /--shell-text:\s*var\(--red-text\)/);
  assert.match(polish, /--shell-muted:\s*var\(--red-text-secondary\)/);
  assert.match(polish, /\.red-section-sidebar\s*\{\s*background:\s*var\(--red-bg-2\)/);
  assert.match(polish, /:focus-visible\s*\{\s*outline:\s*2px solid var\(--red-brand-ink\)/);
  assert.match(polish, /\.red-brand\[data-brand="mobil"\] :is\(\.red-brand-search,\.red-mobile-trigger,\.red-mobile-profile-button\)\s*\{\s*min-width:\s*44px;\s*min-height:\s*44px;/);
  assert.match(polish, /@media \(max-width: 360px\)/);
  assert.doesNotMatch(polish, /display:\s*none|pointer-events:\s*none|!important/);
  assert.match(shell, /<RedionMobileDock/);
  assert.match(shell, /className="red-command-search"/);
});

test("Native toolbar adapts to iOS accessibility settings and retains all actions", () => {
  assert.match(native, /@Environment\(\\\.accessibilityReduceTransparency\)/);
  assert.match(native, /@Environment\(\\\.sizeCategory\)/);
  assert.match(native, /if sizeCategory\.isAccessibilityCategory\s*\{\s*VStack\(spacing: 6\) \{ nativeToolActions \}/);
  assert.match(native, /else\s*\{\s*HStack\(spacing: 9\) \{ nativeToolActions \}/);
  assert.match(native, /graphite\s*if !reduceTransparency\s*\{\s*Rectangle\(\)\.fill\(\.regularMaterial\)/);
  assert.match(native, /Button\s*\{\s*UISelectionFeedbackGenerator\(\)\.selectionChanged\(\)\s*model\.goBack\(\)/);
  assert.match(native, /Button\s*\{\s*UISelectionFeedbackGenerator\(\)\.selectionChanged\(\)\s*showCleanStudio = true/);
  assert.match(native, /Button\s*\{\s*UISelectionFeedbackGenerator\(\)\.selectionChanged\(\)\s*showAppleHealth = true/);
  assert.match(native, /\.sheet\(isPresented: \$showCleanStudio\)/);
  assert.match(native, /\.sheet\(isPresented: \$showAppleHealth\)/);
  assert.match(native, /\.safeAreaInset\(edge: \.bottom, spacing: 0\)/);
});

test("Home keeps readable titles, 44px section actions and keyboard focus in both appearances", () => {
  const home = read("app/src/apps/home/home/components/RedHome2031.css");
  const polish = home.slice(home.indexOf("/* Platform polish shared"));
  assert.match(polish, /\.red-home-section > header\s*\{[^}]*flex-wrap: wrap;/);
  assert.match(polish, /\.red-home-section > header button\s*\{[^}]*min-height: 44px;[^}]*min-width: 44px;[^}]*white-space: normal;/);
  assert.match(polish, /button:focus-visible\s*\{[^}]*outline: 2px solid var\(--red-brand-ink/);
  assert.match(polish, /:is\(\.red-home-agenda,\.red-home-tasks\) strong\s*\{[^}]*overflow-wrap: anywhere;[^}]*white-space: normal;/);
  assert.doesNotMatch(polish, /data-appearance=|display:\s*none|!important/);
});


test("Installed RED PWA retains its identity and permits landscape", () => {
  const manifest = JSON.parse(read("app/public/manifest.json"));
  assert.equal(manifest.id, "/react/");
  assert.equal(manifest.start_url, "/react/");
  assert.equal(manifest.scope, "/react/");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.orientation, "any");
});

test("Both mobile docks disable standard and WebKit blur in reduced-effects modes", () => {
  const dock = read("app/src/app/shell/RedionMobileDock.css");
  const polish = dock.slice(dock.indexOf("/* The two dock surfaces"));
  for (const block of [
    polish.slice(0, polish.indexOf('html[data-red-low-power="true"]')),
    polish.slice(polish.indexOf('html[data-red-low-power="true"]')),
  ]) {
    assert.match(block, /\.ui-touch-tabbar-track/);
    assert.match(block, /\.redion-dock-shelf/);
    assert.match(block, /background: var\(--red-bg-2, #202127\)/);
    assert.match(block, /\n\s+backdrop-filter: none;/);
    assert.match(block, /-webkit-backdrop-filter: none;/);
  }
  assert.match(polish, /@media \(prefers-reduced-transparency: reduce\)/);
  assert.match(polish, /html\[data-red-low-power="true"\]/);
});


test("Shared sheets allocate remaining height to scroll and app-library results wrap", () => {
  const sheet = read("app/src/shared/ui/shared-ui.css");
  const library = read("app/src/app/shell/red-app-bibliothek.css");
  assert.match(sheet, /\.red-bottom-sheet\s*\{[^}]*display: flex;[^}]*flex-direction: column;[^}]*min-height: 0;/);
  assert.match(sheet, /\.red-sheet-header\s*\{[^}]*flex: 0 0 auto;/);
  assert.match(sheet, /\.red-sheet-content\s*\{[^}]*flex: 1 1 auto;[^}]*min-height: 0;[^}]*overflow: auto;/);
  assert.doesNotMatch(sheet, /88dvh - 94px/);
  const polish = library.slice(library.indexOf("/* Adaptive app library"));
  assert.match(polish, /minmax\(min\(100%, 230px\), 1fr\)/);
  assert.match(polish, /\.red-bib-liste strong\s*\{[^}]*white-space: normal;[^}]*overflow-wrap: anywhere;/);
  assert.match(polish, /\.red-bib-textknopf\s*\{[^}]*min-height: 44px;[^}]*min-width: 44px;/);
});
