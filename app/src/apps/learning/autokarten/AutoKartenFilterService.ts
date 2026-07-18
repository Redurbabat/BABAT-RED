import type { NotizKarten } from "./AutoKartenService";

/* ============================================================
 * 🔎 Verfeinerung & Ansicht der Auto-Karten-Vorschläge.
 * REINE Ableitung über die Ausgabe von autoKarten(db) — kein
 * Speicher, keine Mutation, dupliziert autoKarten NICHT.
 *  - filterNotizKarten: Volltextsuche + Mindestlänge der Antwort
 *  - autoKartenUebersicht: kleine Kennzahlen fürs Hero-Panel
 *  - doppelteFronts: Kollisionen ÜBER Notizen hinweg (autoKarten
 *    dedupliziert nur innerhalb einer Notiz + gegen bestehende Karten)
 * ============================================================ */

export interface KartenFilter {
  /** Volltext über Frage, Antwort und Notiz-Titel (case-insensitiv). */
  suche?: string;
  /** Mindestlänge der Rückseite in Zeichen (kurze Antworten ausblenden). */
  minLaenge?: number;
}

/** Verfeinert die Gruppen: blendet zu kurze Antworten aus und filtert per
 * Volltext. Passt der Notiz-Titel auf die Suche, bleiben alle Karten der
 * Notiz sichtbar (nur die Mindestlänge greift weiter). Gruppen ohne
 * verbleibende Karten fallen weg. Gibt neue Objekte zurück (keine Mutation). */
export function filterNotizKarten(gruppen: NotizKarten[], filter: KartenFilter = {}): NotizKarten[] {
  const suche = (filter.suche ?? "").trim().toLowerCase();
  const minLaenge = Math.max(0, filter.minLaenge ?? 0);
  const out: NotizKarten[] = [];
  for (const g of gruppen) {
    const titelTreffer = suche.length > 0 && g.notizTitel.toLowerCase().includes(suche);
    const karten = g.karten.filter((k) => {
      if (k.back.trim().length < minLaenge) return false;
      if (suche && !titelTreffer && !`${k.front} ${k.back}`.toLowerCase().includes(suche)) return false;
      return true;
    });
    if (karten.length) out.push({ ...g, karten });
  }
  return out;
}

export interface KartenUebersicht {
  /** Anzahl Quell-Notizen mit Kartenvorschlägen. */
  notizen: number;
  /** Gesamtzahl vorgeschlagener Karten. */
  karten: number;
  /** Ø Länge der Rückseiten in Zeichen (gerundet, 0 wenn leer). */
  oAntwortLaenge: number;
  /** Titel der Notiz mit den meisten Karten ("" wenn keine). */
  ergiebigste: string;
}

/** Kleine Kennzahlen über die Vorschläge — reine Aggregation. */
export function autoKartenUebersicht(gruppen: NotizKarten[]): KartenUebersicht {
  const karten = gruppen.reduce((s, g) => s + g.karten.length, 0);
  const laengen = gruppen.flatMap((g) => g.karten.map((k) => k.back.trim().length));
  const oAntwortLaenge = laengen.length
    ? Math.round(laengen.reduce((s, l) => s + l, 0) / laengen.length)
    : 0;
  let ergiebigste = "";
  let max = 0;
  for (const g of gruppen) {
    if (g.karten.length > max) {
      max = g.karten.length;
      ergiebigste = g.notizTitel;
    }
  }
  return { notizen: gruppen.length, karten, oAntwortLaenge, ergiebigste };
}

/** Fronts (klein geschrieben, sortiert), die in mehr als EINER Notiz-Gruppe
 * vorkommen. Pro Gruppe zählt eine Front nur einmal, damit gruppen-interne
 * Wiederholungen keine Scheinkollision erzeugen. Nutzen: der Nutzer sieht,
 * dass zwei Notizen dieselbe Frage vorschlagen (bei gleicher Antwort legt
 * addKartenAusVorschlaegen sie ohnehin nur einmal an). */
export function doppelteFronts(gruppen: NotizKarten[]): string[] {
  const zaehler = new Map<string, number>();
  for (const g of gruppen) {
    const inGruppe = new Set<string>();
    for (const k of g.karten) {
      const key = k.front.trim().toLowerCase();
      if (!key || inGruppe.has(key)) continue;
      inGruppe.add(key);
      zaehler.set(key, (zaehler.get(key) || 0) + 1);
    }
  }
  return [...zaehler.entries()].filter(([, n]) => n > 1).map(([k]) => k).sort();
}
