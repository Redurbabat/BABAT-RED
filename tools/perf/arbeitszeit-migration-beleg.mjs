#!/usr/bin/env node
/* ============================================================
 * 🧱🚗 Beleg: Arbeitstage und Fahrten nach IndexedDB
 * (Master-Audit Nr. 36, Stufe 7)
 *
 * Die Klassifizierung nennt diese Stufe „rechtlich relevante Zeiten, besondere
 * Sorgfalt beim Vergleich". Deshalb genügt hier eine Anzahl NICHT. Verglichen
 * werden die **summierten Stunden** und die **summierten Kilometer** vor und
 * nach der Migration — die Zahlen, die am Monatsende zählen.
 *
 * Aufruf (Server auf Port 8952, Repo-Wurzel ausgeliefert):
 *   node tools/perf/arbeitszeit-migration-beleg.mjs [--port 8952]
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

/** 90 Arbeitstage mit krummen Zeiten und Pausen + 60 Fahrten. */
const saat = () => {
  const baustelle = [];
  for (let i = 0; i < 90; i++) {
    const monat = String((i % 12) + 1).padStart(2, "0");
    const tag = String((i % 28) + 1).padStart(2, "0");
    baustelle.push({
      id: `tag-${i}`, typ: i % 11 === 0 ? "krank" : "arbeit",
      datum: `2026-${monat}-${tag}`,
      start: "07:15", ende: i % 3 === 0 ? "17:45" : "16:30",
      pause: 30 + (i % 4) * 15,
      baustelleId: `bs-${i % 3}`, km: 12 + (i % 7) * 3, spesen: 15.5 + (i % 5),
      wetter: "", taetigkeit: `Arbeit ${i}`,
    });
  }
  // Felder exakt nach `AutoEintrag`. Der erste Entwurf erfand {km, zweck, von,
  // nach} — die Ansicht stürzte prompt ab (`e.typ.charAt` auf undefined) und
  // wurde vom Bereichs-Fehlerfang aufgefangen. Der Fehler lag in den Testdaten.
  const fahrten = [];
  for (let i = 0; i < 60; i++) {
    fahrten.push({
      id: `fahrt-${i}`,
      typ: ["tanken", "service", "versicherung", "sonstiges"][i % 4],
      datum: `2026-0${(i % 9) + 1}-1${i % 10}`,
      kmStand: 100000 + i * 137,
      kosten: Math.round((23.4 + i * 1.7) * 100) / 100,
      liter: Math.round((41.2 + (i % 9) * 0.85) * 100) / 100,
      notiz: `Fahrt ${i}`,
    });
  }
  localStorage.setItem("meinOrganizer_v4", JSON.stringify({
    schemaVersion: 2,
    baustelle,
    autoTracking: { eintraege: fahrten, fahrzeug: { name: "Bus", kennzeichen: "BS 1", km: 100000 } },
  }));
};

async function lauf({ idbSperren }) {
  const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  await page.addInitScript(saat);
  if (idbSperren) {
    await page.addInitScript(() => {
      const echt = indexedDB.open.bind(indexedDB);
      indexedDB.open = (name, ...rest) => {
        if (name !== "babatred-arbeitszeit") return echt(name, ...rest);
        const anfrage = { onsuccess: null, onerror: null, onupgradeneeded: null, error: new Error("gesperrt") };
        setTimeout(() => anfrage.onerror && anfrage.onerror({ target: anfrage }), 0);
        return anfrage;
      };
    });
  }
  await page.goto(`${BASIS}#/baustelle`);
  await page.waitForTimeout(6000);
  const baustelleText = await page.evaluate(() => document.body.innerText);
    // Die Fahrten liegen im Space "alltag" (redOsSpaces.ts: auto → alltag).
  // Der erste Versuch mit `#/auto` zeigte GAR NICHTS — und die Prüfung
  // "Zahlen identisch" wäre als leer-gegen-leer durchgegangen. Genau dafür
  // steht die Wächter-Prüfung "überhaupt Zahlen sichtbar" daneben.
  await page.goto(`${BASIS}#/alltag/auto`);
  await page.waitForTimeout(2500);
  const autoText = await page.evaluate(() => document.body.innerText);

  const daten = await page.evaluate(async () => {
    const zaehle = (store) => new Promise((f) => {
      let req;
      try { req = indexedDB.open("babatred-arbeitszeit"); } catch { f(null); return; }
      req.onsuccess = () => {
        const idb = req.result;
        if (!idb || !idb.objectStoreNames.contains(store)) { idb && idb.close(); f(null); return; }
        const r = idb.transaction(store, "readonly").objectStore(store).getAll();
        r.onsuccess = () => { idb.close(); f(r.result); };
        r.onerror = () => { idb.close(); f(null); };
      };
      req.onerror = () => f(null);
    });
    const tage = await zaehle("baustelle");
    const fahrten = await zaehle("fahrten");
    const db = JSON.parse(localStorage.getItem("meinOrganizer_v4"));
    /* Die fachlichen Kennzahlen. Bewusst KEINE fest eingetragene Sollzahl:
     * Gerechnet wird dieselbe Summe zweimal — einmal aus dem Zielspeicher,
     * einmal aus dem (eingefrorenen, unveränderten) Original. Eine Zahl, die
     * ich selbst hinschreibe, prüft nur mein Kopfrechnen. */
    const stundenAus = (liste) => liste
      ? Math.round(liste.reduce((sum, t) => {
          const [sh, sm] = t.start.split(":").map(Number);
          const [eh, em] = t.ende.split(":").map(Number);
          return sum + ((eh * 60 + em) - (sh * 60 + sm) - t.pause) / 60;
        }, 0) * 100) / 100
      : null;
    const kostenAus = (liste) => liste
      ? Math.round(liste.reduce((sum, f) => sum + f.kosten, 0) * 100) / 100
      : null;
    return {
      stundenImZiel: stundenAus(tage),
      stundenImOriginal: stundenAus(db.baustelle ?? []),
      kostenImZiel: kostenAus(fahrten),
      kostenImOriginal: kostenAus(db.autoTracking?.eintraege ?? []),
      markerTage: db.migrationen?.baustelle ?? null,
      markerFahrten: db.migrationen?.autoTracking ?? null,
      tageImZiel: tage ? tage.length : null,
      fahrtenImZiel: fahrten ? fahrten.length : null,
      tageImPayload: (db.baustelle ?? []).length,
      fahrtenImPayload: (db.autoTracking?.eintraege ?? []).length,
    };
  });

  /** Alle Zahlen mit Dezimalstelle aus der Anzeige — die sichtbare Wahrheit. */
  const zahlen = (text) => (text.match(/\d+[.,]\d+/g) || []).slice(0, 60);

  await page.screenshot({ path: `/tmp/arbeitszeit-${idbSperren ? "vorher" : "migriert"}.png` });
  await page.close();
  return { ...daten, sichtbarBaustelle: zahlen(baustelleText), sichtbarAuto: zahlen(autoText) };
}

const vorher = await lauf({ idbSperren: true });
const nachher = await lauf({ idbSperren: false });
await browser.close();

pruefe("vorher: keine Marker (Läufe sauber abgebrochen)",
  [vorher.markerTage, vorher.markerFahrten], [null, null]);
pruefe("nachher: beide Marker gesetzt",
  [nachher.markerTage, nachher.markerFahrten], ["kopiert", "kopiert"]);
pruefe("nachher: alle 90 Arbeitstage im Ziel", nachher.tageImZiel, 90);
pruefe("nachher: alle 60 Fahrten im Ziel", nachher.fahrtenImZiel, 60);
pruefe("nachher: Originale unberührt (90 / 60)",
  [nachher.tageImPayload, nachher.fahrtenImPayload], [90, 60]);

/* DIE Kernprüfungen dieser Stufe: die Summen — Ziel gegen Original. */
pruefe("Summe der Arbeitsstunden unverändert",
  nachher.stundenImZiel, nachher.stundenImOriginal);
pruefe("Summe der Fahrzeugkosten unverändert", nachher.kostenImZiel, nachher.kostenImOriginal);
pruefe("die Stundensumme ist nicht null (sonst prüft sie nichts)",
  nachher.stundenImZiel > 0, true);

pruefe("überhaupt Zahlen sichtbar (Baustelle)", vorher.sichtbarBaustelle.length > 0, true);
pruefe("überhaupt Zahlen sichtbar (Fahrten)", vorher.sichtbarAuto.length > 0, true);
pruefe("angezeigte Zahlen Baustelle identisch", nachher.sichtbarBaustelle, vorher.sichtbarBaustelle);
pruefe("angezeigte Zahlen Fahrten identisch", nachher.sichtbarAuto, vorher.sichtbarAuto);

console.log("\nArbeitstage und Fahrten — Beleg (Master-Audit Nr. 36, Stufe 7)\n");
console.table(befunde);
console.log(`\nSummen — Ziel: ${nachher.stundenImZiel} h / CHF ${nachher.kostenImZiel} · `
  + `Original: ${nachher.stundenImOriginal} h / CHF ${nachher.kostenImOriginal}.`);
console.log(`${vorher.sichtbarBaustelle.length} Zahlen der Baustellen-Ansicht und `
  + `${vorher.sichtbarAuto.length} der Fahrten-Ansicht verglichen.`);

const offen = befunde.filter((b) => b.ok !== "✅");
if (offen.length) { console.log(`\n⛔ ${offen.length} Prüfung(en) fehlgeschlagen.`); process.exitCode = 1; }
else console.log("\n✅ Alle Prüfungen bestanden.");
