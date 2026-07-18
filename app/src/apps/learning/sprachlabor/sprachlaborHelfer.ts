/* 🎧 RED Sprachlabor — reine Übungs-/Auswertungs-Helfer.
 *
 * EINE Quelle für die deterministische Logik hinter Hörquiz & Satz-Trainer:
 * Wort-Mischung, Antwort-Optionen (Ablenker) und die tolerante Antwort-
 * Bewertung (Tippfehler nicht sofort als „falsch" abwerten). Baut auf den
 * vorhandenen Text-Helfern (editDistance/normAntwort) auf — kein Duplikat. */

import type { LexisWort } from "../../../database/schema";
import { editDistance, normAntwort } from "../../../utils/text";

/** Deterministische Pseudo-Mischung (kein Math.random → testbar/stabil). */
export function mische<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = (i * 13 + 5) % (i + 1);
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/**
 * Baut die Antwort-Optionen (Bedeutungen) fürs Hörquiz:
 * - immer inklusive der richtigen Bedeutung des Ziel-Worts,
 * - Ablenker bevorzugt aus DEMSELBEN Thema (schärfere Unterscheidung, mehr
 *   Lernwert), dann aus anderen Themen als Auffüllung,
 * - dedupliziert nach Bedeutung (verhindert doppelte Antwort-Buttons, wenn
 *   zwei Wörter dieselbe Übersetzung teilen),
 * - deterministisch gemischt.
 */
export function baueQuizOptionen(ziel: LexisWort, alle: LexisWort[], anzahl = 4): string[] {
  const zielKey = normAntwort(ziel.uebers);
  const gesehen = new Set<string>([zielKey]);
  const ablenker: string[] = [];
  const kandidaten = [
    ...alle.filter((w) => w.thema === ziel.thema && w.id !== ziel.id),
    ...alle.filter((w) => w.thema !== ziel.thema),
  ];
  for (const w of kandidaten) {
    const key = normAntwort(w.uebers);
    if (!key || gesehen.has(key)) continue;
    gesehen.add(key);
    ablenker.push(w.uebers);
    if (ablenker.length >= anzahl - 1) break;
  }
  return mische([ziel.uebers, ...ablenker]);
}

export type Antworturteil = "richtig" | "fast" | "falsch";

/**
 * Tolerante Bewertung einer getippten Antwort gegen das Ziel-Wort:
 * - „richtig" bei exaktem (normalisiertem) Treffer,
 * - „fast" bei einem knappen Tippfehler — bis 1 Editierschritt (Wörter ≤ 4
 *   Zeichen) bzw. 2 (längere), wobei mindestens ein Zeichen stimmen muss
 *   (d < Ziel-Länge), damit völlig andere Kurzwörter nicht „fast" heißen,
 * - sonst „falsch".
 */
export function bewerteAntwort(eingabe: string, ziel: string): Antworturteil {
  const e = normAntwort(eingabe);
  const z = normAntwort(ziel);
  if (!e || !z) return "falsch";
  if (e === z) return "richtig";
  const toleranz = z.length <= 4 ? 1 : 2;
  const d = editDistance(e, z);
  return d <= toleranz && d < z.length ? "fast" : "falsch";
}
