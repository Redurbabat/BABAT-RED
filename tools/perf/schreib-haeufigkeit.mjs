#!/usr/bin/env node
/* ============================================================
 * 📊 Schreibhäufigkeit je Nutzeraktion (Master-Audit Nr. 24)
 *
 * Die Frage ist nicht „wie oft speichert die App am Tag" — das hängt am
 * Nutzer. Die Frage ist: **Wie viele Datenbank-Schreibvorgänge löst EINE
 * Nutzeraktion aus?** Ideal ist genau einer. Mehr bedeutet, dass dieselbe
 * Datenbank mehrfach hintereinander vollständig geschrieben wird — bei den
 * in Nr. 23 gemessenen ~92 ms pro Vorgang (2 MB) ist jeder überzählige
 * Schreibvorgang direkt spürbar.
 *
 * Bewusst NICHT über eine temporäre Instrumentierung im Store gemessen: Die
 * müsste zuverlässig wieder entfernt werden und darf nie im Auslieferungsstand
 * landen. Stattdessen wird von aussen `localStorage.setItem` beobachtet.
 *
 * Aufruf (Server auf Port 8952, Repo-Wurzel ausgeliefert):
 *   node tools/perf/schreib-haeufigkeit.mjs [--port 8952]
 * ============================================================ */
import pkg from "../../app/node_modules/playwright-core/index.js";

const { chromium } = pkg;
const port = (() => {
  const i = process.argv.indexOf("--port");
  return i > -1 ? process.argv[i + 1] : "8952";
})();
const BASIS = `http://127.0.0.1:${port}/react/`;

const browser = await chromium.launch({
  executablePath: "/opt/pw-browsers/chromium-1194/chrome-linux/chrome",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

/** Zähler um localStorage.setItem legen — je Schlüssel getrennt. */
async function zaehlerSetzen() {
  await page.evaluate(() => {
    window.__schreib = {};
    const original = Storage.prototype.setItem;
    if (!window.__originalSetItem) window.__originalSetItem = original;
    Storage.prototype.setItem = function (schluessel, wert) {
      const eintrag = (window.__schreib[schluessel] ||= { n: 0, bytes: 0 });
      eintrag.n += 1;
      eintrag.bytes += String(wert).length;
      return window.__originalSetItem.call(this, schluessel, wert);
    };
  });
}

const lies = () => page.evaluate(() => window.__schreib ?? {});

/** Eine Aktion messen: Seite laden, Zähler setzen, handeln, auswerten. */
async function miss(name, route, aktion) {
  await page.goto(`${BASIS}?demo=1#/${route}`);
  await page.waitForTimeout(4000);
  await zaehlerSetzen();
  const ok = await aktion(page);
  await page.waitForTimeout(1200);
  const roh = await lies();
  const db = Object.entries(roh).find(([k]) => k.startsWith("meinOrganizer"));
  const nebenbei = Object.keys(roh).filter((k) => !k.startsWith("meinOrganizer"));
  return {
    Aktion: name,
    ausgefuehrt: ok ? "ja" : "NEIN — Anker nicht gefunden",
    dbSchreibvorgaenge: db ? db[1].n : 0,
    kBproVorgang: db ? +(db[1].bytes / db[1].n / 1024).toFixed(1) : 0,
    weitereSchluessel: nebenbei.length,
  };
}

const ergebnisse = [];

// 1) Trading-Journal: einen Trade eröffnen.
ergebnisse.push(await miss("Trade eröffnen", "tradingjournal", async (p) => {
  const neu = p.locator("button", { hasText: "Trade" }).first();
  if (!(await neu.count())) return false;
  await neu.click();
  await p.waitForTimeout(600);
  await p.locator('input[aria-label="Symbol"]').fill("MSG");
  await p.locator('input[aria-label="Einstieg"]').fill("100");
  await p.locator('input[aria-label="Menge"]').fill("2");
  const speichern = p.locator("button", { hasText: "Eröffnen" }).first();
  if (!(await speichern.count())) return false;
  await speichern.click();
  return true;
}));

// 2) Gym: einen Satz loggen (stabiler Anker data-e2e).
ergebnisse.push(await miss("Trainingssatz loggen", "gym", async (p) => {
  const log = p.locator("button", { hasText: /Verlauf/ }).first();
  if (await log.count()) { await log.click(); await p.waitForTimeout(900); }
  const speichern = p.locator('[data-e2e="gym-log-speichern"]');
  if (!(await speichern.count())) return false;
  await speichern.click();
  return true;
}));

// 3) Notiz bearbeiten und speichern.
ergebnisse.push(await miss("Notiz speichern", "wissen", async (p) => {
  const notiz = p.locator('[aria-label*="öffnen"][role="button"]').first();
  if (!(await notiz.count())) return false;
  await notiz.click();
  await p.waitForTimeout(1200);
  const bearbeiten = p.locator("button", { hasText: /Bearbeiten|✏/ }).first();
  if (!(await bearbeiten.count())) return false;
  await bearbeiten.click();
  await p.waitForTimeout(1000);
  const feld = p.locator("textarea").first();
  if (!(await feld.count())) return false;
  await feld.click();
  await p.keyboard.type("Ergänzung.");
  const fertig = p.locator("button", { hasText: /Speichern|💾|Fertig/ }).first();
  if (await fertig.count()) await fertig.click();
  else await p.locator("h1").first().click();
  return true;
}));

await browser.close();

console.log("\nSchreibvorgänge je Nutzeraktion (Demo-Datenbank)\n");
console.table(ergebnisse);

const auffaellig = ergebnisse.filter((e) => e.ausgefuehrt === "ja" && e.dbSchreibvorgaenge > 1);
if (auffaellig.length) {
  console.log("\n⚠️  Mehrfaches Vollschreiben bei einer einzelnen Aktion:");
  for (const a of auffaellig) {
    console.log(`   ${a.Aktion}: ${a.dbSchreibvorgaenge}× à ${a.kBproVorgang} kB`);
  }
} else {
  console.log("\n✅ Jede geprüfte Aktion löst genau einen Datenbank-Schreibvorgang aus.");
}
const fehlend = ergebnisse.filter((e) => e.ausgefuehrt !== "ja");
if (fehlend.length) {
  console.log(`\n⛔ ${fehlend.length} Aktion(en) NICHT ausgeführt — die Zahlen dieser Zeilen `
    + "sind bedeutungslos, nicht als \"0 Schreibvorgänge\" lesen.");
}
console.log("\nErgebnis gehört nach docs/audit/STORAGE-PERFORMANCE.md.\n");
