#!/usr/bin/env node
/* ============================================================
 * 📊 Speicher-Benchmark (Master-Audit Nr. 23)
 *
 * Misst, was ein Speichervorgang der Haupt-Datenbank kostet — abhängig von
 * ihrer Grösse. Gemessen wird im ECHTEN BROWSER, nicht in Node: localStorage
 * verhält sich dort anders (synchron, mit eigener Serialisierungsgrenze).
 *
 * Gesucht ist die Schwelle, ab der ein Speichervorgang länger als 50 ms
 * dauert — ab da ist die Verzögerung beim Tippen oder Klicken spürbar.
 *
 * Aufruf (Server auf Port 8952 muss laufen, Repo-Wurzel ausgeliefert):
 *   node tools/perf/storage-benchmark.mjs [--port 8952]
 * ============================================================ */
import pkg from "../../app/node_modules/playwright-core/index.js";

const { chromium } = pkg;
const port = (() => {
  const i = process.argv.indexOf("--port");
  return i > -1 ? process.argv[i + 1] : "8952";
})();
const ZIELE_MB = [0.5, 1, 2, 5, 10];
const WIEDERHOLUNGEN = 5;
const SCHWELLE_MS = 50;

const browser = await chromium.launch({
  executablePath: "/opt/pw-browsers/chromium-1194/chrome-linux/chrome",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
const page = await browser.newPage();
await page.goto(`http://127.0.0.1:${port}/react/`);
await page.waitForTimeout(1500);

const ergebnisse = await page.evaluate(
  async ({ zieleMb, wiederholungen }) => {
    /* Realistische Struktur statt Zufallsfüllung: Die Datenbank wächst in der
     * Praxis über Listen mit vielen kleinen, ähnlich geformten Objekten
     * (Termine, Trainingssätze, Buchungen, Lernkarten) — nicht über wenige
     * grosse Blobs. Nur so ist die Serialisierungszeit aussagekräftig. */
    const termin = (i) => ({
      id: `ev_${i}`, title: `Termin ${i} mit etwas längerem Titel`, date: "2026-08-04",
      endDate: "2026-08-04", time: "08:00", endTime: "09:30", ort: "Basel Nordstrasse 12",
      catId: "k1", recur: "none", recurUntil: "", note: "Notiz zum Termin mit Kontext.",
    });
    const gymLog = (i) => ({
      id: `gl_${i}`, datum: "2026-08-04", uebungId: "bankdruecken",
      gewicht: 62.5, wdh: 8, saetze: 4, sessionId: `s_${i >> 3}`,
    });
    const buchung = (i) => ({
      id: `fin_${i}`, betrag: 84.5, typ: "aus", kat: "Essen",
      date: "2026-08-04", note: `Wocheneinkauf ${i}`, quelle: "manuell",
    });
    const karte = (i) => ({
      id: `fc_${i}`, fachId: "f1", front: `Frage ${i} mit etwas Text`,
      back: `Antwort ${i} mit etwas mehr erklärendem Text dazu`,
      srsFaellig: "2026-08-10", srsIntervall: 6, srsEf: 2.5, srsWdh: 3,
    });
    const notiz = (i) => ({
      id: `nz_${i}`, titel: `Notiz ${i}`,
      inhalt: `Inhalt der Notiz ${i} mit [[Verlinkung]] und #tags. `.repeat(3),
      ordner: "resources", favorit: false, vorlage: false,
      erstellt: "2026-08-04T10:00:00Z", geaendert: "2026-08-04T10:00:00Z",
    });

    function baueDb(zielBytes) {
      const db = {
        schemaVersion: 2, profil: { name: "Messung", emoji: "📊", email: "" },
        kalender: [], flashcards: [], finanzen: { budget: 2400, kategorien: [], eintraege: [] },
        redOs: { notizen: [], gym: { logs: [] } },
      };
      let i = 0;
      // Gleichmässig über die fünf grössten Listen verteilen, wie im echten Betrieb.
      while (JSON.stringify(db).length < zielBytes) {
        for (let k = 0; k < 40; k++, i++) {
          db.kalender.push(termin(i));
          db.redOs.gym.logs.push(gymLog(i));
          db.finanzen.eintraege.push(buchung(i));
          db.flashcards.push(karte(i));
          db.redOs.notizen.push(notiz(i));
        }
        if (i > 400000) break; // Sicherheitsnetz
      }
      return db;
    }

    const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
    const aus = [];
    for (const mb of zieleMb) {
      const db = baueDb(mb * 1024 * 1024);
      const nutz = JSON.stringify(db);
      const stringify = [], schreiben = [];
      let abgelehnt = 0;
      for (let r = 0; r < wiederholungen; r++) {
        let t = performance.now();
        const s = JSON.stringify(db);
        stringify.push(performance.now() - t);
        t = performance.now();
        // Ein abgelehnter Schreibvorgang bricht SOFORT ab und sieht dadurch
        // schneller aus als ein erfolgreicher. Ohne diese Zählung würde die
        // Tabelle für grosse Datenbanken lügen (Quota ~5 MB).
        let ok = true;
        try { localStorage.setItem("__benchmark__", s); } catch { ok = false; abgelehnt++; }
        schreiben.push(performance.now() - t);
        if (!ok) break;
      }
      try { localStorage.removeItem("__benchmark__"); } catch { /* egal */ }
      aus.push({
        ziel: mb,
        istMb: +(nutz.length / 1024 / 1024).toFixed(2),
        datensaetze: db.kalender.length * 5,
        stringifyMs: +median(stringify).toFixed(1),
        schreibenMs: abgelehnt ? null : +median(schreiben).toFixed(1),
        gesamtMs: abgelehnt ? null : +(median(stringify) + median(schreiben)).toFixed(1),
        speicherbar: abgelehnt ? "NEIN — abgelehnt" : "ja",
      });
    }
    return aus;
  },
  { zieleMb: ZIELE_MB, wiederholungen: WIEDERHOLUNGEN },
);

await browser.close();

console.log(`\nSpeicher-Benchmark — Median aus ${WIEDERHOLUNGEN} Läufen je Grösse\n`);
console.table(ergebnisse);

const ueber = ergebnisse.filter((e) => e.gesamtMs !== null && e.gesamtMs > SCHWELLE_MS);
if (ueber.length) {
  console.log(`\n⚠️  Ab ${ueber[0].istMb} MB dauert ein Speichervorgang länger als ${SCHWELLE_MS} ms `
    + `(${ueber[0].gesamtMs} ms) — die Verzögerung wird spürbar.`);
} else {
  console.log(`\n✅ Kein gemessener Fall über ${SCHWELLE_MS} ms.`);
}
const geplatzt = ergebnisse.filter((e) => e.speicherbar !== "ja");
if (geplatzt.length) {
  console.log(`\n⛔ HARTE GRENZE: Ab ${geplatzt[0].istMb} MB lehnt localStorage den Schreibvorgang `
    + `ganz ab (Quota). Zeitwerte dieser Zeilen sind daher leer — ein abgelehnter `
    + `Schreibvorgang bricht sofort ab und waere sonst faelschlich als "schnell" erschienen.`);
}
console.log("Ergebnis gehört nach docs/audit/STORAGE-PERFORMANCE.md.\n");
