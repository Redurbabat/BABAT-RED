#!/usr/bin/env node
/* ============================================================
 * 🚚 Beleg: Dokument-Metadaten-Migration (Master-Audit Nr. 30)
 *
 * Prüft im echten Browser, was das Verfahren zusichert:
 *   1. Vor der Migration liegen die Metadaten in der localStorage-Datenbank.
 *   2. Nach dem Lauf steht der Marker, das Ziel enthält GENAU dieselben Ids,
 *      und die Ansicht zeigt unverändert dieselbe Anzahl.
 *   3. Das Original in `db.dokumente` ist unberührt — auch nach Hochladen und
 *      Löschen. Es wird nie angefasst (Bereinigung = Nr. 42).
 *   4. Nach dem Neuladen ist alles noch da.
 *
 * Bewusst OHNE `?demo=1`: Im Demo-Modus wird planmässig nicht migriert.
 *
 * Aufruf (Server auf Port 8952, Repo-Wurzel ausgeliefert):
 *   node tools/perf/dokumente-migration-beleg.mjs [--port 8952]
 * ============================================================ */
import pkg from "../../app/node_modules/playwright-core/index.js";

const { chromium } = pkg;
const port = (() => {
  const i = process.argv.indexOf("--port");
  return i > -1 ? process.argv[i + 1] : "8952";
})();
const BASIS = `http://127.0.0.1:${port}/react/`;

const befunde = [];
const pruefe = (name, ist, soll) => {
  const ok = JSON.stringify(ist) === JSON.stringify(soll);
  befunde.push({ Prüfung: name, ist: JSON.stringify(ist), soll: JSON.stringify(soll), ok: ok ? "✅" : "❌" });
  return ok;
};

const browser = await chromium.launch({
  executablePath: "/opt/pw-browsers/chromium-1194/chrome-linux/chrome",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

/* Ausgangslage: zwei Dokument-Metadaten im ALTEN Speicher, wie sie eine
 * gewachsene Datenbank enthält. Kein Marker — die App ist "noch nicht migriert". */
await page.addInitScript(() => {
  const doc = (id, name) => ({
    id, name, mime: "text/plain", size: 12, tags: ["alt"], notiz: "", datum: "2026-08-01",
  });
  localStorage.setItem("meinOrganizer_v4", JSON.stringify({
    schemaVersion: 2,
    dokumente: [doc("dok-1", "vertrag.txt"), doc("dok-2", "quittung.txt")],
  }));
});

/** Zustand beider Seiten aus dem Browser holen. */
const zustand = () => page.evaluate(async () => {
  const roh = localStorage.getItem("meinOrganizer_v4");
  const db = roh ? JSON.parse(roh) : {};
  const metaIds = await new Promise((fertig) => {
    const req = indexedDB.open("babatred-docs");
    req.onsuccess = () => {
      const idb = req.result;
      if (!idb.objectStoreNames.contains("meta")) { idb.close(); fertig(null); return; }
      const r = idb.transaction("meta", "readonly").objectStore("meta").getAllKeys();
      r.onsuccess = () => { idb.close(); fertig([...r.result].map(String).sort()); };
      r.onerror = () => { idb.close(); fertig(null); };
    };
    req.onerror = () => fertig(null);
  });
  return {
    marker: db.migrationen?.dokumente ?? null,
    quellIds: (db.dokumente ?? []).map((d) => d.id).sort(),
    zielIds: metaIds,
    dbBytes: (roh ?? "").length,
  };
});

const sichtbareZeilen = () => page.locator("button:text-is('Öffnen')").count();

/* ---- 1) Erster Start: Migration läuft beim Öffnen der Dokumente-App ---- */
await page.goto(`${BASIS}#/dokumente`);
await page.waitForTimeout(4500);

const nach = await zustand();
pruefe("Marker gesetzt", nach.marker, "kopiert");
pruefe("Ziel enthält genau die Quell-Ids", nach.zielIds, ["dok-1", "dok-2"]);
pruefe("Original unberührt", nach.quellIds, ["dok-1", "dok-2"]);
pruefe("Anzahl in der Ansicht unverändert", await sichtbareZeilen(), 2);
pruefe("kein Migrationsfehler sichtbar",
  await page.locator('[data-e2e="dokumente-migration-fehler"]').count(), 0);

/* ---- 2) Neu laden: der Lauf wird übersprungen, nichts verdoppelt sich ---- */
await page.reload();
await page.waitForTimeout(4000);
const nachReload = await zustand();
pruefe("nach Neuladen: Ziel unverändert", nachReload.zielIds, ["dok-1", "dok-2"]);
pruefe("nach Neuladen: Ansicht unverändert", await sichtbareZeilen(), 2);

/* ---- 3) Neue Datei hochladen: landet NUR noch im neuen Speicher ---- */
await page.setInputFiles('input[type="file"]', {
  name: "neu.txt", mimeType: "text/plain", buffer: Buffer.from("frisch hochgeladen"),
});
await page.waitForTimeout(2500);
const nachUpload = await zustand();
pruefe("Ansicht zeigt 3 Dokumente", await sichtbareZeilen(), 3);
pruefe("Ziel hat 3 Datensätze", nachUpload.zielIds.length, 3);
pruefe("Original weiterhin unberührt (2)", nachUpload.quellIds, ["dok-1", "dok-2"]);

/* ---- 4) Neue Datei öffnen (Textvorschau aus IndexedDB) ----
 * Sortierung ist "Neueste zuerst", die frisch hochgeladene Datei steht also
 * OBEN. (Der erste Versuch klickte `.last()` und traf eine der beiden
 * eingespielten Metadaten ohne Dateiinhalt — dort ist ein Fehler richtig.) */
await page.locator("button:text-is('Öffnen')").first().click();
await page.waitForTimeout(1500);
pruefe("Vorschau der neuen Datei öffnet sich",
  await page.locator('[role="dialog"]').count() > 0, true);
pruefe("Vorschau zeigt den Dateiinhalt",
  (await page.locator('[role="dialog"] pre').innerText().catch(() => "")).trim(),
  "frisch hochgeladen");
await page.keyboard.press("Escape");
await page.waitForTimeout(500);

/* ---- 5) Löschen entfernt nur im neuen Speicher, nie im Original ---- */
page.on("dialog", (d) => d.accept());
await page.locator("button[aria-label='Löschen']").first().click();
await page.waitForTimeout(2000);
const nachLoeschen = await zustand();
pruefe("Ansicht zeigt wieder 2", await sichtbareZeilen(), 2);
pruefe("Ziel hat 2 Datensätze", nachLoeschen.zielIds.length, 2);
pruefe("Original NACH dem Löschen unverändert", nachLoeschen.quellIds, ["dok-1", "dok-2"]);

await page.screenshot({ path: "/tmp/dokumente-migriert.png" });
await browser.close();

console.log("\nDokument-Metadaten-Migration — Beleg (Master-Audit Nr. 30)\n");
console.table(befunde);

console.log("\nGrösse der Haupt-Datenbank (Zeichen):");
console.log(`  nach Migration ${nach.dbBytes} · nach Upload ${nachUpload.dbBytes} · `
  + `nach Löschen ${nachLoeschen.dbBytes}`);
console.log("Sie schrumpft NICHT — die Originaldaten bleiben planmässig liegen (Schritt 7);");
console.log("die Bereinigung ist eine eigene, gesondert freigegebene Aufgabe (Nr. 42).");
console.log(`Messbar ist etwas anderes: Das Hochladen hat die Haupt-Datenbank um `
  + `${nachUpload.dbBytes - nach.dbBytes} Zeichen wachsen lassen — der Bereich wächst nicht mehr mit.\n`);

const offen = befunde.filter((b) => b.ok !== "✅");
if (offen.length) {
  console.log(`⛔ ${offen.length} Prüfung(en) fehlgeschlagen.`);
  process.exitCode = 1;
} else {
  console.log("✅ Alle Prüfungen bestanden.");
}
