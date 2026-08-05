import type { DB, Flashcard, LernplanEintrag, PruefungEintrag, QuizErgebnis } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { emit } from "../../../../core/kernel";
import { iso } from "../../../../utils/date";
import { ros } from "../../../brain/wissen/services/WissenService";
import { ollamaEinzelAnfrage } from "../../../ai/agenten/services/OllamaService";
import { zaehleKartenLernung } from "./LernAktivitaetService";

/* ============================================================
 * RED OS — Lernen: der Weg zur Note 6.
 * SM-2-Wiederholung auf den BESTEHENDEN Lernkarten (additive Felder),
 * Lernplan pro Fach, Quiz aus eigenen Karten, Prüfungs-Countdown.
 * ============================================================ */

/* ===== SM-2 (vereinfacht, 4 Stufen wie Anki) ===== */
export type SrsBewertung = 0 | 1 | 2 | 3; // Nochmal | Schwer | Gut | Einfach

export function srsFaelligeKarten(karten: Flashcard[], heute = iso(new Date())): Flashcard[] {
  return karten.filter((k) => !k.srsFaellig || k.srsFaellig <= heute);
}

/** Wendet SM-2 an und liefert die aktualisierten Felder. */
export function sm2(karte: Flashcard, bewertung: SrsBewertung, heute = new Date()): Pick<Flashcard, "srsFaellig" | "srsIntervall" | "srsEf" | "srsWdh"> {
  let ef = karte.srsEf ?? 2.5;
  let wdh = karte.srsWdh ?? 0;
  let intervall = karte.srsIntervall ?? 0;

  if (bewertung === 0) {
    wdh = 0;
    intervall = 0; // heute nochmal
  } else {
    const q = bewertung + 2; // 1→3(Schwer), 2→4(Gut), 3→5(Einfach)
    ef = Math.max(1.3, ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
    wdh += 1;
    if (wdh === 1) intervall = 1;
    else if (wdh === 2) intervall = bewertung === 3 ? 4 : 3;
    else intervall = Math.round(Math.max(1, intervall) * ef * (bewertung === 1 ? 0.7 : 1));
    intervall = Math.min(intervall, 365);
  }
  const f = new Date(heute);
  f.setDate(f.getDate() + intervall);
  return { srsFaellig: iso(f), srsIntervall: intervall, srsEf: Math.round(ef * 100) / 100, srsWdh: wdh };
}

export function bewerteKarte(id: string, bewertung: SrsBewertung) {
  return (db: DB) => {
    db.flashcards = (db.flashcards || []).map((k) => (k.id === id ? { ...k, ...sm2(k, bewertung) } : k));
    zaehleKartenLernung(db);
    emit("karte.gelernt", `Bewertung ${bewertung}`);
  };
}

/* ===== Lernplan ===== */
export const WOCHENTAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

export function addLernplan(fachId: string, thema: string, wochentag: number, minuten: number) {
  return (db: DB) => {
    const e: LernplanEintrag = { id: uid(), fachId, thema, wochentag, minuten };
    ros(db).lernplan = [...ros(db).lernplan, e];
  };
}

export function delLernplan(id: string) {
  return (db: DB) => {
    ros(db).lernplan = ros(db).lernplan.filter((e) => e.id !== id);
  };
}

/** KI-Ziel-Lernplan (#1): aus einem freien Ziel einen Wochenplan generieren.
 * Reine Ableitung über den KI-Choke-Point; gibt Roh-Einträge zurück (der Aufrufer
 * legt sie via addLernplan an). Robuste JSON-Extraktion, klare Fehler. */
export interface ZielPlanEintrag { thema: string; wochentag: number; minuten: number; }
export async function kiZielPlan(db: DB, ziel: string): Promise<ZielPlanEintrag[]> {
  if (ziel.trim().length < 4) throw new Error("Bitte ein konkretes Ziel angeben, z. B. in 4 Wochen fit für die Mathe-Prüfung.");
  const system = [
    "Du bist ein Lerncoach. Erstelle aus dem Ziel einen konkreten, verteilten Wochen-Lernplan.",
    'Antworte AUSSCHLIESSLICH mit einem JSON-Array, jedes Element {"thema":"...","wochentag":0,"minuten":30}.',
    "wochentag: 1=Mo, 2=Di, 3=Mi, 4=Do, 5=Fr, 6=Sa, 0=So. minuten zwischen 15 und 90.",
    "4–8 Einträge, sinnvoll über die Woche verteilt. Deutsch. Kein Text ausser dem JSON-Array.",
  ].join("\n");
  const antwort = await ollamaEinzelAnfrage(db, system, `Ziel: ${ziel.slice(0, 400)}`);
  const start = antwort.indexOf("[");
  const ende = antwort.lastIndexOf("]");
  if (start < 0 || ende <= start) throw new Error("Die KI hat keinen verwertbaren Plan geliefert. Ist ein KI-Anbieter eingerichtet (RED AI)?");
  let roh: unknown;
  try { roh = JSON.parse(antwort.slice(start, ende + 1)); } catch { throw new Error("Der KI-Plan war kein gültiges JSON. Versuch es nochmal."); }
  if (!Array.isArray(roh)) throw new Error("Der KI-Plan hatte das falsche Format.");
  const plan = roh
    .map((e) => e as Record<string, unknown>)
    .filter((e) => typeof e.thema === "string" && (e.thema as string).trim())
    .map((e) => ({
      thema: String(e.thema).slice(0, 80),
      wochentag: Math.max(0, Math.min(6, Math.round(Number(e.wochentag) || 0))),
      minuten: Math.max(15, Math.min(90, Math.round(Number(e.minuten) || 30))),
    }))
    .slice(0, 10);
  if (!plan.length) throw new Error("Der KI-Plan enthielt keine gültigen Einträge.");
  return plan;
}

export function lernplanHeute(plan: LernplanEintrag[], d = new Date()): LernplanEintrag[] {
  return plan.filter((e) => e.wochentag === d.getDay());
}

/* ===== Quiz aus eigenen Karten ===== */
export interface QuizFrage {
  karteId: string;
  frage: string;
  optionen: string[]; // enthält die richtige Antwort
  richtig: number; // Index in optionen
}

function mischen<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ===== Adaptive Schwierigkeit (#3) =====
 * niveau 1 = leicht (1 Distraktor / 2 Optionen), 2 = mittel (3 / 4), 3 = schwer
 * (5 / 6, mit „ähnlichen" Distraktoren = näher an der Länge der richtigen Antwort,
 * also schwerer zu unterscheiden). Deterministisch, kein Netz. */
export type QuizNiveau = 1 | 2 | 3;
export const NIVEAU_LABEL: Record<QuizNiveau, string> = { 1: "leicht", 2: "mittel", 3: "schwer" };

function distraktorAnzahl(niveau: QuizNiveau): number {
  return niveau <= 1 ? 1 : niveau >= 3 ? 5 : 3;
}

/** Baut EINE Quiz-Frage aus einem Karten-Pool auf dem gewünschten Niveau. */
export function baueFrage(pool: Flashcard[], niveau: QuizNiveau = 2): QuizFrage | null {
  const gueltig = pool.filter((k) => k.front.trim() && k.back.trim());
  if (gueltig.length < 2) return null;
  const k = gueltig[Math.floor(Math.random() * gueltig.length)];
  const anzahl = Math.min(distraktorAnzahl(niveau), gueltig.length - 1);
  let kandidaten = gueltig.filter((x) => x.id !== k.id && x.back !== k.back);
  if (niveau >= 3) {
    // schwer: bevorzuge Distraktoren mit ähnlicher Länge (schwerer zu erkennen)
    kandidaten = [...kandidaten].sort((a, b) => Math.abs(a.back.length - k.back.length) - Math.abs(b.back.length - k.back.length));
  } else {
    kandidaten = mischen(kandidaten);
  }
  const falsche = kandidaten.slice(0, anzahl).map((x) => x.back);
  const optionen = mischen([k.back, ...falsche]);
  return { karteId: k.id, frage: k.front, optionen, richtig: optionen.indexOf(k.back) };
}

/** Passt das Niveau nach einer Antwort an: 2× richtig in Folge → schwerer, Fehler → leichter. */
export function passeNiveauAn(niveau: QuizNiveau, warRichtig: boolean, serie: number): { niveau: QuizNiveau; serie: number } {
  if (warRichtig) {
    const neueSerie = serie + 1;
    if (neueSerie >= 2 && niveau < 3) return { niveau: (niveau + 1) as QuizNiveau, serie: 0 };
    return { niveau, serie: neueSerie };
  }
  if (niveau > 1) return { niveau: (niveau - 1) as QuizNiveau, serie: 0 };
  return { niveau, serie: 0 };
}

/** Multiple-Choice-Quiz: Frage = Vorderseite, Optionen = echte Rückseite + fremde (Niveau-abhängig). */
export function baueQuiz(karten: Flashcard[], fachId: string | null, anzahl = 10, niveau: QuizNiveau = 2): QuizFrage[] {
  const pool = karten.filter((k) => (!fachId || k.fachId === fachId) && k.front.trim() && k.back.trim());
  if (pool.length < 2) return [];
  const anz = distraktorAnzahl(niveau);
  const fragen = mischen(pool).slice(0, anzahl);
  return fragen.map((k) => {
    const falsche = mischen(pool.filter((x) => x.id !== k.id && x.back !== k.back)).slice(0, anz).map((x) => x.back);
    const optionen = mischen([k.back, ...falsche]);
    return { karteId: k.id, frage: k.front, optionen, richtig: optionen.indexOf(k.back) };
  });
}

/* ===== Quiz aus Wissens-Notizen =====
 * Regelbasiert: Zeilen der Form „- Begriff: Erklärung" (auch **fett**)
 * in Nicht-Vorlagen/Nicht-Archiv-Notizen werden zu Frage/Antwort-Paaren. */
export interface NotizPaar {
  frage: string;
  antwort: string;
  notizTitel: string;
}

export function notizPaare(notizen: { titel: string; inhalt: string; vorlage: boolean; ordner: string }[]): NotizPaar[] {
  const out: NotizPaar[] = [];
  for (const n of notizen) {
    if (n.vorlage || n.ordner === "archive") continue;
    for (const m of n.inhalt.matchAll(/^\s*[-*] (?:\*\*)?([^:*\n]{2,60}?)(?:\*\*)?:\s+(.{3,200})$/gm)) {
      const begriff = m[1].trim();
      const erkl = m[2].trim();
      if (begriff && erkl && !/^\[.\]/.test(begriff)) {
        out.push({ frage: begriff, antwort: erkl, notizTitel: n.titel });
      }
    }
  }
  return out;
}

export function baueNotizQuiz(paare: NotizPaar[], anzahl = 10): QuizFrage[] {
  if (paare.length < 2) return [];
  const fragen = mischen(paare).slice(0, anzahl);
  return fragen.map((p) => {
    const falsche = mischen(paare.filter((x) => x.antwort !== p.antwort)).slice(0, 3).map((x) => x.antwort);
    const optionen = mischen([p.antwort, ...falsche]);
    return { karteId: "", frage: `${p.frage}? (${p.notizTitel})`, optionen, richtig: optionen.indexOf(p.antwort) };
  });
}

export function speichereQuizErgebnis(fachId: string, richtig: number, gesamt: number) {
  return (db: DB) => {
    const e: QuizErgebnis = { id: uid(), fachId, datum: iso(new Date()), richtig, gesamt };
    ros(db).quizVerlauf = [e, ...ros(db).quizVerlauf].slice(0, 100);
    emit("lernen.session.fertig", `${richtig}/${gesamt} richtig`);
  };
}

/* ===== Prüfungsvorbereitung ===== */
export interface PruefungMitVorbereitung extends PruefungEintrag {
  fachName: string;
  inTagen: number;
  kartenImFach: number;
  faelligImFach: number;
}

export function anstehendePruefungen(db: DB, heute = iso(new Date())): PruefungMitVorbereitung[] {
  const fachName = (id: string) => (db.faecher || []).find((f) => f.id === id)?.name || "—";
  const karten = db.flashcards || [];
  return (db.pruefungen || [])
    .filter((p) => p.date >= heute)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((p) => ({
      ...p,
      fachName: fachName(p.fachId),
      inTagen: Math.round((new Date(p.date).getTime() - new Date(heute).getTime()) / 86400000),
      kartenImFach: karten.filter((k) => k.fachId === p.fachId).length,
      faelligImFach: srsFaelligeKarten(karten.filter((k) => k.fachId === p.fachId), heute).length,
    }));
}

/* ===== Note-6-Ziel & Statistik ===== */
export interface FachFortschritt {
  fachId: string;
  name: string;
  schnitt: number; // 0 = keine Noten
  luecke: number; // 6 - schnitt
}

export function noteSechsFortschritt(db: DB): FachFortschritt[] {
  return (db.faecher || []).map((f) => {
    let sw = 0, w = 0;
    // Welle L3: dispensierte Noten zählen nicht (gleiche Semantik wie fachSchnitt —
    // Vanilla seedet dispensiert sogar mit wert null, das ergab Phantom-Nullnoten).
    f.noten.forEach((n) => { if (n.dispensiert) return; const g = n.gewichtung || 1; sw += n.wert * g; w += g; });
    const schnitt = w ? Math.round((sw / w) * 100) / 100 : 0;
    return { fachId: f.id, name: f.name, schnitt, luecke: schnitt ? Math.max(0, Math.round((6 - schnitt) * 100) / 100) : 6 };
  }).sort((a, b) => a.schnitt - b.schnitt);
}

export interface LernStatistik {
  kartenGesamt: number;
  kartenGelernt: number; // mind. 1 Wiederholung
  heuteFaellig: number;
  quizSchnitt: number; // Prozent über letzte 10 Quiz
}

export function lernStatistik(db: DB): LernStatistik {
  const karten = db.flashcards || [];
  const quiz = (db.redOs?.quizVerlauf || []).slice(0, 10);
  const quizSchnitt = quiz.length
    ? Math.round((quiz.reduce((s, q) => s + q.richtig / Math.max(1, q.gesamt), 0) / quiz.length) * 100)
    : 0;
  return {
    kartenGesamt: karten.length,
    kartenGelernt: karten.filter((k) => (k.srsWdh ?? 0) > 0).length,
    heuteFaellig: srsFaelligeKarten(karten).length,
    quizSchnitt,
  };
}
