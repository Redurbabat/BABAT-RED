/** Quiet knowledge UI with synthetic notes only; no access to user vaults. */
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { ROOT, ladeChromium, setzeAuditSpeicher, starteReactServer } from "./redesign-browser-helpers.mjs";
const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const browser = await chromium.launch({ executablePath });
const output = join(ROOT, "artifacts", "quiet-knowledge");
await mkdir(output, { recursive: true });
try {
  for (const [name, width, height, mode] of [
    ["desktop-dark", 1440, 900, "dunkel"], ["desktop-light", 1440, 900, "hell"],
    ["laptop", 1366, 768, "dunkel"], ["tablet", 820, 1180, "hell"],
    ["mobile-dark", 390, 844, "dunkel"], ["mobile-light", 390, 844, "hell"],
  ]) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await setzeAuditSpeicher(page, { mode });
    await page.goto(base + "#/knowledge", { waitUntil: "domcontentloaded" });
    await page.locator(".red-brain-calm").waitFor();
    assert.equal(await page.locator(".red-brain-calm details[open]").count(), 0);
    assert.equal(await page.locator(".brain-pulse-map canvas").count(), 0);
    assert.equal(await page.getByRole("button", { name: "Notiz speichern", exact: true }).isDisabled(), true);
    const capture = page.getByRole("textbox", { name: "Einen Gedanken festhalten" });
    await capture.fill("UI-Wissensnotiz");
    await capture.press("Enter");
    await page.locator(".red-brain-recent").getByText("UI-Wissensnotiz", { exact: true }).waitFor();
    assert.equal(await capture.inputValue(), "");
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}").redOs?.notizen?.some((note) => note.titel === "UI-Wissensnotiz"));
    await page.screenshot({ path: join(output, name + "-knowledge.png") });
    const tools = page.locator(".red-brain-calm summary").filter({ hasText: "Werkzeuge zum Weiterdenken" });
    await tools.focus();
    await page.keyboard.press("Enter");
    assert.equal(await page.locator(".red-brain-tools button:visible").count(), 12);
    const filter = page.getByRole("searchbox", { name: "Werkzeuge filtern" });
    await filter.fill("Wiki");
    assert.equal(await page.locator(".red-brain-tools button").count(), 2);
    await filter.fill("xyz-nichts");
    assert.equal(await page.getByText("Kein Werkzeug gefunden. Versuche einen anderen Suchbegriff.").isVisible(), true);
    await tools.click();
    await tools.click();
    assert.equal(await filter.inputValue(), "xyz-nichts", "collapsed controls retain their state");
    await tools.click();
    const network = page.locator(".red-brain-calm summary").filter({ hasText: "Wissensnetz und Themen" });
    await network.click();
    await page.locator(".brain-pulse-map canvas").waitFor();
    await page.locator(".red-brain-calm details[open]").screenshot({ path: join(output, name + "-network.png") });
    await network.click();
    await page.locator(".brain-pulse-map canvas").waitFor({ state: "detached" });
    await page.locator(".red-brain-entries").getByRole("button", { name: /Notizen öffnen/ }).click();
    await page.locator(".red-notes-calm").waitFor();
    assert.equal(await page.locator(".red-notes-calm > details[open]").count(), 0);
    const view = page.getByRole("combobox", { name: "Ansicht", exact: true });
    assert.equal(await view.locator("option").count(), 5);
    const folders = page.locator(".red-notes-folders > summary");
    await folders.click();
    assert.equal(await page.locator(".red-notes-folders").getByRole("button").count() >= 8, true);
    await folders.click();
    const activity = page.locator(".red-notes-workspace summary").filter({ hasText: "Schreibaktivität" });
    await activity.click();
    await activity.click();
    await page.locator(".red-notes-header").scrollIntoViewIfNeeded();
    await page.screenshot({ path: join(output, name + "-notes.png") });
    for (const selected of ["graph", "denken", "tabelle", "kanban", "liste"]) {
      await view.selectOption(selected);
      assert.equal(await view.inputValue(), selected);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), name + " " + selected + " width");
    }
    await page.getByRole("button", { name: "Notiz UI-Wissensnotiz öffnen", exact: true }).click();
    await page.getByRole("heading", { name: "UI-Wissensnotiz", exact: true }).first().waitFor();
    await view.selectOption("graph");
    await page.getByRole("button", { name: "＋ Notiz", exact: true }).click();
    assert.equal(await view.inputValue(), "liste", "creating from a graph opens the editor");
    await page.getByRole("textbox", { name: "Titel", exact: true }).fill("UI-Bearbeitet");
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}").redOs?.notizen?.some((note) => note.titel === "UI-Bearbeitet"));
    const management = page.locator(".red-notes-calm > details > summary").filter({ hasText: "Tagesnotizen und Verwaltung" });
    await management.click();
    assert.equal(await page.getByRole("button", { name: "⬇️ Obsidian", exact: true }).isVisible(), true);
    await page.getByRole("button", { name: "📅 Heute", exact: true }).click();
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}").redOs?.notizen?.some((note) => note.titel.startsWith("Daily ")));
    await management.click();
    assert.deepEqual(errors, []);
    console.log("OK " + name + ": capture, stored notes, 12 tools, lazy graph, five views, daily note");
    await context.close();
  }
} finally { await browser.close(); server.close(); }
