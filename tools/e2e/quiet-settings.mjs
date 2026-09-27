/** Calm settings overview: isolated synthetic preferences only, never user data. */
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { ROOT, ladeChromium, setzeAuditSpeicher, starteReactServer } from "./redesign-browser-helpers.mjs";

const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const browser = await chromium.launch({ executablePath });
const output = join(ROOT, "artifacts", "quiet-settings");
await mkdir(output, { recursive: true });

const profiles = [
  ["desktop-dark", 1440, 960, "dunkel", "normal", "current"],
  ["desktop-light", 1440, 960, "hell", "normal", "stale"],
  ["tablet", 820, 1100, "hell", "normal", "invalid"],
  ["mobile", 390, 900, "hell", "normal", "missing"],
  ["reduced", 390, 900, "dunkel", "reduced", "current"],
  ["minimal", 1440, 960, "dunkel", "minimal", "current"],
  ["low-power", 390, 900, "hell", "low-power", "future"],
];

function backupValue(kind) {
  if (kind === "missing") return undefined;
  if (kind === "invalid") return "kein-datum";
  return new Date(Date.now() - (kind === "stale" ? 8 : kind === "future" ? -1 : 1) * 86_400_000).toISOString();
}

async function openSettings(page, base) {
  await page.goto(base + "#/settings", { waitUntil: "domcontentloaded" });
  const overview = page.locator(".red-settings-overview");
  await overview.waitFor();
  return overview;
}

try {
  for (const [name, width, height, mode, preference, backupKind] of profiles) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: preference === "reduced" ? "reduce" : "no-preference" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await setzeAuditSpeicher(page, { mode });
    if (preference === "low-power") await page.addInitScript(() => Object.defineProperty(navigator, "connection", { configurable: true, value: { saveData: true, effectiveType: "4g" } }));
    await page.addInitScript(({ backup }) => {
      const key = "meinOrganizer_v4";
      const state = JSON.parse(localStorage.getItem(key) || "{}");
      state.profil = { ...(state.profil || {}), name: "Testprofil", rolle: "Lokaler Test" };
      state.theme = { ...(state.theme || {}), accent: "#7757d9" };
      state.settings = { ...(state.settings || {}), fontSize: "mittel" };
      if (backup) state.settings.lastBackup = backup;
      else delete state.settings.lastBackup;
      localStorage.setItem(key, JSON.stringify(state));
    }, { backup: backupValue(backupKind) });

    const overview = await openSettings(page, base);
    await page.evaluate((value) => { document.querySelector(".red-os-shell").dataset.redEffects = value === "minimal" ? "minimal" : "red"; }, preference);
    await overview.getByRole("heading", { name: "System & Präferenzen", exact: true }).waitFor();
    assert.equal(await page.locator(".space-command-stage").count(), 0, name + " does not mount the old 3D settings scene");
    assert.equal(await overview.locator(".red-settings-overview-direct .ui-touch-list-row-content").count(), 3);
    assert.equal(await overview.getByText("Testprofil", { exact: true }).isVisible(), true);
    assert.equal((await overview.locator(".red-settings-overview-state strong").textContent())?.trim(), backupKind === "current" ? "Backup-Export aktuell" : backupKind === "stale" ? "Backup-Export erneuern" : ["invalid", "future"].includes(backupKind) ? "Backup-Export prüfen" : "Backup exportieren");
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), name + " no horizontal overflow");
    if (width <= 640) {
      const tooSmall = await overview.locator("button:visible").evaluateAll((elements) => elements
        .map((element) => ({ text: element.textContent?.trim(), height: element.getBoundingClientRect().height }))
        .filter((entry) => entry.height < 44));
      assert.deepEqual(tooSmall, [], name + " all visible setting targets meet the mobile touch minimum");
    }
    await page.waitForTimeout(250);
    await page.screenshot({ path: join(output, name + "-overview.png") });

    const disclosure = overview.locator(".red-disclosure");
    assert.equal(await disclosure.evaluate((element) => element.open), false);
    await disclosure.locator("summary").click();
    assert.equal(await disclosure.evaluate((element) => element.open), true);
    const moreRows = disclosure.locator(".red-settings-overview-row");
    assert.equal(await moreRows.count(), 9);
    assert.equal(await moreRows.first().evaluate((element) => getComputedStyle(element).animationName !== "none"), preference === "normal");
    await page.waitForTimeout(250);
    await page.screenshot({ path: join(output, name + "-more.png") });

    if (name === "desktop-dark") {
      await overview.getByRole("button", { name: /Erscheinungsbild/ }).click();
      await page.waitForURL(/#\/settings\/look$/);
      const afterProfile = await openSettings(page, base);
      await afterProfile.getByRole("button", { name: /Bedienung & Sprache/ }).click();
      await page.waitForURL(/#\/settings\/kontrolle$/);
      const afterBackup = await openSettings(page, base);
      await afterBackup.getByRole("button", { name: /Daten & Sicherung/ }).click();
      await page.waitForURL(/#\/settings\/einstellungen$/);
      const afterMore = await openSettings(page, base);
      await afterMore.locator(".red-disclosure summary").click();
      await afterMore.getByRole("button", { name: /Geräte & Freigaben/ }).click();
      await page.waitForURL(/#\/settings\/geraete$/);
      const afterDevices = await openSettings(page, base);
      await afterDevices.locator(".red-disclosure summary").click();
      await afterDevices.getByRole("button", { name: /Raumansicht/ }).click();
      await page.locator(".red-settings-spatial .space-command-stage").waitFor();
      await page.getByRole("button", { name: "Zur Einstellungsübersicht", exact: true }).click();
      await page.locator(".red-settings-overview").waitFor();
      assert.equal(await page.locator(".space-command-stage").count(), 0, "closing the spatial view unmounts its scene");
      await page.getByRole("button", { name: "Profil bearbeiten – Testprofil", exact: true }).click();
      await page.waitForURL(/#\/settings\/einstellungen$/);
    }

    assert.deepEqual(errors, [], name + " no browser errors");
    console.log("OK " + name + ": calm overview, backup status, disclosure, motion and responsive targets");
    await context.close();
  }

  const jumpContext = await browser.newContext({ viewport: { width: 1440, height: 960 } });
  const jumpPage = await jumpContext.newPage();
  await setzeAuditSpeicher(jumpPage, { mode: "dunkel" });
  await jumpPage.addInitScript(() => sessionStorage.setItem("redSettings.jumpKat", "daten"));
  await jumpPage.goto(base + "#/settings", { waitUntil: "domcontentloaded" });
  await jumpPage.waitForURL(/#\/settings\/kontrolle$/);
  await jumpPage.getByLabel("Einstellung suchen", { exact: true }).waitFor();
  assert.equal(await jumpPage.evaluate(() => sessionStorage.getItem("redSettings.jumpKat")), null, "settings forwards the existing system jump to its real category");
  await jumpContext.close();
} finally {
  await browser.close();
  server.close();
}
