#!/usr/bin/env node
/** Reproduzierbares Lab-Gate fuer Core Web Vitals auf allen Bereichsstarts. */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { HAUPT_BEREICHE, ROOT, ladeChromium, setzeAuditSpeicher, starteReactServer } from "./redesign-browser-helpers.mjs";

const BUDGET = { fcp: 1800, lcp: 2500, cls: 0.1, inp: 200, tbt: 200, animations: 18, infiniteAnimations: 4 };
const filter = process.argv.find((arg) => arg.startsWith("--route="))?.split("=")[1];
const routes = HAUPT_BEREICHE.filter((item) => !filter || item.id === filter || item.route === filter);
if (!routes.length) throw new Error(`Unbekannter Bereich: ${filter}`);

const observerScript = () => {
  window.__redVitals = { lcp: 0, cls: 0, inp: 0, longTasks: [] };
  const observe = (type, callback) => {
    try { new PerformanceObserver((list) => callback(list.getEntries())).observe({ type, buffered: true }); } catch { /* Browser ohne Entry-Typ */ }
  };
  observe("largest-contentful-paint", (entries) => {
    const last = entries.at(-1); if (last) window.__redVitals.lcp = last.startTime;
  });
  observe("layout-shift", (entries) => {
    for (const entry of entries) if (!entry.hadRecentInput) window.__redVitals.cls += entry.value;
  });
  observe("event", (entries) => {
    for (const entry of entries) window.__redVitals.inp = Math.max(window.__redVitals.inp, entry.duration ?? 0);
  });
  observe("longtask", (entries) => {
    for (const entry of entries) window.__redVitals.longTasks.push({ start: entry.startTime, duration: entry.duration });
  });
};

if (!existsSync(join(ROOT, "react", "index.html"))) {
  console.error("FEHLER: react/ fehlt - zuerst die App bauen.");
  process.exit(2);
}

const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const failures = [];
const results = [];
try {
  for (const area of routes) {
    // Jeder Bereich bekommt einen eigenen Browserprozess. So werden Long Tasks
    // nicht durch GC oder Worker-Reste der zuvor gemessenen 3D-/Chart-App verfälscht.
    const browser = await chromium.launch({ executablePath, args: ["--no-sandbox"] });
    const context = await browser.newContext({ viewport: { width: 1440, height: 960 }, colorScheme: "dark", reducedMotion: "no-preference" });
    try {
      const page = await context.newPage();
      await setzeAuditSpeicher(page, { appRoute: area.route });
      await page.addInitScript(observerScript);
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(`${base}?vitals=${area.id}#/${area.route}`, { waitUntil: "domcontentloaded", timeout: 20_000 });
      await page.waitForSelector(".red-os-shell", { timeout: 10_000 });
      await page.waitForTimeout(650);
      const profile = page.locator(".red-profile-header-button");
      if (await profile.isVisible()) {
        await profile.click();
        await page.keyboard.press("Escape");
      }
      await page.waitForTimeout(250);
      const metrics = await page.evaluate(() => {
        const fcp = performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0;
        const vitals = window.__redVitals;
        const tbt = vitals.longTasks.filter((task) => task.start >= fcp).reduce((sum, task) => sum + Math.max(0, task.duration - 50), 0);
        const running = document.getAnimations().filter((animation) => animation.playState === "running");
        const infiniteAnimations = running.filter((animation) => animation.effect?.getTiming().iterations === Infinity).length;
        return { fcp, lcp: vitals.lcp, cls: vitals.cls, inp: vitals.inp, tbt, animations: running.length, infiniteAnimations };
      });
      results.push({ area: area.id, ...metrics });
      for (const metric of ["fcp", "lcp", "cls", "inp", "tbt", "animations", "infiniteAnimations"]) {
        if (metrics[metric] > BUDGET[metric]) failures.push(`${area.id} ${metric.toUpperCase()}: ${metrics[metric].toFixed(metric === "cls" ? 3 : 0)} > ${BUDGET[metric]}`);
      }
      if (errors.length) failures.push(`${area.id}: JavaScript-Fehler: ${[...new Set(errors)].join(" | ")}`);
    } finally {
      await context.close();
      await browser.close();
    }
  }
} finally {
  server.close();
}

console.table(results.map((row) => ({ Bereich: row.area, "FCP ms": Math.round(row.fcp), "LCP ms": Math.round(row.lcp), CLS: row.cls.toFixed(3), "INP ms": Math.round(row.inp), "TBT ms": Math.round(row.tbt), Animationen: row.animations, Daueranimationen: row.infiniteAnimations })));
if (failures.length) {
  console.error(`WEB-VITALS FEHLGESCHLAGEN (${failures.length})`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}
console.log(`WEB-VITALS OK: ${results.length} Bereichsstarts innerhalb der Lab-Budgets.`);
