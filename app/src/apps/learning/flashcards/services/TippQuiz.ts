/* ============================================================
 * ⌨️ Tipp-Antwort-Quiz — Antwort TIPPEN statt nur aufdecken.
 * Reine Ableitung über den vorhandenen Karten (kein neuer Speicher,
 * keine SR-Mutation): ein zusätzlicher Selbsttest-Modus.
 * Tolerante Bewertung baut auf der EINEN Text-Quelle (utils/text:
 * editDistance/normAntwort) — gleiche Toleranz-Staffel wie das
 * Sprachpakete-Tipp-Training, hier bewusst modul-lokal gehalten.
 * ============================================================ */
import type { Flashcard } from "../../../../database/schema";
import { editDistance, normAntwort } from "../../../../utils/text";

const CLOZE_RE = /\{\{([^}]+)\}\}/g;

export interface TippKarte {
  karte: Flashcard;
  /** Anzeige-Frage (bei Cloze die Vorderseite mit Lücke — UI verdeckt sie). */
  frage: string;
  /** Erwartete getippte Lösung (Cloze-Wort(e) bzw. Rückseite). */
  loesung: string;
  /** true, wenn die Lösung aus einer `{{…}}`-Cloze-Lücke stammt. */
  cloze: boolean;
}

/** Leitet Frage + erwartete Tipp-Lösung aus einer Karte ab.
 * Cloze `{{…}}` in der Vorderseite → das/die Lückenwort(e) sind die Lösung;
 * sonst ist die Rückseite die Lösung. */
export function tippAntwort(k: Flashcard): { frage: string; loesung: string; cloze: boolean } {
  const treffer = [...k.front.matchAll(CLOZE_RE)].map((m) => m[1].trim()).filter(Boolean);
  if (treffer.length) return { frage: k.front, loesung: treffer.join(" "), cloze: true };
  return { frage: k.front, loesung: k.back, cloze: false };
}

/** Eignet sich die Karte zum Tippen? Lösung nicht leer, einzeilig und kurz
 * genug (lange Fließtext-Rückseiten wären zum Tippen unfair). Cloze-Karten
 * sind meist geeignet, weil nur das kurze Lückenwort getippt wird. */
export function istTippGeeignet(k: Flashcard, maxLen = 48): boolean {
  const { loesung } = tippAntwort(k);
  const l = loesung.trim();
  if (!l || l.includes("\n")) return false;
  return l.length <= maxLen;
}

/** Wählt aus einem Kartensatz die tippbaren Karten (Session-Auswahl).
 * Reihenfolge bleibt deterministisch (Eingabe-Reihenfolge); optional gekappt.
 * Das Mischen überlässt die reine Funktion bewusst der UI. */
export function waehleTippKarten(
  karten: Flashcard[],
  opts: { maxLen?: number; limit?: number } = {},
): TippKarte[] {
  const { maxLen = 48, limit } = opts;
  const geeignet = karten
    .filter((k) => istTippGeeignet(k, maxLen))
    .map((k) => ({ karte: k, ...tippAntwort(k) }));
  return typeof limit === "number" ? geeignet.slice(0, Math.max(0, limit)) : geeignet;
}

export interface TippErgebnis {
  korrekt: boolean;
  /** Editier-Distanz zur Lösung (0 = wortgleich nach Normalisierung). */
  distanz: number;
  /** Knapp daneben — genau ein Tippfehler über der Toleranz (freundliches Feedback). */
  fastRichtig: boolean;
}

/** Tolerante Bewertung einer getippten Antwort (reine Funktion).
 * Normalisiert beide Seiten, misst die Editier-Distanz und erlaubt kleine
 * Tippfehler je nach Wortlänge (≤4 Zeichen: 0, ≤8: 1, sonst: 2). */
export function bewerteTipp(eingabe: string, loesung: string): TippErgebnis {
  const a = normAntwort(eingabe);
  const b = normAntwort(loesung);
  if (!a) return { korrekt: false, distanz: b.length, fastRichtig: false };
  const distanz = editDistance(a, b);
  const toleranz = b.length <= 4 ? 0 : b.length <= 8 ? 1 : 2;
  const korrekt = distanz <= toleranz;
  return { korrekt, distanz, fastRichtig: !korrekt && distanz <= toleranz + 1 };
}

/** Fasst die Ergebnisse einer Tipp-Session zusammen (Quote in Prozent, gerundet). */
export function fasseTippSession(ergebnisse: { korrekt: boolean }[]): {
  gesamt: number;
  richtig: number;
  quote: number;
} {
  const gesamt = ergebnisse.length;
  const richtig = ergebnisse.filter((e) => e.korrekt).length;
  return { gesamt, richtig, quote: gesamt ? Math.round((richtig / gesamt) * 100) : 0 };
}
