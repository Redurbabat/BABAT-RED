import type { ArenaLauf } from "./ArenaVerlauf";

/* ============================================================
 * 📊 Arena-Auswertung — REINE Ableitungen aus dem Arena-Verlauf
 * (VOLT-Arena-Ausbau). Kein neuer Speicher, kein Schema-Feld: alles
 * wird aus den ohnehin gemerkten `ArenaLauf[]` (siehe ArenaVerlauf.ts)
 * berechnet. So bekommt das Menü eine Modus-Bilanz (Bestwert +
 * Trefferquote je Spiel) ohne Doppelspeicherung. Voll getestet.
 * ============================================================ */

export type ArenaModus = ArenaLauf["modus"]; // "runner" | "boss" | "blitz" | "reaktion"

export interface ModusStat {
  modus: ArenaModus;
  laeufe: number;
  bestPunkte: number;
  richtig: number;
  falsch: number;
  /** Trefferquote 0–100 gerundet; null, wenn im Modus keine Fragen beantwortet wurden. */
  quote: number | null;
}

export interface ArenaGesamt {
  laeufe: number;
  richtig: number;
  falsch: number;
  quote: number | null;
  bestPunkte: number;
}

/** Trefferquote in Prozent (gerundet) oder null, wenn nichts beantwortet wurde. */
function quoteAus(richtig: number, falsch: number): number | null {
  const gesamt = richtig + falsch;
  return gesamt > 0 ? Math.round((richtig / gesamt) * 100) : null;
}

/**
 * Bilanz je Spielmodus: ein Eintrag pro Modus, der im Verlauf vorkommt.
 * Sortiert nach Anzahl Läufe (absteigend), bei Gleichstand nach Bestwert.
 * Reihenfolge bei völligem Gleichstand = Reihenfolge des ersten Auftretens
 * (stabile Sortierung).
 */
export function arenaProModus(laeufe: ArenaLauf[]): ModusStat[] {
  const map = new Map<ArenaModus, { laeufe: number; bestPunkte: number; richtig: number; falsch: number }>();
  for (const l of laeufe) {
    const e = map.get(l.modus);
    if (e) {
      e.laeufe += 1;
      e.bestPunkte = Math.max(e.bestPunkte, l.punkte);
      e.richtig += l.richtig;
      e.falsch += l.falsch;
    } else {
      map.set(l.modus, { laeufe: 1, bestPunkte: l.punkte, richtig: l.richtig, falsch: l.falsch });
    }
  }
  const liste: ModusStat[] = [...map.entries()].map(([modus, e]) => ({
    modus,
    laeufe: e.laeufe,
    bestPunkte: e.bestPunkte,
    richtig: e.richtig,
    falsch: e.falsch,
    quote: quoteAus(e.richtig, e.falsch),
  }));
  return liste.sort((a, b) => b.laeufe - a.laeufe || b.bestPunkte - a.bestPunkte);
}

/** Der punktbeste Lauf (bei Gleichstand der jüngste = erste im Verlauf). null, wenn leer. */
export function besterLauf(laeufe: ArenaLauf[]): ArenaLauf | null {
  let best: ArenaLauf | null = null;
  for (const l of laeufe) {
    if (best === null || l.punkte > best.punkte) best = l;
  }
  return best;
}

/**
 * Meistgespielter Modus. Bei Gleichstand der Läufe zählt die höhere
 * Gesamtpunktzahl; bleibt es gleich, gewinnt das erste Auftreten. null, wenn leer.
 */
export function lieblingsModus(laeufe: ArenaLauf[]): ArenaModus | null {
  const map = new Map<ArenaModus, { n: number; p: number; order: number }>();
  laeufe.forEach((l, idx) => {
    const e = map.get(l.modus);
    if (e) { e.n += 1; e.p += l.punkte; }
    else map.set(l.modus, { n: 1, p: l.punkte, order: idx });
  });
  let beste: ArenaModus | null = null;
  let besteWert: { n: number; p: number; order: number } | null = null;
  for (const [modus, w] of map) {
    if (
      besteWert === null ||
      w.n > besteWert.n ||
      (w.n === besteWert.n && w.p > besteWert.p) ||
      (w.n === besteWert.n && w.p === besteWert.p && w.order < besteWert.order)
    ) {
      beste = modus;
      besteWert = w;
    }
  }
  return beste;
}

/** Gesamt-Bilanz über alle Läufe (Läufe, richtig/falsch, Quote, Bestwert). */
export function arenaGesamt(laeufe: ArenaLauf[]): ArenaGesamt {
  let richtig = 0, falsch = 0, bestPunkte = 0;
  for (const l of laeufe) {
    richtig += l.richtig;
    falsch += l.falsch;
    if (l.punkte > bestPunkte) bestPunkte = l.punkte;
  }
  return { laeufe: laeufe.length, richtig, falsch, quote: quoteAus(richtig, falsch), bestPunkte };
}
