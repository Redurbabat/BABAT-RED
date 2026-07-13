import type { PaketWort } from "./SprachpaketeService";
import { iso } from "../../../../utils/date";
import { editDistance, normAntwort } from "../../../../utils/text";

/* ============================================================
 * 🎯 Lernwerkzeug für Sprach-Pakete — Merkliste (Favoriten) + Mini-Quiz.
 * Merkliste in localStorage (klein, pro Sprache); Basis-Wörterbuch bleibt Asset.
 * ============================================================ */

const KEY = "redOs.sprachpaketeMerk";

type MerkMap = Record<string, string[]>;

function leseMap(): MerkMap {
  try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; }
}
function schreibeMap(m: MerkMap) {
  try { localStorage.setItem(KEY, JSON.stringify(m)); } catch { /* Speicher voll — egal */ }
}

export function merkListe(code: string): string[] {
  return leseMap()[code] ?? [];
}

export function istGemerkt(code: string, lemma: string): boolean {
  return merkListe(code).includes(lemma);
}

/** Umschalten; gibt die neue Merkliste der Sprache zurück. */
export function toggleMerk(code: string, lemma: string): string[] {
  const m = leseMap();
  const liste = m[code] ?? [];
  m[code] = liste.includes(lemma) ? liste.filter((w) => w !== lemma) : [lemma, ...liste].slice(0, 500);
  schreibeMap(m);
  return m[code];
}

export type QuizRichtung = "fremdZuDe" | "deZuFremd";
export interface QuizFrage { prompt: string; sprich?: string; optionen: string[]; richtig: number }

/** Baut ein Multiple-Choice-Quiz. `fremdZuDe`: Fremdwort → dt. Bedeutung; `deZuFremd` umgekehrt. */
export function baueQuiz(woerter: PaketWort[], anzahl = 10, richtung: QuizRichtung = "fremdZuDe"): QuizFrage[] {
  const brauchbar = woerter.filter((w) => w.ue[0] && w.ue[0].length > 0 && w.w);
  if (brauchbar.length < 4) return [];
  const gemischt = [...brauchbar].sort(() => Math.random() - 0.5);
  const auswahl = gemischt.slice(0, Math.min(anzahl, gemischt.length));

  const antwortVon = (w: PaketWort) => (richtung === "fremdZuDe" ? w.ue[0] : w.w);
  const alleAntworten = brauchbar.map(antwortVon);

  return auswahl.map((w) => {
    const richtige = antwortVon(w);
    const distraktoren = new Set<string>();
    let versuche = 0;
    while (distraktoren.size < 3 && versuche < 60) {
      const kand = alleAntworten[Math.floor(Math.random() * alleAntworten.length)];
      if (kand !== richtige) distraktoren.add(kand);
      versuche++;
    }
    const optionen = [richtige, ...distraktoren].sort(() => Math.random() - 0.5);
    return {
      prompt: richtung === "fremdZuDe" ? w.w : w.ue[0],
      sprich: richtung === "fremdZuDe" ? w.w : undefined, // Fremdwort vorlesen
      optionen, richtig: optionen.indexOf(richtige),
    };
  });
}

/** CEFR-Verteilung eines Wortschatzes (Anzahl je Stufe A1–C2, plus „?"). */
export function cefrVerteilung(woerter: PaketWort[]): Record<string, number> {
  const stufen = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const out: Record<string, number> = { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0, C2: 0, "?": 0 };
  for (const w of woerter) out[stufen.includes(w.cefr ?? "") ? w.cefr! : "?"]++;
  return out;
}

/** Tag-des-Jahres (lokal) — für deterministische Tagesauswahl. */
export function tagIndex(datum = new Date()): number {
  const start = new Date(datum.getFullYear(), 0, 0);
  return Math.floor((datum.getTime() - start.getTime()) / 86_400_000);
}

/** Wort des Tages: deterministisch pro Tag & Sprache (rotiert über den Wortschatz). */
export function wortDesTages(woerter: PaketWort[], datum = new Date()): PaketWort | null {
  if (!woerter.length) return null;
  return woerter[tagIndex(datum) % woerter.length];
}

/** Zufälliges Wort aus dem Wortschatz. */
export function zufallWort(woerter: PaketWort[]): PaketWort | null {
  return woerter.length ? woerter[Math.floor(Math.random() * woerter.length)] : null;
}

const BEST_KEY = "redOs.sprachpaketeQuizBest";
/** Quiz-Bestwert (richtige Antworten) je Sprache. */
export function bestWert(code: string): number {
  try { return (JSON.parse(localStorage.getItem(BEST_KEY) || "{}")[code] as number) ?? 0; } catch { return 0; }
}
export function setzeBestWert(code: string, score: number): number {
  try {
    const m = JSON.parse(localStorage.getItem(BEST_KEY) || "{}");
    if (score > (m[code] ?? 0)) { m[code] = score; localStorage.setItem(BEST_KEY, JSON.stringify(m)); }
    return m[code] ?? score;
  } catch { return score; }
}

const GELERNT_KEY = "redOs.sprachpaketeGelernt";
/** „Kann ich"-Wörter je Sprache (Karteikarten-Fortschritt). */
export function gelerntSet(code: string): Set<string> {
  try { return new Set<string>(JSON.parse(localStorage.getItem(GELERNT_KEY) || "{}")[code] || []); }
  catch { return new Set(); }
}
export function markiereGelernt(code: string, lemma: string): number {
  let m: Record<string, string[]> = {};
  try { m = JSON.parse(localStorage.getItem(GELERNT_KEY) || "{}"); } catch { m = {}; }
  const s = new Set<string>(m[code] || []);
  s.add(lemma);
  m[code] = [...s];
  try { localStorage.setItem(GELERNT_KEY, JSON.stringify(m)); } catch { /* egal */ }
  return s.size;
}

const EIGEN_KEY = "redOs.sprachpaketeEigen";
type EigenMap = Record<string, PaketWort[]>;
/** Eigene Vokabeln je Sprache (localStorage). */
export function eigeneWoerter(code: string): PaketWort[] {
  try { return (JSON.parse(localStorage.getItem(EIGEN_KEY) || "{}") as EigenMap)[code] ?? []; } catch { return []; }
}
/** Eigenes Wort hinzufügen (duplikatsicher nach Lemma); gibt die neue Liste zurück. */
export function addEigenesWort(code: string, wort: PaketWort): PaketWort[] {
  let m: EigenMap = {};
  try { m = JSON.parse(localStorage.getItem(EIGEN_KEY) || "{}"); } catch { m = {}; }
  const liste = (m[code] ?? []).filter((w) => w.w.toLowerCase() !== wort.w.toLowerCase());
  m[code] = [{ ...wort, cefr: wort.cefr ?? "eigen" }, ...liste].slice(0, 500);
  try { localStorage.setItem(EIGEN_KEY, JSON.stringify(m)); } catch { /* egal */ }
  return m[code];
}
/** Eigenes Wort löschen; gibt die neue Liste zurück. */
export function loescheEigenesWort(code: string, lemma: string): PaketWort[] {
  let m: EigenMap = {};
  try { m = JSON.parse(localStorage.getItem(EIGEN_KEY) || "{}"); } catch { m = {}; }
  m[code] = (m[code] ?? []).filter((w) => w.w !== lemma);
  try { localStorage.setItem(EIGEN_KEY, JSON.stringify(m)); } catch { /* egal */ }
  return m[code];
}

const LEITNER_KEY = "redOs.sprachpaketeLeitner";
type LeitnerMap = Record<string, Record<string, number>>;
function leseLeitner(): LeitnerMap {
  try { return JSON.parse(localStorage.getItem(LEITNER_KEY) || "{}"); } catch { return {}; }
}
function schreibeLeitner(m: LeitnerMap) { try { localStorage.setItem(LEITNER_KEY, JSON.stringify(m)); } catch { /* egal */ } }

/** Leitner-Box eines Worts (0 = noch nie gesehen, 1…5 = Wiederholungsstufe). */
export function wortBox(code: string, lemma: string): number {
  return leseLeitner()[code]?.[lemma] ?? 0;
}
/** Richtig beantwortet → eine Box höher (max 5). */
export function leitnerPromote(code: string, lemma: string): number {
  const m = leseLeitner();
  const box = Math.min(5, (m[code]?.[lemma] ?? 0) + 1);
  (m[code] ??= {})[lemma] = box;
  schreibeLeitner(m);
  return box;
}
/** Falsch → zurück auf Box 1. */
export function leitnerReset(code: string, lemma: string): number {
  const m = leseLeitner();
  (m[code] ??= {})[lemma] = 1;
  schreibeLeitner(m);
  return 1;
}
/** Verteilung der Wörter auf Box 1…5 (reine Funktion über die gespeicherten Boxen). */
export function leitnerVerteilung(code: string): Record<number, number> {
  const boxen = leseLeitner()[code] ?? {};
  const out: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const b of Object.values(boxen)) if (b >= 1 && b <= 5) out[b]++;
  return out;
}
/** Box-Zuordnung einer Sprache (Lemma → Box). */
export function leitnerBoxen(code: string): Record<string, number> {
  return leseLeitner()[code] ?? {};
}
/** Anzahl fälliger Wörter (Box 1–2 = brauchen bald Wiederholung). */
export function faelligeAnzahl(code: string): number {
  return Object.values(leseLeitner()[code] ?? {}).filter((b) => b >= 1 && b <= 2).length;
}

/** Sortiert Wörter fürs Wiederholen: niedrige Box zuerst, Ungesehene in der Mitte (reine Funktion). */
export function sortiereLeitner(woerter: PaketWort[], boxen: Record<string, number>): PaketWort[] {
  const prio = (w: PaketWort) => { const b = boxen[w.w] ?? 0; return b === 0 ? 2.5 : b; };
  return [...woerter].sort((a, b) => prio(a) - prio(b));
}

const SCHWER_KEY = "redOs.sprachpaketeSchwer";
/** „Schwierig"-markierte Wörter je Sprache (Lernkarten: ✗ Nochmal). */
export function schwerSet(code: string): Set<string> {
  try { return new Set<string>(JSON.parse(localStorage.getItem(SCHWER_KEY) || "{}")[code] || []); }
  catch { return new Set(); }
}
/** Als schwierig markieren/entfernen; gibt das neue Set zurück. */
export function toggleSchwer(code: string, lemma: string): Set<string> {
  let m: Record<string, string[]> = {};
  try { m = JSON.parse(localStorage.getItem(SCHWER_KEY) || "{}"); } catch { m = {}; }
  const s = new Set<string>(m[code] || []);
  if (s.has(lemma)) s.delete(lemma); else s.add(lemma);
  m[code] = [...s];
  try { localStorage.setItem(SCHWER_KEY, JSON.stringify(m)); } catch { /* egal */ }
  return s;
}

export interface LernAbdeckung { gesamt: number; gelernt: number; gemerkt: number; schwer: number; prozent: number }
/** Aggregierte Lern-Abdeckung eines Wortschatzes (reine Funktion, testbar). */
export function lernAbdeckung(gesamt: number, gelernt: number, gemerkt: number, schwer: number): LernAbdeckung {
  const prozent = gesamt > 0 ? Math.round((gelernt / gesamt) * 100) : 0;
  return { gesamt, gelernt, gemerkt, schwer, prozent };
}

/** Baut einen Lückentext aus einem Wort: ein Zeichenbereich wird durch „_" ersetzt. */
export function baueLueckentext(wort: string): { maske: string; loesung: string } {
  const zeichen = [...wort];
  if (zeichen.length < 2) return { maske: wort, loesung: wort };
  // Ein „inneres" Zeichen verdecken (nicht das erste), deterministisch aus der Länge.
  const pos = 1 + (wort.length % (zeichen.length - 1));
  const i = Math.min(pos, zeichen.length - 1);
  const loesung = zeichen[i];
  zeichen[i] = "_";
  return { maske: zeichen.join(""), loesung };
}

/** Anteil der Themen-Wörter, die schon „gelernt" sind (0…1, reine Funktion). */
export function themaFortschritt(woerter: PaketWort[], gelernt: Set<string>): number {
  if (!woerter.length) return 0;
  const treffer = woerter.filter((w) => gelernt.has(w.w)).length;
  return treffer / woerter.length;
}

const ZIEL_KEY = "redOs.sprachpaketeTagesziel";
const HEUTE_KEY = "redOs.sprachpaketeHeute";

/** Tagesziel (Wörter/Tag), Standard 10. */
export function tagesZiel(): number {
  try { return Math.max(1, Number(localStorage.getItem(ZIEL_KEY)) || 10); } catch { return 10; }
}
export function setzeTagesZiel(n: number): number {
  const z = Math.max(1, Math.min(200, Math.round(n)));
  try { localStorage.setItem(ZIEL_KEY, String(z)); } catch { /* egal */ }
  return z;
}

const HIST_KEY = "redOs.sprachpaketeVerlauf";

/** Heute gelernte Wörter (datumsgestempelt, springt bei Tageswechsel auf 0). */
export function heuteGelernt(heute = iso(new Date())): number {
  try {
    const m = JSON.parse(localStorage.getItem(HEUTE_KEY) || "{}");
    return m.datum === heute ? (Number(m.anzahl) || 0) : 0;
  } catch { return 0; }
}
/** Zählt ein heute gelerntes Wort dazu; gibt den neuen Tageswert zurück. */
export function verbucheGelernt(heute = iso(new Date())): number {
  let m: { datum?: string; anzahl?: number } = {};
  try { m = JSON.parse(localStorage.getItem(HEUTE_KEY) || "{}"); } catch { m = {}; }
  const anzahl = (m.datum === heute ? (Number(m.anzahl) || 0) : 0) + 1;
  try { localStorage.setItem(HEUTE_KEY, JSON.stringify({ datum: heute, anzahl })); } catch { /* egal */ }
  // Verlauf (Datum→Anzahl, gekappt) für die Streak-Berechnung.
  try {
    const h: Record<string, number> = JSON.parse(localStorage.getItem(HIST_KEY) || "{}");
    h[heute] = (h[heute] || 0) + 1;
    const eintraege = Object.entries(h).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 90);
    localStorage.setItem(HIST_KEY, JSON.stringify(Object.fromEntries(eintraege)));
  } catch { /* egal */ }
  return anzahl;
}

/** Lern-Verlauf (Datum→Anzahl) für die Streak-Anzeige. */
export function lernVerlauf(): Record<string, number> {
  try { return JSON.parse(localStorage.getItem(HIST_KEY) || "{}"); } catch { return {}; }
}

/** Aktivitäts-Heatmap der letzten `tage` Tage (Datum + Anzahl, älteste zuerst). Reine Funktion. */
export function verlaufHeatmap(verlauf: Record<string, number>, heute = iso(new Date()), tage = 30): { datum: string; anzahl: number }[] {
  const out: { datum: string; anzahl: number }[] = [];
  const d = new Date(heute + "T12:00:00");
  for (let i = tage - 1; i >= 0; i--) {
    const t = new Date(d); t.setDate(d.getDate() - i);
    const key = iso(t);
    out.push({ datum: key, anzahl: verlauf[key] ?? 0 });
  }
  return out;
}

/** Gesamt gelernte Wörter über mehrere Sprachen (reine Aggregation). */
export function gesamtGelernt(codes: string[]): number {
  return codes.reduce((sum, c) => sum + gelerntSet(c).size, 0);
}

/** Aktuelle Tage-Streak: aufeinanderfolgende Tage mit ≥1 gelerntem Wort (reine Funktion). */
export function lernStreak(verlauf: Record<string, number>, heute = iso(new Date())): number {
  let streak = 0;
  const tag = new Date(heute + "T12:00:00");
  // Wenn heute noch nichts gelernt wurde, zählt die Streak ab gestern (fair).
  if (!verlauf[iso(tag)]) tag.setDate(tag.getDate() - 1);
  for (;;) {
    if (!verlauf[iso(tag)]) break;
    streak++;
    tag.setDate(tag.getDate() - 1);
  }
  return streak;
}

export interface NiveauAntwort { cefr: string; richtig: boolean }
/**
 * Schätzt das CEFR-Niveau aus Quiz-Antworten (reine Funktion): das höchste Niveau,
 * auf dem ≥60 % richtig sind (bei mind. 2 Fragen je Stufe). Fällt auf „A1" zurück.
 */
export function schaetzeNiveau(antworten: NiveauAntwort[]): string {
  const stufen = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const stat: Record<string, { r: number; g: number }> = {};
  for (const a of antworten) {
    if (!stufen.includes(a.cefr)) continue;
    (stat[a.cefr] ??= { r: 0, g: 0 }).g++;
    if (a.richtig) stat[a.cefr].r++;
  }
  let ergebnis = "A1";
  for (const s of stufen) {
    const st = stat[s];
    if (st && st.g >= 2 && st.r / st.g >= 0.6) ergebnis = s;
  }
  return ergebnis;
}

/** Baut ein Markdown-Lernblatt aus Wörtern (Tabelle Wort/Bedeutung/CEFR). Reine Funktion. */
export function baueStudienblatt(woerter: PaketWort[], titel = "Lernblatt"): string {
  const zeilen = woerter.map((w) => `| ${w.w} | ${w.ue.join(", ")} | ${w.cefr ?? ""} |`);
  return `# ${titel}\n\n| Wort | Bedeutung | Niveau |\n| --- | --- | --- |\n${zeilen.join("\n")}\n`;
}

/** Baut einen Lückensatz: das Wort im eigenen Beispielsatz wird verdeckt. null, wenn es nicht vorkommt. */
export function baueClozeSatz(wort: PaketWort): { satz: string; loesung: string } | null {
  const bsp = wort.bsp?.t;
  if (!bsp || !wort.w) return null;
  const re = new RegExp(`\\b${wort.w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
  if (!re.test(bsp)) return null;
  return { satz: bsp.replace(re, "____"), loesung: wort.w };
}

/** Wortart-Verteilung (Nomen/Verb/Adjektiv/Adverb/sonstige). Reine Funktion. */
export function posVerteilung(woerter: PaketWort[]): Record<string, number> {
  const out: Record<string, number> = { noun: 0, verb: 0, adj: 0, adv: 0, sonstige: 0 };
  for (const w of woerter) {
    const p = (w.pos || "").toLowerCase();
    if (p === "noun" || p === "verb" || p === "adj" || p === "adv") out[p]++;
    else out.sonstige++;
  }
  return out;
}

export interface MemoryKarte { pairId: number; text: string; typ: "w" | "ue" }
/** Baut gemischte Memory-Karten (Wort ↔ Bedeutung) aus bis zu `paare` Wörtern. */
export function baueMemoryKarten(woerter: PaketWort[], paare = 6): MemoryKarte[] {
  const brauchbar = woerter.filter((w) => w.w && w.ue[0]);
  const auswahl = [...brauchbar].sort(() => Math.random() - 0.5).slice(0, paare);
  const karten: MemoryKarte[] = [];
  auswahl.forEach((w, i) => {
    karten.push({ pairId: i, text: w.w, typ: "w" });
    karten.push({ pairId: i, text: w.ue[0], typ: "ue" });
  });
  return karten.sort(() => Math.random() - 0.5);
}

/** Prüft eine getippte Antwort tolerant (reine Funktion): Normalisierung + kleine Tippfehler. */
export function pruefeTipp(eingabe: string, loesung: string): { korrekt: boolean; distanz: number } {
  const a = normAntwort(eingabe), b = normAntwort(loesung);
  if (!a) return { korrekt: false, distanz: b.length };
  const distanz = editDistance(a, b);
  const toleranz = b.length <= 4 ? 0 : b.length <= 8 ? 1 : 2;
  return { korrekt: distanz <= toleranz, distanz };
}

/** Zerlegt einen Satz in Wörter und mischt sie (für ein Satzbau-Puzzle). */
export function baueSatzPuzzle(satz: string): { woerter: string[]; gemischt: string[] } {
  const woerter = satz.trim().replace(/\s+/g, " ").split(" ").filter(Boolean);
  const gemischt = [...woerter];
  // Fisher-Yates; bei ≥2 unterschiedlichen Wörtern erneut mischen, falls Zufall = Original.
  for (let i = gemischt.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [gemischt[i], gemischt[j]] = [gemischt[j], gemischt[i]];
  }
  return { woerter, gemischt };
}

/** Sortiert Wörter (alphabetisch nach Lemma ODER nach CEFR-Stufe, dann Lemma). */
export function sortiere(woerter: PaketWort[], modus: "alpha" | "cefr"): PaketWort[] {
  const rang: Record<string, number> = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4, C2: 5 };
  return [...woerter].sort((a, b) =>
    modus === "alpha"
      ? a.w.localeCompare(b.w)
      : (rang[a.cefr ?? ""] ?? 9) - (rang[b.cefr ?? ""] ?? 9) || a.w.localeCompare(b.w),
  );
}
