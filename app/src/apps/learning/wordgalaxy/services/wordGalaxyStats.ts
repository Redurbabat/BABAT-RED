/* ============================================================
 * 🌌 Word-Galaxy — reine Ableitungs-Helfer (getestet, ohne KI/Speicher)
 *
 * Bündelt die view-spezifische Statistik der Wort-Galaxie: Festigkeits-
 * Klassen (spiegeln die Sternfarben), Themen-Verteilung (spiegelt die
 * Spiralarme + „Sonstiges") und eine reine Themen-Auswahl für die
 * Filter-Chips. Reine Funktionen über LexisWort-artige Objekte — kein
 * DB-Zugriff, kein localStorage. Der Freitext-Filter der View nutzt
 * bewusst das bestehende `sucheWoerter` aus dem Lexis-Modul (Regel 6:
 * keine zweite Suche), diese Datei ergänzt nur das, was es noch nicht gibt.
 * ============================================================ */

/** Minimaler Wort-Ausschnitt, den die Galaxie-Helfer brauchen. */
export interface GalaxieWort {
  id: string;
  wort: string;
  uebers: string;
  thema: string;
  favorit: boolean;
  srsWdh?: number;
}

/** Festigkeits-Klasse — deckt sich mit der Sternfarbe in baueSterne():
 *  „neu" grau · „arbeit" hell · „gefestigt" grün (Favorit ist eine
 *  Überlagerung, keine Festigkeitsstufe). */
export type Festigkeit = "neu" | "arbeit" | "gefestigt";

/** Wiederholungszahl → Festigkeit (Schwellen wie in RedWordGalaxy). */
export function festigkeitVon(w: Pick<GalaxieWort, "srsWdh">): Festigkeit {
  const wdh = w.srsWdh ?? 0;
  if (wdh >= 3) return "gefestigt";
  if (wdh >= 1) return "arbeit";
  return "neu";
}

/** Thema-Beschriftung normalisieren: leer/Whitespace → „Sonstiges"
 *  (gleiche Sammel-Kategorie wie der Standard-Spiralarm der Galaxie). */
export function normThema(w: Pick<GalaxieWort, "thema">): string {
  return (w.thema || "").trim() || "Sonstiges";
}

export interface FestigkeitsVerteilung {
  gesamt: number;
  neu: number;
  arbeit: number;
  gefestigt: number;
  /** Favoriten (überschneidet sich bewusst mit den Stufen oben). */
  favoriten: number;
}

/** Zählt Wörter je Festigkeitsstufe + Favoriten (für die Legende). */
export function festigkeitsVerteilung(woerter: GalaxieWort[]): FestigkeitsVerteilung {
  const v: FestigkeitsVerteilung = { gesamt: woerter.length, neu: 0, arbeit: 0, gefestigt: 0, favoriten: 0 };
  for (const w of woerter) {
    v[festigkeitVon(w)]++;
    if (w.favorit) v.favoriten++;
  }
  return v;
}

/** Anteil gefestigter Wörter in Prozent (gerundet, 0 bei leerer Liste). */
export function festigkeitProzent(woerter: GalaxieWort[]): number {
  if (woerter.length === 0) return 0;
  const g = woerter.filter((w) => festigkeitVon(w) === "gefestigt").length;
  return Math.round((g / woerter.length) * 100);
}

export interface ThemaZeile {
  thema: string;
  anzahl: number;
  /** Wie viele davon bereits gefestigt (srsWdh ≥ 3). */
  gefestigt: number;
}

/** Themen-Verteilung, absteigend nach Anzahl, bei Gleichstand alphabetisch.
 *  Basis für die Filter-Chips + deren „x gefestigt"-Anzeige. */
export function themenVerteilung(woerter: GalaxieWort[]): ThemaZeile[] {
  const map = new Map<string, ThemaZeile>();
  for (const w of woerter) {
    const t = normThema(w);
    let z = map.get(t);
    if (!z) { z = { thema: t, anzahl: 0, gefestigt: 0 }; map.set(t, z); }
    z.anzahl++;
    if (festigkeitVon(w) === "gefestigt") z.gefestigt++;
  }
  return [...map.values()].sort(
    (a, b) => b.anzahl - a.anzahl || a.thema.localeCompare(b.thema, "de"),
  );
}

/** Filtert auf ein normalisiertes Thema. `null`/leer = alle Wörter.
 *  (Der Freitext-Filter läuft separat über sucheWoerter — kein Duplikat.) */
export function filterNachThema<T extends Pick<GalaxieWort, "thema">>(
  woerter: T[],
  thema: string | null | undefined,
): T[] {
  if (!thema) return woerter;
  return woerter.filter((w) => normThema(w) === thema);
}
