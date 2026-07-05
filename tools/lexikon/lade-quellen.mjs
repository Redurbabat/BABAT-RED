#!/usr/bin/env node
/* 📥 RED LEXIS — Quellen-Lader.
 * Lädt die offenen FreeDict-Wörterbücher (TEI-XML) nach tools/lexikon/quellen/
 * und protokolliert URL, Lizenz und Größe in quellen.lock.json (Reproduzierbarkeit).
 * Aufruf: node tools/lexikon/lade-quellen.mjs */

import { mkdirSync, writeFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HIER = dirname(fileURLToPath(import.meta.url));
const ZIEL = join(HIER, "quellen");
mkdirSync(ZIEL, { recursive: true });

const QUELLEN = [
  {
    id: "kur-deu",
    url: "https://raw.githubusercontent.com/freedict/fd-dictionaries/master/kur-deu/kur-deu.tei",
    lizenz: "GPL-2.0-or-later",
    herkunft: "FreeDict / Ferheng.org (Erdal Ronahî) — Kurdish-German Ferheng/FreeDict Dictionary",
  },
  {
    id: "deu-kur",
    url: "https://raw.githubusercontent.com/freedict/fd-dictionaries/master/deu-kur/deu-kur.tei",
    lizenz: "GPL-2.0-or-later",
    herkunft: "FreeDict / Ferheng.org (Erdal Ronahî) — German-Kurdish Ferheng/FreeDict Dictionary",
  },
  {
    id: "kur-eng",
    url: "https://raw.githubusercontent.com/freedict/fd-dictionaries/master/kur-eng/kur-eng.tei",
    lizenz: "GPL-2.0-or-later",
    herkunft: "FreeDict / Ferheng.org (Erdal Ronahî) — Kurdish-English Ferheng/FreeDict Dictionary",
  },
];

const lock = { geladen: new Date().toISOString(), quellen: [] };
for (const q of QUELLEN) {
  process.stdout.write(`↓ ${q.id} … `);
  const res = await fetch(q.url);
  if (!res.ok) {
    console.log(`FEHLER ${res.status} — übersprungen`);
    lock.quellen.push({ ...q, status: `fehler-${res.status}` });
    continue;
  }
  const text = await res.text();
  const datei = join(ZIEL, `${q.id}.tei`);
  writeFileSync(datei, text, "utf8");
  const bytes = statSync(datei).size;
  const eintraege = (text.match(/<entry/g) || []).length;
  console.log(`${(bytes / 1024).toFixed(0)} KB, ${eintraege} Roh-Einträge`);
  lock.quellen.push({ ...q, status: "ok", bytes, rohEintraege: eintraege });
}
writeFileSync(join(HIER, "quellen.lock.json"), JSON.stringify(lock, null, 2));
console.log("✔ quellen.lock.json geschrieben");
