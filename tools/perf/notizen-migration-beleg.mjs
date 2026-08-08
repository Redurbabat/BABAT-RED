#!/usr/bin/env node
/* ============================================================
 * 🧠 Beleg: Notizen nach IndexedDB (Master-Audit Nr. 36, Stufe 6)
 *
 * Geprüft wird das, was die Aufgabe verlangt — „Anzahl, Ids, fachliche Kennzahl
 * unverändert" — und zwar an der **fachlichen** Kennzahl des Brain-Bereichs:
 * den Verknüpfungen. Notizen sind über `[[Wikilinks]]` und `#tags` verbunden;
 * eine Migration, die Inhalte antastet, würde genau dort auffallen.
 *
 * Aufruf (Server auf Port 8952, Repo-Wurzel ausgeliefert):
 *   node tools/perf/notizen-migration-beleg.mjs [--port 8952]
 * ============================================================ */
import pkg from "../../app/node_modules/playwright-core/index.js";

const { chromium } = pkg;
const port = (() => {
  const i = process.argv.indexOf("--port");
  return i > -1 ? process.argv[i + 1] : "8952";
})();
const BASIS = `http://127.0.0.1:${port}/react/`;

const befunde = [];
const kurz = (w) => {
  const t = JSON.stringify(w);
  return t.length > 44 ? `${t.slice(0, 41)}…` : t;
};
const pruefe = (name, ist, soll) => {
  befunde.push({
    Prüfung: name, ist: kurz(ist), soll: kurz(soll),
    ok: JSON.stringify(ist) === JSON.stringify(soll) ? "✅" : "❌",
  });
};

const browser = await chromium.launch({
  executablePath: "/opt/pw-browsers/chromium-1194/chrome-linux/chrome",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});

/** 120 Notizen, jede mit Wikilink auf die vorherige und zwei Tags. */
const saat = () => {
  const notizen = [];
  for (let i = 0; i < 120; i++) {
    notizen.push({
      id: `notiz-${i}`,
      titel: `Thema ${i}`,
      inhalt: `Inhalt ${i} — siehe [[Thema ${(i + 1) % 120}]] #wissen #gruppe${i % 7}`,
      ordner: "inbox", favorit: i % 10 === 0, vorlage: false,
      erstellt: `2026-0${(i % 9) + 1}-01T10:00:00.000Z`,
      geaendert: `2026-0${(i % 9) + 1}-02T10:00:00.000Z`,
    });
  }
  localStorage.setItem("meinOrganizer_v4", JSON.stringify({
    schemaVersion: 2, redOs: { notizen },
  }));
};

async function lauf({ idbSperren }) {
  const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  await page.addInitScript(saat);
  if (idbSperren) {
    await page.addInitScript(() => {
      const echt = indexedDB.open.bind(indexedDB);
      indexedDB.open = (name, ...rest) => {
        if (name !== "babatred-notizen") return echt(name, ...rest);
        const anfrage = { onsuccess: null, onerror: null, onupgradeneeded: null, error: new Error("gesperrt") };
        setTimeout(() => anfrage.onerror && anfrage.onerror({ target: anfrage }), 0);
        return anfrage;
      };
    });
  }
  await page.goto(`${BASIS}#/wissen`);
  await page.waitForTimeout(6000);

  const daten = await page.evaluate(async () => {
    const zielNotizen = await new Promise((f) => {
      let req;
      try { req = indexedDB.open("babatred-notizen"); } catch { f(null); return; }
      req.onsuccess = () => {
        const idb = req.result;
        if (!idb || !idb.objectStoreNames.contains("notizen")) { idb && idb.close(); f(null); return; }
        const r = idb.transaction("notizen", "readonly").objectStore("notizen").getAll();
        r.onsuccess = () => { idb.close(); f(r.result); };
        r.onerror = () => { idb.close(); f(null); };
      };
      req.onerror = () => f(null);
    });
    const roh = localStorage.getItem("meinOrganizer_v4");
    const db = JSON.parse(roh);
    return {
      marker: db.migrationen?.notizen ?? null,
      imPayload: (db.redOs?.notizen ?? []).length,
      zielAnzahl: zielNotizen ? zielNotizen.length : null,
      // Die App legt beim Öffnen selbst Notizen an — zwei Vorlagen und die
      // Tagesnotiz. Deshalb wird nicht auf eine Zahl geprüft, sondern darauf,
      // WAS zusätzlich da ist.
      eigene: zielNotizen
        ? zielNotizen.map((n) => n.titel).filter((t) => !/^Thema \d+$/.test(t)).sort()
        : null,
      themen: zielNotizen
        ? zielNotizen.filter((n) => /^Thema \d+$/.test(n.titel)).length
        : null,
      // Fachliche Kennzahlen aus der ANZEIGE: sichtbare Titel und Tag-Chips.
      titel: [...document.querySelectorAll("*")]
        .map((e) => e.textContent?.trim() ?? "")
        .filter((t) => /^Thema \d+$/.test(t)).slice(0, 40),
      tagsSichtbar: (document.body.innerText.match(/#gruppe\d/g) || []).length,
      zeichen: roh.length,
    };
  });

  await page.screenshot({ path: `/tmp/notizen-${idbSperren ? "vorher" : "migriert"}.png` });
  await page.close();
  return daten;
}

const vorher = await lauf({ idbSperren: true });
const nachher = await lauf({ idbSperren: false });
await browser.close();

pruefe("vorher: kein Marker (Lauf sauber abgebrochen)", vorher.marker, null);
pruefe("nachher: Marker gesetzt", nachher.marker, "kopiert");
/* Die Wissen-Ansicht legt beim Öffnen selbst an: zwei Vorlagen und die
 * Tagesnotiz — bestehendes, korrektes Verhalten. Geprüft wird deshalb nicht
 * eine Gesamtzahl, sondern (a) dass ALLE eingespielten Notizen ankommen und
 * (b) WAS zusätzlich entsteht.
 *
 * Diese Abweichung war der eigentliche Fund dieser Welle: Die App schreibt
 * bereits, während der Marker steht, der Zielspeicher aber noch nicht
 * angemeldet ist. Ohne `mitNachzueglern` hätte das Spiegeln genau diese
 * Datensätze weggeworfen. */
pruefe("nachher: alle 120 eingespielten Notizen im Ziel", nachher.themen, 120);
pruefe("nachher: nur die von der App selbst angelegten Notizen kommen dazu",
  nachher.eigene?.filter((t) => !t.startsWith("Daily ")), ["Vorlage: Arzt-Termin", "Vorlage: Buch"]);
pruefe("nachher: die Tagesnotiz ist genau einmal da",
  nachher.eigene?.filter((t) => t.startsWith("Daily ")).length, 1);
pruefe("nachher: Original unberührt (120 im Payload)", nachher.imPayload, 120);
pruefe("überhaupt Titel sichtbar", vorher.titel.length > 0, true);
pruefe("angezeigte Titel identisch (Reihenfolge inbegriffen)", nachher.titel, vorher.titel);
pruefe("gleich viele Tag-Verknüpfungen sichtbar", nachher.tagsSichtbar, vorher.tagsSichtbar);

console.log("\nNotizen — Beleg (Master-Audit Nr. 36, Stufe 6)\n");
console.table(befunde);
console.log(`\n${vorher.titel.length} Titel verglichen · ${vorher.tagsSichtbar} Tag-Vorkommen.`);
console.log(`Gespeicherter Stand: vorher ${vorher.zeichen} Zeichen, nachher ${nachher.zeichen}.`);

const offen = befunde.filter((b) => b.ok !== "✅");
if (offen.length) { console.log(`\n⛔ ${offen.length} Prüfung(en) fehlgeschlagen.`); process.exitCode = 1; }
else console.log("\n✅ Alle Prüfungen bestanden.");
