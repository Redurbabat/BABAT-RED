/** Isolated real-map readiness/return check; no user profile, fixtures or API credentials. */
import assert from "node:assert/strict";
import { ROOT, ladeChromium, starteReactServer } from "./redesign-browser-helpers.mjs";
const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer(process.env.RED_SMOKE_ROOT || ROOT);
const browser = await chromium.launch({ executablePath });
const context = await browser.newContext({ serviceWorkers: "block" });
const page = await context.newPage();
page.setDefaultTimeout(25000);
page.setDefaultNavigationTimeout(25000);
const errors = [], pending = new Set();
page.on("pageerror", error => errors.push(error.message));
page.on("request", request => { if (request.url().startsWith(base)) pending.add(new URL(request.url()).pathname); });
const finished = request => pending.delete(new URL(request.url()).pathname);
page.on("requestfinished", finished);
page.on("requestfailed", finished);
const deadline = setTimeout(() => {
  console.error("Map diagnostic deadline; pending local assets:", [...pending].slice(0, 12), "errors:", errors);
  process.exit(2);
}, 60000);
try {
  console.log("Map: loading isolated product route");
  await page.goto(base + "#/weltkarte/weltkarte", { waitUntil: "domcontentloaded" });
  console.log("Map: outer DOM loaded");
  await page.getByRole("heading", { name: "🌍 Welt-Karte 3D", exact: true }).waitFor();
  console.log("Map: heading rendered");
  const frame = page.frameLocator('iframe[title="Welt-Karte 3D"]');
  await frame.locator("#langSelect option").first().waitFor({ state: "attached" });
  console.log("Map: language controls initialised");
  await page.getByRole("textbox", { name: "Ort auf der Karte suchen", exact: true }).waitFor();
  console.log("Map: bridge ready");
  assert.ok(await frame.locator("#globeContainer canvas").count());
  await page.evaluate(() => { location.hash = "#/dashboard"; });
  await page.locator("iframe").waitFor({ state: "detached" });
  assert.deepEqual(errors, []);
  console.log("OK real map mounted, initialised, bridge ready, navigation returned");
} catch (error) {
  console.error("Map diagnostics:", { frames: page.frames().map(frame => frame.url()), pending: [...pending].slice(0, 12), errors });
  throw error;
} finally {
  clearTimeout(deadline);
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
