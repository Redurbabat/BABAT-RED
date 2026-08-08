#!/usr/bin/env node
/* ============================================================
 * 💰 Beleg: Buchungen nach IndexedDB (Master-Audit Nr. 33)
 *
 * Die harte Forderung der Aufgabe: **„Monatsbilanz vor/nach Migration auf den
 * Rappen identisch."** Genau das wird hier verglichen — derselbe Datenbestand,
 * einmal ohne und einmal mit Migration, und die angezeigten Zahlen aus der
 * Oberfläche gegeneinander geprüft.
 *
 * Der Vorher-Zustand wird erzwungen, indem der Zielspeicher gesperrt wird: Dann
 * bricht der Lauf ab, der Marker bleibt ungesetzt, und die App rechnet wie
 * bisher aus `localStorage`.
 *
 * Aufruf (Server auf Port 8952, Repo-Wurzel ausgeliefert):
 *   node tools/perf/finanzen-migration-beleg.mjs [--port 8952]
 * ============================================================ */
import pkg from "../../app/node_modules/playwright-core/index.js";

const { chromium } = pkg;
const port = (() => {
  const i = process.argv.indexOf("--port");
  return i > -1 ? process.argv[i + 1] : "8952";
})();
const BASIS = `http://127.0.0.1:${port}/react/`;

const befunde = [];
const kurz = (wert) => {
  const text = JSON.stringify(wert);
  return text.length > 40 ? `${text.slice(0, 37)}…` : text;
};
const pruefe = (name, ist, soll) => {
  const ok = JSON.stringify(ist) === JSON.stringify(soll);
  befunde.push({ Prüfung: name, ist: kurz(ist), soll: kurz(soll), ok: ok ? "✅" : "❌" });
};

const browser = await chromium.launch({
  executablePath: "/opt/pw-browsers/chromium-1194/chrome-linux/chrome",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});

/** 240 Buchungen mit „krummen" Beträgen — Rundungsfehler würden hier auffallen. */
const saat = () => {
  const eintraege = [];
  for (let i = 0; i < 240; i++) {
    const jahr = 2025 + (i % 2);
    const monat = String((i % 12) + 1).padStart(2, "0");
    const tag = String((i % 28) + 1).padStart(2, "0");
    eintraege.push({
      id: `buch-${i}`,
      betrag: Math.round((7.05 + i * 3.37) * 100) / 100,
      typ: i % 3 === 0 ? "ein" : "aus",
      kat: i % 2 ? "Haushalt" : "Transport",
      date: `${jahr}-${monat}-${tag}`,
      note: `Buchung ${i}`, quelle: "",
    });
  }
  localStorage.setItem("meinOrganizer_v4", JSON.stringify({
    schemaVersion: 2,
    finanzen: { eintraege, budgets: [], sparziele: [] },
  }));
};

/** Alle im Finanzbereich sichtbaren Geldbeträge einsammeln — das ist der
 * ehrlichste Vergleich: nicht meine Nachrechnung, sondern die Anzeige. */
async function lauf({ idbSperren }) {
  const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  await page.addInitScript(saat);
  if (idbSperren) {
    await page.addInitScript(() => {
      const echt = indexedDB.open.bind(indexedDB);
      indexedDB.open = (name, ...rest) => {
        if (name !== "babatred-finanzen") return echt(name, ...rest);
        const anfrage = { onsuccess: null, onerror: null, onupgradeneeded: null, error: new Error("gesperrt") };
        setTimeout(() => anfrage.onerror && anfrage.onerror({ target: anfrage }), 0);
        return anfrage;
      };
    });
  }
  await page.goto(`${BASIS}#/finanzen`);
  await page.waitForTimeout(6000);

  const daten = await page.evaluate(async () => {
    // Die App schreibt die Währung VOR die Zahl ("CHF-257.98", "+CHF 67.71").
    // Der erste Entwurf suchte Zahl-dann-Währung und fand nichts — die Prüfung
    // wäre als "leer gleich leer" durchgegangen. Deshalb steht unten zusätzlich
    // eine Prüfung, dass überhaupt Beträge gefunden wurden.
    const betraege = (document.body.innerText.match(/[+-]?CHF\s?-?[\d'’.,]+/g) || [])
      .map((s) => s.trim());
    const zielAnzahl = await new Promise((f) => {
      let req;
      try { req = indexedDB.open("babatred-finanzen"); } catch { f(null); return; }
      req.onsuccess = () => {
        const idb = req.result;
        if (!idb || !idb.objectStoreNames.contains("buchungen")) { idb && idb.close(); f(null); return; }
        const r = idb.transaction("buchungen", "readonly").objectStore("buchungen").count();
        r.onsuccess = () => { idb.close(); f(r.result); };
        r.onerror = () => { idb.close(); f(null); };
      };
      req.onerror = () => f(null);
    });
    const roh = localStorage.getItem("meinOrganizer_v4");
    const db = JSON.parse(roh);
    return {
      betraege,
      marker: db.migrationen?.finanzEintraege ?? null,
      imPayload: (db.finanzen?.eintraege ?? []).length,
      imZiel: zielAnzahl,
      zeichen: roh.length,
      // Die Summe aus dem Arbeitsspeicher — unabhängig von der Anzeige.
      summeAus: (db.finanzen?.eintraege ?? []).length,
    };
  });

  await page.screenshot({ path: `/tmp/finanzen-${idbSperren ? "vorher" : "migriert"}.png` });
  await page.close();
  return daten;
}

const vorher = await lauf({ idbSperren: true });
const nachher = await lauf({ idbSperren: false });
await browser.close();

pruefe("vorher: kein Marker (Lauf sauber abgebrochen)", vorher.marker, null);
pruefe("nachher: Marker gesetzt", nachher.marker, "kopiert");
pruefe("nachher: alle 240 Buchungen im Ziel", nachher.imZiel, 240);
pruefe("nachher: Original unberührt (240 im Payload)", nachher.imPayload, 240);
pruefe("mindestens ein Betrag wird angezeigt", vorher.betraege.length > 0, true);
/* DIE Kernprüfung der Aufgabe. */
pruefe("angezeigte Beträge auf den Rappen identisch", nachher.betraege, vorher.betraege);

console.log("\nBuchungen — Beleg (Master-Audit Nr. 33)\n");
console.table(befunde);
console.log(`\n${vorher.betraege.length} Geldbeträge verglichen, z. B. `
  + `${vorher.betraege.slice(0, 4).join(" · ")}`);
console.log(`Gespeicherter Stand: vorher ${vorher.zeichen} Zeichen, nachher ${nachher.zeichen}.`);

const offen = befunde.filter((b) => b.ok !== "✅");
if (offen.length) {
  console.log(`\n⛔ ${offen.length} Prüfung(en) fehlgeschlagen.`);
  if (JSON.stringify(vorher.betraege) !== JSON.stringify(nachher.betraege)) {
    console.log("Abweichende Beträge:");
    const max = Math.max(vorher.betraege.length, nachher.betraege.length);
    for (let i = 0; i < max; i++) {
      if (vorher.betraege[i] !== nachher.betraege[i]) {
        console.log(`  [${i}] vorher ${vorher.betraege[i]} · nachher ${nachher.betraege[i]}`);
      }
    }
  }
  process.exitCode = 1;
} else {
  console.log("\n✅ Alle Prüfungen bestanden.");
}
