/** Read/interaction checks for old PRs already present in today's architecture.
 * No user profile, online login, microphone, location or private files. */
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { ROOT, ladeChromium, starteReactServer } from "./redesign-browser-helpers.mjs";
const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const browser = await chromium.launch({ executablePath, args: ["--mute-audio"] });
const output = join(ROOT, "tools/ios-webview-app/build/alt-pr-module");
await mkdir(output, { recursive: true });
try {
  for (const width of [390, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce", serviceWorkers: "block" });
    await context.route("https://**", route => route.abort());
    const page = await context.newPage(), errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.addInitScript(() => {
      localStorage.setItem("meinOrganizer_v4", JSON.stringify({ schemaVersion: 2, theme: { mode: "dunkel" }, atlas: { liveDaten: false } }));
      sessionStorage.setItem("redOs.booted", "1");
    });
    try {
      await page.goto(base + "#/music", { waitUntil: "domcontentloaded" });
      const sound = page.locator('[data-klang="regen"]');
      await sound.click();
      await sound.getByText("⏸ Pause", { exact: true }).waitFor();
      await sound.click();
      await sound.getByText("▶ Weiter", { exact: true }).waitFor();
      await page.locator('[data-e2e="vis-vollbild"]').click();
      await page.getByRole("dialog", { name: "Visualizer Vollbild" }).waitFor();
      await page.keyboard.press("Escape");
      await page.getByRole("dialog", { name: "Visualizer Vollbild" }).waitFor({ state: "detached" });
      await page.locator('[data-bereich="player"]').click();
      for (const name of ["lokal-panel", "dj-panel", "playlist-panel"]) await page.locator(`[data-e2e="${name}"]`).waitFor();
      await page.locator('[data-e2e="dj-bauen"]').click();
      await page.getByText("Mindestens 2 Titel in der Bibliothek nötig", { exact: true }).waitFor();
      await page.screenshot({ path: join(output, `${width}-music-local.png`), fullPage: true });
      const panelIds = await page.locator("button[data-bereich]").evaluateAll(elements => elements.map(element => element.dataset.bereich));
      assert.equal(panelIds.length, 15);
      for (const id of panelIds) {
        await page.locator(`button[data-bereich="${id}"]`).click();
        assert.ok((await page.locator("#red-hauptinhalt").innerText()).length > 100);
      }
      await page.goto(base + "#/atlas", { waitUntil: "domcontentloaded" });
      const sidebar = page.locator(".atlas-sidebar");
      await sidebar.waitFor();
      for (const name of ["Welt (3D)", "Welt-Quiz", "Entdecken", "Vergleich", "Statistik", "Prüfung", "In der Nähe", "ÖV & Linien", "Basel SBB", "Route planen", "Health Routes", "Orte", "Läden", "Schweiz"]) {
        await sidebar.getByRole("button", { name, exact: true }).click();
        assert.ok((await page.locator(".atlas-inhalt").innerText()).length > 20, `real Atlas panel ${name}`);
      }
      await sidebar.getByRole("button", { name: "ÖV & Linien", exact: true }).click();
      await page.screenshot({ path: join(output, `${width}-atlas-transit.png`), fullPage: true });
      assert.deepEqual(errors, []);
      console.log(`OK ${width}: local sound play/pause, visualizer Escape, 15 music panels, real library/DJ/playlist, 14 Atlas panels; no account/mic/location or online service claims`);
    } catch (error) {
      await page.screenshot({ path: join(output, `${width}-failure.png`), fullPage: true });
      console.log("Old PR module diagnostics:", errors, (await page.locator("body").innerText()).slice(-1600));
      throw error;
    } finally { await context.close(); }
  }
} finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
