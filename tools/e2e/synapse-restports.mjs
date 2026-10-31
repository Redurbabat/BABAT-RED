/** Real product interactions, isolated synthetic notes; audio call counting is mocked, not a speaker test. */
import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { ROOT, ladeChromium, starteReactServer } from "./redesign-browser-helpers.mjs";
const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const browser = await chromium.launch({ executablePath });
const output = join(ROOT, "tools/ios-webview-app/build/synapse-restports");
await mkdir(output, { recursive: true });
try {
  for (const [width, mode, sound, reducedMotion = "reduce"] of [[390, "hell", "aus"], [430, "dunkel", "minimal"], [1440, "hell", "aus"], [1440, "dunkel", "minimal"], [428, "hell", "minimal", "no-preference"]]) {
    const context = await browser.newContext({ viewport: { width, height: width === 428 ? 926 : 900 }, reducedMotion, serviceWorkers: "block", hasTouch: width < 500 });
    const page = await context.newPage(), errors = [];
    page.setDefaultTimeout(20000);
    page.on("pageerror", error => errors.push(error.message));
    await page.addInitScript(({ mode, sound }) => {
      if (!localStorage.getItem("meinOrganizer_v4")) {
        const note = (id, titel, inhalt, ordner = "inbox", vorlage = false) => ({ id, titel, inhalt, ordner, vorlage, favorit: false, erstellt: "2026-01-01T12:00:00Z", geaendert: "2026-01-01T12:00:00Z" });
        localStorage.setItem("meinOrganizer_v4", JSON.stringify({ schemaVersion: 2, theme: { mode }, redOs: { notizen: [
          note("alpha", "Alpha", "Beta ist wichtig."), note("beta", "Beta", "Unveränderte Antwort"), note("gamma", "Gamma", "Zweites Testziel"), note("delta", "Delta", "Gamma ist wichtig."), note("archiv", "Archiviert", "Nicht auswählen", "archive"), note("vorlage", "Nur Vorlage", "Nicht auswählen", "inbox", true),
        ] } }));
      }
      localStorage.setItem("redOs.soundStil", sound);
      sessionStorage.setItem("redOs.booted", "1");
      window.__syntheticToneStarts = 0;
      // No audible autoplay; validates whether business logic invokes the existing opt-in path.
      window.AudioContext = class {
        state = "running"; currentTime = 0; destination = {};
        createOscillator() { return { frequency: { value: 0 }, connect: node => node, start: () => { window.__syntheticToneStarts++; }, stop() {} }; }
        createGain() { return { gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }; }
      };
    }, { mode, sound });
    try {
      await page.goto(base + "#/knowledge/wissen", { waitUntil: "domcontentloaded" });
      await page.getByRole("button", { name: "Notiz Alpha öffnen", exact: true }).click();
      await page.getByRole("button", { name: "✏️ Bearbeiten", exact: true }).click();
      const draft = "Beta ist wichtig. Sofortiger Entwurf vor Zufallssprung.";
      await page.getByRole("textbox", { name: "Notiz-Inhalt", exact: true }).fill(draft);
      const random = page.getByRole("button", { name: "Zufällige Notiz", exact: true });
      const rect = await random.boundingBox(); assert.ok(rect.height >= 44 && rect.width >= 44);
      await random.focus(); await page.keyboard.press("Enter");
      // Core startup can legitimately create today's real Daily Note too.
      // Do not assume a two-note collection or make random selection deterministic.
      await page.waitForFunction(() => {
        const title = document.querySelector(".red-notes-workspace > .panel:last-child h2")?.textContent?.trim();
        return title && title !== "Alpha";
      });
      const selected = (await page.locator(".red-notes-workspace > .panel:last-child h2").first().innerText()).trim();
      assert.ok(!["Alpha", "Archiviert", "Nur Vorlage"].includes(selected));
      await page.getByRole("button", { name: "Notiz Alpha öffnen", exact: true }).click();
      await page.getByRole("button", { name: "✏️ Bearbeiten", exact: true }).click();
      assert.equal(await page.getByRole("textbox", { name: "Notiz-Inhalt", exact: true }).inputValue(), draft);
      await page.getByText("Merkzeichen & Kopie", { exact: true }).click();
      await page.evaluate(() => Object.defineProperty(navigator, "share", { configurable: true, value: async data => { window.__syntheticSharedNote = data; } }));
      await page.getByRole("button", { name: "Notiz teilen", exact: true }).click();
      await page.waitForFunction(() => Boolean(window.__syntheticSharedNote));
      assert.deepEqual(await page.evaluate(() => window.__syntheticSharedNote), { title: "Alpha", text: `Alpha\n\n${draft}` });
      const downloads = [];
      page.on("download", file => downloads.push(file));
      await page.evaluate(() => Object.defineProperty(navigator, "share", { configurable: true, value: async () => { window.__syntheticShareAborted = true; throw new DOMException("Cancelled", "AbortError"); } }));
      await page.getByRole("button", { name: "Notiz teilen", exact: true }).click();
      await page.waitForFunction(() => window.__syntheticShareAborted);
      assert.equal(downloads.length, 0, "cancelling share cannot silently export instead");
      await page.evaluate(() => Object.defineProperty(navigator, "share", { configurable: true, value: undefined }));
      const downloadEvent = page.waitForEvent("download");
      await page.getByRole("button", { name: "Notiz teilen", exact: true }).click();
      const download = await downloadEvent;
      assert.equal(download.suggestedFilename(), "Alpha.md");
      assert.ok((await readFile(await download.path(), "utf8")).includes(draft), "fallback exports the actual current note draft");
      await page.screenshot({ path: join(output, `${width}-${mode}-notes.png`) });
      await page.evaluate(() => { location.hash = "#/pflege"; });
      await page.locator('[data-e2e="pflege-annehmen"]').first().waitFor();
      assert.equal(await page.evaluate(() => window.__syntheticToneStarts), 0, "reading and navigation never play success sounds");
      await page.locator('[data-e2e="pflege-annehmen"]').first().click();
      await page.getByRole("status").filter({ hasText: "verbunden" }).waitFor();
      assert.equal(await page.evaluate(() => window.__syntheticToneStarts), sound === "aus" ? 0 : 2, "sound only after confirmed write AND opt-in");
      await page.reload({ waitUntil: "domcontentloaded" });
      await page.evaluate(() => { location.hash = "#/knowledge/wissen"; });
      await page.getByRole("button", { name: "Notiz Alpha öffnen", exact: true }).click();
      await page.getByRole("button", { name: "✏️ Bearbeiten", exact: true }).click();
      assert.ok((await page.getByRole("textbox", { name: "Notiz-Inhalt", exact: true }).inputValue()).includes("[[Beta]]"), "confirmed link survives real reload");

      await page.evaluate(() => { location.hash = "#/wissensgraph"; });
      const dream = page.getByRole("switch", { name: "Traum-Modus – ruhiger Graph", exact: true });
      await dream.waitFor();
      assert.equal(await dream.isChecked(), false);
      const canvas = page.locator('canvas[aria-label^="Universum-Graph"]');
      await canvas.waitFor();
      await page.waitForFunction(() => window.__uniGraph?.knoten?.some(node => node.id === "alpha"));
      await page.getByRole("button", { name: "⏸ Pause", exact: true }).click();
      await page.mouse.move(0, 0);
      await canvas.scrollIntoViewIfNeeded();
      await page.screenshot({ path: join(output, `${width}-${mode}-graph-before.png`) });
      const before = await canvas.evaluate(el => el.toDataURL());
      await dream.focus(); await page.keyboard.press("Space");
      assert.equal(await dream.isChecked(), true);
      assert.equal(await page.evaluate(() => localStorage.getItem("redOs.graphTraum")), "1");
      await page.waitForFunction(before => document.querySelector('canvas[aria-label^="Universum-Graph"]').toDataURL() !== before, before);
      const icons = page.getByRole("switch", { name: "Typ-Icons an Knoten", exact: true });
      assert.equal(await icons.isChecked(), false);
      const beforeIcons = await canvas.evaluate(el => el.toDataURL());
      await icons.focus(); await page.keyboard.press("Space");
      assert.ok(await icons.isChecked());
      assert.equal(await page.evaluate(() => localStorage.getItem("redOs.graphIcons")), "1");
      await page.waitForFunction(before => document.querySelector('canvas[aria-label^="Universum-Graph"]').toDataURL() !== before, beforeIcons);
      await dream.scrollIntoViewIfNeeded();
      await page.screenshot({ path: join(output, `${width}-${mode}-graph-control.png`) });
      const pixels = await canvas.evaluate(el => {
        const rgba = el.getContext("2d").getImageData(0, 0, el.width, el.height).data;
        let visible = 0; for (let i = 3; i < rgba.length; i += 4) if (rgba[i]) visible++; return visible;
      });
      assert.ok(pixels > 1000, "real renderer paints visible content, not a blank mock");
      await canvas.scrollIntoViewIfNeeded();
      await page.screenshot({ path: join(output, `${width}-${mode}-graph-after.png`) });
      await page.reload({ waitUntil: "domcontentloaded" });
      await page.getByRole("switch", { name: "Traum-Modus – ruhiger Graph", exact: true }).waitFor();
      assert.ok(await page.getByRole("switch", { name: "Traum-Modus – ruhiger Graph", exact: true }).isChecked());
      assert.ok(await page.getByRole("switch", { name: "Typ-Icons an Knoten", exact: true }).isChecked());
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2));
      await page.getByRole("switch", { name: "Traum-Modus – ruhiger Graph", exact: true }).uncheck();
      assert.equal(await page.evaluate(() => localStorage.getItem("redOs.graphTraum")), "0");
      await page.getByRole("switch", { name: "Typ-Icons an Knoten", exact: true }).uncheck();
      assert.equal(await page.evaluate(() => localStorage.getItem("redOs.graphIcons")), "0");

      // Last operation: preserve the global storage-error protection, do not dismiss it.
      await page.evaluate(() => { location.hash = "#/pflege"; });
      await page.locator('[data-e2e="pflege-annehmen"]').first().waitFor();
      const payload = await page.evaluate(() => localStorage.getItem("meinOrganizer_v4"));
      const toneBefore = await page.evaluate(() => window.__syntheticToneStarts);
      await page.evaluate(() => {
        const original = Storage.prototype.setItem;
        window.__restoreSyntheticStorage = () => { Storage.prototype.setItem = original; };
        Storage.prototype.setItem = function(key, value) {
          if (key === "meinOrganizer_v4") throw new DOMException("Synthetic quota failure", "QuotaExceededError");
          return original.call(this, key, value);
        };
      });
      try {
        await page.locator('[data-e2e="pflege-annehmen"]').first().click();
        await page.getByRole("status").filter({ hasText: "Verbindung nicht gespeichert" }).waitFor();
      } finally { await page.evaluate(() => { window.__restoreSyntheticStorage(); delete window.__restoreSyntheticStorage; }); }
      assert.equal(await page.evaluate(() => localStorage.getItem("meinOrganizer_v4")), payload);
      assert.equal(await page.evaluate(() => window.__syntheticToneStarts), toneBefore, "failed writes never play success sounds");
      assert.deepEqual(errors, []);
      console.log(`OK ${width}/${mode}/${sound}: random-note draft safety, share/cancel/real MD download, confirmed link/reload/opt-in sound/quota, real graph pixels/dream/icons/persistence/keyboard/overflow`);
    } catch (error) {
      await page.screenshot({ path: join(output, `${width}-${mode}-failure.png`), fullPage: true });
      console.error("Synapse diagnostics:", errors, (await page.locator("body").innerText()).slice(-900));
      throw error;
    } finally { await context.close(); }
  }
} finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
