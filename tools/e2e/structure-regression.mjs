/** Structural refactor regression: synthetic local data, no model requests. */
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { ROOT, ladeChromium, setzeAuditSpeicher, starteReactServer } from "./redesign-browser-helpers.mjs";

const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const browser = await chromium.launch({ executablePath });
const output = join(ROOT, "artifacts", "structure-regression");
await mkdir(output, { recursive: true });
try {
  for (const width of [360, 390, 430, 1440]) {
    for (const mode of ["hell", "dunkel"]) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      await setzeAuditSpeicher(page, { mode });
      await context.route("**/*", route => new URL(route.request().url()).origin === new URL(base).origin
        ? route.continue() : route.abort());
      await page.goto(base + "#/lexis", { waitUntil: "domcontentloaded" });
      await page.getByRole("button", { name: "🔎 Entdecken", exact: true }).click();
      await page.getByRole("button", { name: "➕ Eigenes Wort", exact: true }).click();
      await page.getByRole("textbox", { name: "Neues Wort", exact: true }).fill("struktur-test");
      await page.getByRole("textbox", { name: "Übersetzung", exact: true }).fill("Strukturprüfung");
      await page.getByRole("textbox", { name: "Import-Liste", exact: true }).fill("nan;Brot");
      await page.getByRole("button", { name: "🌅 Heute", exact: true }).click();
      await page.getByRole("button", { name: "🔎 Entdecken", exact: true }).click();
      await page.getByRole("button", { name: "➕ Eigenes Wort", exact: true }).click();
      assert.equal(await page.getByRole("textbox", { name: "Neues Wort", exact: true }).inputValue(), "struktur-test");
      assert.equal(await page.getByRole("textbox", { name: "Import-Liste", exact: true }).inputValue(), "nan;Brot");
      await page.getByRole("button", { name: "Speichern", exact: true }).click();
      assert.equal(await page.getByRole("textbox", { name: "Neues Wort", exact: true }).inputValue(), "");
      await page.waitForFunction(() => JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}").redOs?.lexis?.sprachen?.kurmanci?.woerter?.some(word => word.wort === "struktur-test"));
      await page.screenshot({ path: join(output, `${width}-${mode}-lexis.png`) });

      await page.goto(base + "#/wissensgraph", { waitUntil: "domcontentloaded" });
      const canvas = page.locator('canvas[aria-label^="Universum-Graph"]');
      await canvas.waitFor();
      assert.ok(await canvas.evaluate(element => element.width > 0 && element.height > 0));
      await page.getByRole("button", { name: "Vergrößern", exact: true }).click();
      await page.getByRole("button", { name: "Verkleinern", exact: true }).click();
      await page.getByRole("button", { name: "Mini-Karte", exact: true }).click();
      assert.equal(await page.getByRole("button", { name: "Mini-Karte", exact: true }).getAttribute("aria-pressed"), "true");
      await page.screenshot({ path: join(output, `${width}-${mode}-graph.png`) });

      // In-app navigation unmounts the renderer and runs its cleanup.
      await page.evaluate(() => { location.hash = "#/redai"; });
      await page.locator('.red-ai-view [aria-label^="Agent "]').first().waitFor();
      assert.equal(await canvas.count(), 0);
      await page.locator('.red-ai-view [aria-label^="Agent "]').first().click();
      await page.getByRole("textbox", { name: "Nachricht an den Agenten", exact: true }).fill("Lokaler Entwurf — nicht senden");
      await page.screenshot({ path: join(output, `${width}-${mode}-chat.png`) });
      await page.locator('button[aria-label="Zurück"][title="Zurück"]').click();
      await page.locator('.red-ai-view [aria-label^="Agent "]').first().waitFor();
      assert.deepEqual(errors, []);
      console.log(`OK ${width}/${mode}: Lexis draft + save, canvas controls + unmount, AI chat + back`);
      await context.close();
    }
  }
} finally {
  await browser.close();
  server.close();
}
