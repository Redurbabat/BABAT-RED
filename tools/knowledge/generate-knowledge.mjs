#!/usr/bin/env node
/* ============================================================
 * 🧠 RED Wissensbasis-Generator — erzeugt 10.000 Wissens-Einträge
 * für das Obsidian-Langzeitgedächtnis (brain/red-ecosystem/knowledge/)
 * aus ECHTEN Repo-Quellen (keine erfundenen Fakten):
 *   - react/lexikon/kurmanci.json (11.211, FreeDict/GPL)
 *   - react/lexikon/deutsch.json (10.622, FreeDict/GPL)
 *   - app/src/apps/learning/flashcards/data/kartenBibliothek.ts (506 Karten)
 *   - app/src/apps/learning/lexis/data/grammatik.ts (Grammatik-Themen)
 *   - brain/red-ecosystem/redTopics.json / redSpaces.json / redConnections.json
 * Deterministisch + reproduzierbar (manifest.json mit Zahlen).
 * Aufruf: node tools/knowledge/generate-knowledge.mjs
 * ============================================================ */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = path.join(ROOT, "brain", "red-ecosystem", "knowledge");
const ZIEL = 10_000;

const lies = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const liesJson = (p) => JSON.parse(lies(p));

/* ---------- 1) Lernkarten (506) ---------- */
function ladeLernkarten() {
  const src = lies("app/src/apps/learning/flashcards/data/kartenBibliothek.ts");
  const eintraege = [];
  let fach = "Allgemein";
  for (const zeile of src.split("\n")) {
    const fm = zeile.match(/fach:\s*"([^"]+)"/);
    if (fm) fach = fm[1];
    const km = zeile.match(/\{\s*f:\s*"((?:[^"\\]|\\.)*)",\s*b:\s*"((?:[^"\\]|\\.)*)"\s*\}/);
    if (km) {
      const f = km[1].replace(/\\"/g, '"');
      const b = km[2].replace(/\\"/g, '"');
      eintraege.push({ typ: "lernkarte", titel: f, inhalt: b, thema: fach, quelle: "kartenBibliothek" });
    }
  }
  return eintraege;
}

/* ---------- 2) Grammatik-Themen ---------- */
function ladeGrammatik() {
  const src = lies("app/src/apps/learning/lexis/data/grammatik.ts");
  const eintraege = [];
  const re = /name:\s*"((?:[^"\\]|\\.)*)"\s*,\s*ico:\s*"[^"]*"\s*,\s*\n?\s*erkl:\s*"((?:[^"\\]|\\.)*)"/g;
  const strip = (t) => t.replace(/<[^>]+>/g, "").replace(/\\n/g, " ");
  let m;
  while ((m = re.exec(src))) {
    eintraege.push({ typ: "grammatik", titel: strip(m[1]), inhalt: strip(m[2]), thema: "Grammatik Deutsch", quelle: "grammatik.ts" });
  }
  return eintraege;
}

/* ---------- 3) Ecosystem: Topics / Spaces / Connections ---------- */
function ladeEcosystem() {
  const eintraege = [];
  try {
    const topics = liesJson("brain/red-ecosystem/redTopics.json");
    for (const t of Array.isArray(topics) ? topics : topics.topics ?? []) {
      const titel = t.title ?? t.name ?? t.titel;
      const inhalt = t.beschreibung ?? t.description ?? "";
      if (titel && inhalt) eintraege.push({ typ: "thema", titel: String(titel), inhalt: String(inhalt), thema: "RED Topics", quelle: "redTopics" });
    }
  } catch { /* Struktur anders — überspringen */ }
  try {
    const spaces = liesJson("brain/red-ecosystem/redSpaces.json");
    for (const s of Array.isArray(spaces) ? spaces : spaces.spaces ?? []) {
      const titel = s.name ?? s.id;
      const inhalt = s.beschreibung ?? s.description ?? s.zweck ?? "";
      if (titel && inhalt) eintraege.push({ typ: "space", titel: String(titel), inhalt: String(inhalt), thema: "RED Spaces", quelle: "redSpaces" });
    }
  } catch { /* egal */ }
  try {
    const conns = liesJson("brain/red-ecosystem/redConnections.json");
    for (const c of Array.isArray(conns) ? conns : conns.connections ?? []) {
      const von = c.von ?? c.from, zu = c.zu ?? c.to;
      const inhalt = c.beschreibung ?? c.description ?? c.warum ?? "";
      if (von && zu) eintraege.push({ typ: "verbindung", titel: `${von} ↔ ${zu}`, inhalt: String(inhalt || "Verbundene RED-Bereiche."), thema: "Verbindungen", quelle: "redConnections" });
    }
  } catch { /* egal */ }
  return eintraege;
}

/* ---------- 4) Lexikon-Wissenskarten (Auffüller bis 10.000) ---------- */
function lexikonKarten(datei, typ, sprache, limit) {
  const d = liesJson(datei);
  // Kuratierte zuerst (mit Beispiel/Niveau/Thema), dann alphabetisch — deterministisch.
  const sortiert = [...d.eintraege].sort((a, b) => {
    const qa = (a.bsp ? 2 : 0) + (a.niveau ? 1 : 0);
    const qb = (b.bsp ? 2 : 0) + (b.niveau ? 1 : 0);
    return qb - qa || String(a.w).localeCompare(String(b.w));
  });
  return sortiert.slice(0, limit).map((e) => ({
    typ,
    titel: e.w,
    inhalt: [
      `Übersetzung: ${(e.ue ?? []).join(", ")}`,
      e.en?.length ? `Englisch: ${e.en.join(", ")}` : "",
      e.art ? `Wortart: ${e.art}` : "",
      e.niveau ? `Niveau: ${e.niveau}` : "",
      e.bsp ? `Beispiel: ${e.bsp}${e.bu ? ` — ${e.bu}` : ""}` : "",
      e.aus ? `Aussprache: ${e.aus}` : "",
      e.so ? `Soranî: ${e.so}` : "",
    ].filter(Boolean).join("\n"),
    thema: e.thema || (sprache === "ku" ? "Kurmancî-Wortschatz" : "Deutsch-Wortschatz"),
    quelle: "FreeDict/Ferheng (GPL)",
  }));
}

/* ---------- Zusammenbauen ---------- */
const karten = ladeLernkarten();
const grammatik = ladeGrammatik();
const eco = ladeEcosystem();
const fix = [...karten, ...grammatik, ...eco];
const rest = ZIEL - fix.length;
const kuAnteil = Math.ceil(rest * 0.7);
const deAnteil = rest - kuAnteil;
const lexKu = lexikonKarten("react/lexikon/kurmanci.json", "wort-ku", "ku", kuAnteil);
const lexDe = lexikonKarten("react/lexikon/deutsch.json", "wort-de", "de", deAnteil);

const alle = [...fix, ...lexKu, ...lexDe].map((e, i) => ({ id: "wb_" + String(i + 1).padStart(5, "0"), ...e }));
if (alle.length !== ZIEL) throw new Error(`Erwartet ${ZIEL}, bekommen ${alle.length}`);
const ids = new Set(alle.map((e) => e.id));
if (ids.size !== ZIEL) throw new Error("Duplikat-IDs!");

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "wissensbasis.json"), JSON.stringify({ eintraege: alle }, null, 0));

/* ---------- MOCs (Markdown, Obsidian) ---------- */
const proThema = new Map();
for (const e of alle) {
  const t = e.thema || "Sonstiges";
  if (!proThema.has(t)) proThema.set(t, []);
  proThema.get(t).push(e);
}
const themen = [...proThema.entries()].sort((a, b) => b[1].length - a[1].length);
const mocDateien = [];
const sicher = (s) => s.replace(/[^\p{L}\p{N} _-]/gu, "").trim().slice(0, 50) || "Thema";
for (const [thema, eintraege] of themen.slice(0, 24)) {
  const name = `WB ${sicher(thema)}`;
  const top = eintraege.slice(0, 20);
  const md = [
    `# ${name}`,
    "",
    `> Teil der [[RED Wissensbasis]] — ${eintraege.length} Einträge zum Thema **${thema}**`,
    `> (vollständig in \`knowledge/wissensbasis.json\`, Quelle je Eintrag vermerkt).`,
    "",
    ...top.map((e) => `- **${e.titel}** — ${e.inhalt.split("\n")[0].slice(0, 120)}`),
    "",
    eintraege.length > 20 ? `… und ${eintraege.length - 20} weitere Einträge in der JSON-Basis (IDs ${eintraege[0].id}…).` : "",
  ].join("\n");
  fs.writeFileSync(path.join(OUT, `${name}.md`), md);
  mocDateien.push({ name, thema, anzahl: eintraege.length });
}

const dach = [
  "# RED Wissensbasis",
  "",
  "> 🧠 Langzeitgedächtnis-Erweiterung: **10.000 Wissens-Einträge** aus echten,",
  "> nachvollziehbaren Quellen (Lexikon FreeDict/GPL, Lernkarten-Bibliothek,",
  "> Grammatik, RED-Ecosystem). Erzeugt reproduzierbar durch",
  "> `tools/knowledge/generate-knowledge.mjs` — Zahlen in `knowledge/manifest.json`.",
  "",
  "Teil von [[RED Master Blueprint]] · [[RED Ecosystem MOC]]",
  "",
  "## Themen-MOCs",
  ...mocDateien.map((m) => `- [[${m.name}]] (${m.anzahl})`),
  "",
  "## Zusammensetzung",
  `- 🃏 Lernkarten: ${karten.length}`,
  `- 📖 Grammatik-Themen: ${grammatik.length}`,
  `- 🌐 Ecosystem (Topics/Spaces/Verbindungen): ${eco.length}`,
  `- 🗣 Kurmancî-Wortschatz: ${lexKu.length}`,
  `- 🇩🇪 Deutsch-Wortschatz: ${lexDe.length}`,
  "",
  "⚠️ Lizenz: Lexikon-Einträge aus FreeDict/Ferheng (GPL-2.0-or-later) —",
  "siehe `react/lexikon/LICENSE.md`. Diese Wissensbasis ist eine Datei-Schicht",
  "(Obsidian/Repo) und wird NIE in die localStorage-DB importiert.",
].join("\n");
fs.writeFileSync(path.join(OUT, "RED Wissensbasis.md"), dach);

const manifest = {
  ziel: ZIEL,
  gesamt: alle.length,
  lernkarten: karten.length,
  grammatik: grammatik.length,
  ecosystem: eco.length,
  wortschatzKu: lexKu.length,
  wortschatzDe: lexDe.length,
  mocs: mocDateien.length + 1,
  quellen: "kartenBibliothek.ts · grammatik.ts · redTopics/Spaces/Connections.json · FreeDict kurmanci/deutsch (GPL)",
};
fs.writeFileSync(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2));
console.log("✅ Wissensbasis erzeugt:", JSON.stringify(manifest));
