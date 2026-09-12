/** Local preview acceptance. Synthetic fixtures only; never reads user files.
 * Screen API is mocked with a real canvas MediaStream: this tests cleanup,
 * not OS consent or a two-device connection. Screenshots are disposable output.
 */
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { ROOT, ladeChromium, setzeAuditSpeicher, starteReactServer } from "./redesign-browser-helpers.mjs";

const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const browser = await chromium.launch({ executablePath, headless: true });
const output = join(ROOT, "artifacts", "jarvis-devices");
await mkdir(output, { recursive: true });
const errors = [];
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aM9sAAAAASUVORK5CYII=", "base64");
try {
  for (const variant of [
    { name: "desktop-dark", width: 1440, height: 900, mode: "dunkel" },
    { name: "desktop-light", width: 1440, height: 900, mode: "hell" },
    { name: "mobile-dark", width: 390, height: 844, mode: "dunkel" },
    { name: "mobile-light", width: 390, height: 844, mode: "hell" },
  ]) {
    const context = await browser.newContext({ viewport: { width: variant.width, height: variant.height }, reducedMotion: "reduce" });
    const page = await context.newPage();
    page.on("pageerror", (error) => errors.push(error.message));
    await setzeAuditSpeicher(page, { mode: variant.mode });
    await page.addInitScript(() => {
      navigator.mediaDevices.getDisplayMedia = async () => {
        const canvas = document.createElement("canvas");
        canvas.width = 320; canvas.height = 180;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#202020"; ctx.fillRect(0, 0, 320, 180);
        const stream = canvas.captureStream();
        window.__deviceTestStream = stream;
        return stream;
      };
    });
    await page.goto(`${base}#/dashboard`, { waitUntil: "domcontentloaded" });
    await page.locator(".red-os-shell").waitFor();
    await page.getByRole("button", { name: "JARVIS öffnen", exact: true }).first().click();
    await page.getByRole("button", { name: "Geräte und Freigaben", exact: true }).click();
    await page.getByRole("heading", { name: "Deine Geräte. Klar geordnet." }).waitFor();
    assert.equal(await page.getByRole("button", { name: "Fernsteuerung nicht eingerichtet" }).isDisabled(), true);
    assert.equal(await page.getByRole("button", { name: "Alles stoppen" }).isDisabled(), true);
    assert.equal(await page.locator('input[webkitdirectory]').count(), 1);
    await page.locator('.red-device input[type="file"]').first().setInputFiles([
      { name: "Vorschau.png", mimeType: "image/png", buffer: png },
      { name: "Notiz.txt", mimeType: "text/plain", buffer: Buffer.from("Synthetic test file") },
    ]);
    assert.equal(await page.locator(".red-device-files li").count(), 2);
    await page.getByRole("combobox", { name: "Ansicht", exact: true }).selectOption("image");
    assert.equal(await page.locator(".red-device-files li").count(), 1);
    await page.getByRole("button", { name: "Vorschau: Vorschau.png", exact: true }).click();
    await page.locator(".red-device-preview img").waitFor();
    await page.getByRole("button", { name: "Vorschau schliessen" }).click();
    await page.getByRole("button", { name: "Bildschirm auswählen", exact: true }).click();
    await page.getByLabel("Lokale Bildschirmvorschau").waitFor();
    await page.getByRole("button", { name: "Alles stoppen", exact: true }).click();
    assert.equal(await page.locator(".red-device-files li").count(), 0);
    assert.equal(await page.locator(".red-device-preview").count(), 0);
    assert.equal(await page.evaluate(() => window.__deviceTestStream.getTracks().every((track) => track.readyState === "ended")), true);
    // Switching sections also ends capture.
    await page.getByRole("button", { name: "Bildschirm auswählen", exact: true }).click();
    await page.getByLabel("Lokale Bildschirmvorschau").waitFor();
    await page.getByRole("button", { name: "Assistenz", exact: true }).click();
    assert.equal(await page.evaluate(() => window.__deviceTestStream.getTracks().every((track) => track.readyState === "ended")), true);
    await page.getByRole("button", { name: "Geräte und Freigaben", exact: true }).click();
    await page.locator(".red-jarvis").evaluate((element) => { element.scrollTop = 0; });
    const layout = await page.locator(".red-jarvis").evaluate((element) => {
      const bounds = element.getBoundingClientRect();
      return { fits: bounds.left >= 0 && bounds.right <= innerWidth && bounds.top >= 0 && bounds.bottom <= innerHeight + 1, overflow: element.scrollWidth > element.clientWidth + 1 };
    });
    assert.equal(layout.fits, true);
    assert.equal(layout.overflow, false);
    assert.equal(await page.evaluate(() => {
      const fab = document.querySelector('.red-quick-capture-fab[data-placement="floating"]');
      if (!fab) return true;
      const rect = fab.getBoundingClientRect();
      const top = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
      return !fab.contains(top);
    }), true, "Floating capture button must not cover JARVIS");
    await page.screenshot({ path: join(output, `${variant.name}.png`) });
    await page.keyboard.press("Escape");
    assert.equal(await page.getByRole("dialog", { name: "JARVIS", exact: true }).count(), 0);
    await context.close();
    console.log(`OK ${variant.name}: selection, filters, preview, stop, unmount, layout, Escape`);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server.close();
}
