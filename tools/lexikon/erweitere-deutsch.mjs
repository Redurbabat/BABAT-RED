#!/usr/bin/env node
/* 📈 Deutsch-Lexikon-Erweiterung (Nutzer-Auftrag 2026-07-09: „20000 Wörter
 * mit Übersetzung"): invertiert die KU→DE-Paare aus kurmanci.json (inkl. der
 * 6k+ ku.wiktionary-Einträge aus Welle 36, die deutsch.json noch fehlen) zu
 * neuen DE→KU-Einträgen. Nur echte, vorhandene Übersetzungen — kein
 * erfundener Inhalt. Danach frequenz-de.mjs erneut laufen lassen (Rang/Niveau
 * für die Neuzugänge).
 * Aufruf: node tools/lexikon/erweitere-deutsch.mjs */
import fs from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HIER = dirname(fileURLToPath(import.meta.url));
const LEXIKON_DIR = join(HIER, "..", "..", "app", "public", "lexikon");
const KU = JSON.parse(fs.readFileSync(join(LEXIKON_DIR, "kurmanci.json"), "utf-8"));
const DE_PFAD = join(LEXIKON_DIR, "deutsch.json");
const DE = JSON.parse(fs.readFileSync(DE_PFAD, "utf-8"));

const key = (w) => w.toLowerCase().normalize("NFC");
const vorhanden = new Set(DE.eintraege.map((e) => key(e.w)));

// DE-Übersetzungen, die keine brauchbaren Lemmata sind: mehrteilige
// Erklärsätze, Klammer-Definitionen, reine Kleinschreib-Phrasen > 3 Wörter.
const brauchbar = (u) => u && u.length <= 40 && !/[()/;]/.test(u) && u.split(" ").length <= 3;

const neu = new Map(); // key -> { w, ue:Set }
for (const e of KU.eintraege) {
  for (const u of e.ue ?? []) {
    if (!brauchbar(u) || vorhanden.has(key(u))) continue;
    let n = neu.get(key(u));
    if (!n) { n = { w: u, ue: new Set() }; neu.set(key(u), n); }
    if (n.ue.size < 8) n.ue.add(e.w);
  }
}

for (const n of neu.values()) {
  DE.eintraege.push({ w: n.w, ue: [...n.ue], q: ["invers"] });
}

DE.meta.anzahl = DE.eintraege.length;
DE.meta.erzeugt = new Date().toISOString().slice(0, 10);
if (!DE.meta.quellen.includes("ku.wiktionary")) {
  DE.meta.quellen += " + Inversion aus kurmanci.json (ku.wiktionary.org CC BY-SA 4.0, Welle 36)";
}

fs.writeFileSync(DE_PFAD, JSON.stringify(DE));
console.log(`deutsch.json: ${DE.eintraege.length} Einträge (+${neu.size} durch Inversion) — jetzt frequenz-de.mjs erneut laufen lassen.`);
