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

  // Native Chromium touch input, not DOM-dispatched synthetic PointerEvents.
  // This drives the browser's normal touch -> pointer -> click conversion and
  // implicit pointer-capture path, close to a physical iPhone gesture.
  // Actual iOS Safari/WebView still needs separate device verification.
  const cdp = await phone.newCDPSession(mobile);
  const tabRect = await dock.nth(2).boundingBox();
  if (!tabRect) throw new Error("Knowledge dock tab has no geometry");
  const x = tabRect.x + tabRect.width / 2;
  const y = tabRect.y + tabRect.height / 2;
  const touchStart = (px, py) => cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart", touchPoints: [{ x: px, y: py }],
  });
  const touchMove = (px, py) => cdp.send("Input.dispatchTouchEvent", {
    type: "touchMove", touchPoints: [{ x: px, y: py }],
  });
  const touchEnd = () => cdp.send("Input.dispatchTouchEvent", {
    type: "touchEnd", touchPoints: [],
  });
  const shelf = mobile.locator(".redion-dock-shelf");

  // A normal touch tap navigates but MUST NOT open the destination shelf.
  await touchStart(x, y);
  await touchEnd();
  await mobile.waitForTimeout(90);
  check(await shelf.count() === 0, "A native touch tap does not open the second dock");

  // Holding the tab is not a second method of opening quick destinations.
  await touchStart(x, y);
  await mobile.waitForTimeout(550);
  check(await shelf.count() === 0, "Long press does not open the contextual shelf");
  await touchEnd();

  // Swiping upwards opens a real, contextual shelf while the finger is down.
  await touchStart(x, y);
  for (const distance of [12, 26, 44, 64]) {
    await touchMove(x, y - distance);
    await mobile.waitForTimeout(18);
  }
  await shelf.waitFor({ state: "visible", timeout: 3000 });
  check((await shelf.getAttribute("aria-label"))?.includes("Wissen"),
    "Native upward swipe opens Schnellziele for Wissen");
  const buttons = shelf.locator("[data-redion-target]");
  check(await buttons.count() > 0 && await buttons.count() <= 5,
    "Upward shelf offers 1–5 real destinations");

  // Releasing outside a destination closes the transient shelf.
  await touchEnd();
  await shelf.waitFor({ state: "hidden", timeout: 3000 });
  check(await shelf.count() === 0, "Native touch release dismisses shelf");
  check(await mobile.locator('.red-quick-capture-fab[data-placement="floating"]').count() === 0,
    "The removed central plus button stays absent");

  // Accessible equivalent for non-touch users: focused tab + ArrowUp / Escape.
  await dock.nth(2).focus();
  await mobile.keyboard.press("ArrowUp");
  await shelf.waitFor({ state: "visible", timeout: 3000 });
  check((await shelf.getAttribute("aria-label"))?.includes("Wissen"),
    "Focused tab ArrowUp exposes matching quick destinations");
  await mobile.keyboard.press("Escape");
  await shelf.waitFor({ state: "hidden", timeout: 3000 });
  check(await shelf.count() === 0, "Escape dismisses keyboard-opened shelf");

  // Select the second contextual action ("Brain") entirely by keyboard.
  // The real router must receive the destination exactly as a normal tap.
  await dock.nth(2).focus();
  await mobile.keyboard.press("ArrowUp");
  await shelf.waitFor({ state: "visible", timeout: 3000 });
  await mobile.keyboard.press("ArrowRight");
  await mobile.keyboard.press("Enter");
  await mobile.waitForURL((url) => url.hash.includes("wissensgraph"), { timeout: 5000 });
  check(await shelf.count() === 0, "Keyboard subnavigation closes the target shelf");
  check(await dock.nth(2).getAttribute("aria-current") === "page",
    "Contextual destination stays within the Wissen main area");
  await cdp.detach();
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
  check((look.brand ?? "").toLowerCase() === "#20b5a6", `Shell uses the chosen accent (actual: ${look.brand})`);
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
