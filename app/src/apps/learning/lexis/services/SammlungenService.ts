/* 🗂 RED Lexis — Sammlungen.
 * Eigene Wortlisten quer zu `thema` (z. B. "Reisewortschatz", "Für die
 * Prüfung") — reines Tagging über `LexisWort.sammlungen`, keine eigene
 * Entität nötig (Muster: favorit/notiz als simple Wort-Mutatoren). */

import type { DB, LexisWort } from "../../../../database/schema";
import { lexSprache } from "./LexisService";

const norm = (s: string) => s.trim();

/** Distinkte Sammlungsnamen, absteigend nach Wortanzahl sortiert. */
export function alleSammlungen(woerter: LexisWort[]): string[] {
  const zaehler = new Map<string, number>();
  for (const w of woerter) {
    for (const s of w.sammlungen ?? []) {
      zaehler.set(s, (zaehler.get(s) ?? 0) + 1);
    }
  }
  return [...zaehler.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name]) => name);
}

export function woerterInSammlung(woerter: LexisWort[], name: string): LexisWort[] {
  return woerter.filter((w) => (w.sammlungen ?? []).includes(name));
}

export function wortZuSammlung(wortId: string, name: string, code?: string) {
  return (db: DB) => {
    const n = norm(name);
    if (!n) return;
    const w = lexSprache(db, code).woerter.find((x) => x.id === wortId);
    if (!w) return;
    if (!Array.isArray(w.sammlungen)) w.sammlungen = [];
    if (!w.sammlungen.includes(n)) w.sammlungen.push(n);
  };
}

export function wortAusSammlung(wortId: string, name: string, code?: string) {
  return (db: DB) => {
    const w = lexSprache(db, code).woerter.find((x) => x.id === wortId);
    if (!w?.sammlungen) return;
    w.sammlungen = w.sammlungen.filter((s) => s !== name);
  };
}
