/** Built-app startup, lazy dialogs and audio handoff. Synthetic local data only. */
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { ROOT, ladeChromium, setzeAuditSpeicher, starteReactServer } from "./redesign-browser-helpers.mjs";

const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const browser = await chromium.launch({ executablePath });
const output = join(ROOT, "artifacts", "startup-boundaries");
await mkdir(output, { recursive: true });
try {
  for (const width of [360, 390, 430, 1440]) for (const mode of ["hell", "dunkel"]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    const page = await context.newPage(), errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await setzeAuditSpeicher(page, { mode });
    await page.goto(base + "#/dashboard", { waitUntil: "domcontentloaded" });
    const trigger = page.getByRole("button", { name: "Profil und App-Wechsel öffnen", exact: true }).filter({ visible: true });
    await trigger.waitFor();
    const box = await trigger.boundingBox();
    assert.ok(box.width >= 44 && box.height >= 44, "profile trigger is styled before the dialog loads");
    const initialAssets = await page.evaluate(() => performance.getEntriesByType("resource").map(entry => entry.name));
    for (const optional of ["MiniPlayer-", "PlayerEngine-", "SoundEngine-", "RedAppSwitcher-", "RedProfilePopover-"]) {
      assert.ok(!initialAssets.some(name => name.includes(optional) && name.endsWith(".js")), optional + " was loaded before use");
    }
    assert.equal(await page.locator("[data-mini-player]").count(), 0);
    await trigger.click();
    const profile = page.getByRole("dialog", { name: "Profil und Bereichswechsel", exact: true });
    await profile.waitFor();
    await page.waitForFunction(() => document.querySelector('.red-profile-popover')?.contains(document.activeElement));
    await page.keyboard.press("Escape");
    await profile.waitFor({ state: "detached" });
    assert.equal(await trigger.evaluate(element => element === document.activeElement), true, "focus returns after lazy dialog closes");
    await trigger.click();
    await profile.waitFor();
    await profile.locator(".red-profile-switch-app").click();
    const switcher = page.getByRole("dialog", { name: "Bereich wechseln", exact: true });
    await switcher.waitFor();
    await page.getByRole("searchbox", { name: "Bereich suchen", exact: true }).fill("Finanz");
    assert.ok(await switcher.getByRole("button").count() > 2);
    await page.screenshot({ path: join(output, `${width}-${mode}-switcher.png`) });
    await page.keyboard.press("Escape");
    await switcher.waitFor({ state: "detached" });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2));
    assert.deepEqual(errors, []);
    console.log(`OK ${width}/${mode}: silent startup, lazy dialogs, focus return and search`);
    await context.close();
  }

  // Restore an existing paused queue at boot; changing route must retain its controls.
  const savedContext = await browser.newContext({ viewport: { width: 390, height: 900 }, reducedMotion: "reduce" });
  const savedPage = await savedContext.newPage();
  await setzeAuditSpeicher(savedPage);
  await savedPage.addInitScript(() => localStorage.setItem("redOs.musikPlayer", JSON.stringify({ index: 0, positionS: 23, queue: [{ id: "synthetic-track", titel: "Testwarteschlange" }] })));
  await savedPage.goto(base + "#/dashboard", { waitUntil: "domcontentloaded" });
  const player = savedPage.getByRole("region", { name: "Mini-Player", exact: true });
  await player.waitFor();
  assert.equal(await player.locator('[data-e2e="mini-track"]').textContent(), "Testwarteschlange");
  assert.equal(await savedPage.evaluate(() => window.__redPlayer.status().positionS), 23);
  await savedPage.evaluate(() => { location.hash = "#/knowledge"; });
  await savedPage.locator(".red-brain-calm").waitFor();
  assert.equal(await player.isVisible(), true);
  await player.getByRole("button", { name: "Titel stoppen", exact: true }).click();
  await player.waitFor({ state: "detached" });
  await savedContext.close();
  console.log("OK paused queue restores, survives navigation and stops");

  // Real user activation starts the sound engine; its payload-free signal mounts the controls.
  const context = await browser.newContext({ viewport: { width: 390, height: 900 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  await setzeAuditSpeicher(page);
  await page.goto(base + "#/music", { waitUntil: "domcontentloaded" });
  await page.locator('[data-klang="regen"]').click();
  const sound = page.getByRole("region", { name: "Mini-Player", exact: true });
  await sound.waitFor();
  await page.evaluate(() => { location.hash = "#/knowledge"; });
  await page.locator(".red-brain-calm").waitFor();
  assert.equal(await page.evaluate(() => window.__redSound.status().spielt), true);
  await sound.getByRole("button", { name: "Pause", exact: true }).click();
  assert.equal(await page.evaluate(() => window.__redSound.status().spielt), false);
  await sound.getByRole("button", { name: "Weiter", exact: true }).click();
  assert.equal(await page.evaluate(() => window.__redSound.status().spielt), true);
  await sound.getByRole("button", { name: "Stopp", exact: true }).click();
  await sound.waitFor({ state: "detached" });
  await context.close();
  console.log("OK sound starts, crosses routes, pauses, resumes and stops");
} finally {
  await browser.close();
  server.close();
}
