/* 🧩 RED Lexis — Kollokationen & Satzmuster.
 * Reine Aggregation über vorhandene Wörter (`bsp`/`bspUebers`) — erfindet
 * keine neuen Sprachdaten, nutzt `wortLabor()` (LexisService) für
 * Synonyme/Antonyme statt sie zu duplizieren. */

import type { LexisWort } from "../../../../database/schema";

const norm = (s: string) => s.trim().toLowerCase();

/** Wörter mit echtem Beispielsatz (Grundlage jeder Kollokations-Ansicht). */
export function woerterMitBeispiel(woerter: LexisWort[]): LexisWort[] {
  return woerter.filter((w) => w.bsp && w.bsp.trim().length > 0);
}

/** Suche im Beispielsatz + dessen Übersetzung (nicht nur im Wort selbst). */
export function sucheInBeispielen(woerter: LexisWort[], q: string): LexisWort[] {
  const s = norm(q);
  if (!s) return woerterMitBeispiel(woerter);
  return woerterMitBeispiel(woerter).filter((w) =>
    norm(w.bsp).includes(s) || norm(w.bspUebers ?? "").includes(s) || norm(w.wort).includes(s));
}

/** Andere Wörter, deren Beispielsatz das Zielwort ENTHÄLT — natürliche
 * Kollokation aus den eigenen Sätzen des Nutzers (kein Rate-Modell). */
export function kollokationenZu(woerter: LexisWort[], wort: LexisWort, max = 8): LexisWort[] {
  const ziel = norm(wort.wort);
  if (!ziel) return [];
  return woerterMitBeispiel(woerter)
    .filter((w) => w.id !== wort.id && norm(w.bsp).includes(ziel))
    .slice(0, max);
}

/** Wort im Beispielsatz fett hervorheben (Text-Fragmente für JSX-Rendering). */
export function hebeWortHervor(satz: string, wort: string): { pre: string; treffer: string; post: string } | null {
  const i = satz.toLowerCase().indexOf(wort.toLowerCase());
  if (i < 0) return null;
  return { pre: satz.slice(0, i), treffer: satz.slice(i, i + wort.length), post: satz.slice(i + wort.length) };
}
