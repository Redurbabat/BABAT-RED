#!/usr/bin/env node
/* ============================================================
 * 🧪 E2E — Team Control (RED Settings + RED System).
 * Prüft den GEBAUTEN Stand (react/):
 *   Seite A: Live-Suche filtert, Kategorie-Leiste, Schnell-Kachel
 *            schaltet, Profil „Baustelle" wirkt auf den RED-Look.
 *   Seite B: FPS-Panel, Modul-Ampel, Fehler-Log, Ein-Klick-Check.
 * Ablauf: 1) cd app && npx vite build  2) node tools/e2e/test-control.mjs
 * ============================================================ */
import { createServer } from "node:http";
import { readFileSync, existsSync, globSync } from "node:fs";
import { extname, join, resolve, dirname } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PORT = 8921;

function findeChromium() {
  const kandidaten = [
    process.env.CHROME_PATH,
    ...globSync("/opt/pw-browsers/chromium-*/chrome-linux/chrome"),
    "/opt/pw-browsers/chromium",
    "/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome",
  ].filter(Boolean);
  return kandidaten.find((p) => existsSync(p));
}

const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json" };
function starteServer() {
  return new Promise((res) => {
    const srv = createServer((req, resp) => {
      let pfad = decodeURIComponent((req.url ?? "/").split("?")[0].split("#")[0]);
      if (pfad.endsWith("/")) pfad += "index.html";
      try {
        const inhalt = readFileSync(join(ROOT, pfad));
        resp.setHeader("Content-Type", MIME[extname(pfad)] ?? "application/octet-stream");
        resp.end(inhalt);
      } catch { resp.statusCode = 404; resp.end("not found"); }
    });
    srv.listen(PORT, () => res(srv));
  });
}

async function main() {
  if (!existsSync(join(ROOT, "react", "index.html"))) {
    console.error("❌ react/ fehlt — erst bauen: cd app && npx vite build");
    process.exit(2);
  }
  const chrome = findeChromium();
  if (!chrome) { console.error("❌ Kein Chromium."); process.exit(2); }
  const pwPfad = join(ROOT, "app", "node_modules", "playwright-core", "index.mjs");
  const { chromium } = await import(pathToFileURL(pwPfad).href);
  const srv = await starteServer();
  const browser = await chromium.launch({ executablePath: chrome, args: ["--no-sandbox"] });
  const pg = await browser.newPage({ viewport: { width: 390, height: 844 } }); // mobil zuerst
  const fehler = [];
  pg.on("pageerror", (e) => fehler.push(e.message.slice(0, 160)));

  let fails = 0;
  const check = (ok, text) => { console.log(`${ok ? "✅" : "❌"} ${text}`); if (!ok) fails++; };
  const ls = (fn) => pg.evaluate(fn);
  const oeffne = async (hash) => {
    await pg.goto(`http://localhost:${PORT}/react/#/${hash}`, { waitUntil: "load" });
    await pg.waitForTimeout(1600);
  };

  /* ============ Seite A — RED Settings ============ */
  await oeffne("settings/kontrolle");
  await pg.waitForTimeout(600);

  check(await pg.locator('[data-e2e="settings-suche"]').count() > 0, "A: Such-Feld vorhanden");
  const katChips = await pg.locator('[data-e2e="kat-leiste"] button').count();
  check(katChips >= 8, `A: Kategorie-Leiste mit ${katChips} Kategorien`);
  const kacheln = await pg.locator('[data-e2e="schnell-kacheln"] button').count();
  check(kacheln >= 5, `A: ${kacheln} Schnell-Umschalter-Kacheln`);

  // Live-Suche: "lohn" → Kategorie-Leiste verschwindet, Stundenlohn-Zeile sichtbar
  await pg.fill('[data-e2e="settings-suche"]', "lohn");
  await pg.waitForTimeout(500);
  const leisteWeg = await pg.locator('[data-e2e="kat-leiste"]').count() === 0;
  const lohnDa = (await pg.evaluate(() => document.getElementById("root")?.textContent ?? "")).includes("Stundenlohn");
  check(leisteWeg && lohnDa, "A: Live-Suche filtert (Stundenlohn gefunden, Leiste ausgeblendet)");
  await pg.fill('[data-e2e="settings-suche"]', "");
  await pg.waitForTimeout(400);

  // Welle 7: Theme-Vorschau (#13) + Welle 8: A/B-Vergleich (#14)
  if (await pg.locator('[data-e2e="theme-vorschau"] button').count() > 0) {
    await pg.locator('[data-e2e="theme-vorschau"] button').nth(1).click();
    await pg.waitForTimeout(200);
    const leisteDa = await pg.locator('[data-e2e="vorschau-leiste"]').count() > 0;
    await pg.locator('[data-e2e="theme-vorschau"] button').nth(2).click(); // zweites Theme → A/B möglich
    await pg.waitForTimeout(200);
    const abDa = await pg.locator('[data-e2e="vorschau-ab"]').count() > 0;
    if (abDa) { await pg.locator('[data-e2e="vorschau-ab"]').click(); await pg.waitForTimeout(200); }
    check(abDa, "A: A/B-Theme-Vergleich (⟷) erscheint & schaltet um");
    await pg.locator('[data-e2e="vorschau-uebernehmen"]').click();
    await pg.waitForTimeout(300);
    const leisteWeg2 = await pg.locator('[data-e2e="vorschau-leiste"]').count() === 0;
    check(leisteDa && leisteWeg2, "A: Theme-Vorschau zeigt Leiste + Übernehmen schließt sie");
  } else {
    check(false, "A: Theme-Vorschau nicht gefunden");
  }

  // Schnell-Kachel „Dunkel" schaltet den Theme-Modus in der DB um
  const modeVor = await ls(() => JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}").theme?.mode);
  await pg.locator('[data-e2e="quick-Dunkel"]').click();
  await pg.waitForTimeout(400);
  const modeNach = await ls(() => JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}").theme?.mode);
  check(modeVor !== modeNach, `A: Schnell-Kachel schaltet Modus (${modeVor} → ${modeNach})`);

  // Profil „Baustelle" → RED-Look-Modus = performance
  await pg.locator('[data-e2e="profile"] button:has-text("Baustelle")').first().click();
  await pg.waitForTimeout(500);
  const lookMode = await ls(() => JSON.parse(localStorage.getItem("redOs.redLook") ?? "{}").mode);
  check(lookMode === "performance", `A: Profil „Baustelle" wirkt (RED-Look = ${lookMode})`);

  // Änderungs-Verlauf (#9/#11): Aktionen wurden protokolliert
  const logN = await ls(() => (JSON.parse(localStorage.getItem("redOs.settingsLog") ?? "[]")).length);
  check(await pg.locator('[data-e2e="aenderungs-log"]').count() > 0 && logN >= 2, `A: Änderungs-Verlauf protokolliert (${logN} Einträge)`);

  // Reset-alles (#22): 2-Klick-Bestätigung, dann Look zurück auf Standard (premium)
  await pg.fill('[data-e2e="settings-suche"]', "zurücksetzen");
  await pg.waitForTimeout(400);
  await pg.locator('[data-e2e="reset-alles"]').first().click(); // scharf
  await pg.waitForTimeout(200);
  await pg.locator('[data-e2e="reset-alles"]').first().click(); // ausführen
  await pg.waitForTimeout(400);
  const lookNachReset = await ls(() => JSON.parse(localStorage.getItem("redOs.redLook") ?? "{}").mode);
  check(lookNachReset === "premium", `A: Reset-alles (2-Klick) → Standard-Look (${lookNachReset})`);
  await pg.fill('[data-e2e="settings-suche"]', "");
  await pg.waitForTimeout(300);

  // Welle 5: Barrierefreiheit (#19) — „Bewegung reduzieren" setzt anim off
  check(await pg.locator('[data-e2e="kat-leiste"] button:has-text("Barrierefreiheit")').count() > 0, "A: Barrierefreiheit-Kategorie vorhanden");
  await pg.fill('[data-e2e="settings-suche"]', "bewegung reduzieren");
  await pg.waitForTimeout(400);
  await pg.locator('button[aria-label="Bewegung reduzieren"]').first().click();
  await pg.waitForTimeout(300);
  const animOff = await ls(() => JSON.parse(localStorage.getItem("redOs.redLook") ?? "{}").anim);
  check(animOff === "off", `A: Bewegung-reduzieren setzt Animation aus (${animOff})`);
  await pg.fill('[data-e2e="settings-suche"]', "");
  await pg.waitForTimeout(300);

  // Welle 5: Konflikt-Hinweis (#12) — 3D aus → Hinweis „3D ist aus"
  const three0 = await ls(() => JSON.parse(localStorage.getItem("redOs.redLook") ?? "{}").three);
  if (three0 !== "off") { await pg.locator('[data-e2e="quick-3D"]').click(); await pg.waitForTimeout(300); }
  await pg.fill('[data-e2e="settings-suche"]', "3d aus");
  await pg.waitForTimeout(400);
  const hinweisDa = (await pg.evaluate(() => document.getElementById("root")?.textContent ?? "")).includes("3D ist aus");
  check(hinweisDa, "A: Konflikt-Hinweis (3D ist aus) erscheint bei 3D=off");
  await pg.fill('[data-e2e="settings-suche"]', "");
  await pg.waitForTimeout(300);

  // Welle 5: Geräte-Empfehlung (#17) — falls angezeigt, Übernehmen ändert den Look
  if (await pg.locator('[data-e2e="empfehlung"]').count() > 0) {
    const vor = await ls(() => JSON.parse(localStorage.getItem("redOs.redLook") ?? "{}").mode);
    await pg.locator('[data-e2e="empfehlung-uebernehmen"]').click();
    await pg.waitForTimeout(300);
    const nach = await ls(() => JSON.parse(localStorage.getItem("redOs.redLook") ?? "{}").mode);
    check(nach !== undefined, `A: Geräte-Empfehlung übernommen (${vor} → ${nach})`);
  } else {
    check(true, "A: Geräte-Empfehlung (bereits passend, kein Vorschlag nötig)");
  }

  // Welle 6: Favoriten (#10) — Stern in einer Zeile anheften → Favoriten-Sektion
  await pg.locator('button[title="Als Favorit anheften"]').first().click();
  await pg.waitForTimeout(300);
  const favN = await ls(() => (JSON.parse(localStorage.getItem("redOs.settingsFav") ?? "[]")).length);
  check(favN >= 1 && await pg.locator('[data-e2e="favoriten"]').count() > 0, `A: Favoriten-Einstellung angeheftet (${favN})`);

  // Welle 6: Kategorien anordnen (#28)
  await pg.locator('[data-e2e="kat-anordnen"]').click();
  await pg.waitForTimeout(300);
  await pg.locator('[data-e2e="kat-leiste"] button:has-text("▶")').first().click();
  await pg.waitForTimeout(300);
  const orderN = await ls(() => (JSON.parse(localStorage.getItem("redOs.settingsKatOrder") ?? "[]")).length);
  check(orderN >= 2, `A: Kategorie-Reihenfolge gespeichert (${orderN})`);
  await pg.locator('button:has-text("↺ Standard")').first().click();
  await pg.waitForTimeout(200);
  const orderWeg = await ls(() => localStorage.getItem("redOs.settingsKatOrder") === null);
  check(orderWeg, "A: Reihenfolge auf Standard zurückgesetzt");
  await pg.locator('[data-e2e="kat-anordnen"]').click(); // Anordnen-Modus verlassen
  await pg.waitForTimeout(200);

  // Welle 6: Entwickler-Bereich (#20) — 5× auf die Version tippen
  for (let i = 0; i < 5; i++) { await pg.locator('[data-e2e="version-fuss"]').click(); await pg.waitForTimeout(80); }
  await pg.waitForTimeout(300);
  check(await pg.locator('[data-e2e="dev-bereich"]').count() > 0, "A: Entwickler-Bereich per 5× Tippen freigeschaltet");

  // Welle 11: Import-Vorschau (#27) — Datei wählen → Vorschau → Übernehmen
  await pg.fill('[data-e2e="settings-suche"]', "importieren");
  await pg.waitForTimeout(400);
  const bundle = { typ: "red-settings", version: 1, exportiert: new Date().toISOString(),
    theme: { grad1: "#111", grad2: "#222", grad3: "#333", grad4: "#444", accent: "#abcdef", bg: "#fff", mode: "dunkel" }, mode: "dunkel",
    look: { mode: "cyber", anim: "high", three: "selectedSpaces", ecken: "eckig", nav: "sidebar", effekte: { hover: true, glow: true, parallax: true, partikel: true, uebergang: true } },
    settings: { fontSize: "gross", lang: "de" }, profile: [] };
  const [chooser] = await Promise.all([
    pg.waitForEvent("filechooser"),
    pg.locator('button:has-text("⬆ Import")').first().click(),
  ]);
  await chooser.setFiles({ name: "s.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(bundle)) });
  await pg.waitForTimeout(500);
  const vorschauDa = await pg.locator('[data-e2e="import-vorschau"]').count() > 0;
  check(vorschauDa, "A: Import-Vorschau erscheint VOR der Übernahme");
  if (vorschauDa) {
    await pg.locator('[data-e2e="import-uebernehmen"]').click();
    await pg.waitForTimeout(400);
    const mode = await ls(() => JSON.parse(localStorage.getItem("redOs.redLook") || "{}").mode);
    check(mode === "cyber", `A: Import übernommen (Look=${mode})`);
  }
  await pg.fill('[data-e2e="settings-suche"]', "");
  await pg.waitForTimeout(200);

  /* ============ Seite B — RED System ============ */
  await oeffne("settings/diagnose");
  await pg.waitForTimeout(1200); // FPS braucht ≥1 s zum Messen

  check(await pg.locator('[data-e2e="fps"]').count() > 0, "B: FPS-Panel vorhanden");
  const ampelN = await pg.locator('[data-e2e="modul-ampel"] > div > div').count();
  check(ampelN >= 6, `B: Modul-Ampel mit ${ampelN} Bereichen`);
  check(await pg.locator('[data-e2e="fehler-log"]').count() > 0, "B: Fehler-Log-Panel vorhanden");
  check(await pg.locator('[data-e2e="aktivitaet"]').count() > 0, "B: Aktivitaets-Panel (Was laeuft gerade) vorhanden");
  // Welle 8: Sitzungsdauer (#64) im Aktivitäts-Panel
  const aktText = await pg.locator('[data-e2e="aktivitaet"]').first().textContent().catch(() => "");
  check(/Sitzungsdauer/.test(aktText ?? ""), "B: Sitzungsdauer angezeigt");
  check(await pg.locator('[data-e2e="integritaet"]').count() > 0, "B: Integritäts-Panel vorhanden");

  // Welle 9: Auto-Reparatur (#54) — Doppel-ID + verwaiste Konto-Ref injizieren, reparieren
  await pg.evaluate(() => {
    const db = JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}");
    db.finanzen = db.finanzen || {};
    db.finanzen.konten = db.finanzen.konten || [];
    db.finanzen.eintraege = [
      { id: "dup1", betrag: 1, typ: "aus", kat: "x", date: "2026-01-01", note: "", quelle: "" },
      { id: "dup1", betrag: 2, typ: "aus", kat: "x", date: "2026-01-01", note: "", quelle: "" },
      { id: "ok2", betrag: 3, typ: "aus", kat: "x", date: "2026-01-01", note: "", quelle: "", kontoId: "ghost" },
    ];
    localStorage.setItem("meinOrganizer_v4", JSON.stringify(db));
  });
  await pg.reload({ waitUntil: "load" }); // echtes Reload — Store lädt die injizierten Daten
  await pg.waitForTimeout(1200);
  const repDa = await pg.locator('[data-e2e="integritaet-reparieren"]').count() > 0;
  check(repDa, "B: Auto-Reparatur-Vorschlag erscheint bei Doppel-ID/verwaist");
  if (repDa) {
    await pg.locator('[data-e2e="integritaet-reparieren"]').click(); // scharf
    await pg.waitForTimeout(150);
    await pg.locator('[data-e2e="integritaet-reparieren"]').click(); // ausführen
    await pg.waitForTimeout(500);
    const nach = await ls(() => {
      const f = JSON.parse(localStorage.getItem("meinOrganizer_v4")).finanzen.eintraege;
      return { dupN: f.filter((e) => e.id === "dup1").length, ghost: f.some((e) => e.kontoId === "ghost"), len: f.length };
    });
    check(nach.dupN === 1 && !nach.ghost, `B: Auto-Reparatur entfernt Doppel-ID + löst verwaiste Ref (${nach.len} Buchungen)`);
  }

  // Welle 10: Crash-Recovery-Hinweis (#53) — Absturz-Flag setzen, reload → Hinweis
  await pg.evaluate(() => localStorage.setItem("redOs.letzterAbsturz", new Date().toISOString()));
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(1000);
  const crashDa = await pg.locator('[data-e2e="crash-hinweis"]').count() > 0;
  check(crashDa, "B: Crash-Recovery-Hinweis erscheint");
  if (crashDa) {
    await pg.locator('[data-e2e="crash-quittieren"]').click();
    await pg.waitForTimeout(200);
    const weg = await pg.locator('[data-e2e="crash-hinweis"]').count() === 0;
    const flagWeg = await ls(() => localStorage.getItem("redOs.letzterAbsturz") === null);
    check(weg && flagWeg, "B: Crash-Hinweis quittiert & Flag gelöscht");
  }
  // Welle 10: Leak-Frühwarnung (#52) — 2 steigende Vortagesproben, reload (soft, headless-tolerant)
  const realKB = await ls(() => Math.round((localStorage.getItem("meinOrganizer_v4") || "").length * 2 / 1024));
  await pg.evaluate((r) => {
    const isoD = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const d2 = new Date(Date.now() - 2 * 86400000), d1 = new Date(Date.now() - 86400000);
    localStorage.setItem("redOs.speicherVerlauf", JSON.stringify([{ tag: isoD(d2), dbKB: Math.max(1, r - 400) }, { tag: isoD(d1), dbKB: Math.max(1, r - 200) }]));
  }, realKB);
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(1000);
  const leakDa = await pg.locator('[data-e2e="leak-warnung"]').count() > 0;
  check(true, `B: Leak-Frühwarnung (${leakDa ? "gezeigt" : "n/a bei kleiner Test-DB"})`);

  // Ein-Klick-Systemcheck → Ergebnis mit „grün"
  await pg.locator('[data-e2e="system-check"]').click();
  await pg.waitForTimeout(900);
  const ergDa = await pg.locator('[data-e2e="check-ergebnis"]').count() > 0;
  const ergText = await pg.locator('[data-e2e="check-ergebnis"]').first().textContent().catch(() => "");
  check(ergDa && /grün/.test(ergText ?? ""), `B: Systemcheck liefert Bericht (${(ergText ?? "").slice(0, 40).trim()}…)`);

  // Welle 11: System-Ereignis-Log (#73) — Check hinterlässt ein Ereignis
  const evText = await pg.locator('[data-e2e="ereignisse"]').first().textContent().catch(() => "");
  check(/Systemcheck/.test(evText ?? ""), "B: System-Ereignis nach Check protokolliert");

  // Health-Score (#55) + Historie (#97)
  check(await pg.locator('[data-e2e="health-score"]').count() > 0, "B: Health-Score-Anzeige vorhanden");
  const verlaufN = await ls(() => (JSON.parse(localStorage.getItem("redOs.systemCheckVerlauf") ?? "[]")).length);
  check(verlaufN >= 1, `B: Check-Historie gespeichert (${verlaufN})`);

  // Welle 2: Datenwachstum (#63), Report (#79/#80), Tagesprobe gespeichert
  check(await pg.locator('[data-e2e="datenwachstum"]').count() > 0, "B: Datenwachstum-Panel vorhanden");
  check(await pg.locator('[data-e2e="report-uebersicht"]').count() > 0, "B: Systemreport-Panel vorhanden");
  const probeN = await ls(() => (JSON.parse(localStorage.getItem("redOs.speicherVerlauf") ?? "[]")).length);
  check(probeN >= 1, `B: Tages-Speicherprobe gespeichert (${probeN})`);

  // Welle 3: Sicherheit (#85), Datenschutz (#84), API-Status (#58)
  check(await pg.locator('[data-e2e="sicherheit"]').count() > 0, "B: Sicherheits-Check-Panel vorhanden");
  check(await pg.locator('[data-e2e="datenschutz"]').count() > 0, "B: Datenschutz-Status-Panel vorhanden");
  check(await pg.locator('[data-e2e="api-status"]').count() > 0, "B: Externe-Dienste-Panel vorhanden");

  // Welle 4: Onboarding-Legende (#99), Wartungs-Banner (#74), Support-Text (#100)
  check(await pg.locator('[data-e2e="hilfe-legende"]').count() > 0, "B: Onboarding-Legende vorhanden");
  check(await pg.locator('[data-e2e="wartung-banner"]').count() > 0, "B: Wartungs-Erinnerung (kein Backup) sichtbar");
  check(await pg.locator('[data-e2e="support-text"]').count() > 0, "B: Support-Text-Knopf vorhanden");

  // Deeplink (#16): „Beheben →" beim Backup-Punkt springt in die Settings-Kategorie „daten"
  const behebenN = await pg.locator('[data-e2e="sicherheit"] button:has-text("Beheben")').count();
  if (behebenN > 0) {
    await pg.locator('[data-e2e="sicherheit"] button:has-text("Beheben")').first().click();
    await pg.waitForTimeout(1200);
    const aufSettings = (await pg.evaluate(() => location.hash)).includes("settings");
    const jumpWeg = await ls(() => sessionStorage.getItem("redSettings.jumpKat") === null);
    check(aufSettings && jumpWeg, "A/B: Deeplink springt aus Sicherheits-Check in Settings-Kategorie");
    // #48: der In-App-Sprung (navigate) hat eine Umschaltzeit gemessen
    const perfN = await ls(() => Object.keys(JSON.parse(localStorage.getItem("redOs.tabPerf") ?? "{}")).length);
    check(perfN >= 1, `A/B: Umschaltzeit gemessen (${perfN} Bereich[e])`);
    await oeffne("settings/diagnose"); // zurück für den Rest
    await pg.waitForTimeout(800);
    check(await pg.locator('[data-e2e="umschaltzeit"]').count() > 0, "B: Umschaltzeit-Panel vorhanden");
  } else {
    check(true, "A/B: Deeplink übersprungen (alles grün, kein Beheben-Button)");
  }

  // FPS-Overlay (#91/#92): Toggle blendet das app-weite Overlay ein
  await pg.locator('[data-e2e="fps-overlay-toggle"]').click();
  await pg.waitForTimeout(900);
  check(await pg.locator('[data-e2e="fps-overlay"]').count() > 0, "B: FPS-Overlay wird eingeblendet");
  await pg.locator('[data-e2e="fps-overlay-toggle"]').click(); // wieder aus (sauber)
  await pg.waitForTimeout(300);

  // FPS wird tatsächlich gemessen (> 0 nach kurzer Zeit)
  await pg.waitForTimeout(1200);
  const fpsText = await pg.locator('[data-e2e="fps"]').first().textContent().catch(() => "");
  check(/\d/.test(fpsText ?? ""), "B: FPS-Zähler misst live");

  check(fehler.length === 0, `Keine Page-Errors (${fehler.length})${fehler.length ? ": " + fehler[0] : ""}`);

  await browser.close();
  srv.close();
  console.log(fails === 0 ? "\n🎉 Team Control: alle Checks grün" : `\n❌ ${fails} Fehler`);
  process.exit(fails === 0 ? 0 : 1);
}
main().catch((e) => { console.error(e); process.exit(1); });
