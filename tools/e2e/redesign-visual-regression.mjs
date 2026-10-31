#!/usr/bin/env node
/** Visueller Struktur-Snapshot fuer globale Shell und isolierten App-Modus. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { ROOT, ladeChromium, setzeAuditSpeicher, starteReactServer } from "./redesign-browser-helpers.mjs";

const BUILD_ROOT = resolve(process.env.RED_VISUAL_BUILD_ROOT || ROOT);
const BASELINE = join(ROOT, "tools", "e2e", "baselines", "redesign-shell.json");
const OUTPUT = process.env.RED_VISUAL_ARTIFACT_DIR || join(tmpdir(), "red-visual-regression");
const update = process.argv.includes("--update");
const print = process.argv.includes("--print");
const scenarios = [
  { id: "shell", route: "dashboard", appRoute: null, primary: ".red-home-2031" },
  { id: "app-learning", route: "learning", appRoute: "learning", primary: ".red-learning-calm" },
];

if (!existsSync(join(BUILD_ROOT, "react", "index.html"))) throw new Error("react/ fehlt - zuerst die App bauen.");
mkdirSync(OUTPUT, { recursive: true });
const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer(BUILD_ROOT);
const browser = await chromium.launch({ executablePath, args: ["--no-sandbox"] });
const actual = {};
try {
  for (const scenario of scenarios) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 960 }, colorScheme: "dark", reducedMotion: "reduce", deviceScaleFactor: 1, timezoneId: "UTC" });
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date("2026-10-30T12:00:00Z"));
    await setzeAuditSpeicher(page, { appRoute: scenario.appRoute });
    await page.goto(`${base}?visual=${scenario.id}#/${scenario.route}`, { waitUntil: "domcontentloaded", timeout: 20_000 });
    await page.waitForSelector(".red-os-shell", { timeout: 10_000 });
    // Capture the real current view, never a loader or a removed legacy selector.
    await page.locator(scenario.primary).waitFor({ state: "visible", timeout: 15_000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    actual[scenario.id] = await page.evaluate((primarySelector) => {
      const shell = document.querySelector(".red-os-shell");
      const rect = (selector) => {
        const element = document.querySelector(selector); if (!element) return null;
        const box = element.getBoundingClientRect(); const style = getComputedStyle(element);
        return { visible: style.display !== "none" && style.visibility !== "hidden" && box.width > 0 && box.height > 0, x: Math.round(box.x), y: Math.round(box.y), right: Math.round(innerWidth - box.right), bottom: Math.round(innerHeight - box.bottom), width: Math.round(box.width), height: Math.round(box.height) };
      };
      const css = getComputedStyle(shell);
      return {
        mode: shell.getAttribute("data-app-modus") === "1" ? shell.getAttribute("data-active-app") : "alle",
        theme: shell.getAttribute("data-theme-mode"),
        colors: { bg: css.getPropertyValue("--bg").trim(), text: css.getPropertyValue("--shell-text").trim(), accent: css.getPropertyValue("--active-accent").trim() },
        shell: rect(".red-os-shell"), sidebar: rect(".red-sidebar"), topbar: rect(".red-topbar"), workspace: rect(".red-workspace"), mainContent: rect(".red-main-content"), primaryContent: rect(primarySelector), dock: rect(".red-dock"), profile: rect(".red-profile-header-button"),
        h1: document.querySelector("h1")?.textContent?.replace(/\s+/g, " ").trim() ?? null,
      };
    }, scenario.primary);
    if (!actual[scenario.id].primaryContent?.visible || !actual[scenario.id].h1) {
      throw new Error(`${scenario.id}: aktuelle Hauptansicht fehlt im visuellen Snapshot`);
    }
    await page.screenshot({ path: join(OUTPUT, `${scenario.id}.png`), fullPage: true });
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}

if (print) {
  console.log(JSON.stringify(actual, null, 2));
  if (!update) process.exit(0);
}
if (update) {
  mkdirSync(join(ROOT, "tools", "e2e", "baselines"), { recursive: true });
  writeFileSync(BASELINE, `${JSON.stringify(actual, null, 2)}\n`);
  console.log(`VISUAL-BASELINE aktualisiert: ${BASELINE}`);
  process.exit(0);
}
if (!existsSync(BASELINE)) throw new Error(`Baseline fehlt: ${BASELINE}`);
const expected = JSON.parse(readFileSync(BASELINE, "utf8"));
const failures = [];
const compare = (expectedValue, actualValue, path = "") => {
  if (typeof expectedValue === "number" && typeof actualValue === "number") {
    if (Math.abs(expectedValue - actualValue) > 4) failures.push(`${path}: ${actualValue} statt ${expectedValue}`);
    return;
  }
  if (expectedValue && typeof expectedValue === "object") {
    for (const key of Object.keys(expectedValue)) compare(expectedValue[key], actualValue?.[key], path ? `${path}.${key}` : key);
    return;
  }
  if (expectedValue !== actualValue) failures.push(`${path}: ${JSON.stringify(actualValue)} statt ${JSON.stringify(expectedValue)}`);
};
compare(expected, actual);
if (failures.length) {
  console.error(`VISUELLE REGRESSION (${failures.length}) - Screenshots: ${OUTPUT}`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}
console.log(`VISUAL-REGRESSION OK: Shell und App-Modus stabil. Screenshots: ${OUTPUT}`);
