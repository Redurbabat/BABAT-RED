import type { Flashcard } from "../../../../database/schema";
import { masteryStufe, type MasteryStufe } from "./RecallAnalytik";

/* ============================================================
 * Lernwerk — Konfigurierbarer Übungs-Modus für RED Recall.
 *
 * REINE Auswahl-/Anzeige-Helfer über der bestehenden FSRS-Schicht:
 *   • filtereNachReife   — Karten auf eine Reifegrad-Gruppe filtern
 *   • zaehleReifeGruppen — Anzahl je Gruppe (für die Filter-Chips)
 *   • kartenSeiten       — Abfrage-Richtung vorn / hinten / gemischt
 *
 * Der Scheduler (FsrsService), die Bewertung und der QueueMixService
 * bleiben UNANGETASTET. „Reife" nutzt masteryStufe aus RecallAnalytik
 * (kein Duplikat der Reifegrad-Logik); die Richtung ändert NUR die
 * Anzeige einer Karte, nie ihre Planung.
 * ============================================================ */

/* ---------- Reifegrad-Filter ---------- */

/** Nutzerfreundliche Reife-Gruppen über den fünf masteryStufen. */
export type ReifeGruppe = "alle" | "neu" | "lernend" | "gefestigt";

/** Welche masteryStufen zu welcher Gruppe gehören — eine echte Partition der
 * fünf Stufen (neu · lernend · jung · reif · gefestigt). */
const GRUPPE_STUFEN: Record<Exclude<ReifeGruppe, "alle">, MasteryStufe[]> = {
  neu: ["neu"],
  lernend: ["lernend", "jung"],
  gefestigt: ["reif", "gefestigt"],
};

/** Katalog für die UI (Reihenfolge = Anzeige-Reihenfolge). */
export const REIFE_GRUPPEN: { key: ReifeGruppe; label: string; hinweis: string }[] = [
  { key: "alle", label: "Alle", hinweis: "Alle fälligen Karten" },
  { key: "neu", label: "Neu", hinweis: "Noch nie geübt" },
  { key: "lernend", label: "Im Aufbau", hinweis: "Wird gerade gefestigt" },
  { key: "gefestigt", label: "Gefestigt", hinweis: "Nur zur Auffrischung" },
];

/** Filtert Karten auf eine Reife-Gruppe. „alle" gibt die Eingabe als KOPIE
 * unverändert zurück (verändert die Eingabe nie). */
export function filtereNachReife(karten: Flashcard[], gruppe: ReifeGruppe): Flashcard[] {
  if (gruppe === "alle") return [...karten];
  const stufen = GRUPPE_STUFEN[gruppe];
  return karten.filter((k) => stufen.includes(masteryStufe(k)));
}

/** Anzahl Karten je Reife-Gruppe (für die Filter-Chips). Die drei Sach-Gruppen
 * summieren sich exakt zu `alle` (echte Partition). */
export function zaehleReifeGruppen(karten: Flashcard[]): Record<ReifeGruppe, number> {
  return {
    alle: karten.length,
    neu: filtereNachReife(karten, "neu").length,
    lernend: filtereNachReife(karten, "lernend").length,
    gefestigt: filtereNachReife(karten, "gefestigt").length,
  };
}

/* ---------- Abfrage-Richtung ---------- */

/** Abfrage-Richtung: normale Vorderseite, umgedrehte Rückseite oder je Karte gemischt. */
export type Richtung = "vorn" | "hinten" | "gemischt";

export const RICHTUNGEN: { key: Richtung; label: string; hinweis: string }[] = [
  { key: "vorn", label: "→ Vorderseite", hinweis: "Frage = Vorderseite (Standard)" },
  { key: "hinten", label: "← Rückseite", hinweis: "Frage = Rückseite (umgekehrt)" },
  { key: "gemischt", label: "🔀 Gemischt", hinweis: "Richtung je Karte gemischt" },
];

/** Stabiler kleiner Hash (gespiegelt aus QueueMixService/RedRecall) für „gemischt". */
function hashId(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}

/** Ob eine Karte für die gegebene Richtung gewendet abgefragt wird
 * (bei „gemischt" deterministisch je Karte + Seed). */
export function istGewendet(karte: Flashcard, richtung: Richtung, seed = 0): boolean {
  if (richtung === "vorn") return false;
  if (richtung === "hinten") return true;
  return (hashId(karte.id + seed) & 1) === 1;
}

export interface Kartenseiten {
  /** Text, der als Frage gezeigt wird. */
  frage: string;
  /** Text, der beim Aufdecken als Antwort erscheint. */
  antwort: string;
  /** true, wenn Vorder- und Rückseite für diese Abfrage getauscht sind. */
  gewendet: boolean;
}

/** Liefert Frage-/Antwort-Seite gemäß Richtung — ändert NUR die Anzeige,
 * nie die Planung oder Bewertung einer Karte. */
export function kartenSeiten(karte: Flashcard, richtung: Richtung, seed = 0): Kartenseiten {
  const gewendet = istGewendet(karte, richtung, seed);
  return gewendet
    ? { frage: karte.back, antwort: karte.front, gewendet: true }
    : { frage: karte.front, antwort: karte.back, gewendet: false };
}
