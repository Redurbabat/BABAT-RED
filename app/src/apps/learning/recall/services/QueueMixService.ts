import type { Flashcard } from "../../../../database/schema";
import { effektiveStabilitaet } from "./FsrsService";

/* ============================================================
 * 500er #83 — „Schwierigkeits-Mix" für die Recall-Queue.
 *
 * REINE Auswahl-Reihenfolge über die vorhandene Fällig-Liste — der
 * FSRS-/SM-2-Kern und jede Bewertung bleiben UNANGETASTET. Statt streng
 * nach Fälligkeit vorzugehen, webt der Mix schwache und zufällige Karten
 * nach vorne: ≈ 70 % fällig · 20 % schwach · 10 % Zufall.
 *
 * „Schwach" = niedrigste effektive Stabilität unter GEÜBTEN Karten
 * (vorhandene Felder fsrsS/srsIntervall via effektiveStabilitaet). Noch
 * nie geübte Karten gelten nicht als „schwach", sondern als neu.
 *
 * Das Ergebnis ist eine echte Permutation der Eingabe (gleiche Menge,
 * gleiche Länge) — deterministisch für ein festes seed, damit die
 * Reihenfolge über Re-Renders stabil bleibt.
 * ============================================================ */

/** Stabiler kleiner Hash (gespiegelt aus RedRecall) für die Zufalls-Sicht. */
function hashId(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}

function istGeuebt(k: Flashcard): boolean {
  return (k.fsrsWdh ?? 0) > 0 || (k.srsWdh ?? 0) > 0;
}

/* 70 / 20 / 10 als festes 10er-Muster: 7× fällig, 2× schwach, 1× Zufall. */
const MUSTER: ("f" | "s" | "z")[] = ["f", "f", "s", "f", "f", "z", "f", "s", "f", "f"];

/**
 * Mischt die (bereits gefilterte) Fällig-Liste zu einem Schwierigkeits-Mix.
 * Bei sehr kurzen Listen unverändert zurück (kein sinnvoller Mix möglich).
 */
export function mischeSchwierigkeit(faellig: Flashcard[], seed: number): Flashcard[] {
  if (faellig.length <= 2) return [...faellig];

  // Drei Sichten auf DIESELBE Menge, je in ihrer eigenen Priorität.
  const faelligView = faellig; // natürliche Fälligkeits-Reihenfolge
  const schwachView = [...faellig].sort((a, b) => {
    // Geübte zuerst (nach Stabilität aufsteigend), neue Karten ans Ende.
    const ga = istGeuebt(a), gb = istGeuebt(b);
    if (ga !== gb) return ga ? -1 : 1;
    return effektiveStabilitaet(a) - effektiveStabilitaet(b);
  });
  const zufallView = [...faellig].sort((a, b) => hashId(a.id + seed) - hashId(b.id + seed));

  const listen = { f: faelligView, s: schwachView, z: zufallView };
  const ptr = { f: 0, s: 0, z: 0 };
  const gesehen = new Set<string>();

  const naechste = (key: "f" | "s" | "z"): Flashcard | undefined => {
    const list = listen[key];
    while (ptr[key] < list.length) {
      const k = list[ptr[key]++];
      if (!gesehen.has(k.id)) return k;
    }
    return undefined;
  };

  const ergebnis: Flashcard[] = [];
  let i = 0;
  while (ergebnis.length < faellig.length) {
    const wunsch = MUSTER[i % MUSTER.length];
    // gewünschter Eimer, sonst der Reihe nach auffüllen (nie Duplikate/Verlust)
    const k = naechste(wunsch) ?? naechste("f") ?? naechste("s") ?? naechste("z");
    if (!k) break;
    gesehen.add(k.id);
    ergebnis.push(k);
    i++;
  }
  return ergebnis;
}
