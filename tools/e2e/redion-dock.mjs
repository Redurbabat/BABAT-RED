#!/usr/bin/env node
/**
 * BABAT RED × Redion: smoke suite for the built web/iPhone layout.
 * Run after `cd app && npm run build`:
 *   node tools/e2e/redion-dock.mjs
 * Screenshots are optional artifacts; no user data is written or exported.
 */
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { ROOT, ladeChromium, starteReactServer } from "./redesign-browser-helpers.mjs";

const built = join(ROOT, "react", "index.html");
if (!existsSync(built)) throw new Error("React-Build fehlt: zuerst cd app && npm run build");
const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const browser = await chromium.launch({ executablePath, args: ["--no-sandbox"] });
const failures = [];
function check(ok, message) {
  console.log(`${ok ? "OK" : "FAIL"}: ${message}`);
  if (!ok) failures.push(message);
}
async function initialStorage(page) {
  await page.addInitScript(() => {
    localStorage.removeItem("redOs.appModus");
    localStorage.setItem("redOs.redLook", JSON.stringify({ nav: "dock", mode: "premium", akzent: "#20b5a6" }));
    localStorage.setItem("redOs.paletteMix", "0");
    sessionStorage.setItem("redOs.booted", "1");
  });
}

const artifacts = process.env.RED_DOCK_ARTIFACT_DIR || join(tmpdir(), "redion-dock");
mkdirSync(artifacts, { recursive: true });

try {
  // The same built web app is viewed in a mobile viewport; this is not a signed IPA test.
  const phone = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true, hasTouch: true, reducedMotion: "reduce", colorScheme: "dark",
  });
  const mobile = await phone.newPage();
  await initialStorage(mobile);
  const pageErrors = [];
  mobile.on("pageerror", (e) => pageErrors.push(e.message));
  await mobile.goto(`${base}#/dashboard`, { waitUntil: "domcontentloaded" });
  await mobile.waitForSelector(".redion-mobile-dock .ui-touch-tabbar-tab", { state: "visible" });
  const dock = mobile.locator(".redion-mobile-dock .ui-touch-tabbar-tab");
  const names = await mobile.locator(".redion-mobile-dock .ui-touch-tabbar-label").allTextContents();
  check(JSON.stringify(names) === JSON.stringify(["Heute", "Lernen", "Wissen", "Körper", "Mehr"]),
    "Mobile Dock has exactly the five original route groups");
  check(await dock.count() === 5, "Exactly five mobile tabs");
  check(await mobile.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2),
    "Mobile dock does not create horizontal overflow");

  await dock.nth(1).click();
  await mobile.waitForTimeout(160);
  check((await dock.nth(1).getAttribute("aria-current")) === "page", "Tap changes the active route");
  await dock.nth(2).scrollIntoViewIfNeeded();

  // Send a vertical touch-pointer gesture with real screen coordinates; the
  // user-visible shelf must appear only after the vertical movement threshold.
  const tabRect = await dock.nth(2).boundingBox();
  if (!tabRect) throw new Error("Knowledge dock tab has no geometry");
  const x = tabRect.x + tabRect.width / 2;
  const y = tabRect.y + tabRect.height / 2;
  const gesture = (type, px, py) => dock.nth(2).dispatchEvent(type, {
    pointerId: 44, pointerType: "touch", isPrimary: true,
    clientX: px, clientY: py, button: 0, buttons: type === "pointerup" ? 0 : 1,
  });
  await gesture("pointerdown", x, y);
  await gesture("pointermove", x, y - 64);
  const shelf = mobile.locator(".redion-dock-shelf");
  check(await shelf.count() === 1, "Swiping up reveals the contextual target shelf");
  check((await shelf.getAttribute("aria-label"))?.includes("Wissen"), "Shelf is specific to Wissen");
  const buttons = shelf.locator("[data-redion-target]");
  check(await buttons.count() > 0 && await buttons.count() <= 5, "Quick shelf has 1–5 actual routes");
  // Release above the bar: no accidental main-tab navigation or stuck popup.
  await gesture("pointerup", x, y - 64);
  check(await shelf.count() === 0, "Pointer release dismisses shelf");
  check(pageErrors.length === 0, "No JavaScript runtime error in mobile smoke");
  await mobile.screenshot({ path: join(artifacts, "iphone-redion-dock.png") });
  await phone.close();

  // Desktop: same code, with a true floating dock and custom user accent.
  const desktop = await browser.newContext({
    viewport: { width: 1440, height: 900 }, reducedMotion: "reduce", colorScheme: "dark",
  });
  const web = await desktop.newPage();
  await initialStorage(web);
  const desktopErrors = [];
  web.on("pageerror", (e) => desktopErrors.push(e.message));
  await web.goto(`${base}#/dashboard`, { waitUntil: "domcontentloaded" });
  await web.waitForSelector(".red-os-shell");
  check(await web.locator(".red-dock").isVisible(), "Desktop dock mode opens without a sidebar");
  const look = await web.evaluate(() => {
    const root = document.documentElement;
    const shell = document.querySelector(".red-os-shell");
    const css = shell ? getComputedStyle(shell) : null;
    return { accent: root.style.getPropertyValue("--accent-c").trim(),
      brand: css?.getPropertyValue("--red-brand").trim() };
  });
  check(look.accent.toLowerCase() === "#20b5a6", "Custom accent persists on reload");
  check((look.brand ?? "").toLowerCase() === "#20b5a6", "Shell uses the chosen accent");
  check(desktopErrors.length === 0, "No JavaScript runtime error in desktop smoke");
  await web.screenshot({ path: join(artifacts, "desktop-redion-dock.png") });
  await desktop.close();
} finally {
  await browser.close();
  server.close();
}
if (failures.length) {
  console.error(`Redion dock smoke: ${failures.length} failed. Artifacts: ${artifacts}`);
  process.exitCode = 1;
} else {
  console.log(`Redion dock smoke passed. Screenshots: ${artifacts}`);
}
