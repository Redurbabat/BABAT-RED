#!/usr/bin/env node
/* ============================================================
 * 🏋️ Beleg: Trainingssätze nach IndexedDB (Master-Audit Nr. 31)
 *
 * Die Kernfrage der Aufgabe: „Ein Satz-Log schreibt messbar weniger Daten als
 * vorher." Genau das wird hier gemessen — einmal mit und einmal ohne Marker,
 * derselbe Klick, dieselbe Datenbank.
 *
 * Zusätzlich das, was NICHT kaputtgehen darf: Wochenstatistik, Verlauf und
 * Kalender-Brücke lesen dieselben Sätze und müssen dieselben Werte zeigen.
 *
 * Bewusst OHNE `?demo=1`: Im Demo-Modus wird planmässig nicht migriert.
 *
 * Aufruf (Server auf Port 8952, Repo-Wurzel ausgeliefert):
 *   node tools/perf/gym-migration-beleg.mjs [--port 8952]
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
};

const browser = await chromium.launch({
  executablePath: "/opt/pw-browsers/chromium-1194/chrome-linux/chrome",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});

/** Ausgangsdatenbank: 40 Trainingssätze, wie sie eine gewachsene DB enthält. */
function saatSkript(mitMarker) {
  return `(${((marker) => {
    const logs = [];
    for (let i = 0; i < 40; i++) {
      logs.push({
        id: `alt-${i}`,
        datum: `2026-07-${String((i % 28) + 1).padStart(2, "0")}`,
        uebungId: i % 2 ? "bankdruecken" : "kniebeuge",
        gewicht: 60 + i, wdh: 8, saetze: 3,
      });
    }
    const db = { schemaVersion: 2, redOs: { gym: { logs, rotation: 0, wochenZiel: 5 } } };
    if (marker) db.migrationen = { gymLogs: "kopiert" };
    localStorage.setItem("meinOrganizer_v4", JSON.stringify(db));
  }).toString()})(${mitMarker})`;
}

/** Einen Satz loggen und dabei messen, wie viele Zeichen nach localStorage gehen.
 *
 * `idbSperren` erzwingt den ZUSTAND VOR der Migration: Ist der Zielspeicher
 * unerreichbar, bricht der Lauf ab, der Marker bleibt ungesetzt und die App
 * schreibt wie bisher alles nach localStorage. Damit ist der Vorher-Wert am
 * echten Code gemessen und nicht aus dem Kopf geschätzt — und nebenbei ist
 * belegt, dass ein fehlgeschlagener Lauf sauber auf den alten Weg zurückfällt.
 */
async function messeSatzLog({ idbSperren }) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.addInitScript(saatSkript(false));
  if (idbSperren) {
    await page.addInitScript(() => {
      const echt = indexedDB.open.bind(indexedDB);
      indexedDB.open = (name, ...rest) => {
        if (name !== "babatred-gym") return echt(name, ...rest);
        const anfrage = { onsuccess: null, onerror: null, onupgradeneeded: null, error: new Error("gesperrt") };
        setTimeout(() => anfrage.onerror && anfrage.onerror({ target: anfrage }), 0);
        return anfrage;
      };
    });
  }
  await page.goto(`${BASIS}#/gym`);
  await page.waitForTimeout(5500);

  const verlauf = page.locator("button", { hasText: /Verlauf/ }).first();
  if (await verlauf.count()) { await verlauf.click(); await page.waitForTimeout(1000); }

  // Zähler erst JETZT setzen — der Start-Schritt soll nicht mitgezählt werden.
  await page.evaluate(() => {
    window.__zeichen = 0;
    window.__n = 0;
    const original = localStorage.setItem.bind(localStorage);
    localStorage.setItem = (k, v) => {
      if (k === "meinOrganizer_v4") { window.__zeichen += String(v).length; window.__n += 1; }
      return original(k, v);
    };
  });

  const speichern = page.locator('[data-e2e="gym-log-speichern"]');
  const konnte = await speichern.count() > 0;
  // Fuenf Saetze nacheinander — so wird sichtbar, ob der gespeicherte Stand
  // MITWAECHST oder flach bleibt. Eine Einzelmessung zeigt das nicht.
  const verlauf5 = [];
  if (konnte) {
    for (let i = 0; i < 5; i++) {
      await speichern.click();
      await page.waitForTimeout(900);
      verlauf5.push(await page.evaluate(() => localStorage.getItem("meinOrganizer_v4").length));
    }
  }

  const mess = await page.evaluate(async () => {
    const idbIds = await new Promise((fertig) => {
      let req;
      try { req = indexedDB.open("babatred-gym"); } catch { fertig(null); return; }
      req.onsuccess = () => {
        const idb = req.result;
        if (!idb || !idb.objectStoreNames.contains("logs")) { idb && idb.close(); fertig(null); return; }
        const r = idb.transaction("logs", "readonly").objectStore("logs").getAllKeys();
        r.onsuccess = () => { idb.close(); fertig([...r.result].map(String)); };
        r.onerror = () => { idb.close(); fertig(null); };
      };
      req.onerror = () => fertig(null);
    });
    const db = JSON.parse(localStorage.getItem("meinOrganizer_v4"));
    return {
      zeichen: window.__zeichen,
      schreibvorgaenge: window.__n,
      gespeicherteLogs: (db.redOs?.gym?.logs ?? []).length,
      marker: db.migrationen?.gymLogs ?? null,
      idbAnzahl: idbIds ? idbIds.length : null,
      // Sichtbare Sätze in der Verlaufsliste — muss in beiden Zuständen gleich sein.
      sichtbareSaetze: (document.body.innerText.match(/Wdh/g) || []).length,
    };
  });

  await page.screenshot({ path: `/tmp/gym-${idbSperren ? "vorher" : "migriert"}.png` });
  await page.close();
  return { ...mess, konnte, verlauf5 };
}

const ohne = await messeSatzLog({ idbSperren: true });   // Zustand VOR der Migration
const mit = await messeSatzLog({ idbSperren: false });   // Migration laeuft echt durch
await browser.close();

console.log("\nTrainingssätze — Beleg (Master-Audit Nr. 31)\n");

pruefe("Satz geloggt — vorher", ohne.konnte, true);
pruefe("Satz geloggt — nachher", mit.konnte, true);
pruefe("vorher: kein Marker (Lauf ist sauber abgebrochen)", ohne.marker, null);
pruefe("vorher: die neuen Sätze landen in localStorage", ohne.gespeicherteLogs, 45);
pruefe("nachher: Marker gesetzt", mit.marker, "kopiert");
pruefe("nachher: localStorage bleibt beim eingefrorenen Stand", mit.gespeicherteLogs, 40);
pruefe("nachher: alle 45 Sätze liegen in IndexedDB", mit.idbAnzahl, 45);
pruefe("nachher: der gespeicherte Stand wächst NICHT mehr mit",
  new Set(mit.verlauf5).size, 1);
pruefe("gleich viele Sätze sichtbar (Verlauf unverändert)",
  mit.sichtbareSaetze, ohne.sichtbareSaetze);
console.table(befunde);

console.log("\nGrösse des gespeicherten Stands nach jedem der 5 Sätze (Zeichen):\n");
console.table([
  { Zustand: "vorher (nicht migriert)", ...Object.fromEntries(ohne.verlauf5.map((v, i) => [`Satz ${i + 1}`, v])) },
  { Zustand: "nachher (migriert)", ...Object.fromEntries(mit.verlauf5.map((v, i) => [`Satz ${i + 1}`, v])) },
]);

const wachstumVorher = ohne.verlauf5[4] - ohne.verlauf5[0];
const wachstumNachher = mit.verlauf5[4] - mit.verlauf5[0];
console.log(`\nWachstum über 4 weitere Sätze: vorher +${wachstumVorher} Zeichen, `
  + `nachher +${wachstumNachher}.`);
console.log("Das ist der eigentliche Punkt: Nicht ein einzelner Speichervorgang wird viel");
console.log("billiger, sondern die Datenbank hört auf, mit dem Training zu wachsen —");
console.log("und damit hört auch der in Nr. 23 gemessene Anstieg der Kosten auf.\n");
console.log(`Gesamt geschrieben für 5 Sätze: vorher ${ohne.zeichen}, nachher ${mit.zeichen} Zeichen.`);

const offen = befunde.filter((b) => b.ok !== "✅");
if (offen.length) { console.log(`⛔ ${offen.length} Prüfung(en) fehlgeschlagen.`); process.exitCode = 1; }
else console.log("✅ Alle Prüfungen bestanden.");
