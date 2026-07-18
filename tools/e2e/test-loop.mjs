#!/usr/bin/env node
/* ============================================================
 * 🔄 TEAM LOOP — RED Loop OS (E2E).
 * Gegen gemockte Ollama-KI (page.route): die Beispiel-Aufgabe
 * „Fasse meine Woche zusammen" läuft im Watch-Modus durch
 * Plan → Handeln → Validieren → Human Gate, stoppt sauber, der
 * Trace ist vollständig. Dazu: kritischer Schritt hält am Gate,
 * Privat-Leak-Wächter blockiert, Stopp-Bedingung (max. Zyklen)
 * greift, Not-Aus hält alles an. Mobil 390px + keine Exceptions.
 *   1) cd app && npx vite build
 *   2) node tools/e2e/test-loop.mjs
 * ============================================================ */
import { createServer } from "node:http";
import { readFileSync, existsSync, globSync } from "node:fs";
import { extname, join, resolve, dirname } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PORT = 8942;

function findeChromium() {
  return [process.env.CHROME_PATH, ...globSync("/opt/pw-browsers/chromium-*/chrome-linux/chrome"), "/usr/bin/chromium", "/usr/bin/chromium-browser"].filter(Boolean).find((p) => existsSync(p));
}
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json" };
function starteServer() {
  return new Promise((res) => {
    const srv = createServer((req, resp) => {
      let p = decodeURIComponent((req.url ?? "/").split("?")[0].split("#")[0]);
      if (p.endsWith("/")) p += "index.html";
      try { const c = readFileSync(join(ROOT, p)); resp.setHeader("Content-Type", MIME[extname(join(ROOT, p))] ?? "application/octet-stream"); resp.end(c); }
      catch { resp.statusCode = 404; resp.end("nf"); }
    });
    srv.listen(PORT, () => res(srv));
  });
}

async function main() {
  if (!existsSync(join(ROOT, "react", "index.html"))) { console.error("❌ react/ fehlt — erst bauen (cd app && npx vite build)"); process.exit(2); }
  const chrome = findeChromium();
  if (!chrome) { console.error("❌ Kein Chromium"); process.exit(2); }
  const pwPfad = join(ROOT, "app", "node_modules", "playwright-core", "index.mjs");
  const { chromium } = existsSync(pwPfad) ? await import(pathToFileURL(pwPfad).href) : await import("playwright-core");
  const srv = await starteServer();
  const browser = await chromium.launch({ executablePath: chrome, args: ["--no-sandbox"] });
  const pg = await browser.newPage({ viewport: { width: 1100, height: 860 } });
  const fehler = [];
  pg.on("pageerror", (e) => fehler.push(e.message.slice(0, 140)));
  let fails = 0;
  const check = (ok, text) => { console.log(`${ok ? "✅" : "❌"} ${text}`); if (!ok) fails++; };

  /* ===== Gemockte Ollama-KI ===== */
  await pg.route("**/api/tags", (route) => route.fulfill({ json: { models: [{ name: "llama3.2" }] } }));
  await pg.route("**/api/chat", (route) => {
    const body = route.request().postDataJSON() ?? {};
    const user = (body.messages || []).map((m) => m.content).join("\n");
    let content = "";
    if (/RAT-MITGLIED/.test(user)) {
      content = /VAULT/.test(user) ? "STOP — im Ergebnis könnte etwas Privates stehen, bitte prüfen." : "OK — unbedenklich und sauber.";
    } else if (/leak-test/i.test(user)) {
      content = /Zerlege dieses Ziel/.test(user) ? '["Geheimnis notieren"]' : "Hier das passwort: 12345 und der api_key dazu.";
    } else if (/aufräum/i.test(user)) {
      content = /Zerlege dieses Ziel/.test(user) ? '["Alte Notizen löschen"]' : "Sollte nie ausgeführt werden.";
    } else if (/Zerlege dieses Ziel/.test(user)) {
      content = 'Klar: ["Notizen der Woche sichten", "Zusammenfassung schreiben"]';
    } else if (/Text: Notizen der Woche sichten/.test(user)) {
      content = "Gesichtet: 3 Notizen zu Lernen und Projekt Synapse aus dieser Woche.";
    } else {
      content = "Wochen-Zusammenfassung: Lernen lief gut, Projekt Synapse ist vorangekommen.\n- Prüfung vorbereiten\n- Ordner aufräumen\n- Alte Dateien löschen\n- Prüfung anmelden @2026-07-20";
    }
    route.fulfill({ json: { message: { role: "assistant", content }, prompt_eval_count: 100, eval_count: 40 } });
  });

  await pg.goto(`http://localhost:${PORT}/react/#/council/loop`, { waitUntil: "load" });
  await pg.waitForTimeout(2200);
  check((await pg.textContent("#root"))?.includes("RED Loop OS"), "View rendert (🔄 RED Loop OS)");

  const state = () => pg.evaluate(() => window.__redLoop.state());

  /* ===== 1) Beispiel-Aufgabe im Watch-Modus (Block 6 des Auftrags) ===== */
  await pg.fill('[data-e2e="loop-ziel"]', "Fasse meine Woche zusammen");
  await pg.click('[data-e2e="loop-start"]');
  await pg.waitForFunction(() => window.__redLoop.state().aufgaben[0]?.status === "warte_gate", null, { timeout: 15000 });
  let s = await state();
  let a = s.aufgaben[0];
  check(a.plan?.length === 2, `Plan-Phase: 2 Schritte geplant (${(a.plan || []).join(" → ")})`);
  check(a.zyklen >= 3 && a.zyklen <= 10, `Kontrollierte Zyklen (${a.zyklen}) innerhalb der Stopp-Grenzen`);
  // Fix W8: lokale (Ollama) Läufe sind kostenlos → 0 (kein Sterben am USD-Budget).
  // Der Mock antwortet als Ollama-Provider, also MUSS die Lauf-Kostenschätzung 0 sein.
  check(a.kosten === 0, `Lokaler Lauf ist kostenlos (Ollama → $${a.kosten.toFixed(5)}, kein USD-Budget-Verbrauch)`);
  const phasen = new Set(s.trace.filter((t) => t.aufgabeId === a.id).map((t) => t.phase));
  check(["plan", "handeln", "validieren", "gate"].every((p) => phasen.has(p)), `Trace vollständig (${[...phasen].join(", ")})`);
  check(s.trace.some((t) => t.model?.includes("ollama")), "Model Router: lokal (ollama) gewählt + im Trace sichtbar");
  const gate = s.gate.find((g) => g.status === "offen");
  check(!!gate && /watch/i.test(gate.grund), `Watch-Modus: Ergebnis wartet am Human Gate (${gate?.grund})`);

  /* ===== 1b) RED-CEO-Rat am Gate (Welle 4, rein beratend) ===== */
  await pg.click('[data-e2e="gate-rat-holen"]');
  await pg.waitForSelector('[data-e2e="gate-rat"]', { timeout: 15000 });
  s = await state();
  const rat = s.gate.find((g) => g.status === "offen")?.rat || [];
  check(rat.length === 3, `CEO-Rat: 3 Urteile (${rat.map((u) => u.label).join(", ")})`);
  check(rat.filter((u) => u.ampel === "gruen").length === 2 && rat.some((u) => u.label === "VAULT" && u.ampel === "rot"),
    "Ampeln stimmen: ATLAS/ORION grün, VAULT rot (STOP erkannt)");
  check(await pg.isVisible('[data-e2e="gate-ja"]'), "Rat ist REIN beratend — Ja/Nein bleibt beim Nutzer");

  /* ===== 2) Gate „Ja" → Ergebnis wird als Notiz übernommen + Trust-Ledger ===== */
  await pg.click('[data-e2e="gate-ja"]');
  await pg.waitForTimeout(600);
  s = await state();
  check(s.aufgaben[0].status === "fertig", "Nach Freigabe: Aufgabe sauber fertig");
  const db1 = await pg.evaluate(() => JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}"));
  check((db1.redOs?.notizen || []).some((n) => n.titel.startsWith("Loop: Fasse meine Woche")), "Ergebnis als Notiz übernommen (durch das Verify-Gate)");
  const ledger = db1.redOs?.trust?.aktionen?.["loop:zusammenfassen"];
  check(ledger?.laeufe === 1 && ledger?.ok === 1 && ledger?.tier === "watch", `Trust-Ledger verbucht (loop:zusammenfassen, Tier ${ledger?.tier})`);
  check((db1.redOs?.memory?.langzeit || []).some((f) => f.text.startsWith("RED Loop:")), "Memory: Lauf-Fakt im Langzeit-Gedächtnis");

  /* ===== 2b) Werkzeug „Aufgaben": Aktions-Zeilen → To-Dos (Welle 2) ===== */
  check(await pg.isVisible('[data-e2e="aktionen-uebernehmen"]'), "Aktions-Zeilen erkannt → Übernehmen-Knopf sichtbar");
  await pg.click('[data-e2e="aktionen-uebernehmen"]');
  await pg.waitForTimeout(500);
  const db1b = await pg.evaluate(() => JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}"));
  check((db1b.todos || []).some((t) => t.text === "Prüfung vorbereiten") && (db1b.todos || []).some((t) => t.text === "Ordner aufräumen"), "2 Aktionen als To-Dos übernommen (RED Fokus)");
  check(!(db1b.todos || []).some((t) => /löschen/i.test(t.text)), "Kritische Zeile (löschen) wurde NICHT als To-Do materialisiert (Gate-Pflicht)");
  check(!(await pg.isVisible('[data-e2e="aktionen-uebernehmen"]')), "Übernehmen-Knopf verschwindet (nur 1×)");
  s = await state();
  check(s.trace.some((t) => /als Aufgaben.*übernommen|Aufgaben \(RED Fokus\)/.test(t.text)), "Trace protokolliert die Aufgaben-Übernahme");
  check(s.trace.some((t) => /kritische Zeile.*übersprungen/.test(t.text)), "Trace nennt die übersprungene kritische Zeile");
  check(!(db1b.todos || []).some((t) => /anmelden/.test(t.text)), "@Datum-Zeile wurde NICHT als To-Do doppelt erfasst");

  /* ===== 2c) Werkzeug „Erinnerungen": @Datum-Zeilen → Erinnerungen (Welle 3) ===== */
  check(await pg.isVisible('[data-e2e="erinnerungen-uebernehmen"]'), "Termin-Zeile erkannt → Erinnerungs-Knopf sichtbar");
  await pg.click('[data-e2e="erinnerungen-uebernehmen"]');
  await pg.waitForTimeout(500);
  const db1c = await pg.evaluate(() => JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}"));
  check((db1c.erinnerungen || []).some((e) => e.text === "Prüfung anmelden"), "Termin als Erinnerung übernommen (Projects → Erinnerungen)");
  check(!(await pg.isVisible('[data-e2e="erinnerungen-uebernehmen"]')), "Erinnerungs-Knopf verschwindet (nur 1×)");

  /* ===== 2d) Werkzeug „Kalender-Termin" (Welle 5) ===== */
  check(await pg.isVisible('[data-e2e="termine-uebernehmen"]'), "Kalender-Knopf sichtbar (eigenes Werkzeug neben Erinnerungen)");
  await pg.click('[data-e2e="termine-uebernehmen"]');
  await pg.waitForTimeout(500);
  const db1d = await pg.evaluate(() => JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}"));
  const kalEintrag = (db1d.kalender || []).find((e) => e.title === "Prüfung anmelden");
  check(!!kalEintrag && kalEintrag.date === "2026-07-20" && /RED Loop/.test(kalEintrag.note || ""), "Echter Kalender-Termin am 2026-07-20 angelegt (Notiz nennt den Loop)");
  check(!(await pg.isVisible('[data-e2e="termine-uebernehmen"]')), "Kalender-Knopf verschwindet (nur 1×)");
  const ledgerNachButtons = db1d.redOs?.trust?.aktionen?.["loop:zusammenfassen"];
  check(ledgerNachButtons?.laeufe === 1, `Übernahme-Buttons blähen das Trust-Ledger NICHT auf (laeufe bleibt ${ledgerNachButtons?.laeufe})`);

  /* ===== 3) Kritischer Schritt („löschen") hält IMMER am Gate ===== */
  await pg.evaluate(() => window.__redLoop.starte("Notizen aufräumen"));
  await pg.waitForFunction(() => window.__redLoop.state().aufgaben[0]?.status === "warte_gate", null, { timeout: 15000 });
  s = await state();
  const kritGate = s.gate.find((g) => g.status === "offen");
  check(/kritisch/i.test(kritGate?.grund || ""), `Kritischer Schritt hält am Gate (${kritGate?.grund})`);
  await pg.click('[data-e2e="gate-nein"]');
  await pg.waitForTimeout(500);
  s = await state();
  check(s.aufgaben[0].status === "gestoppt", "Gate-Nein → Aufgabe gestoppt, nichts ausgeführt");

  /* ===== 4) Privat-Leak-Wächter blockiert + Stopp nach 3 Fehlern in Folge ===== */
  await pg.evaluate(() => window.__redLoop.starte("leak-test bitte"));
  await pg.waitForFunction(() => ["fehler", "gestoppt"].includes(window.__redLoop.state().aufgaben[0]?.status), null, { timeout: 15000 });
  s = await state();
  a = s.aufgaben[0];
  check(a.status === "fehler" && /Fehler in Folge/.test(a.stoppGrund || ""), `Leak blockiert → ⛔ Stopp (${a.stoppGrund})`);
  check(s.trace.some((t) => t.aufgabeId === a.id && /Privat-Leak/.test(t.text)), "Trace nennt den Privat-Leak-Wächter");
  const db2 = await pg.evaluate(() => JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}"));
  check(!(db2.redOs?.notizen || []).some((n) => /passwort/i.test(n.inhalt || "")), "Leak-Inhalt wurde NIE als Notiz übernommen");

  /* ===== 5) Stopp-Bedingung: Max. Zyklen (einstellbar) greift ===== */
  await pg.fill('[data-e2e="regel-zyklen"]', "1");
  await pg.evaluate(() => window.__redLoop.starte("Fasse meine Woche zusammen"));
  await pg.waitForFunction(() => window.__redLoop.state().aufgaben[0]?.status === "gestoppt", null, { timeout: 15000 });
  s = await state();
  check(/Max\. Iterationen/.test(s.aufgaben[0].stoppGrund || ""), `Stopp-Bedingung greift (${s.aufgaben[0].stoppGrund})`);
  await pg.fill('[data-e2e="regel-zyklen"]', "10");

  /* ===== 5b) Queue-Abarbeitung: Alle offenen nacheinander (Welle 2) ===== */
  await pg.evaluate(() => { window.__redLoop.lege("Fasse den Monat zusammen"); window.__redLoop.lege("Fasse das Quartal zusammen"); });
  await pg.waitForTimeout(300);
  check(await pg.isVisible('[data-e2e="alle-starten"]'), "Queue zeigt den Alle-offenen-starten-Knopf");
  await pg.click('[data-e2e="alle-starten"]');
  await pg.waitForFunction(() => {
    const st = window.__redLoop.state();
    return !st.aufgaben.some((a) => a.status === "offen" || a.status === "laufend");
  }, null, { timeout: 25000 });
  s = await state();
  const beide = s.aufgaben.filter((a) => /Monat|Quartal/.test(a.ziel));
  check(beide.length === 2 && beide.every((a) => a.status === "warte_gate"), "Beide Queue-Aufgaben liefen nacheinander bis ans Gate");

  /* ===== 5b2) Heute-Widget zeigt offene Gates (Welle 6) ===== */
  await pg.goto(`http://localhost:${PORT}/react/#/dashboard/dashboard`, { waitUntil: "load" });
  await pg.waitForTimeout(1500);
  check(((await pg.textContent("#root")) || "").includes("Loop-Freigabe"), "Heute-Widget: offene Gates erscheinen unter Heute-wichtig");
  await pg.goto(`http://localhost:${PORT}/react/#/council/loop`, { waitUntil: "load" });
  await pg.waitForTimeout(1200);

  for (const g of s.gate.filter((x) => x.status === "offen")) await pg.evaluate((id) => window.__redLoop.gate(id, false), g.id);
  await pg.waitForTimeout(300);

  /* ===== 5c) Wiederkehrend: Conductor-Tick legt Fälliges in die Queue (Welle 3) ===== */
  await pg.fill('[data-e2e="wdk-ziel"]', "Fasse den Sprint zusammen");
  await pg.click('[data-e2e="wdk-add"]');
  await pg.waitForTimeout(300);
  check((await state()).wiederkehrend?.length === 1, "Wiederkehrende Aufgabe angelegt (alle 7 Tage)");
  await pg.goto(`http://localhost:${PORT}/react/#/council/conductor`, { waitUntil: "load" });
  await pg.waitForTimeout(1200);
  await pg.locator('button:has-text("Jetzt ticken")').click();
  await pg.waitForTimeout(600);
  await pg.locator('button:has-text("Jetzt ticken")').click(); // 2. Tick am selben Tag → kein Duplikat
  await pg.waitForTimeout(600);
  const dbTick = await pg.evaluate(() => JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}"));
  const sprintAufgaben = (dbTick.redOs?.loop?.aufgaben || []).filter((a) => a.ziel === "Fasse den Sprint zusammen");
  check(sprintAufgaben.length === 1 && sprintAufgaben[0].status === "offen", "Conductor-Tick legte die fällige Aufgabe 1× als OFFEN an (kein Auto-Start, kein Duplikat)");
  check((dbTick.redOs?.loop?.wiederkehrend || [])[0]?.letzter === new Date().toISOString().slice(0, 10), "Wiederkehrend-Eintrag mit heutigem Datum gestempelt");
  check((dbTick.redOs?.conductor?.ticks?.[0]?.aufgaben || []).some((a) => a.name.includes("Loop-Queue")), "Conductor-Tick enthält den Loop-Queue-Workflow");
  await pg.goto(`http://localhost:${PORT}/react/#/council/loop`, { waitUntil: "load" });
  await pg.waitForTimeout(1200);

  /* ===== 6) Not-Aus hält ALLES an ===== */
  await pg.click('[data-e2e="notaus"]');
  await pg.waitForTimeout(400);
  s = await state();
  check(s.notAus === true, "Not-Aus aktiv");
  check(await pg.isVisible('[data-e2e="notaus-banner"]'), "Not-Aus-Banner sichtbar");
  const vorher = s.aufgaben.length;
  await pg.fill('[data-e2e="loop-ziel"]', "Noch eine Aufgabe");
  await pg.click('[data-e2e="loop-start"]');
  await pg.waitForTimeout(400);
  s = await state();
  check(s.aufgaben.length === vorher, "Bei Not-Aus startet NICHTS Neues");
  await pg.click('[data-e2e="notaus-frei"]');
  await pg.waitForTimeout(300);
  check((await state()).notAus !== true, "Not-Aus wieder gelöst");

  /* ===== 5d) RED Ops: Kosten-Verlauf-Chart (Welle 6, Recharts) ===== */
  await pg.goto(`http://localhost:${PORT}/react/#/council/ops`, { waitUntil: "load" });
  await pg.waitForTimeout(1500);
  check(await pg.isVisible('[data-e2e="ops-verlauf"]'), "RED Ops zeigt den Kosten-Verlauf (14 Tage)");
  check((await pg.locator('[data-e2e="ops-verlauf"] svg').count()) > 0, "Verlaufs-Chart gerendert (Recharts, heutige Loop-Kosten drin)");
  await pg.goto(`http://localhost:${PORT}/react/#/council/loop`, { waitUntil: "load" });
  await pg.waitForTimeout(1200);

  /* ===== 6a) Governance-Statistik (Welle 5, reine Ableitung) ===== */
  check(await pg.isVisible('[data-e2e="loop-statistik"]'), "Governance zeigt die Statistik je Aufgabentyp");
  const statText = (await pg.textContent('[data-e2e="loop-statistik"]')) || "";
  check(/zusammenfassen/.test(statText) && /Ø/.test(statText) && /% fertig/.test(statText), `Statistik nennt Typ + Ø-Werte (${statText.replace(/\s+/g, " ").slice(0, 90)}…)`);

  /* ===== 6b) Dashboard-Widget (Welle 4) ===== */
  await pg.goto(`http://localhost:${PORT}/react/#/dashboard/dashboard`, { waitUntil: "load" });
  await pg.waitForTimeout(1500);
  const dashText = (await pg.textContent("#root")) || "";
  check(dashText.includes("Loop OS"), "Dashboard zeigt das 🔄 Loop-OS-Widget");
  check(dashText.includes("Fasse den Sprint zusammen"), "Widget zeigt die neueste Loop-Aufgabe");
  await pg.goto(`http://localhost:${PORT}/react/#/council/loop`, { waitUntil: "load" });
  await pg.waitForTimeout(1200);

  /* ===== 7) Mobil 390px ===== */
  await pg.setViewportSize({ width: 390, height: 780 });
  await pg.waitForTimeout(600);
  check(await pg.isVisible('[data-e2e="loop-queue"]'), "Mobil (390px): Queue sichtbar");
  check(await pg.isVisible('[data-e2e="loop-start"]'), "Mobil (390px): Start-Knopf sichtbar");

  check(fehler.length === 0, fehler.length ? `JS-Exceptions: ${fehler.join(" | ")}` : "Keine JS-Exceptions");

  await browser.close();
  srv.close();
  console.log(fails ? `\n❌ ${fails} Checks fehlgeschlagen` : "\n🔄 RED Loop OS: alle Checks grün");
  process.exit(fails ? 1 : 0);
}

main().catch((e) => { console.error("❌", e); process.exit(2); });
