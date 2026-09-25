/** Notification/shortcut presentation: isolated local test records, never user data. */
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { ROOT, ladeChromium, setzeAuditSpeicher, starteReactServer } from "./redesign-browser-helpers.mjs";
const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const browser = await chromium.launch({ executablePath });
const output = join(ROOT, "artifacts", "quiet-notifications");
await mkdir(output, { recursive: true });
try {
  for (const [name, width, mode, preference] of [
    ["desktop-dark", 1440, "dunkel", "normal"], ["desktop-light", 1440, "hell", "normal"],
    ["tablet", 820, "hell", "normal"], ["mobile", 390, "hell", "normal"],
    ["reduced", 390, "dunkel", "reduced"], ["minimal", 1440, "dunkel", "minimal"],
    ["low-power", 390, "hell", "low-power"],
  ]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: preference === "reduced" ? "reduce" : "no-preference" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await setzeAuditSpeicher(page, { mode });
    if (preference === "low-power") await page.addInitScript(() => Object.defineProperty(navigator, "connection", { configurable: true, value: { saveData: true, effectiveType: "4g" } }));
    await page.goto(base + "#/dashboard", { waitUntil: "domcontentloaded" });
    await page.locator(".red-home-2031").waitFor();
    await page.waitForFunction(async () => (await indexedDB.databases()).some((db) => db.name === "babat-red-kernel"));
    await page.evaluate(async () => {
      await new Promise((resolve, reject) => {
        const request = indexedDB.open("babat-red-kernel");
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const db = request.result;
          const tx = db.transaction("notifications", "readwrite");
          for (let i = 0; i < 12; i++) tx.objectStore("notifications").put({
            id: "ui-notification-" + i, type: i < 2 ? "warning" : "system", title: "Testhinweis " + (i + 1),
            message: i === 0 ? "Eine längere synthetische Meldung zur Prüfung von Zeilenumbruch und Lesbarkeit auf kleinen Bildschirmen." : "Synthetischer UI-Test. Keine persönlichen Daten.",
            createdAt: new Date(Date.now() - i * 60000).toISOString(), updatedAt: new Date().toISOString(), revision: 1, privacyClass: "normal",
          });
          tx.oncomplete = () => { db.close(); resolve(); };
          tx.onerror = () => { db.close(); reject(tx.error); };
        };
      });
    });
    await page.reload({ waitUntil: "domcontentloaded" });
    const trigger = page.locator('.red-notification-trigger:visible');
    await page.getByRole("button", { name: "12 ungelesene Hinweise", exact: true }).waitFor();
    await page.evaluate((value) => { document.querySelector(".red-os-shell").dataset.redEffects = value === "minimal" ? "minimal" : "red"; }, preference);
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "Benachrichtigungen", exact: true });
    await dialog.waitFor();
    const rows = dialog.locator(".red-notification-list > button");
    assert.equal(await rows.count(), 8);
    assert.equal(await dialog.locator(".red-notification-list").evaluate((el) => getComputedStyle(el).animationName), preference === "normal" ? "red-notification-arrive" : "none");
    await page.waitForTimeout(250);
    await page.screenshot({ path: join(output, name + "-all.png") });
    await dialog.getByRole("button", { name: "Weitere 4 anzeigen", exact: true }).click();
    assert.equal(await rows.count(), 12);
    const filter = dialog.getByRole("group", { name: "Hinweise filtern" });
    const before = await filter.evaluate((el) => getComputedStyle(el, "::before").transform);
    await filter.getByRole("button", { name: "Warnungen 2", exact: true }).click();
    assert.equal(await rows.count(), 2);
    await page.waitForTimeout(250);
    assert.notEqual(await filter.evaluate((el) => getComputedStyle(el, "::before").transform), before);
    assert.equal(await filter.evaluate((el) => parseFloat(getComputedStyle(el, "::before").transitionDuration) > .01), preference === "normal");
    assert.equal(await dialog.getByText("Gilt für alle 12 ungelesenen Hinweise.").isVisible(), true);
    assert.equal(await rows.evaluateAll((elements) => elements.every((el) => el.scrollWidth <= el.clientWidth + 1)), true);
    await page.screenshot({ path: join(output, name + "-warnings.png") });
    // Fail notification writes until explicit recovery, in this synthetic profile only.
    await page.evaluate(() => {
      const original = IDBObjectStore.prototype.put;
      window.__restoreNotificationWrites = () => { IDBObjectStore.prototype.put = original; delete window.__restoreNotificationWrites; };
      IDBObjectStore.prototype.put = function(...args) {
        if (this.name === "notifications") {
          throw new DOMException("Synthetic write failure", "QuotaExceededError");
        }
        return original.apply(this, args);
      };
    });
    await rows.first().click();
    await dialog.getByRole("alert").waitFor();
    assert.equal(await rows.count(), 2, "failed mark-read preserves unread row");
    await page.evaluate(() => window.__restoreNotificationWrites());
    await rows.first().click();
    await dialog.waitFor({ state: "hidden" });
    await page.getByRole("button", { name: "11 ungelesene Hinweise", exact: true }).waitFor();
    assert.equal(await trigger.evaluate((el) => el === document.activeElement), true);
    await trigger.click();
    await dialog.getByRole("button", { name: "Alle als gelesen markieren", exact: true }).click();
    await dialog.getByText("Keine ungelesenen Hinweise", { exact: true }).waitFor();
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    const counts = await page.evaluate(() => new Promise((resolve, reject) => {
      const request = indexedDB.open("babat-red-kernel");
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result, tx = db.transaction("notifications", "readonly"), get = tx.objectStore("notifications").getAll();
        get.onsuccess = () => resolve({ total: get.result.length, read: get.result.filter((n) => !!n.readAt).length });
        tx.oncomplete = () => db.close();
      };
    }));
    assert.deepEqual(counts, { total: 12, read: 12 }, "read marking never deletes records");
    await page.keyboard.press("?");
    const shortcuts = page.getByRole("dialog", { name: "Tastatur-Kürzel", exact: true });
    await shortcuts.waitFor();
    assert.equal(await shortcuts.count(), 1, "only the unified shortcut sheet is present");
    assert.equal(await shortcuts.locator("kbd:visible").count(), 15);
    await page.waitForTimeout(250);
    await page.screenshot({ path: join(output, name + "-shortcuts.png") });
    const moreShortcuts = shortcuts.locator(".red-shortcuts-more");
    assert.equal(await moreShortcuts.evaluate((el) => el.open), false);
    await moreShortcuts.locator("summary").click();
    assert.equal(await moreShortcuts.evaluate((el) => el.open), true);
    assert.equal(await shortcuts.locator("kbd:visible").count(), 20);
    const close = shortcuts.getByRole("button", { name: "Tastatur-Kürzel schließen" });
    await close.focus(); await page.keyboard.press("Shift+Tab");
    assert.equal(await moreShortcuts.locator("summary").evaluate((el) => el === document.activeElement), true);
    await page.keyboard.press("Tab");
    assert.equal(await close.evaluate((el) => el === document.activeElement), true);
    assert.ok(await shortcuts.evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
    await page.keyboard.press("Escape");
    await shortcuts.waitFor({ state: "hidden" });
    assert.equal(await trigger.evaluate((el) => el === document.activeElement), true);
    assert.notEqual(await page.evaluate(() => document.body.style.overflow), "hidden");
    assert.deepEqual(errors, []);
    console.log("OK " + name + ": paging, warning filter, motion, retry, persistent read state, shortcut focus");
    await context.close();
  }
} finally { await browser.close(); server.close(); }
