import type { DB } from "../../../../database/schema";
import { alleStatus, type ChallengeStatus } from "./ChallengeService";

/* ============================================================
 * 🏁 RED Challenges — reine Statistik-/Analyse-Ableitungen.
 * Ergänzt ChallengeService additiv: alleStatus liefert Listen,
 * hier werden daraus skalare Kennzahlen (Gesamt-Board) und eine
 * pro-Challenge-Analyse (Konsistenz/Meilenstein/Prognose) rein
 * abgeleitet. KEIN neuer Speicher, kein Schema — nur Ableitung.
 * ============================================================ */

/** Aggregierte Kennzahlen über ALLE Challenges (aktiv + vorbei). */
export interface ChallengeGesamt {
  aktiv: number;           // laufende Challenges
  vorbei: number;          // abgelaufene/beendete Challenges
  abgeschlossen: number;   // Ziel erreicht (erledigt >= tage), über alle
  heuteOffen: number;      // aktiv & heute noch nicht abgehakt
  heuteErledigt: number;   // aktiv & heute abgehakt
  laengsteStreak: number;  // größte laufende Streak unter den aktiven
  gesamtCheckins: number;  // Summe aller abgehakten Tage über alle
  erfolgsquote: number;    // 0..100: Anteil der vorbei-Challenges, die ihr Ziel erreichten
}

const zielErreicht = (s: ChallengeStatus): boolean => s.erledigt >= s.c.tage;

export function challengeStatistik(db: DB, heute = new Date()): ChallengeGesamt {
  const { aktiv, vorbei } = alleStatus(db, heute);
  const alle = [...aktiv, ...vorbei];
  const erfolgreicheVorbei = vorbei.filter(zielErreicht).length;
  return {
    aktiv: aktiv.length,
    vorbei: vorbei.length,
    abgeschlossen: alle.filter(zielErreicht).length,
    heuteOffen: aktiv.filter((s) => !s.heuteAbgehakt).length,
    heuteErledigt: aktiv.filter((s) => s.heuteAbgehakt).length,
    laengsteStreak: aktiv.reduce((m, s) => Math.max(m, s.streak), 0),
    gesamtCheckins: alle.reduce((sum, s) => sum + s.erledigt, 0),
    erfolgsquote: vorbei.length ? Math.round((erfolgreicheVorbei / vorbei.length) * 100) : 0,
  };
}

/** Pro-Challenge abgeleitete Motivations-/Prognose-Kennzahlen. */
export interface ChallengeAnalyse {
  konsistenz: number;             // 0..100: erledigt / bisherige Tage (Disziplin bislang)
  aufKurs: boolean;               // konsistenz >= 80
  verbleibendeCheckins: number;   // noch nötige Abhak-Tage bis zum Ziel
  naechsterMeilenstein: number | null; // nächste 25/50/75/100-%-Marke (null wenn vorbei/erreicht)
}

const MARKEN = [25, 50, 75, 100] as const;

export function challengeAnalyse(s: ChallengeStatus): ChallengeAnalyse {
  const bisher = Math.max(1, Math.min(s.tagNr, s.c.tage));
  const konsistenz = Math.min(100, Math.round((s.erledigt / bisher) * 100));
  const verbleibendeCheckins = Math.max(0, s.c.tage - s.erledigt);
  const naechsterMeilenstein = s.vorbei ? null : (MARKEN.find((m) => s.pct < m) ?? null);
  return {
    konsistenz,
    aufKurs: konsistenz >= 80,
    verbleibendeCheckins,
    naechsterMeilenstein,
  };
}
