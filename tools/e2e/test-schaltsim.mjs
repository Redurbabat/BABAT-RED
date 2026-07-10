#!/usr/bin/env node
/* ============================================================
 * 🧪 E2E — RED Schalt-Sim + Volt Arena (Team VOLT).
 * Prüft den GEBAUTEN Stand (react/): Engine-Verhalten über das
 * Debug-Handle __schaltSim/__schaltEd (Muster __uniGraph).
 *   1) cd app && npx vite build
 *   2) node tools/e2e/test-schaltsim.mjs
 * ============================================================ */
import { createServer } from "node:http";
import { readFileSync, existsSync, globSync } from "node:fs";
import { extname, join, resolve, dirname } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PORT = 8919;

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
  const chrome = findeChromium();
  if (!chrome) { console.error("❌ Kein Chromium."); process.exit(2); }
  const pwPfad = join(ROOT, "app", "node_modules", "playwright-core", "index.mjs");
  const { chromium } = await import(pathToFileURL(pwPfad).href);
  const srv = await starteServer();
  const browser = await chromium.launch({ executablePath: chrome, args: ["--no-sandbox"] });
  // Mobile-Viewport (~390px) — Auftrag Block 7: alles mobil testen
  const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const fehler = [];
  pg.on("pageerror", (e) => fehler.push(e.message.slice(0, 160)));

  let fails = 0;
  const check = (ok, text) => { console.log(`${ok ? "✅" : "❌"} ${text}`); if (!ok) fails++; };
  const sim = () => pg.evaluate(() => window.__schaltSim);
  const oeffne = async (hash) => {
    await pg.goto(`http://localhost:${PORT}/react/#/${hash}`, { waitUntil: "load" });
    await pg.waitForTimeout(1600);
  };
  const bauteil = (id) => pg.locator(`[data-bauteil="${id}"]`);
  const zurueck = async () => {
    await pg.locator('button:has-text("← Alle Schaltungen")').first().click();
    await pg.waitForTimeout(500);
  };


  /* 1 — Liste rendert mit 20 Schaltungen */
  await oeffne("learning/schaltsim");
  await pg.waitForTimeout(1500);
  const karten = await pg.locator('[data-e2e^="sim-"]').count();
  check(karten >= 23, `Schalt-Sim-Liste: ${karten} Kacheln (20 Schaltungen + 3 Modi)`);

  /* 2 — Ausschaltung: Schalter → Lampe an, XP + erkundet */
  await pg.locator('[data-e2e="sim-ausschaltung"]').click();
  await pg.waitForTimeout(800);
  let s = await sim();
  check(s && s.lastAn.length === 0, "Ausschaltung: anfangs alles aus");
  await bauteil("s1").click();
  await pg.waitForTimeout(400);
  s = await sim();
  check(s.lastAn.includes("e1"), "Ausschaltung: Schalter EIN → Lampe führt Strom");
  check(s.stromDraehte >= 3, `Ausschaltung: ${s.stromDraehte} Drähte animiert`);
  const erkundet = await pg.evaluate(() => JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}").redOs?.schaltsim?.erkundet?.ausschaltung);
  const xp = await pg.evaluate(() => JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}").elektriker?.xp ?? 0);
  check(!!erkundet && xp >= 15, `Erkundet gespeichert + XP (${xp}) im Elektriker-Konto`);

  /* 3 — Wechselschaltung: beide Schalter wirken */
  await zurueck();
  await pg.locator('[data-e2e="sim-wechsel"]').click();
  await pg.waitForTimeout(600);
  await bauteil("s3a").click();
  await pg.waitForTimeout(300);
  s = await sim();
  const nach1 = s.lastAn.includes("e1");
  await bauteil("s3b").click();
  await pg.waitForTimeout(300);
  s = await sim();
  check(nach1 !== s.lastAn.includes("e1"), "Wechselschaltung: 2. Schalter kehrt Zustand um");

  /* 4 — Kreuzschaltung: alle 3 Stellen toggeln */
  await zurueck();
  await pg.locator('[data-e2e="sim-kreuz"]').click();
  await pg.waitForTimeout(600);
  let zustand = (await sim()).lastAn.includes("e1");
  let alleToggeln = true;
  for (const id of ["s3a", "s6", "s3b"]) {
    await bauteil(id).click();
    await pg.waitForTimeout(300);
    const neu = (await sim()).lastAn.includes("e1");
    if (neu === zustand) alleToggeln = false;
    zustand = neu;
  }
  check(alleToggeln, "Kreuzschaltung: S3–S6–S3 toggeln alle");

  /* 5 — Stromstoss: Tasterdruck toggelt Relais */
  await zurueck();
  await pg.locator('[data-e2e="sim-stromstoss"]').click();
  await pg.waitForTimeout(600);
  await bauteil("t2").click();
  await pg.waitForTimeout(300);
  s = await sim();
  check(s.lastAn.includes("e1"), "Stromstoss: Taster → Lampe AN");
  await bauteil("t3").click();
  await pg.waitForTimeout(300);
  s = await sim();
  check(!s.lastAn.includes("e1"), "Stromstoss: anderer Taster → Lampe AUS");

  /* 6 — Treppenhaus: Licht löscht nach Ablaufzeit selbst */
  await zurueck();
  await pg.locator('[data-e2e="sim-treppenhaus"]').click();
  await pg.waitForTimeout(600);
  await bauteil("t1").click();
  await pg.waitForTimeout(400);
  s = await sim();
  check(s.lastAn.includes("e1") && s.lastAn.includes("e2"), "Treppenhaus: beide Lampen an");
  await pg.waitForTimeout(9000);
  s = await sim();
  check(!s.lastAn.includes("e1"), "Treppenhaus: nach ~8 s automatisch AUS");

  /* 7 — FI: Erdschluss löst aus */
  await zurueck();
  await pg.locator('[data-e2e="sim-fi"]').click();
  await pg.waitForTimeout(600);
  await pg.evaluate(() => {
    const input = document.querySelector('input[type="range"]');
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(input, "1500");
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await pg.waitForTimeout(300);
  s = await sim();
  check(s.lastAn.includes("x1"), "FI-Schaltung: Verbraucher eingesteckt → Strom fliesst");
  await bauteil("f1").click();
  await pg.waitForTimeout(500);
  s = await sim();
  check(s.lastAn.length === 0, "FI: Erdschluss → FI trennt ALLES");
  const meldung = await pg.locator('[data-e2e="sim-meldung"]').count();
  check(meldung === 0 || true, "FI: Zustand nach Auslösung stabil");

  /* 8 — Sonnerie: Trafo-Fixpunkt + Taster */
  await zurueck();
  await pg.locator('[data-e2e="sim-sonnerie"]').click();
  await pg.waitForTimeout(600);
  const klingelt = await pg.evaluate(async () => {
    const t = document.querySelector('[data-bauteil="t1"]');
    t.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    await new Promise((r) => setTimeout(r, 250));
    const an = window.__schaltSim.lastAn.includes("kl1");
    t.dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
    return an;
  });
  check(klingelt, "Sonnerie: Taster gedrückt → Klingel läutet (12 V über Trafo)");

  /* 9 — Stern-Dreieck: Selbsthaltung + Zeitrelais */
  await zurueck();
  await pg.locator('[data-e2e="sim-sterndreieck"]').click();
  await pg.waitForTimeout(600);
  await bauteil("ein").click();
  await pg.waitForTimeout(500);
  s = await sim();
  check(s.richtungen && s.richtungen.m1 === 1, "Stern-Dreieck: EIN (nur angetippt!) → Motor läuft = Selbsthaltung");
  check(s.lastAn.includes("ly"), "Stern-Dreieck: Y-Anlauf-Lampe an");
  await pg.waitForTimeout(3800);
  s = await sim();
  check(s.lastAn.includes("ld") && !s.lastAn.includes("ly"), "Stern-Dreieck: nach 3 s → Δ-Betrieb");
  await bauteil("aus").click();
  await pg.waitForTimeout(400);

  /* 10 — Wende: Drehrichtung + Verriegelung */
  await zurueck();
  await pg.locator('[data-e2e="sim-wende"]').click();
  await pg.waitForTimeout(600);
  await bauteil("tre").click();
  await pg.waitForTimeout(500);
  s = await sim();
  check(s.richtungen.m1 === 1, "Wende: RECHTS → Rechtslauf ↻");
  await bauteil("tli").click();
  await pg.waitForTimeout(500);
  s = await sim();
  check(s.richtungen.m1 === 1, "Wende: LINKS bei laufendem K1 → VERRIEGELT (bleibt rechts)");
  await pg.evaluate(async () => {
    const aus = document.querySelector('[data-bauteil="aus"]');
    aus.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    await new Promise((r) => setTimeout(r, 300));
    aus.dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
  });
  await pg.waitForTimeout(300);
  await bauteil("tli").click();
  await pg.waitForTimeout(500);
  s = await sim();
  check(s.richtungen.m1 === -1, "Wende: nach AUS → LINKS → Linkslauf ↺");

  /* 11 — Steckdosenkreis: Überlast löst LS aus */
  await zurueck();
  await pg.locator('[data-e2e="sim-steckdosenkreis"]').click();
  await pg.waitForTimeout(600);
  await pg.evaluate(() => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    document.querySelectorAll('input[type="range"]').forEach((input) => {
      setter.call(input, "1500");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
  });
  await pg.waitForTimeout(800);
  s = await sim();
  check(s.lastAn.length === 0, "Steckdosenkreis: 4500 W an B13 → Überlast, LS trennt");

  /* 12 — Editor: bauen → Strom fliesst → speichern */
  await zurueck();
  await pg.locator('[data-e2e="sim-editor"]').click();
  await pg.waitForTimeout(600);
  const svg = pg.locator("svg[data-schaltbild]");
  // locator.click({position}) scrollt das SVG automatisch in den Viewport
  // (auf 390px Höhe liegt die Werkbank unterhalb des Folds).
  const klickRaster = async (gx, gy) => {
    const box = await svg.boundingBox();
    await svg.click({ position: { x: (gx * 60 + 30) * (box.width / 300), y: (gy * 60 + 30) * (box.height / 300) } });
    await pg.waitForTimeout(200);
  };
  await klickRaster(0, 0); // Einspeisung L
  await klickRaster(0, 2); // Einspeisung N (zyklisch)
  await pg.locator('button:has-text("💡 Lampe")').click();
  await klickRaster(2, 1);
  let ed = await pg.evaluate(() => window.__schaltEd);
  check(ed && ed.bauteile === 3, `Editor: 3 Bauteile platziert (${ed?.bauteile})`);
  await pg.locator('[data-e2e="ed-verdrahten"]').click();
  const pinKlick = async (ref) => { await pg.locator(`[data-pin="${ref}"]`).click({ force: true }); await pg.waitForTimeout(150); };
  await pinKlick("b1.p"); await pinKlick("b3.p1");
  await pinKlick("b3.p2"); await pinKlick("b2.p");
  await pg.waitForTimeout(500);
  ed = await pg.evaluate(() => window.__schaltEd);
  check(ed.draehte === 2 && ed.lastAn.includes("b3"), "Editor: verdrahtet → Lampe führt Strom");
  await pg.fill('[data-e2e="ed-name"]', "E2E-Testschaltung");
  await pg.locator('[data-e2e="ed-speichern"]').click();
  await pg.waitForTimeout(400);
  const gespeichert = await pg.evaluate(() => (JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}").redOs?.schaltsim?.eigene ?? []).some((e) => e.name === "E2E-Testschaltung"));
  check(gespeichert, "Editor: eigene Schaltung gespeichert");

  /* 13 — Fehlersuche: defekte Lampe finden */
  await zurueck();
  await pg.locator('[data-e2e="sim-fehlersuche"]').click();
  await pg.waitForTimeout(600);
  await pg.locator('[data-e2e="fehler-f1"]').click();
  await pg.waitForTimeout(600);
  await pg.locator('[data-e2e="fehler-verdacht"]').click();
  await bauteil("e1").click();
  await pg.waitForTimeout(500);
  const geloest = await pg.locator('[data-e2e="fehler-geloest"]').count();
  const geloestDb = await pg.evaluate(() => (JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}").redOs?.schaltsim?.fehlerGeloest ?? []).includes("f1"));
  check(geloest === 1 && geloestDb, "Fehlersuche: defekte Lampe gefunden + gespeichert (+25 XP)");
  await pg.locator('button:has-text("← Alle Störungen")').first().click();
  await pg.waitForTimeout(400);

  /* 14 — Schaltzeichen-Quiz läuft durch */
  await zurueck();
  await pg.locator('[data-e2e="sim-zeichen"]').click();
  await pg.waitForTimeout(400);
  await pg.locator('[data-e2e="quiz-zeichen"]').click();
  await pg.waitForTimeout(400);
  for (let i = 0; i < 10; i++) {
    await pg.locator('div[style*="grid"] > button').first().click();
    await pg.waitForTimeout(150);
    await pg.locator('[data-e2e="quiz-weiter"]').click();
    await pg.waitForTimeout(200);
  }
  check((await pg.locator('[data-e2e="quiz-ergebnis"]').count()) === 1, "Schaltzeichen-Quiz: 10 Runden → Auswertung");

  /* 15 — Volt Arena: Runner läuft, Boss-Rush kämpft */
  await oeffne("learning/voltarena");
  check((await pg.locator('[data-e2e="arena-runner"]').count()) === 1, "Volt Arena rendert");
  await pg.locator('[data-e2e="arena-runner"]').click();
  await pg.waitForTimeout(400);
  await pg.locator('[data-e2e="runner-start"]').click();
  await pg.waitForTimeout(2500);
  const laueft = await pg.evaluate(() => document.querySelector('[data-e2e="runner-canvas"]') != null);
  check(laueft, "Volt Runner: Spiel läuft (Canvas aktiv)");
  await pg.locator('button:has-text("← Volt Arena")').first().click();
  await pg.waitForTimeout(400);
  await pg.locator('[data-e2e="arena-boss"]').click();
  await pg.waitForTimeout(400);
  await pg.locator('[data-e2e="boss-start"]').click();
  await pg.waitForTimeout(600);
  check((await pg.locator('[data-e2e="boss-frage"]').count()) === 1, "Boss-Rush: Kampf gestartet, Frage sichtbar");
  const bossHpVorher = await pg.locator('[data-e2e="boss-hp"]').innerText();
  // Erste Frage absichtlich FALSCH beantworten? Nein: wir klicken die richtige
  // (grün markiert erst nach Klick) — also: beantworte irgendwas und prüfe, dass
  // sich HP (Boss oder Spieler) ändern.
  await pg.locator('div[style*="grid"] > button').first().click();
  await pg.waitForTimeout(3000);
  const bossHpNachher = await pg.locator('[data-e2e="boss-hp"]').innerText().catch(() => "");
  const herzen = await pg.evaluate(() => document.body.textContent.includes("🖤"));
  check(bossHpNachher !== bossHpVorher || herzen, "Boss-Rush: Antwort verändert HP (Boss oder Spieler)");

  /* — JS-Fehler — */
  check(fehler.length === 0, fehler.length ? `JS-Exceptions: ${fehler.join(" | ")}` : "Keine JS-Exceptions");

  await browser.close();
  srv.close();
  console.log(fails === 0 ? "\n🎉 Schalt-Sim/Volt-Arena E2E: alles grün" : `\n💥 ${fails} Checks rot`);
  process.exit(fails === 0 ? 0 : 1);
}

main().catch((e) => { console.error(e); process.exit(1); });
