#!/usr/bin/env node
/* ============================================================
 * 📅 Beleg: Termine nach IndexedDB (Master-Audit Nr. 32)
 *
 * Geprüft wird:
 *  1. Migration läuft, Ziel enthält genau die Quell-Ids, Original unberührt.
 *  2. Der gespeicherte Stand wächst mit neuen Terminen NICHT mehr mit.
 *  3. Ein **Serientermin, dessen Start weit vor dem angezeigten Monat liegt**,
 *     erscheint weiterhin — das ist die ausdrückliche Testforderung der Aufgabe.
 *  4. Der Datums-Index im Zielspeicher liefert den richtigen Ausschnitt.
 *
 * Bewusst OHNE `?demo=1`: Im Demo-Modus wird planmässig nicht migriert.
 *
 * Aufruf (Server auf Port 8952, Repo-Wurzel ausgeliefert):
 *   node tools/perf/kalender-migration-beleg.mjs [--port 8952]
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

/** 300 Termine über drei Jahre + EIN wöchentlicher Serientermin, der 2024 begann. */
const saat = () => {
  const events = [];
  for (let i = 0; i < 300; i++) {
    const jahr = 2024 + (i % 3);
    const monat = String((i % 12) + 1).padStart(2, "0");
    const tag = String((i % 28) + 1).padStart(2, "0");
    events.push({
      id: `alt-${i}`, title: `Termin ${i}`, date: `${jahr}-${monat}-${tag}`, endDate: "",
      time: "09:00", endTime: "", ort: "", catId: "", recur: "none", recurUntil: "", note: "",
    });
  }
  // Feld heisst `recur`, nicht `repeat` — der erste Lauf verwendete den
  // falschen Namen und meldete den Serientermin deshalb als unsichtbar.
  events.push({
    id: "serie-uralt", title: "Woechentliche Serie seit 2024", endDate: "",
    date: "2024-01-03", time: "18:00", endTime: "", ort: "", catId: "",
    recur: "weekly", recurUntil: "", note: "",
  });
  localStorage.setItem("meinOrganizer_v4", JSON.stringify({ schemaVersion: 2, kalender: events }));
};

const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
await page.addInitScript(saat);
await page.goto(`${BASIS}#/kalender`);
await page.waitForTimeout(6000);

const zustand = () => page.evaluate(async () => {
  const lese = (arbeit) => new Promise((fertig) => {
    const req = indexedDB.open("babatred-kalender");
    req.onsuccess = () => {
      const idb = req.result;
      if (!idb.objectStoreNames.contains("events")) { idb.close(); fertig(null); return; }
      const r = arbeit(idb.transaction("events", "readonly").objectStore("events"));
      r.onsuccess = () => { idb.close(); fertig(r.result); };
      r.onerror = () => { idb.close(); fertig(null); };
    };
    req.onerror = () => fertig(null);
  });
  const ids = await lese((s) => s.getAllKeys());
  // Datums-Index: nur das Jahr 2025 anfordern.
  const imFenster = await lese((s) => s.index("date").getAll(IDBKeyRange.bound("2025-01-01", "2025-12-31")));
  const roh = localStorage.getItem("meinOrganizer_v4");
  const db = JSON.parse(roh);
  return {
    marker: db.migrationen?.kalender ?? null,
    quellAnzahl: (db.kalender ?? []).length,
    zielAnzahl: ids ? ids.length : null,
    hatSerieImZiel: ids ? ids.includes("serie-uralt") : false,
    indexTreffer: imFenster ? imFenster.length : null,
    indexNurDiesesJahr: imFenster ? imFenster.every((e) => e.date.startsWith("2025")) : false,
    payloadLaenge: roh.length,
  };
});

const nach = await zustand();
pruefe("Marker gesetzt", nach.marker, "kopiert");
pruefe("alle 301 Termine im Ziel", nach.zielAnzahl, 301);
pruefe("Original unberührt (301)", nach.quellAnzahl, 301);
pruefe("Serientermin ist mitgewandert", nach.hatSerieImZiel, true);
pruefe("Datums-Index liefert nur das angefragte Jahr", nach.indexNurDiesesJahr, true);

/* Der Serientermin begann 2024 — er muss in der HEUTIGEN Monatsansicht
 * erscheinen, obwohl sein Startdatum weit ausserhalb liegt. */
const serieSichtbar = await page.getByText("Woechentliche Serie seit 2024").count();
pruefe("Serie mit Start weit vor dem Fenster ist sichtbar", serieSichtbar > 0, true);

/* Wächst der gespeicherte Stand noch mit? Drei Termine über die App anlegen —
 * `expandEvents` und die Ansicht bleiben dabei unangetastet. */
const groessen = [];
for (let i = 0; i < 3; i++) {
  // Der Dialog liegt über der Seite (`.calendar-modal-backdrop`) — ohne
  // sauberes Schliessen fängt er den nächsten Klick ab. Beim ersten Versuch
  // lief der Lauf genau dort in einen Timeout.
  const neuKnopf = page.locator("button", { hasText: /Neuer Termin|Termin|＋/ }).first();
  await neuKnopf.click();
  await page.locator(".calendar-modal-backdrop").waitFor({ state: "visible" });
  // Das Titelfeld hat KEIN type-Attribut — `input[type="text"]` trifft es nicht.
  await page.locator('input[placeholder="Was ist geplant?"]').fill(`Frischer Termin ${i}`);
  await page.locator('button[type="submit"]').first().click();
  await page.locator(".calendar-modal-backdrop").waitFor({ state: "detached" });
  await page.waitForTimeout(700);

  groessen.push(await page.evaluate(async () => {
    const roh = localStorage.getItem("meinOrganizer_v4");
    const anzahlIdb = await new Promise((f) => {
      const req = indexedDB.open("babatred-kalender");
      req.onsuccess = () => {
        const idb = req.result;
        const r = idb.transaction("events", "readonly").objectStore("events").count();
        r.onsuccess = () => { idb.close(); f(r.result); };
        r.onerror = () => { idb.close(); f(null); };
      };
      req.onerror = () => f(null);
    });
    return { zeichen: roh.length, imPayload: JSON.parse(roh).kalender.length, imZiel: anzahlIdb };
  }));
}

pruefe("jeder neue Termin landet im Zielspeicher",
  groessen.map((g) => g.imZiel), [302, 303, 304]);
pruefe("gespeicherter Stand bleibt bei 301 Terminen",
  groessen.map((g) => g.imPayload), [301, 301, 301]);
pruefe("Payload-Grösse bleibt konstant",
  new Set(groessen.map((g) => g.zeichen)).size, 1);

await page.screenshot({ path: "/tmp/kalender-migriert.png" });
await browser.close();

console.log("\nTermine — Beleg (Master-Audit Nr. 32)\n");
console.table(befunde);
console.log(`\nDatums-Index: ${nach.indexTreffer} Treffer für 2025 von ${nach.zielAnzahl} Terminen.`);
console.log("Nach drei angelegten Terminen:");
console.table(groessen);

const offen = befunde.filter((b) => b.ok !== "✅");
if (offen.length) { console.log(`\n⛔ ${offen.length} Prüfung(en) fehlgeschlagen.`); process.exitCode = 1; }
else console.log("\n✅ Alle Prüfungen bestanden.");
