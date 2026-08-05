import type { DB, LexisNiveau } from "../../../../database/schema";
import { leseLexis } from "../../lexis/services/LexisService";
import { iso } from "../../../../utils/date";

/* ============================================================
 * 📈 RED Lexis-Trend — abgeleitete Woche-über-Woche-Entwicklung,
 * Aktiv-Tage-Dichte, längste Lern-Serie im Fenster + ein
 * Empfehlungs-Text. REIN lesend aus dem vorhandenen lernVerlauf,
 * kein neuer Speicher/Schema. Ergänzt baueLexisStatistik (dort:
 * Roh-Summen/Heatmap/Karteikasten) — hier: Vergleich & Rat.
 * Bewusst KEINE Duplizierung von baueLexisStatistik.
 * ============================================================ */

/* ⚠️ Welle L3: lokales iso() statt UTC-toISOString — die lernVerlauf-Keys
 * schreibt LexisService mit lokaler Tagesgrenze (gleiche Klasse wie der
 * Kalender-Kern-Fix in Welle 11). */

export interface LexisTrend {
  /** Summe Bewertungen der letzten 7 Tage (Tag 0..6). */
  dieseWoche: number;
  /** Summe Bewertungen der Woche davor (Tag 7..13). */
  letzteWoche: number;
  /** Veränderung in % relativ zur Vorwoche (gerundet). */
  deltaProzent: number;
  richtung: "hoch" | "runter" | "gleich";
  /** Tage mit Aktivität in den letzten 28 Tagen. */
  aktiveTage: number;
  /** Ø Bewertungen je aktivem Tag (1 Nachkommastelle). */
  schnitt: number;
  /** Längste zusammenhängende Aktiv-Serie in den letzten 28 Tagen. */
  besteSerie: number;
  /** Abgeleiteter, motivierender Rat — kein KI-Text. */
  empfehlung: string;
}

/** Woche-über-Woche-Trend der aktiven Sprache aus dem lernVerlauf ableiten. */
export function baueLexisTrend(db: DB, heute = new Date()): LexisTrend {
  const lx = leseLexis(db);
  const verlaufRoh = lx.sprachen[lx.aktiv]?.lernVerlauf ?? {};
  const tag = (offset: number): number => {
    const d = new Date(heute);
    d.setDate(d.getDate() - offset);
    return verlaufRoh[iso(d)] ?? 0;
  };

  let dieseWoche = 0, letzteWoche = 0, monat = 0, aktiveTage = 0;
  let besteSerie = 0, laufend = 0;
  for (let i = 0; i < 28; i++) {
    const n = tag(i);
    if (i < 7) dieseWoche += n;
    else if (i < 14) letzteWoche += n;
    monat += n;
    if (n > 0) {
      aktiveTage += 1;
      laufend += 1;
      if (laufend > besteSerie) besteSerie = laufend;
    } else {
      laufend = 0;
    }
  }

  const deltaProzent = letzteWoche === 0
    ? (dieseWoche > 0 ? 100 : 0)
    : Math.round(((dieseWoche - letzteWoche) / letzteWoche) * 100);
  const richtung: LexisTrend["richtung"] =
    dieseWoche > letzteWoche ? "hoch" : dieseWoche < letzteWoche ? "runter" : "gleich";
  const schnitt = aktiveTage === 0 ? 0 : Math.round((monat / aktiveTage) * 10) / 10;

  let empfehlung: string;
  if (monat === 0) {
    empfehlung = "Noch keine Aktivität in den letzten 4 Wochen — schon eine kurze Einheit heute bringt dich zurück in den Rhythmus.";
  } else if (aktiveTage <= 3) {
    empfehlung = "Wenige aktive Tage — kürzere, dafür häufigere Einheiten halten den Stoff besser wach als seltene lange Sitzungen.";
  } else if (richtung === "runter") {
    empfehlung = `Diese Woche ${dieseWoche} statt ${letzteWoche} Bewertungen — plane feste Lernfenster ein, um den Schwung zu halten.`;
  } else if (richtung === "hoch") {
    empfehlung = `Aufwärtstrend (+${deltaProzent} %) — starke Woche, dranbleiben festigt das Gelernte langfristig.`;
  } else {
    empfehlung = "Gleichmäßiges Lerntempo — solide Routine, kleine Steigerungen bringen dich schneller ans Ziel.";
  }

  return { dieseWoche, letzteWoche, deltaProzent, richtung, aktiveTage, schnitt, besteSerie, empfehlung };
}

export interface NiveauZeile {
  niveau: LexisNiveau;
  anzahl: number;
  /** gefestigt = srsWdh >= 3 (gleiche Schwelle wie baueLexisStatistik). */
  gefestigt: number;
}

const NIVEAUS: LexisNiveau[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

/** CEFR-Verteilung der Wörter (A1→C2) mit gefestigt-Anteil — stabile 6 Zeilen.
 * Neu gegenüber baueLexisStatistik (dort nur Themen/Karteikasten). */
export function niveauVerteilung(db: DB): NiveauZeile[] {
  const lx = leseLexis(db);
  const woerter = lx.sprachen[lx.aktiv]?.woerter ?? [];
  const map = new Map<LexisNiveau, { anzahl: number; gefestigt: number }>();
  for (const n of NIVEAUS) map.set(n, { anzahl: 0, gefestigt: 0 });
  for (const w of woerter) {
    const eintrag = map.get(w.niveau);
    if (!eintrag) continue;
    eintrag.anzahl += 1;
    if ((w.srsWdh ?? 0) >= 3) eintrag.gefestigt += 1;
  }
  return NIVEAUS.map((niveau) => ({ niveau, ...map.get(niveau)! }));
}
