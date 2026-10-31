/** Actual built UI, isolated profiles and synthetic data only. */
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { ROOT, ladeChromium, starteReactServer } from "./redesign-browser-helpers.mjs";

const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const browser = await chromium.launch({ executablePath });
const output = join(ROOT, "tools/ios-webview-app/build/pr-portierungen");
await mkdir(output, { recursive: true });
const bundle = { typ: "red-settings", version: 1, exportiert: "2026-10-31T10:00:00Z", mode: "dunkel",
  theme: { grad1: "#111111", grad2: "#222222", grad3: "#333333", grad4: "#444444", accent: "#abcdef", bg: "#111111", mode: "dunkel" },
  look: { mode: "performance", anim: "off" }, settings: { fontSize: "gross" }, profile: [] };
try {
  for (const width of [390, 1440]) for (const mode of ["hell", "dunkel"]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce", serviceWorkers: "block" });
    const page = await context.newPage(), errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.addInitScript(({ mode }) => {
      const note = (id, titel, inhalt) => ({ id, titel, inhalt, ordner: "inbox", vorlage: false, favorit: false, erstellt: "2026-10-01T12:00:00Z", geaendert: "2026-10-01T12:00:00Z" });
      localStorage.setItem("meinOrganizer_v4", JSON.stringify({ schemaVersion: 2, theme: { mode },
        redOs: { notizen: [note("target", "Klimawandel", "Synthetisches Ziel."), note("source", "Testbericht", "Der Klimawandel ist hier nur ein Testtext.")] } }));
      sessionStorage.setItem("redOs.booted", "1");
    }, { mode });
    await page.goto(base + "#/knowledge/wissen", { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Notiz Klimawandel öffnen", exact: true }).click();
    await page.getByText("Unverlinkte Erwähnungen", { exact: true }).click();
    const link = page.getByRole("button", { name: "Erwähnung in Testbericht verlinken", exact: true });
    await link.waitFor();
    const box = await link.boundingBox();
    assert.ok(box.height >= 44, `mention action has a real touch target: ${JSON.stringify(box)} / ${await link.evaluate(el => getComputedStyle(el).minHeight)}`);
    await page.screenshot({ path: join(output, `${width}-${mode}-mentions-before.png`) });
    await link.click();
    await page.getByText("Keine unverlinkten Erwähnungen gefunden.", { exact: true }).waitFor();
    const version = await page.evaluate(() => JSON.parse(localStorage.getItem("redOs.notizVersionen")).source[0].inhalt);
    assert.equal(version, "Der Klimawandel ist hier nur ein Testtext.");
    await page.screenshot({ path: join(output, `${width}-${mode}-mentions-after.png`) });

    await page.evaluate(() => { location.hash = "#/settings/kontrolle"; });
    await page.getByText("Profile & Übertragung", { exact: true }).click();
    const pick = async () => {
      const chosen = page.waitForEvent("filechooser");
      await page.getByRole("button", { name: "Einstellungen importieren", exact: true }).click();
      await (await chosen).setFiles({ name: "synthetic-settings.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(bundle)) });
      await page.getByRole("alertdialog", { name: "Einstellungen übernehmen?", exact: true }).waitFor().catch(async error => {
        await page.screenshot({ path: join(output, `${width}-${mode}-import-failure.png`) });
        console.log("Synthetic import diagnostics:", errors, (await page.locator("body").innerText()).slice(-2200));
        throw error;
      });
    };
    const before = await page.evaluate(() => JSON.parse(localStorage.getItem("meinOrganizer_v4")).theme);
    await pick();
    assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem("meinOrganizer_v4")).theme), before, "preview is read-only");
    await page.screenshot({ path: join(output, `${width}-${mode}-import-preview.png`) });
    await page.keyboard.press("Escape");
    await page.getByRole("alertdialog", { name: "Einstellungen übernehmen?", exact: true }).waitFor({ state: "detached" });
    assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem("meinOrganizer_v4")).theme), before, "Escape never imports");
    await pick();
    await page.getByRole("alertdialog").getByRole("button", { name: "Übernehmen", exact: true }).click();
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("meinOrganizer_v4")).theme.accent === "#abcdef");
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2));
    assert.deepEqual(errors, []);
    console.log(`OK ${width}/${mode}: real mention edit + version, read-only import preview, Escape, explicit confirmation, no errors/overflow`);
    await context.close();
  }

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block" });
  const page = await context.newPage(), workerUrls = [], errors = [], diagnostics = [];
  page.on("worker", w => workerUrls.push(w.url()));
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", message => { if (["warning", "error"].includes(message.type())) diagnostics.push(message.text()); });
  page.on("requestfailed", request => diagnostics.push(request.url() + ": " + request.failure()?.errorText));
  await page.addInitScript(() => { sessionStorage.setItem("redOs.booted", "1"); });
  await page.goto(base + "#/atlas", { waitUntil: "domcontentloaded" });
  await page.locator(".atlas-sidebar").getByRole("button", { name: "Karte", exact: true }).click();
  await page.waitForFunction(() => window.__redAtlasKarte?.isSourceLoaded("schweiz")
    && window.__redAtlasKarte.queryRenderedFeatures().length > 0, null, { timeout: 30000 }).catch(async error => {
    console.log("Atlas diagnostics:", workerUrls, errors, diagnostics, (await page.locator("body").innerText()).slice(-1400));
    await page.screenshot({ path: join(output, "atlas-failure.png") });
    throw error;
  });
  const features = await page.evaluate(() => window.__redAtlasKarte.queryRenderedFeatures().length);
  assert.ok(features > 0, "real local vector features are rendered");
  assert.ok(workerUrls.some(url => url.startsWith(new URL(base).origin + "/react/assets/") && /maplibre/.test(url)), "versioned local MapLibre worker actually runs");
  assert.deepEqual(errors, []);
  await page.screenshot({ path: join(output, "atlas-local-worker.png") });
  console.log(`OK Atlas: ${features} rendered features, local worker, no runtime error`);
  await context.close();
} finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
