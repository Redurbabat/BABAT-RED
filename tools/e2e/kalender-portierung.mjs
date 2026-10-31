/** Built application, isolated browser contexts, synthetic calendar data only. */
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { ROOT, ladeChromium, starteReactServer } from "./redesign-browser-helpers.mjs";

const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const browser = await chromium.launch({ executablePath });
const output = join(ROOT, "tools/ios-webview-app/build/kalender-portierung");
await mkdir(output, { recursive: true });
try {
  for (const width of [390, 430, 1440]) for (const mode of ["hell", "dunkel"]) {
    const context = await browser.newContext({ viewport: { width, height: width < 500 ? 932 : 900 },
      reducedMotion: "reduce", hasTouch: width < 500, isMobile: width < 500, serviceWorkers: "block" });
    const page = await context.newPage(), errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.addInitScript(({ mode }) => {
      if (!localStorage.getItem("meinOrganizer_v4")) localStorage.setItem("meinOrganizer_v4", JSON.stringify({ schemaVersion: 2, theme: { mode },
        kalender: [{ id: "synthetic-series", title: "Synthetische Serie", date: "2026-10-24", endDate: "", time: "09:30", endTime: "10:30",
          ort: "Test", catId: "k1", recur: "daily", recurUntil: "2026-10-27", note: "Nur synthetische Testdaten #Test @Testperson", prio: "hoch",
          checklist: [{ id: "test-item", text: "Vorhandener Testpunkt", done: true }] }] }));
      localStorage.setItem("redOs.calendarAnchor", "2026-10-25");
      sessionStorage.setItem("redOs.booted", "1");
    }, { mode });
    const cell = date => page.getByRole("gridcell").filter({ has: page.getByRole("button", { name: `Termin am ${date} erstellen`, exact: true }) });
    const occurrence = date => cell(date).locator(".calendar-event-chip").filter({ hasText: "Synthetische Serie" });
    const open = async date => { await occurrence(date).click(); return page.getByRole("dialog"); };
    const dateField = dialog => dialog.getByLabel("Startdatum", { exact: true });
    try {
      await page.goto(base + "#/kalendermonat", { waitUntil: "domcontentloaded" });
      await occurrence("2026-10-25").waitFor();
      await page.screenshot({ path: join(output, `${width}-${mode}-before.png`), fullPage: true });
      let dialog = await open("2026-10-25");
      assert.equal(await dateField(dialog).inputValue(), "2026-10-24", "expanded occurrence must not move the series anchor");
      assert.equal(await dialog.getByLabel("Priorität", { exact: true }).inputValue(), "hoch");
      assert.equal(await dialog.getByLabel("Punkt-Text", { exact: true }).inputValue(), "Vorhandener Testpunkt");
      assert.ok(await dialog.getByRole("textbox", { name: "Titel", exact: true }).evaluate(element => element === document.activeElement));
      await dialog.getByLabel("Punkt-Text", { exact: true }).fill("Nicht speichern");
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state: "detached" });
      assert.ok(await occurrence("2026-10-25").evaluate(element => element === document.activeElement), "Escape restores trigger focus");

      dialog = await open("2026-10-25");
      assert.equal(await dialog.getByLabel("Punkt-Text", { exact: true }).inputValue(), "Vorhandener Testpunkt", "cancel never mutates the original checklist");
      await dialog.getByRole("button", { name: "Termin anheften", exact: true }).click();
      assert.equal(await dialog.getByRole("button", { name: "Termin lösen", exact: true }).getAttribute("aria-pressed"), "true");
      await dialog.getByText("Link, Farbe & Serienausnahmen", { exact: true }).click();
      await dialog.getByLabel("Termin-Link (HTTP/HTTPS)", { exact: true }).fill("example.org/test");
      await dialog.getByLabel("Eigene Terminfarbe (leer = Kategorie)", { exact: true }).fill("#abcdef");
      await dialog.getByLabel("Status", { exact: true }).selectOption("verpasst");
      await dialog.getByLabel("Serientag auslassen", { exact: true }).fill("2026-10-25");
      const skip = dialog.getByRole("button", { name: "Tag auslassen", exact: true });
      const target = await skip.boundingBox();
      assert.ok(target.height >= 44 && target.width >= 44, `touch target ${JSON.stringify(target)}`);
      await skip.click();
      const preview = await dialog.locator(".calendar-recurrence-row p").innerText();
      assert.ok(!preview.includes("25.10.2026") && preview.includes("26.10.2026"));
      // Tab stays in the modal, including when wrapping at its ends.
      await dialog.getByRole("button", { name: "Speichern", exact: true }).focus();
      await page.keyboard.press("Tab");
      assert.ok(await dialog.evaluate(element => element.contains(document.activeElement)));
      await page.screenshot({ path: join(output, `${width}-${mode}-details.png`) });
      const palette = await dialog.evaluate(element => ({ background: getComputedStyle(element).backgroundColor }));
      assert.equal(palette.background, mode === "hell" ? "rgb(255, 255, 255)" : "rgb(26, 26, 26)");
      const primary = await dialog.getByRole("button", { name: "Speichern", exact: true }).evaluate(element => ({ background: getComputedStyle(element).backgroundColor, color: getComputedStyle(element).color }));
      assert.equal(primary.background, mode === "hell" ? "rgb(91, 60, 224)" : "rgb(109, 74, 255)", "save is a primary action, not the legacy danger red");
      assert.equal(primary.color, "rgb(255, 255, 255)");
      assert.ok(await dialog.evaluate(element => element.scrollWidth <= element.clientWidth + 2), "dialog has no horizontal overflow");
      await dialog.getByRole("button", { name: "Speichern", exact: true }).click();
      await dialog.waitFor({ state: "detached" });
      assert.equal(await occurrence("2026-10-25").count(), 0, "excluded day disappears from the real month view");
      await occurrence("2026-10-26").waitFor();
      assert.ok((await occurrence("2026-10-26").innerText()).includes("verpasst"));
      assert.equal(await occurrence("2026-10-26").evaluate(element => element.style.getPropertyValue("--event-color")), "#abcdef");
      await page.screenshot({ path: join(output, `${width}-${mode}-after.png`), fullPage: true });

      await page.getByText("Kalender-Schnellzugriff", { exact: true }).click();
      await page.getByRole("button", { name: "Angeheftet: Synthetische Serie öffnen", exact: true }).click();
      dialog = page.getByRole("dialog");
      assert.equal(await dateField(dialog).inputValue(), "2026-10-24");
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state: "detached" });
      assert.equal(await page.getByRole("button", { name: "Zuletzt: Synthetische Serie öffnen", exact: true }).count(), 1);
      await page.getByText("Suche verfeinern", { exact: true }).click();
      await page.getByLabel("Tagfilter", { exact: true }).selectOption("test");
      await page.getByLabel("Personenfilter", { exact: true }).selectOption("testperson");
      await page.getByLabel("Mindestens Minuten", { exact: true }).fill("60");
      for (const control of await page.locator(".calendar-tool-grid input, .calendar-tool-grid select").all()) {
        const size = await control.boundingBox();
        assert.ok(size.height >= 44 && size.width >= 44, `filter touch target ${JSON.stringify(size)}`);
      }
      assert.equal(await page.locator(".calendar-event-chip").count(), 3);
      await page.getByLabel("Statusfilter", { exact: true }).selectOption("offen");
      assert.equal(await page.locator(".calendar-event-chip").count(), 0);
      await page.getByLabel("Statusfilter", { exact: true }).selectOption("verpasst");
      await page.getByLabel("Datumsphrasen erkennen", { exact: false }).check();
      await page.getByRole("textbox", { name: "Kalender durchsuchen", exact: true }).fill("Serie 26.10.2026");
      assert.equal(await page.locator(".calendar-event-chip").count(), 1);
      await occurrence("2026-10-26").waitFor();
      await page.screenshot({ path: join(output, `${width}-${mode}-filters.png`) });
      await page.getByRole("button", { name: "Zusatzfilter zurücksetzen", exact: true }).click();
      await page.getByRole("textbox", { name: "Kalender durchsuchen", exact: true }).fill("");

      for (const type of ["ICS", "CSV"]) {
        const pending = page.waitForEvent("download");
        await page.getByRole("button", { name: `Als ${type} exportieren`, exact: true }).click();
        const download = await pending;
        const stream = await download.createReadStream(), chunks = [];
        for await (const chunk of stream) chunks.push(chunk);
        const text = Buffer.concat(chunks).toString("utf8");
        assert.ok(text.includes(type === "ICS" ? "EXDATE:20261025T093000" : "RedMetadatenV1"));
        assert.ok(text.includes("Vorhandener Testpunkt"), "actual export retains the checklist");
        assert.ok(!text.includes("Nicht speichern"));
      }
      await page.reload({ waitUntil: "domcontentloaded" });
      dialog = await open("2026-10-26");
      assert.equal(await dateField(dialog).inputValue(), "2026-10-24", "saved original series survives reopening");
      assert.equal(await dialog.getByLabel("Status", { exact: true }).inputValue(), "verpasst");
      assert.equal(await dialog.getByRole("button", { name: "Termin lösen", exact: true }).getAttribute("aria-pressed"), "true", "pin survives real reopening");
      assert.equal(await dialog.getByLabel("Punkt-Text", { exact: true }).inputValue(), "Vorhandener Testpunkt");
      await dialog.getByText("Link, Farbe & Serienausnahmen", { exact: true }).click();
      assert.equal(await dialog.getByLabel("Termin-Link (HTTP/HTTPS)", { exact: true }).inputValue(), "https://example.org/test");
      await dialog.getByRole("button", { name: "25.10.2026 wieder einschliessen", exact: true }).click();
      await dialog.getByRole("button", { name: "Speichern", exact: true }).click();
      await dialog.waitFor({ state: "detached" });
      await occurrence("2026-10-25").waitFor();
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2));
      assert.deepEqual(errors, []);
      console.log(`OK ${width}/${mode}: series, cancel, checklist, focus, exceptions, status/color, exports, pins/recent, real combined filters, persistence, no overflow/errors`);
    } catch (error) {
      await page.screenshot({ path: join(output, `${width}-${mode}-failure.png`), fullPage: true });
      console.log("Calendar diagnostics:", errors, (await page.locator("body").innerText()).slice(-2200));
      throw error;
    } finally { await context.close(); }
  }
} finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
