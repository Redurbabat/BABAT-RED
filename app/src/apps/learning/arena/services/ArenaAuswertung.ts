import type { ArenaStand } from "./ArenaService";

/* ============================================================
 * 🏅 RED Arena — reine Auswertungs-Helfer (ohne React, ohne DB-Zugriff).
 * Alles wird REIN aus vorhandenen Werten abgeleitet (kein neuer Speicher,
 * kein Schema). Ergänzt ArenaService (Zustand/Logik) additiv um Motivation:
 *   - arenaRang()   : Rangstufe aus der besten Welle
 *   - spielFazit()  : Rundenbewertung (Sterne + Note + Tipp)
 *   - erfolge()     : Meilenstein-Abzeichen aus dem Gesamtstand
 * Dupliziert bewusst NICHTS aus ArenaService.
 * ============================================================ */

export interface RangStufe {
  stufe: number;
  titel: string;
  emoji: string;
  /** Ab dieser besten Welle gilt der Rang. */
  welle: number;
}

/** Aufsteigende Rangstufen (Schwellen = beste je erreichte Welle). */
export const RANG_STUFEN: RangStufe[] = [
  { stufe: 0, titel: "Neuling", emoji: "🌱", welle: 0 },
  { stufe: 1, titel: "Lehrling", emoji: "🎓", welle: 1 },
  { stufe: 2, titel: "Kämpfer", emoji: "⚔️", welle: 3 },
  { stufe: 3, titel: "Veteran", emoji: "🛡️", welle: 5 },
  { stufe: 4, titel: "Meister", emoji: "🏅", welle: 8 },
  { stufe: 5, titel: "Champion", emoji: "👑", welle: 12 },
  { stufe: 6, titel: "Legende", emoji: "🌟", welle: 18 },
];

export interface ArenaRang {
  stufe: number;
  titel: string;
  emoji: string;
  /** Wellen-Schwelle des aktuellen Rangs. */
  aktuelleWelle: number;
  /** Titel des nächsten Rangs (null = höchster erreicht). */
  naechsterTitel: string | null;
  /** Wellen-Schwelle des nächsten Rangs (null = höchster erreicht). */
  naechsteWelle: number | null;
  /** Fortschritt 0..1 bis zum nächsten Rang (1 beim höchsten Rang). */
  fortschritt: number;
}

/** Leitet den aktuellen Rang aus der besten je erreichten Welle ab. */
export function arenaRang(besteWelle: number): ArenaRang {
  const w = Math.max(0, Math.floor(besteWelle || 0));
  let idx = 0;
  for (let i = 0; i < RANG_STUFEN.length; i++) {
    if (w >= RANG_STUFEN[i].welle) idx = i;
  }
  const cur = RANG_STUFEN[idx];
  const next = idx + 1 < RANG_STUFEN.length ? RANG_STUFEN[idx + 1] : null;
  let fortschritt = 1;
  if (next) {
    const spanne = next.welle - cur.welle;
    fortschritt = spanne > 0 ? Math.min(1, Math.max(0, (w - cur.welle) / spanne)) : 1;
  }
  return {
    stufe: cur.stufe,
    titel: cur.titel,
    emoji: cur.emoji,
    aktuelleWelle: cur.welle,
    naechsterTitel: next ? next.titel : null,
    naechsteWelle: next ? next.welle : null,
    fortschritt,
  };
}

export interface SpielFazit {
  /** Hat diese Runde den bisherigen Highscore übertroffen? */
  rekord: boolean;
  /** Bewertung 1..5 anhand der erreichten Welle. */
  sterne: number;
  /** Kurze Einordnung der Runde. */
  note: string;
  /** Konkreter, kontextabhängiger Verbesserungs-Tipp. */
  tipp: string;
}

/** Bewertet eine beendete Runde REIN aus Score/Welle + altem Highscore. */
export function spielFazit(score: number, welle: number, vorherHighscore: number): SpielFazit {
  const s = Math.max(0, Math.floor(score || 0));
  const w = Math.max(0, Math.floor(welle || 0));
  const alt = Math.max(0, Math.floor(vorherHighscore || 0));
  const rekord = s > alt;
  const sterne = w >= 12 ? 5 : w >= 8 ? 4 : w >= 5 ? 3 : w >= 2 ? 2 : 1;
  const note = rekord
    ? "Neuer Highscore!"
    : w >= 8
      ? "Starke Runde!"
      : w >= 4
        ? "Solide gespielt."
        : "Weiter üben!";
  const tipp =
    w < 3
      ? "Bleib in Bewegung — stehende Ziele werden schnell umzingelt."
      : sterne >= 4
        ? "Beantworte die Wissens-Tore richtig: das heilt voll und verstärkt deine Schüsse."
        : "Nimm Bosse zuerst ins Visier — sie geben 60 Punkte statt 10.";
  return { rekord, sterne, note, tipp };
}

export interface Erfolg {
  emoji: string;
  text: string;
  erreicht: boolean;
}

/** Meilenstein-Abzeichen (freigeschaltet/gesperrt) aus dem Gesamtstand. */
export function erfolge(stand: ArenaStand): Erfolg[] {
  return [
    { emoji: "🎯", text: "Erste Runde gespielt", erreicht: stand.gespielt >= 1 },
    { emoji: "⭐", text: "100 Punkte erreicht", erreicht: stand.highscore >= 100 },
    { emoji: "🌊", text: "Welle 5 überstanden", erreicht: stand.besteWelle >= 5 },
    { emoji: "🏅", text: "Welle 10 überstanden", erreicht: stand.besteWelle >= 10 },
    { emoji: "💫", text: "500 Punkte erreicht", erreicht: stand.highscore >= 500 },
    { emoji: "🔥", text: "10 Runden gespielt", erreicht: stand.gespielt >= 10 },
  ];
}
