import type { CoachPruefung } from "./PruefungsCoachService";

/* ============================================================
 * 🧑‍🏫 Prüfungs-Coach — abgeleitete Kennzahlen (rein & lokal).
 * Alles wird AUS `coachPruefungen(...)` abgeleitet — KEIN neuer
 * Speicher, kein Schema. Macht bereits berechnete, aber bisher
 * ungenutzte Felder (proTag, kartenFaellig) im UI sichtbar.
 * ============================================================ */

export interface TagesLast {
  /** Summe der proTag über alle NOCH künftigen Prüfungen (inTagen ≥ 1). */
  proTag: number;
  /** Anzahl Prüfungen, die zur Tageslast beitragen. */
  aktivePruefungen: number;
  stufe: "leicht" | "spuerbar" | "hoch";
  hinweis: string;
}

/** Wie viele Karten müssen — über alle laufenden Vorbereitungen zusammen —
 * heute wiederholt werden? Prüfungen am selben Tag (inTagen 0) tragen keine
 * verteilte Tageslast, deshalb `inTagen ≥ 1`. */
export function coachTagesLast(pruefungen: CoachPruefung[]): TagesLast {
  const aktiv = pruefungen.filter((p) => p.inTagen >= 1 && p.proTag > 0);
  const proTag = aktiv.reduce((sum, p) => sum + p.proTag, 0);
  const stufe: TagesLast["stufe"] = proTag <= 15 ? "leicht" : proTag <= 35 ? "spuerbar" : "hoch";
  const hinweis =
    aktiv.length === 0
      ? "Aktuell keine feste Kartenlast — nutze die ruhige Phase für neuen Stoff."
      : stufe === "leicht"
        ? "Entspannte Tageslast — gut machbar."
        : stufe === "spuerbar"
          ? "Spürbare Tageslast — plan dir feste Lernblöcke ein."
          : "Hohe Tageslast — verteile früh, sonst staut es sich.";
  return { proTag, aktivePruefungen: aktiv.length, stufe, hinweis };
}

export interface LastBalken {
  id: string;
  fachName: string;
  titel: string;
  proTag: number;
  /** proTag relativ zum stärksten Fach (0..1) — für vergleichbare Balken. */
  anteil: number;
  dringlichkeit: CoachPruefung["dringlichkeit"];
}

/** Rangiert die Prüfungen nach täglicher Kartenlast (größte zuerst) und
 * normalisiert auf das Maximum, damit die UI vergleichbare Balken zeichnet.
 * Prüfungen ohne Karten (proTag 0) fallen raus. */
export function coachProTagBalken(pruefungen: CoachPruefung[]): LastBalken[] {
  const relevant = pruefungen.filter((p) => p.proTag > 0);
  const max = relevant.reduce((m, p) => Math.max(m, p.proTag), 0);
  return relevant
    .slice()
    .sort((a, b) => b.proTag - a.proTag)
    .map((p) => ({
      id: p.id,
      fachName: p.fachName,
      titel: p.titel,
      proTag: p.proTag,
      anteil: max > 0 ? p.proTag / max : 0,
      dringlichkeit: p.dringlichkeit,
    }));
}

export interface Bereitschaft {
  /** Karten, die NICHT fällig sind = bereits wiederholt & vorausgeplant. */
  gelernt: number;
  /** fällige Karten (noch zu tun). */
  offen: number;
  gesamt: number;
  /** Anteil vorausgeplanter Karten in Prozent (0..100). */
  prozent: number;
  label: string;
}

/** Vorbereitungsgrad je Prüfung: Anteil der Karten, die aktuell nicht fällig
 * sind (also schon wiederholt und in die Zukunft geplant wurden). Leitet den
 * bislang im UI ungenutzten Wert `kartenFaellig` ab. */
export function coachBereitschaft(p: CoachPruefung): Bereitschaft {
  const gesamt = p.kartenGesamt;
  const offen = Math.max(0, Math.min(p.kartenFaellig, gesamt));
  const gelernt = gesamt - offen;
  const prozent = gesamt > 0 ? Math.round((gelernt / gesamt) * 100) : 0;
  const label =
    gesamt === 0
      ? "Noch keine Karten"
      : prozent >= 100
        ? "Startklar"
        : prozent >= 60
          ? "Gut im Plan"
          : prozent >= 25
            ? "In Arbeit"
            : "Am Anfang";
  return { gelernt, offen, gesamt, prozent, label };
}

export interface AmpelStufe {
  key: "rot" | "gelb" | "gruen";
  titel: string;
  bereich: string;
  text: string;
}

/** Legende der Dringlichkeitsampel — Schwellen exakt wie in coachPruefungen:
 * inTagen ≤ 2 rot, ≤ 6 gelb, sonst grün. Farb-agnostisch (die View reicht ihre
 * eigenen Farben bei), damit hier keine zweite Farbquelle entsteht. */
export function coachAmpelLegende(): AmpelStufe[] {
  return [
    { key: "rot", titel: "Dringend", bereich: "0-2 Tage", text: "Nur noch wiederholen, nichts Neues anfangen." },
    { key: "gelb", titel: "Bald", bereich: "3-6 Tage", text: "Stoff durcharbeiten, Lücken gezielt schließen." },
    { key: "gruen", titel: "Genug Zeit", bereich: "ab 7 Tagen", text: "Ruhig aufbauen, gleichmäßig verteilen." },
  ];
}
