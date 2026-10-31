/** Actual product paths for the learning/note ports. Synthetic isolated data only. */
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { ROOT, ladeChromium, starteReactServer } from "./redesign-browser-helpers.mjs";
const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const browser = await chromium.launch({ executablePath });
const output = join(ROOT, "tools/ios-webview-app/build/lern-synapse-ports");
await mkdir(output, { recursive: true });
try {
  for (const width of [390, 1440]) for (const mode of ["hell", "dunkel"]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce", serviceWorkers: "block", colorScheme: mode === "hell" ? "dark" : "light" });
    const page = await context.newPage(), errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.addInitScript(({ mode }) => {
      if (!localStorage.getItem("meinOrganizer_v4")) {
        const note = (id, titel, inhalt, ordner = "inbox") => ({ id, titel, inhalt, ordner, vorlage: false, favorit: false, erstellt: "2026-10-31T10:00:00Z", geaendert: "2026-10-31T10:00:00Z" });
        const word = id => ({ id, wort: id, uebers: "Synthetisches Wort", thema: "Alltag", niveau: "A1", art: "substantiv", bsp: "", bspUebers: "", favorit: true, notiz: "Test", quelle: "eigen", srsWdh: 3, srsFaellig: "2026-11-01" });
        const language = (code, words) => ({ code, woerter: words, streak: 0, letzterLerntag: "", xp: 0, alphabetGelernt: [] });
        const graphNode = (id, language, mastery) => ({ id, type: "konzept", title: id, description: "Test", language, level: "A1", tags: [], mastery, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
        localStorage.setItem("meinOrganizer_v4", JSON.stringify({ schemaVersion: 2, theme: { mode },
          faecher: [{ id: "subject", name: "Synthetisches Fach", color: "#123456", semesterId: "", noten: [{ id: "grade", wert: 5.5, gewichtung: 2, titel: "Test", datum: "2026-10-31" }], summary: "Test", wunschnote: "6", zeugnisziel: "6", zeugnisAnzahl: 3 }],
          flashcards: [{ id: "old-card", fachId: "subject", front: "Vorhandene Karte", back: "Originale Antwort", srsWdh: 9, srsIntervall: 42, srsFaellig: "2026-11-01" }],
          redOs: {
          notizen: [note("alpha", "Alpha", "[[Beta]] [[Archiviert]] [[Fehlt]] #test"), note("beta", "Beta", "Nur synthetische Notiz"), note("archived", "Archiviert", "Archivierter Test", "archive")],
          lexisGraph: { nodes: [graphNode("de-a", "de", 80), graphNode("de-b", "de", 100), graphNode("ku", "kurmanci", 20)], edges: [{ id: "e1", from: "de-a", to: "de-b", relation: "related_to", strength: "soft", explanation: "Test" }, { id: "e2", from: "de-b", to: "ku", relation: "related_to", strength: "soft", explanation: "Test" }] },
          lexis: { aktiv: "de", tagesziel: 10, sprachen: { de: language("de", [word("synthetic-a"), word("synthetic-b")]), kurmanci: language("kurmanci", [word("synthetic-c")]) } },
        } }));
      }
      sessionStorage.setItem("redOs.booted", "1");
    }, { mode });
    try {
      await page.goto(base + "#/knowledge/wissen", { waitUntil: "domcontentloaded" });
      const forcedTheme = await page.evaluate(mode => {
        const fixture = document.createElement("div");
        fixture.className = "red-touch-scope ui-touch-root";
        fixture.dataset.uiTheme = mode === "hell" ? "dark" : "light";
        document.querySelector(".red-os-shell").append(fixture);
        const scheme = getComputedStyle(fixture).colorScheme;
        fixture.remove();
        return scheme;
      }, mode);
      assert.equal(forcedTheme, mode === "hell" ? "dark" : "light", "explicit component previews keep their own forced theme");
      const search = page.getByRole("textbox", { name: "Notizen durchsuchen", exact: true });
      await search.fill("Alpha");
      await page.getByText("Gespeicherte Suchen", { exact: true }).click();
      await page.getByRole("button", { name: "Aktuelle Suche merken", exact: true }).click();
      const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("redOs.wissenSuchen")));
      assert.equal(saved.length, 1); assert.equal(saved[0].suche, "Alpha");
      await search.fill("");
      await page.locator('[data-e2e="notiz-suchen"]').getByRole("button", { name: saved[0].label, exact: true }).click();
      assert.equal(await search.inputValue(), "Alpha");
      await search.fill("");
      const open = title => page.getByRole("button", { name: `Notiz ${title} öffnen`, exact: true }).click();
      await open("Alpha"); await open("Beta");
      await page.getByRole("button", { name: "Vorherige Notiz", exact: true }).click();
      await page.getByRole("heading", { name: "Alpha", exact: true }).waitFor();
      await page.getByRole("button", { name: "Nächste Notiz", exact: true }).click();
      await page.getByRole("heading", { name: /^Beta/ }).waitFor();
      await open("Alpha");
      await page.getByText("Merkzeichen & Kopie", { exact: true }).click();
      assert.equal(await page.locator('[data-e2e="notiz-aktionen"]').evaluate(element => getComputedStyle(element).colorScheme), mode === "hell" ? "light" : "dark", "explicit app theme wins over opposite OS theme in Touch Kit islands");
      await page.getByRole("button", { name: "Merkzeichen 💡", exact: true }).click();
      assert.equal(await page.getByRole("button", { name: "Merkzeichen 💡", exact: true }).getAttribute("aria-pressed"), "true");
      await page.getByRole("button", { name: "✏️ Bearbeiten", exact: true }).click();
      const draft = "[[Beta]] [[Archiviert]] [[Fehlt]] #test\nSofort kopierter Entwurf";
      await page.getByRole("textbox", { name: "Notiz-Inhalt", exact: true }).fill(draft);
      await page.getByRole("button", { name: "Notiz duplizieren", exact: true }).click();
      await page.getByRole("heading", { name: "Alpha (Kopie)", exact: true }).waitFor();
      await page.getByText("Sofort kopierter Entwurf", { exact: false }).waitFor();
      await open("Alpha");
      await page.getByRole("button", { name: "✏️ Bearbeiten", exact: true }).click();
      assert.equal(await page.getByRole("textbox", { name: "Notiz-Inhalt", exact: true }).inputValue(), draft, "switch flushes the original draft to the correct record");
      await open("Beta");
      await page.getByRole("button", { name: "✏️ Bearbeiten", exact: true }).click();
      assert.equal(await page.getByRole("textbox", { name: "Notiz-Inhalt", exact: true }).inputValue(), "Nur synthetische Notiz", "no draft is written into the next note");
      await page.screenshot({ path: join(output, `${width}-${mode}-notes.png`) });
      await page.evaluate(() => { location.hash = "#/pflege"; });
      await page.getByText("Verbindungen & Aktivität", { exact: true }).click();
      const stats = page.locator('[data-e2e="notiz-graph-statistik"]');
      await stats.waitFor();
      assert.ok((await stats.innerText()).includes("Fehlt"));
      assert.ok(!(await stats.innerText()).includes("→ Archiviert"));
      assert.ok(!(await stats.innerText()).includes("→ Beta"));

      await page.evaluate(() => { location.hash = "#/lexis"; });
      await page.getByRole("button", { name: "🔎 Entdecken", exact: true }).click();
      await page.locator('[data-e2e="thema-chip"]').filter({ hasText: "Alltag" }).click();
      await page.getByText("Themen & Sprachfortschritt", { exact: true }).click();
      const tools = page.locator('[data-e2e="lexis-themen-tools"]');
      const before = await page.evaluate(() => JSON.parse(localStorage.getItem("meinOrganizer_v4")).redOs.lexis.sprachen);
      await tools.getByRole("searchbox", { name: "Neuer Themenname", exact: true }).fill("__proto__");
      assert.ok(await tools.getByRole("button", { name: "Thema umbenennen", exact: true }).isDisabled(), "invalid name must not produce a false successful rename");
      await tools.getByRole("searchbox", { name: "Neuer Themenname", exact: true }).fill("Alltag neu");
      await tools.getByRole("button", { name: "Thema umbenennen", exact: true }).click();
      // Topic change remounts the disclosure by design; open the new one.
      await page.getByText("Themen & Sprachfortschritt", { exact: true }).click();
      const after = await page.evaluate(() => JSON.parse(localStorage.getItem("meinOrganizer_v4")).redOs.lexis.sprachen);
      assert.deepEqual(after.de.woerter, before.de.woerter.map(word => ({ ...word, thema: "Alltag neu" })));
      assert.deepEqual(after.kurmanci, before.kurmanci, "other language, IDs and SRS are untouched");
      await tools.getByRole("searchbox", { name: "Merkzeichen des Themas", exact: true }).fill("🧭");
      await tools.getByRole("button", { name: "Merkzeichen übernehmen", exact: true }).click();
      assert.ok((await page.locator('[data-e2e="thema-chip"]').filter({ hasText: "Alltag neu" }).innerText()).includes("🧭"));
      await page.screenshot({ path: join(output, `${width}-${mode}-learning.png`) });
      await page.evaluate(() => { location.hash = "#/lexisgraph"; });
      const graphStats = page.locator('[data-e2e="graph-statistik"]');
      await graphStats.waitFor();
      assert.ok((await graphStats.innerText()).includes("de: 2 Knoten · 2 Kanten · 100 % gemeistert"));
      assert.ok((await graphStats.innerText()).includes("kurmanci: 1 Knoten · 1 Kanten · 0 % gemeistert"));

      await page.evaluate(() => { location.hash = "#/flashcards"; });
      await page.getByText("Karten-Set aus JSON importieren", { exact: true }).click();
      const cardsBefore = await page.evaluate(() => JSON.parse(localStorage.getItem("meinOrganizer_v4")).flashcards);
      const file = { karten: [{ front: "Vorhandene Karte", back: "Nicht überschreiben", srsWdh: 999 }, { front: "Importierte Testkarte", back: "Neue Antwort", tags: ["synthetisch"] }, { front: "Importierte Testkarte", back: "Duplikat" }] };
      const pick = async value => {
        const chooser = page.waitForEvent("filechooser");
        await page.getByRole("button", { name: "JSON-Kartendatei wählen", exact: true }).click();
        await (await chooser).setFiles({ name: "synthetic-cards.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(value)) });
        await page.getByRole("alertdialog", { name: "Karten-Set übernehmen?", exact: true }).waitFor();
      };
      await pick(file);
      let preview = page.getByRole("alertdialog", { name: "Karten-Set übernehmen?", exact: true });
      assert.equal(await preview.evaluate(element => getComputedStyle(element).colorScheme), mode === "hell" ? "light" : "dark", "file chooser cannot make the portal use the opposite OS theme");
      assert.ok((await preview.innerText()).includes("1 neue Karten"));
      assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem("meinOrganizer_v4")).flashcards), cardsBefore, "JSON preview is read-only");
      await page.keyboard.press("Escape");
      await preview.waitFor({ state: "detached" });
      assert.ok(await page.getByRole("button", { name: "JSON-Kartendatei wählen", exact: true }).evaluate(element => element === document.activeElement), "Escape returns to the file trigger");
      assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem("meinOrganizer_v4")).flashcards), cardsBefore, "Escape never imports cards");
      await pick(file);
      preview = page.getByRole("alertdialog", { name: "Karten-Set übernehmen?", exact: true });
      assert.ok(await preview.evaluate(element => element.scrollWidth <= element.clientWidth + 2));
      await page.screenshot({ path: join(output, `${width}-${mode}-json-preview.png`) });
      await preview.getByRole("button", { name: "Neue Karten importieren", exact: true }).click();
      await preview.waitFor({ state: "detached" });
      const imported = await page.evaluate(() => JSON.parse(localStorage.getItem("meinOrganizer_v4")).flashcards);
      assert.equal(imported.length, cardsBefore.length + 1);
      assert.deepEqual(imported.find(card => card.id === "old-card"), cardsBefore.find(card => card.id === "old-card"));
      assert.equal(imported.find(card => card.front === "Importierte Testkarte").back, "Neue Antwort");
      await pick(file);
      preview = page.getByRole("alertdialog", { name: "Karten-Set übernehmen?", exact: true });
      assert.ok(await preview.getByRole("button", { name: "Neue Karten importieren", exact: true }).isDisabled(), "reimport has no new cards");
      await page.keyboard.press("Escape");
      await preview.waitFor({ state: "detached" });

      const invalidChooser = page.waitForEvent("filechooser");
      await page.getByRole("button", { name: "JSON-Kartendatei wählen", exact: true }).click();
      await (await invalidChooser).setFiles({ name: "synthetic-invalid.json", mimeType: "application/json", buffer: Buffer.from('{"wrong":[]}') });
      await page.getByRole("alert").filter({ hasText: "Erwartet wird ein Objekt" }).waitFor();
      assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem("meinOrganizer_v4")).flashcards), imported);
      assert.ok(await page.getByRole("button", { name: "JSON-Kartendatei wählen", exact: true }).evaluate(element => element === document.activeElement));

      await page.evaluate(() => { location.hash = "#/schule"; });
      await page.getByRole("button", { name: "Fach Synthetisches Fach öffnen", exact: true }).click();
      const schoolBefore = await page.evaluate(() => JSON.parse(localStorage.getItem("meinOrganizer_v4")));
      await page.getByRole("button", { name: "Fach archivieren", exact: true }).click();
      let schoolAfter = await page.evaluate(() => JSON.parse(localStorage.getItem("meinOrganizer_v4")));
      assert.deepEqual(schoolAfter.faecher, schoolBefore.faecher.map(fach => ({ ...fach, archiviert: true })));
      assert.deepEqual(schoolAfter.flashcards, schoolBefore.flashcards);
      await page.getByRole("button", { name: "← Zurück", exact: true }).click();
      assert.equal(await page.getByRole("button", { name: "Fach Synthetisches Fach öffnen", exact: true }).count(), 0);
      await page.getByRole("switch", { name: "Archivierte Fächer anzeigen (1)", exact: true }).check();
      await page.getByRole("button", { name: "Fach Synthetisches Fach öffnen", exact: true }).click();
      await page.getByRole("button", { name: "Fach wieder aktivieren", exact: true }).click();
      schoolAfter = await page.evaluate(() => JSON.parse(localStorage.getItem("meinOrganizer_v4")));
      assert.deepEqual(schoolAfter.faecher, schoolBefore.faecher.map(fach => ({ ...fach, archiviert: false })));
      assert.deepEqual(schoolAfter.flashcards, schoolBefore.flashcards);
      await page.screenshot({ path: join(output, `${width}-${mode}-subject-restored.png`) });

      // Last operation: a real quota warning intentionally blocks further
      // editing. Keep that protection intact instead of dismissing/forcing it.
      await page.evaluate(() => { location.hash = "#/flashcards"; });
      await page.getByText("Karten-Set aus JSON importieren", { exact: true }).click();
      await pick({ karten: [{ front: "Quota-Testkarte", back: "Nicht bei Speicherfehler übernehmen" }] });
      await page.evaluate(() => {
        const original = Storage.prototype.setItem;
        window.__restoreSyntheticStorage = () => { Storage.prototype.setItem = original; };
        Storage.prototype.setItem = function(key, value) {
          if (key === "meinOrganizer_v4") throw new DOMException("Synthetic quota failure", "QuotaExceededError");
          return original.call(this, key, value);
        };
      });
      try {
        await page.getByRole("alertdialog").getByRole("button", { name: "Neue Karten importieren", exact: true }).click();
        await page.getByRole("alert").filter({ hasText: "Import nicht gespeichert" }).waitFor();
      } finally { await page.evaluate(() => { window.__restoreSyntheticStorage(); delete window.__restoreSyntheticStorage; }); }
      assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem("meinOrganizer_v4")).flashcards), imported, "quota failure cannot replace the existing payload");
      assert.equal(await page.getByRole("button", { name: `Alle (${imported.length})`, exact: true }).count(), 1, "failed candidate is not adopted into the live card collection");
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2));
      assert.deepEqual(errors, []);
      console.log(`OK ${width}/${mode}: notes/history/drafts, missing targets, topics/SRS, opposite OS theme, read-only JSON preview/Escape/import/dedup, reversible subject archive without data loss`);
    } catch (error) {
      await page.screenshot({ path: join(output, `${width}-${mode}-failure.png`), fullPage: true });
      console.log("Learning/Synapse diagnostics:", errors, (await page.locator("body").innerText()).slice(-1900));
      throw error;
    } finally { await context.close(); }
  }
} finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
