/** Product-only QA: delay a real lazy chunk, then retry; synthetic notes only. */
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { ROOT, ladeChromium, starteReactServer } from "./redesign-browser-helpers.mjs";
const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const browser = await chromium.launch({ executablePath });
const output = join(ROOT, "tools/ios-webview-app/build/quality-restports");
await mkdir(output, { recursive: true });
try {
  for (const [width, mode, reducedMotion] of [[360, "hell", "reduce"], [390, "dunkel", "reduce"], [428, "hell", "no-preference"], [430, "dunkel", "no-preference"], [1440, "dunkel", "reduce"]]) {
    const context = await browser.newContext({ viewport: { width, height: width === 428 ? 926 : 900 }, serviceWorkers: "block", reducedMotion });
    const page = await context.newPage(), errors = [];
    page.setDefaultTimeout(20000);
    page.on("pageerror", error => errors.push(error.message));
    let hold = true, release;
    const gate = new Promise(resolve => { release = resolve; });
    await page.route("**/assets/RedSingularity-*.js", async route => {
      if (hold) await gate;
      if (!page.isClosed()) {
        try { await route.continue(); }
        catch (error) { if (!/closed|cancel|already handled/i.test(error.message)) throw error; }
      }
    });
    await page.addInitScript(({ mode }) => {
      if (!localStorage.getItem("meinOrganizer_v4")) {
        const note = (id, titel, inhalt) => ({ id, titel, inhalt, ordner: "inbox", vorlage: false, favorit: false, erstellt: "2026-10-31T12:00:00Z", geaendert: "2026-10-31T12:00:00Z" });
        localStorage.setItem("meinOrganizer_v4", JSON.stringify({ schemaVersion: 2, theme: { mode }, redOs: { notizen: [note("qa-alpha", "Alpha", "[[Beta]]"), note("qa-beta", "Beta", "Originaler Testinhalt")] } }));
      }
      sessionStorage.setItem("redOs.booted", "1");
    }, { mode });
    const original = () => page.evaluate(() => (JSON.parse(localStorage.getItem("meinOrganizer_v4"))?.redOs?.notizen ?? []).filter(note => note.id.startsWith("qa-")));
    try {
      await page.goto(base + "#/singularity", { waitUntil: "domcontentloaded" });
      const skeleton = page.locator('[data-e2e="view-skeleton"]');
      await skeleton.waitFor();
      assert.equal(await skeleton.locator('[aria-busy="true"]').count(), 1);
      assert.equal(await skeleton.locator(".red-view-loader-ring").count(), 0);
      assert.equal(await skeleton.evaluate(el => getComputedStyle(el).colorScheme), mode === "hell" ? "light" : "dark");
      if (reducedMotion === "reduce") assert.equal(await skeleton.locator(".ui-touch-skeleton").first().evaluate(el => getComputedStyle(el, "::after").animationName), "none");
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2));
      await page.screenshot({ path: join(output, `${width}-${mode}-loading.png`) });
      const errorState = page.locator('[data-e2e="loader-timeout"]');
      await errorState.waitFor();
      assert.equal(await skeleton.count(), 0);
      const retry = errorState.getByRole("button", { name: "🔄 Neu laden", exact: true });
      const rect = await retry.boundingBox();
      if (rect.width < 44 || rect.height < 44) console.log("Retry dimensions:", rect, await retry.evaluate(el => ({ minHeight: getComputedStyle(el).minHeight, transform: getComputedStyle(el).transform, height: getComputedStyle(el).height })));
      assert.ok(rect.width >= 44 && rect.height >= 44, `retry target: ${JSON.stringify(rect)}`);
      const before = await original();
      await page.screenshot({ path: join(output, `${width}-${mode}-retry.png`) });
      hold = false;
      await retry.focus(); await page.keyboard.press("Enter");
      release();
      await page.getByRole("heading", { name: "Deine Lage in einem Blick", exact: true }).waitFor();
      assert.deepEqual(await original(), before, "retry reload never clears the existing notes");
      const ids = await page.locator(".wow-ring svg [id]").evaluateAll(elements => elements.map(el => el.id));
      assert.equal(new Set(ids).size, ids.length);
      for (const ring of await page.locator('.wow-ring[role="progressbar"]').all()) {
        const now = Number(await ring.getAttribute("aria-valuenow")), max = Number(await ring.getAttribute("aria-valuemax"));
        assert.ok(Number.isFinite(now) && max > 0 && now >= 0 && now <= max);
      }
      await page.screenshot({ path: join(output, `${width}-${mode}-rings.png`) });
      await page.evaluate(() => { location.hash = "#/knowledge/wissen"; });
      await page.getByRole("combobox", { name: "Ansicht", exact: true }).selectOption("graph");
      const edge = page.getByRole("img", { name: "„Alpha“ verlinkt „Beta“", exact: true });
      await edge.waitFor();
      assert.equal(await edge.locator("title").textContent(), "„Alpha“ verlinkt „Beta“");
      await page.screenshot({ path: join(output, `${width}-${mode}-graph.png`) });
      const beta = page.getByRole("button", { name: "Notiz öffnen: Beta", exact: true });
      await beta.focus(); await page.keyboard.press("Enter");
      // The existing heading also contains the real backlink count (Beta 🔗 1).
      await page.getByRole("heading", { name: /^Beta(?:\s|🔗|$)/ }).waitFor();
      await page.getByText("Originaler Testinhalt", { exact: true }).waitFor();
      assert.deepEqual(await original(), before);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2));
      assert.deepEqual(errors, []);
      console.log(`OK ${width}/${mode}/${reducedMotion}: actual lazy loader/skeleton/8s/retry, preserved notes, bounded rings, graph relation/keyboard`);
    } catch (error) {
      await page.screenshot({ path: join(output, `${width}-${mode}-failure.png`), fullPage: true });
      console.error("Quality diagnostics:", errors, (await page.locator("body").innerText()).slice(-1000));
      throw error;
    } finally { release(); await context.close(); }
  }
} finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
