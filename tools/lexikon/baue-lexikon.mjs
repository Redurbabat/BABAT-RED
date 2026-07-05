#!/usr/bin/env node
/* 🏗 RED LEXIS — Lexikon-Builder.
 * Baut aus den FreeDict-TEI-Quellen die Basis-Lexikon-Assets:
 *   app/public/lexikon/kurmanci.json  (KU→DE, + EN-Glossen)
 *   app/public/lexikon/deutsch.json   (DE→KU, mit Genus)
 *   app/public/lexikon/manifest.json  (ehrliche Zahlen je Quelle/Schritt)
 * Schritte: TEI parsen → normalisieren (NFC, Entities, Trim) →
 * Dubletten-Merge (Lemma ⇒ Übersetzungen vereinen) → Gegenrichtung
 * invertieren (mehr Lemmata) → EN-Glossen anhängen → Starter-303 als
 * Qualitätsschicht mergen (Niveau/Thema/Beispiel/Aussprache/Synonyme) →
 * validieren → schreiben. Deterministisch & reproduzierbar.
 * Aufruf: node tools/lexikon/baue-lexikon.mjs */

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HIER = dirname(fileURLToPath(import.meta.url));
const REPO = join(HIER, "..", "..");
const AUSGABE = join(REPO, "app", "public", "lexikon");
mkdirSync(AUSGABE, { recursive: true });

/* ---------- TEI-Parser (FreeDict-Struktur, maschinell erzeugt) ---------- */
const entityDecode = (s) => s
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
  .replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
  .replace(/&amp;/g, "&");

// Eingebettete TEI-Tags (z. B. <oRef/>) entfernen — vor UND nach dem
// Entity-Decode (auch &lt;…&gt;-kodierte Reste), übrige Spitzklammern tilgen
const norm = (s) => entityDecode(s.replace(/<[^>]*>/g, " "))
  .replace(/<[^>]*>/g, " ").replace(/[<>]/g, "")
  .normalize("NFC").replace(/\s+/g, " ").trim();

function parseTei(datei) {
  const text = readFileSync(join(HIER, "quellen", datei), "utf8");
  const eintraege = [];
  const entryRe = /<entry[^>]*>([\s\S]*?)<\/entry>/g;
  let m;
  while ((m = entryRe.exec(text))) {
    const block = m[1];
    const orth = block.match(/<orth>([\s\S]*?)<\/orth>/);
    if (!orth) continue;
    const wort = norm(orth[1]).replace(/,\s*$/, "");
    if (!wort) continue;
    const quotes = [...block.matchAll(/<quote>([\s\S]*?)<\/quote>/g)]
      .map((x) => norm(x[1])).filter(Boolean);
    if (!quotes.length) continue;
    const gen = block.match(/<gen>(\w+)<\/gen>/)?.[1];
    eintraege.push({ wort, uebersetzungen: quotes, gen });
  }
  return eintraege;
}

/* ---------- Merge: Paare → ein Eintrag je Lemma ---------- */
const key = (w) => w.toLowerCase().normalize("NFC");

function gruppiere(paare) {
  const map = new Map();
  for (const p of paare) {
    const k = key(p.wort);
    let e = map.get(k);
    if (!e) { e = { w: p.wort, ue: [], gen: p.gen }; map.set(k, e); }
    if (!e.gen && p.gen) e.gen = p.gen;
    for (const u of p.uebersetzungen) {
      if (!e.ue.some((x) => x.toLowerCase() === u.toLowerCase())) e.ue.push(u);
    }
  }
  return map;
}

/* ---------- Validierung ---------- */
const istValide = (e) =>
  e.w.length >= 1 && e.w.length <= 80 &&
  !/[<>]/.test(e.w) && (e.ue.length > 0 || (e.en && e.en.length > 0)) &&
  !(e.ue || []).some((u) => /[<>]/.test(u) || u.length > 160);

/* ---------- Vorsichtige Wortart-Heuristik ---------- */
function rateArt(eintrag, richtung) {
  if (richtung === "de" && eintrag.gen) return "substantiv"; // Genus ⇒ Substantiv
  if (richtung === "ku" && /(andin|irin|întin|artin|astin|iyan|în|an|in)$/.test(eintrag.w)
    && (eintrag.ue || []).some((u) => /^[a-zäöüß].*en$/.test(u))) return "verb"; // KU-Infinitiv + DE-Verb
  if (/\s/.test(eintrag.w) && eintrag.w.split(" ").length >= 3) return "phrase";
  return undefined; // ehrlich: unbekannt
}

/* ---------- Starter-Qualitätsschicht (303 kuratierte Wörter) ---------- */
function ladeStarter() {
  const src = readFileSync(join(REPO, "app", "src", "features", "lexis", "data", "lexikonKurmanci.ts"), "utf8");
  // Die Datei ist TS — wir lesen die Objektliterale konservativ per Regex
  // (Felder sind einzeilige String-Literale; her/kul können Anführungszeichen
  // im Text NICHT enthalten — im Datenbestand geprüft).
  const woerter = [];
  const re = /\{ w: "([^"]+)", ue: "([^"]+)"(?:, en: "([^"]+)")?, art: "(\w+)", niv: "(\w\d)", bsp: "([^"]*)", bu: "([^"]*)"(?:, aus: "([^"]*)")?(?:, so: "([^"]*)")?(?:, her: "([^"]*)")? \}/g;
  const themen = [...src.matchAll(/thema: "([^"]+)", ico: "[^"]*",\s*woerter: \[([\s\S]*?)\],\s*\}/g)];
  for (const [, thema, block] of themen) {
    let m;
    while ((m = re.exec(block))) {
      woerter.push({ w: m[1], ue: m[2], en: m[3], art: m[4], niv: m[5], bsp: m[6], bu: m[7], aus: m[8], so: m[9], thema });
    }
  }
  return woerter;
}

/* ============================================================ */
const stats = { schritte: [] };
const s = (name, n) => { stats.schritte.push({ name, anzahl: n }); console.log(`  ${name}: ${n}`); };

console.log("— Parse Quellen —");
const kurDeu = parseTei("kur-deu.tei");
s("kur-deu Paare", kurDeu.length);
const deuKur = parseTei("deu-kur.tei");
s("deu-kur Paare", deuKur.length);
const kurEng = parseTei("kur-eng.tei");
s("kur-eng Paare", kurEng.length);

console.log("— KU→DE bauen —");
const ku = gruppiere(kurDeu);                       // Basis: kur-deu
s("KU-Lemmata aus kur-deu", ku.size);
// deu-kur invertieren: jedes (de → ku) wird (ku → de)
let invNeu = 0;
for (const p of deuKur) {
  for (const kuWort of p.uebersetzungen) {
    const k = key(kuWort);
    let e = ku.get(k);
    if (!e) { e = { w: kuWort, ue: [], inv: true }; ku.set(k, e); invNeu++; }
    if (!e.ue.some((x) => x.toLowerCase() === p.wort.toLowerCase())) e.ue.push(p.wort);
  }
}
s("neue KU-Lemmata aus deu-kur (invertiert)", invNeu);
// EN-Glossen aus kur-eng
let enNeu = 0;
for (const p of kurEng) {
  const k = key(p.wort);
  let e = ku.get(k);
  if (!e) { e = { w: p.wort, ue: [], en: [] }; ku.set(k, e); enNeu++; }
  e.en = e.en || [];
  for (const u of p.uebersetzungen) {
    if (!e.en.some((x) => x.toLowerCase() === u.toLowerCase())) e.en.push(u);
  }
}
s("neue KU-Lemmata nur mit EN-Gloss", enNeu);

console.log("— DE→KU bauen —");
const de = gruppiere(deuKur);
s("DE-Lemmata aus deu-kur", de.size);
let deInv = 0;
for (const p of kurDeu) {
  for (const deWort of p.uebersetzungen) {
    // nur „wortartige" deutsche Übersetzungen invertieren (keine Erklär-Sätze)
    if (deWort.split(" ").length > 3) continue;
    const k = key(deWort);
    let e = de.get(k);
    if (!e) { e = { w: deWort, ue: [], inv: true }; de.set(k, e); deInv++; }
    if (!e.ue.some((x) => x.toLowerCase() === p.wort.toLowerCase())) e.ue.push(p.wort);
  }
}
s("neue DE-Lemmata aus kur-deu (invertiert)", deInv);

console.log("— Starter-Qualitätsschicht mergen —");
const starter = ladeStarter();
s("Starter-Wörter gelesen", starter.length);
let veredelt = 0;
for (const st of starter) {
  const e = ku.get(key(st.w));
  if (!e) continue;
  e.niveau = st.niv;
  e.thema = st.thema;
  if (st.bsp) { e.bsp = st.bsp; e.bu = st.bu; }
  if (st.aus) e.aus = st.aus;
  if (st.art) e.art = st.art;
  if (st.so) e.so = st.so;
  e.starter = true;
  veredelt++;
}
s("Basis-Einträge mit Starter-Qualität veredelt", veredelt);

console.log("— Validieren & finalisieren —");
const finalisiere = (map, richtung) => {
  const liste = [];
  for (const e of map.values()) {
    if (!istValide(e)) continue;
    const art = e.art ?? rateArt(e, richtung);
    const eintrag = { w: e.w, ue: e.ue.slice(0, 8) };
    if (e.en?.length) eintrag.en = e.en.slice(0, 5);
    if (art) eintrag.art = art;
    if (e.gen) eintrag.gen = e.gen;
    if (e.niveau) eintrag.niveau = e.niveau;
    if (e.thema) eintrag.thema = e.thema;
    if (e.bsp) { eintrag.bsp = e.bsp; eintrag.bu = e.bu; }
    if (e.aus) eintrag.aus = e.aus;
    if (e.so) eintrag.so = e.so;
    const q = [];
    if (e.starter) q.push("starter");
    if (e.inv) q.push("invers");
    if (q.length) eintrag.q = q;
    liste.push(eintrag);
  }
  liste.sort((a, b) => a.w.localeCompare(b.w, "tr"));
  return liste;
};
const kuListe = finalisiere(ku, "ku");
const deListe = finalisiere(de, "de");
s("✅ KU-Einträge final (kurmanci.json)", kuListe.length);
s("✅ DE-Einträge final (deutsch.json)", deListe.length);

const meta = (richtung, anzahl) => ({
  richtung, anzahl,
  erzeugt: new Date().toISOString().slice(0, 10),
  quellen: "FreeDict kur-deu/deu-kur/kur-eng (Ferheng.org, GPL-2.0-or-later) + RED-Starter-Kuratierung — siehe LICENSE.md",
});
writeFileSync(join(AUSGABE, "kurmanci.json"), JSON.stringify({ meta: meta("ku-de", kuListe.length), eintraege: kuListe }));
writeFileSync(join(AUSGABE, "deutsch.json"), JSON.stringify({ meta: meta("de-ku", deListe.length), eintraege: deListe }));
writeFileSync(join(AUSGABE, "manifest.json"), JSON.stringify({
  erzeugt: new Date().toISOString(),
  ku: kuListe.length, de: deListe.length,
  kuMitDeutsch: kuListe.filter((e) => e.ue.length > 0).length,
  kuNurEnglisch: kuListe.filter((e) => e.ue.length === 0).length,
  mitNiveau: kuListe.filter((e) => e.niveau).length,
  mitBeispiel: kuListe.filter((e) => e.bsp).length,
  mitWortart: kuListe.filter((e) => e.art).length,
  schritte: stats.schritte,
}, null, 2));
console.log("✔ Assets geschrieben nach app/public/lexikon/");
