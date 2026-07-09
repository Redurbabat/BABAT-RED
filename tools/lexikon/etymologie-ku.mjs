#!/usr/bin/env node
/* 🌱 LX-066 Etymologie-Feld: ku.wiktionary → kuratierte Herkunfts-Notizen.
 *
 * Liest denselben Wikimedia-Dump wie wiktionary-ku.py (Node statt Python,
 * weil auf dieser Maschine kein Python installiert ist), extrahiert die
 * Kurmancî-Abschnitte „=== Etîmolojî ===" und rendert die dortigen
 * {{ji|<sprachcode>|ku|<wort>}}-Ketten (Entlehnungs-Herkunft) sowie
 * Ji [[a]]+[[b]]-Zusammensetzungen in lesbares Deutsch. Reine Textextraktion
 * aus echten Wiktionary-Daten — nichts erfunden; unklare/entleerte Einträge
 * werden übersprungen statt geraten.
 *
 * Aufruf: node tools/lexikon/etymologie-ku.mjs <dump.xml> <ziel.json>
 * Lizenz der Inhalte: CC BY-SA 4.0 (ku.wiktionary.org).
 */
import fs from "node:fs";
import readline from "node:readline";

const DUMP = process.argv[2] ?? "kuwikt.xml";
const ZIEL = process.argv[3] ?? "etymologie.json";
const BASIS_LEXIKON = process.argv[4]; // optional: kurmanci.json, priorisiert bekannte Lemmata
const MAX_EINTRAEGE = 8000;

const bekannteLemmata = new Set();
if (BASIS_LEXIKON && fs.existsSync(BASIS_LEXIKON)) {
  const basis = JSON.parse(fs.readFileSync(BASIS_LEXIKON, "utf-8"));
  for (const e of basis.eintraege ?? []) bekannteLemmata.add(e.w);
}

const SPRACHEN = {
  ar: "Arabisch", fa: "Persisch", tr: "Türkisch", en: "Englisch", fr: "Französisch",
  de: "Deutsch", la: "Latein", grc: "Altgriechisch", el: "Griechisch", hy: "Armenisch",
  ru: "Russisch", it: "Italienisch", es: "Spanisch", pal: "Mittelpersisch (Pahlavi)",
  ae: "Avestisch", sa: "Sanskrit", ckb: "Sorani", sdh: "Süd-Kurdisch", zza: "Zazaki",
  nl: "Niederländisch", sv: "Schwedisch", hi: "Hindi", ur: "Urdu",
  syc: "Syrisch", akk: "Akkadisch", he: "Hebräisch", az: "Aserbaidschanisch",
  ka: "Georgisch", ku: "Kurdisch", xpr: "Partisch", peo: "Altpersisch",
  "ine-pro": "Urindogermanisch", "iir-pro": "Urindoiranisch", "ira-pro": "Uriranisch",
  "ku-pro": "Urkurdisch", tk: "Turkmenisch", ug: "Uigurisch", mn: "Mongolisch",
  cy: "Walisisch", ga: "Irisch", sq: "Albanisch", hu: "Ungarisch", ro: "Rumänisch",
};

// {{ji|<code>|ku|<wort>}} = Entlehnungskette; {{deyn|<code>|ku|<wort>}} = einzelne
// Entlehnung; {{mîr|<code>|ku|*<wort>}} = ererbt aus (oft rekonstruierte Proto-Form).
const RE_HERKUNFT = /\{\{(ji|deyn|mîr)\|([a-z-]+)\|ku\|\*?([^|}]+)/g;
// {{paş|ku|<stamm>|<-suffix>}} = Ableitung mit Suffix.
const RE_SUFFIX = /\{\{paş\|ku\|([^|}]+)\|(-?[^|}]+)\}\}/;
// {{pêk|ku|<a>|<b>}} = Kompositum aus zwei Teilen.
const RE_KOMPOSITUM_TPL = /\{\{pêk\|ku\|([^|}]+)\|([^|}]+)\}\}/;
// Freitext-Kompositum: "* [[a]] + [[b]]" oder "Ji [[a]]+[[b]]" (mit/ohne Bullet/Präfix).
const RE_KOMPOSITUM_FREI = /(?:^\*\s*|^Ji\s+)((?:\[\[[^\]]+\]\]\s*\+?\s*){2,})/m;
const RE_LINK = /\[\[([^\]|#:]+)(?:\|[^\]]*)?\]\]/g;

const HERKUNFT_LABEL = { ji: "Aus dem", deyn: "Entlehnt aus dem", mîr: "Ererbt aus dem (Proto-Form)" };

function rendereHerkunftsKette(text) {
  const treffer = [...text.matchAll(RE_HERKUNFT)].filter((m) => m[3].trim() && m[3].trim() !== "-");
  if (!treffer.length) return null;
  // Nur die erste Kette rendern (meist die vollständigste/älteste Quelle zuerst im Text).
  const erstesLabel = HERKUNFT_LABEL[treffer[0][1]];
  const teile = treffer.map((m) => `${SPRACHEN[m[2]] ?? m[2]} „${m[3].trim()}“`);
  return `${erstesLabel} ${teile.join(", davor aus dem ")}`;
}

function renderKompositum(text) {
  const tpl = text.match(RE_KOMPOSITUM_TPL);
  if (tpl) return `Zusammensetzung aus „${tpl[1].trim()}“ + „${tpl[2].trim()}“`;
  const suf = text.match(RE_SUFFIX);
  if (suf) return `Ableitung: „${suf[1].trim()}“ + Nachsilbe „${suf[2].trim()}“`;
  const frei = text.match(RE_KOMPOSITUM_FREI);
  if (frei) {
    const teile = [...frei[1].matchAll(RE_LINK)].map((l) => l[1].trim()).filter(Boolean);
    if (teile.length >= 2) return `Zusammensetzung aus „${teile.join("“ + „")}“`;
  }
  return null;
}

function bereinige(roh) {
  // Wikitext-Abschnitte enden hier oft am Datei-/Revisionsende, nicht an "===" —
  // alles ab </text> ist kein Etymologie-Inhalt mehr.
  const text = roh.split("</text>")[0].trim();
  if (!text || /\{\{bêetîmolojî\}\}/.test(text)) return null;
  return rendereHerkunftsKette(text) ?? renderKompositum(text);
  // Reine Querverweise ({{heve|...}}, {{têkildarî|...}}) und unklare Freitext-Fälle
  // bewusst übersprungen statt geraten — Ehrlichkeitsregel des Projekts.
}

async function main() {
  const stream = fs.createReadStream(DUMP, { encoding: "utf-8" });
  const rl = readline.createInterface({ input: stream, crlfDelay: Infinity });
  let buf = "";
  let seiten = 0;
  let sektionenGefunden = 0;
  let rawZiman = 0, rawEtim = 0;
  const eintraege = {};

  const verarbeite = () => {
    const idx = buf.lastIndexOf("</page>");
    if (idx === -1) return;
    const chunk = buf.slice(0, idx + 7);
    buf = buf.slice(idx + 7);
    for (const m of chunk.matchAll(/<page>([\s\S]*?)<\/page>/g)) {
      const body = m[1];
      if (!/<ns>0<\/ns>/.test(body)) continue;
      const titelM = body.match(/<title>([^<]+)<\/title>/);
      if (!titelM) continue;
      const titel = titelM[1].trim();
      if (!titel || titel.length > 30 || titel.includes(":")) continue;
      seiten++;
      if (body.includes("{{ziman|ku}}")) rawZiman++;
      if (body.includes("Etîmolojî")) rawEtim++;
      const kuIdx = body.search(/\{\{ziman\|ku\}\}/);
      if (kuIdx === -1) continue;
      const nextLang = body.slice(kuIdx).search(/\n==\s*\{\{ziman\|/);
      const section = nextLang === -1 ? body.slice(kuIdx) : body.slice(kuIdx, kuIdx + nextLang);
      const etM = section.match(/={2,4}\s*Etîmolojî\s*={2,4}\n([\s\S]*?)(?:\n={2,4}|$)/);
      if (!etM) continue;
      sektionenGefunden++;
      const gerendert = bereinige(etM[1]);
      if (gerendert && gerendert.length <= 220) eintraege[titel] = gerendert;
    }
  };

  for await (const line of rl) {
    buf += line + "\n";
    if (buf.length > 4_000_000) verarbeite();
  }
  verarbeite();

  // Wörter aus dem Basis-Lexikon zuerst (die sieht der Nutzer tatsächlich beim Lernen).
  const sortiert = Object.entries(eintraege).sort((a, b) => {
    const pa = bekannteLemmata.has(a[0]) ? 0 : 1;
    const pb = bekannteLemmata.has(b[0]) ? 0 : 1;
    return pa - pb;
  });
  const gekappt = Object.fromEntries(sortiert.slice(0, MAX_EINTRAEGE));
  fs.writeFileSync(ZIEL, JSON.stringify({
    meta: {
      quelle: "ku.wiktionary.org (CC BY-SA 4.0)",
      seitenGeprueft: seiten,
      eintraege: Object.keys(gekappt).length,
      erzeugt: new Date().toISOString().slice(0, 10),
      hinweis: "Nur Wörter mit parsbarer {{ji|...}}-Entlehnungskette oder Ji [[a]]+[[b]]-Zusammensetzung — unklare/leere Etîmolojî-Abschnitte wurden übersprungen, nicht geraten.",
    },
    eintraege: gekappt,
  }, null, 0));
  console.log(`Seiten: ${seiten} · rawZiman: ${rawZiman} · rawEtim(body): ${rawEtim} · Sektionen gefunden: ${sektionenGefunden} · geparst: ${Object.keys(eintraege).length} · gekappt: ${Object.keys(gekappt).length}`);
  console.log("Beispiele:", Object.entries(gekappt).slice(0, 8));
}

main();
