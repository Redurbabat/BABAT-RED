import type { WissenNotiz } from "../../../../database/schema";
import { parseTags, parseWikilinks } from "../../wissen/services/WissenService";
import { sucheRelevant, tokenisiere } from "../../../../utils/textRelevanz";

/* ============================================================
 * 🔎 Hybrid-Suche (RRF) — für RED Zweitgehirn.
 *
 * Idee aus secondbrain-ai (MIT) portiert, aber BROWSER-ONLY & clean-room:
 * dort werden Volltext- und Vektor-Rangliste per Reciprocal-Rank-Fusion (RRF)
 * verschmolzen. RED hat KEINEN Vektorspeicher (Local-First-Boden) — statt der
 * semantischen Liste fusionieren wir zwei komplementäre lexikalische Ränge:
 *   A) BM25 über den GANZEN Notiztext (Recall)
 *   B) BM25 nur über Titel + #tags (Präzision)
 * RRF: score = Σ 1/(K + rang_i). Danach leichte Metadaten-Gewichte
 * (Frische, Favorit) wie in der Kopf-Hybrid-Formel. Deterministisch, synchron.
 * ============================================================ */

const K = 60; // RRF-Standardkonstante (secondbrain-ai retrieval/hybrid).

export interface HybridTreffer {
  notiz: WissenNotiz;
  score: number;
  /** Bester belegender Textausschnitt (für Snippet/Extraktiv-Antwort). */
  beleg: string;
}

function volltext(n: WissenNotiz): string {
  return `${n.titel} ${parseTags(n.inhalt).join(" ")} ${n.inhalt}`;
}
function titelText(n: WissenNotiz): string {
  return `${n.titel} ${parseTags(n.inhalt).join(" ")}`;
}

/** Tage seit letzter Änderung → sanfter Frische-Bonus (0…0.25). */
function frischeBonus(n: WissenNotiz): number {
  const t = Date.parse(n.geaendert || n.erstellt || "");
  if (!Number.isFinite(t)) return 0;
  const tage = (Date.now() - t) / 86_400_000;
  if (tage <= 7) return 0.25;
  if (tage <= 30) return 0.15;
  if (tage <= 90) return 0.07;
  return 0;
}

function rangKarte(sortiert: WissenNotiz[]): Map<string, number> {
  const m = new Map<string, number>();
  sortiert.forEach((n, i) => m.set(n.id, i + 1));
  return m;
}

/** Bester belegender Satz einer Notiz zur Anfrage (für Snippet / Extraktiv-Antwort). */
export function besterBeleg(notiz: WissenNotiz, frage: string, maxLen = 240): string {
  const begriffe = new Set(tokenisiere(frage));
  const saetze = (notiz.inhalt || "")
    .replace(/\[\[([^\]|#]+?)(?:\|[^\]]*)?\]\]/g, "$1")
    .split(/(?<=[.!?…])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  let best = "";
  let bestScore = -1;
  for (const s of saetze) {
    const toks = new Set(tokenisiere(s));
    let score = 0;
    for (const b of begriffe) if ([...toks].some((t) => t.includes(b))) score++;
    if (score > bestScore) { bestScore = score; best = s; }
  }
  if (!best) best = saetze[0] || notiz.titel;
  return best.length > maxLen ? best.slice(0, maxLen - 1).trimEnd() + "…" : best;
}

/**
 * Hybrid-Suche über Notizen. Leere Anfrage ⇒ [] (die View zeigt dann Zuletzt-Notizen).
 */
export function hybridSuche(notizen: WissenNotiz[], frage: string, limit = 20): HybridTreffer[] {
  if (!frage.trim() || !notizen.length) return [];

  const listeA = sucheRelevant(notizen, frage, volltext);
  const listeB = sucheRelevant(notizen, frage, titelText);
  const rangA = rangKarte(listeA);
  const rangB = rangKarte(listeB);

  const ids = new Set<string>([...rangA.keys(), ...rangB.keys()]);
  const byId = new Map(notizen.map((n) => [n.id, n]));

  const treffer: HybridTreffer[] = [];
  for (const id of ids) {
    const n = byId.get(id);
    if (!n) continue;
    let rrf = 0;
    if (rangA.has(id)) rrf += 1 / (K + rangA.get(id)!);
    if (rangB.has(id)) rrf += 1 / (K + rangB.get(id)!);
    const score = rrf * (1 + frischeBonus(n)) * (n.favorit ? 1.15 : 1);
    treffer.push({ notiz: n, score, beleg: besterBeleg(n, frage) });
  }
  treffer.sort((a, b) => b.score - a.score);
  return treffer.slice(0, limit);
}

/**
 * Extraktive Kurzfassung eines Textes (reine Funktion, testbar): bewertet Sätze
 * nach der Häufigkeit ihrer (nicht-trivialen) Wörter und liefert die besten
 * `maxSaetze` in ursprünglicher Reihenfolge. Kein Modell, deterministisch.
 */
export function zusammenfassung(text: string, maxSaetze = 3): string {
  const roh = (text || "").replace(/\[\[([^\]|#]+?)(?:\|[^\]]*)?\]\]/g, "$1");
  const saetze = roh.split(/(?<=[.!?…])\s+|\n+/).map((s) => s.trim()).filter((s) => s.length > 0);
  if (saetze.length <= maxSaetze) return saetze.join(" ");
  // Wort-Häufigkeiten über den ganzen Text (Tokens ≥ 3 Zeichen).
  const freq = new Map<string, number>();
  for (const t of tokenisiere(roh)) if (t.length >= 3) freq.set(t, (freq.get(t) ?? 0) + 1);
  const bewertet = saetze.map((s, i) => {
    const toks = tokenisiere(s);
    const score = toks.reduce((sum, t) => sum + (freq.get(t) ?? 0), 0) / Math.max(1, toks.length);
    return { s, i, score };
  });
  const top = [...bewertet].sort((a, b) => b.score - a.score).slice(0, maxSaetze);
  return top.sort((a, b) => a.i - b.i).map((x) => x.s).join(" ");
}

export interface SuchAnfrage { text: string; tags: string[]; ordner: string | null; phrasen: string[]; exklTags: string[] }

/**
 * Zerlegt eine Suchanfrage in Operatoren + Freitext (reine Funktion, testbar):
 *   `tag:idee ordner:projekte "genau so" -tag:alt rest` → { tags:["idee"],
 *    ordner:"projekte", phrasen:["genau so"], exklTags:["alt"], text:"rest" }.
 */
export function parseSuchAnfrage(q: string): SuchAnfrage {
  const tags: string[] = [];
  const exklTags: string[] = [];
  let ordner: string | null = null;
  const phrasen: string[] = [];
  let rest = q || "";
  rest = rest.replace(/"([^"]+)"/g, (_m, p) => { phrasen.push(String(p).trim().toLowerCase()); return " "; });
  rest = rest.replace(/-tag:(\S+)/gi, (_m, t) => { exklTags.push(String(t).toLowerCase().replace(/^#/, "")); return " "; });
  rest = rest.replace(/\btag:(\S+)/gi, (_m, t) => { tags.push(String(t).toLowerCase().replace(/^#/, "")); return " "; });
  rest = rest.replace(/\bordner:(\S+)/gi, (_m, o) => { ordner = String(o).toLowerCase(); return " "; });
  return { text: rest.trim().replace(/\s+/g, " "), tags, ordner, phrasen, exklTags };
}

/** Wendet die geparsten Operatoren als Filter auf die Notizmenge an (reine Funktion). */
export function filtereNachAnfrage(notizen: WissenNotiz[], a: SuchAnfrage): WissenNotiz[] {
  if (!a.tags.length && !a.ordner && !a.phrasen.length && !a.exklTags.length) return notizen;
  return notizen.filter((n) => {
    if (a.ordner && (n.ordner || "").toLowerCase() !== a.ordner) return false;
    const nt = (a.tags.length || a.exklTags.length) ? new Set(parseTags(n.inhalt).map((t) => t.toLowerCase())) : null;
    if (nt && a.tags.length && !a.tags.every((t) => nt.has(t))) return false;
    if (nt && a.exklTags.length && a.exklTags.some((t) => nt.has(t))) return false;
    if (a.phrasen.length) {
      const hay = `${n.titel} ${n.inhalt}`.toLowerCase();
      if (!a.phrasen.every((p) => hay.includes(p))) return false;
    }
    return true;
  });
}

/**
 * Verwaiste Notizen: keine ausgehenden UND keine eingehenden [[Wikilinks]]
 * (reine Funktion). Anstupser, sie ins Wissensnetz einzubinden.
 */
export function verwaisteNotizen(notizen: WissenNotiz[]): WissenNotiz[] {
  const verlinkt = new Set<string>(); // Titel (normalisiert), die von irgendwo verlinkt werden
  for (const n of notizen) for (const l of parseWikilinks(n.inhalt)) verlinkt.add(normTitel(l));
  return notizen.filter((n) => {
    const hatAusgang = parseWikilinks(n.inhalt).length > 0;
    const hatEingang = verlinkt.has(normTitel(n.titel));
    return !hatAusgang && !hatEingang;
  });
}

export interface NotizStatistik { gesamt: number; verwaist: number; tags: number; woerterGesamt: number; woerterSchnitt: number }
/** Kennzahlen über die Notizsammlung (reine Funktion). */
export function notizStatistik(notizen: WissenNotiz[]): NotizStatistik {
  const tags = new Set<string>();
  let woerter = 0;
  for (const n of notizen) {
    for (const t of parseTags(n.inhalt)) tags.add(t.toLowerCase());
    woerter += (n.inhalt || "").trim().split(/\s+/).filter(Boolean).length;
  }
  return {
    gesamt: notizen.length,
    verwaist: verwaisteNotizen(notizen).length,
    tags: tags.size,
    woerterGesamt: woerter,
    woerterSchnitt: notizen.length ? Math.round(woerter / notizen.length) : 0,
  };
}

/** „Dünne" Themen: #tags, die in genau EINER Notiz vorkommen (Ausbau-Kandidaten). */
export function duenneThemen(notizen: WissenNotiz[], max = 12): string[] {
  const zaehler = new Map<string, number>();
  for (const n of notizen) for (const t of new Set(parseTags(n.inhalt).map((x) => x.toLowerCase()))) zaehler.set(t, (zaehler.get(t) ?? 0) + 1);
  return [...zaehler.entries()].filter(([, n]) => n === 1).map(([t]) => t).slice(0, max);
}

/** Markdown-Index aller Notizen (Titel + Datum), nach Ordner gruppiert. Reine Funktion. */
export function notizIndexMd(notizen: WissenNotiz[]): string {
  const nachOrdner = new Map<string, WissenNotiz[]>();
  for (const n of notizen) { const k = n.ordner || "—"; (nachOrdner.get(k) ?? nachOrdner.set(k, []).get(k)!).push(n); }
  let md = `# Notiz-Index (${notizen.length})\n`;
  for (const [ordner, liste] of nachOrdner) {
    md += `\n## ${ordner}\n`;
    for (const n of [...liste].sort((a, b) => a.titel.localeCompare(b.titel))) md += `- ${n.titel}${n.geaendert ? ` _(${n.geaendert.slice(0, 10)})_` : ""}\n`;
  }
  return md;
}

/** Häufigste Themen (#tags) mit Gewicht 1…5 für eine Themen-Wolke (reine Funktion). */
export function themenGewichte(notizen: WissenNotiz[], max = 20): { tag: string; anzahl: number; gewicht: number }[] {
  const zaehler = new Map<string, number>();
  for (const n of notizen) for (const t of new Set(parseTags(n.inhalt).map((x) => x.toLowerCase()))) zaehler.set(t, (zaehler.get(t) ?? 0) + 1);
  const eintraege = [...zaehler.entries()].sort((a, b) => b[1] - a[1]).slice(0, max);
  const maxN = Math.max(1, ...eintraege.map(([, n]) => n));
  return eintraege.map(([tag, anzahl]) => ({ tag, anzahl, gewicht: 1 + Math.round((anzahl / maxN) * 4) }));
}

function tokenSet(n: WissenNotiz): Set<string> {
  const s = new Set<string>();
  for (const t of tokenisiere(`${n.titel} ${n.inhalt}`)) if (t.length >= 3) s.add(t);
  for (const t of parseTags(n.inhalt)) s.add("#" + t.toLowerCase());
  return s;
}

/** Jaccard-Ähnlichkeit zweier Notizen über Tokens + #tags (0…1, reine Funktion). */
export function notizAehnlichkeit(a: WissenNotiz, b: WissenNotiz): number {
  const sa = tokenSet(a), sb = tokenSet(b);
  if (!sa.size || !sb.size) return 0;
  let schnitt = 0;
  for (const t of sa) if (sb.has(t)) schnitt++;
  return schnitt / (sa.size + sb.size - schnitt);
}

/** Die ähnlichsten Notizen zu einer gegebenen (reine Funktion). */
export function findeAehnliche(notiz: WissenNotiz, alle: WissenNotiz[], max = 4): { notiz: WissenNotiz; score: number }[] {
  return alle
    .filter((n) => n.id !== notiz.id)
    .map((n) => ({ notiz: n, score: notizAehnlichkeit(notiz, n) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, max);
}

const STOPPWOERTER = new Set(["oder", "aber", "auch", "eine", "einen", "einem", "eines", "dass", "sich", "nicht", "sind", "wird", "werden", "haben", "diese", "dieser", "dieses", "mehr", "sehr", "noch", "über", "unter", "wenn", "dann", "weil", "also", "beim", "vom", "zum", "zur", "kann", "muss", "soll", "wie", "was", "wer", "wo", "the", "and", "for", "with"]);
/** Häufigste bedeutungstragende Wörter über alle Notizen (reine Funktion). */
export function wortHaeufigkeit(notizen: WissenNotiz[], max = 24): { wort: string; anzahl: number }[] {
  const zaehler = new Map<string, number>();
  for (const n of notizen) for (const t of tokenisiere(n.inhalt)) if (t.length >= 4 && !STOPPWOERTER.has(t)) zaehler.set(t, (zaehler.get(t) ?? 0) + 1);
  return [...zaehler.entries()].filter(([, c]) => c >= 2).sort((a, b) => b[1] - a[1]).slice(0, max).map(([wort, anzahl]) => ({ wort, anzahl }));
}

/** Anzahl Notizen je Ordner (reine Funktion). */
export function ordnerVerteilung(notizen: WissenNotiz[]): { ordner: string; anzahl: number }[] {
  const zaehler = new Map<string, number>();
  for (const n of notizen) { const o = n.ordner || "—"; zaehler.set(o, (zaehler.get(o) ?? 0) + 1); }
  return [...zaehler.entries()].sort((a, b) => b[1] - a[1]).map(([ordner, anzahl]) => ({ ordner, anzahl }));
}

/** Erste `maxZeilen` nicht-leere Zeilen einer Notiz (ohne Wikilink-Klammern) als Vorschau. */
export function notizVorschau(inhalt: string, maxZeilen = 3): string {
  return (inhalt || "")
    .replace(/\[\[([^\]|#]+?)(?:\|[^\]]*)?\]\]/g, "$1")
    .split(/\n+/).map((z) => z.trim()).filter(Boolean)
    .slice(0, maxZeilen).join("\n");
}

/** Grobe Lesezeit in Minuten (≈200 Wörter/Min, min. 1). Reine Funktion. */
export function leseZeit(text: string): number {
  const woerter = (text || "").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(woerter / 200));
}

export interface WissensSnapshot { notizen: number; tags: number; verwaist: number; woerter: number; neueste: string; aelteste: string; topThemen: string[] }
/** Momentaufnahme der Notizsammlung (reine Funktion) — für einen Digest-Export. */
export function wissensSnapshot(notizen: WissenNotiz[]): WissensSnapshot {
  const stat = notizStatistik(notizen);
  const daten = notizen.map((n) => (n.geaendert || n.erstellt || "").slice(0, 10)).filter(Boolean).sort();
  return {
    notizen: stat.gesamt, tags: stat.tags, verwaist: stat.verwaist, woerter: stat.woerterGesamt,
    neueste: daten[daten.length - 1] || "—", aelteste: daten[0] || "—",
    topThemen: themenGewichte(notizen, 8).map((t) => t.tag),
  };
}

/** Notizen nach Monat (YYYY-MM) gruppiert, neueste zuerst (reine Funktion). */
export function notizZeitachse(notizen: WissenNotiz[], max = 12): { monat: string; anzahl: number }[] {
  const zaehler = new Map<string, number>();
  for (const n of notizen) {
    const d = (n.geaendert || n.erstellt || "").slice(0, 7);
    if (/^\d{4}-\d{2}$/.test(d)) zaehler.set(d, (zaehler.get(d) ?? 0) + 1);
  }
  return [...zaehler.entries()].sort((a, b) => b[0].localeCompare(a[0])).slice(0, max).map(([monat, anzahl]) => ({ monat, anzahl }));
}

/** Tags, die häufig GEMEINSAM mit `tag` in Notizen vorkommen (Co-Occurrence). */
export function verwandteTags(notizen: WissenNotiz[], tag: string, max = 8): { tag: string; anzahl: number }[] {
  const ziel = tag.toLowerCase().replace(/^#/, "");
  const zaehler = new Map<string, number>();
  for (const n of notizen) {
    const tags = parseTags(n.inhalt).map((t) => t.toLowerCase());
    if (!tags.includes(ziel)) continue;
    for (const t of new Set(tags)) if (t !== ziel) zaehler.set(t, (zaehler.get(t) ?? 0) + 1);
  }
  return [...zaehler.entries()].sort((a, b) => b[1] - a[1]).slice(0, max).map(([t, anzahl]) => ({ tag: t, anzahl }));
}

const normTitel = (t: string) => t.trim().toLowerCase();

/**
 * Graph-Signal (secondbrain-ai-Idee): zu den Text-Treffern die per [[Wikilinks]]
 * VERBUNDENEN Notizen finden (aus- UND eingehend), nach Verbindungsdichte sortiert.
 * Bewusst GETRENNT von hybridSuche — surft verwandten Kontext, ohne die Evidenz
 * der Frage-Antwort zu verwässern (die bleibt rein text-belegt).
 */
export function verwandteNotizen(notizen: WissenNotiz[], ankerTreffer: HybridTreffer[], max = 6): WissenNotiz[] {
  if (!ankerTreffer.length) return [];
  const anker = ankerTreffer.slice(0, 8).map((t) => t.notiz);
  const ankerIds = new Set(anker.map((n) => n.id));
  const ankerTitel = new Set(anker.map((n) => normTitel(n.titel)));
  const byTitel = new Map(notizen.map((n) => [normTitel(n.titel), n]));
  const punkte = new Map<string, number>();

  // ausgehend: Anker verlinkt eine andere Notiz
  for (const a of anker) {
    for (const l of parseWikilinks(a.inhalt)) {
      const ziel = byTitel.get(normTitel(l));
      if (ziel && !ankerIds.has(ziel.id)) punkte.set(ziel.id, (punkte.get(ziel.id) ?? 0) + 1);
    }
  }
  // eingehend: eine Notiz verlinkt einen Anker
  for (const n of notizen) {
    if (ankerIds.has(n.id)) continue;
    for (const l of parseWikilinks(n.inhalt)) {
      if (ankerTitel.has(normTitel(l))) { punkte.set(n.id, (punkte.get(n.id) ?? 0) + 1); break; }
    }
  }

  const byId = new Map(notizen.map((n) => [n.id, n]));
  return [...punkte.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([id]) => byId.get(id)!)
    .filter(Boolean);
}
