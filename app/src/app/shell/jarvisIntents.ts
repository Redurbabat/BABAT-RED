import type { TabId } from "../redOsSpaces";
import type { QuickCaptureActionId } from "../../kernel/capture/quickCapturePreferences";

/* ============================================================
 * ◉ JARVIS — Absichten, die RED sicher versteht
 *
 * Bewusst KEIN Sprachmodell an dieser Stelle. Stufe A des
 * Master-Auftrags will einen erreichbaren Layer, kein zweites
 * Dashboard und keine Aktion an den Kernel-Regeln vorbei.
 *
 * Diese Datei ist deshalb eine ehrliche Absichtstabelle: was RED
 * hier erkennt, führt es aus; alles andere geht in die lokale
 * Suche und — auf ausdrücklichen Klick — an die bestehende
 * KI-Oberfläche, die über den Berechtigungs-Gateway läuft.
 *
 * Reine Funktion, keine Seiteneffekte: so ist sie testbar.
 * ============================================================ */

export type JarvisWirkung =
  | { art: "oeffnen"; tab: TabId }
  | { art: "erfassen"; aktion: QuickCaptureActionId }
  | { art: "suchen" };

export interface JarvisAbsicht {
  id: string;
  /** Was JARVIS zurückmeldet, bevor er handelt. */
  antwort: string;
  wirkung: JarvisWirkung;
  /** Wörter, die diese Absicht auslösen. Alles klein geschrieben. */
  woerter: readonly string[];
}

export const JARVIS_ABSICHTEN: readonly JarvisAbsicht[] = [
  {
    id: "heute",
    antwort: "Dein Tag steht auf der Startseite.",
    wirkung: { art: "oeffnen", tab: "dashboard" as TabId },
    woerter: ["was steht heute an", "heute", "mein tag", "tagesplan", "was habe ich heute"],
  },
  {
    id: "kalender",
    antwort: "Ich öffne deinen Kalender.",
    wirkung: { art: "oeffnen", tab: "kalender" as TabId },
    woerter: ["kalender", "termine", "termin ansehen", "nächster termin"],
  },
  {
    id: "aufgaben",
    antwort: "Hier sind deine offenen Aufgaben.",
    wirkung: { art: "oeffnen", tab: "fokus" as TabId },
    woerter: ["aufgaben", "todo", "to-do", "offene aufgaben", "was ist offen"],
  },
  {
    id: "lernkarten",
    antwort: "Ich öffne deine Lernkarten.",
    wirkung: { art: "oeffnen", tab: "flashcards" as TabId },
    woerter: ["lernkarten", "karten", "flashcards", "vokabeln lernen", "wiederholen"],
  },
  {
    id: "training",
    antwort: "Dein Training liegt im Gym-Bereich.",
    wirkung: { art: "oeffnen", tab: "gym" as TabId },
    woerter: ["training", "gym", "workout", "trainieren", "mein training"],
  },
  {
    id: "notizen",
    antwort: "Ich öffne deine Notizen.",
    wirkung: { art: "oeffnen", tab: "notizen" as TabId },
    woerter: ["notizen", "notiz öffnen", "meine notizen"],
  },
  {
    id: "finanzen",
    antwort: "Ich öffne deine Finanzen.",
    wirkung: { art: "oeffnen", tab: "finanzen" as TabId },
    woerter: ["finanzen", "budget", "ausgaben", "konto", "geld"],
  },
  {
    id: "dokumente",
    antwort: "Ich öffne deine Dokumente.",
    wirkung: { art: "oeffnen", tab: "dokumente" as TabId },
    woerter: ["dokumente", "unterlagen", "pdf", "rechnung", "meine dateien"],
  },
  {
    id: "neue-aufgabe",
    antwort: "Ich öffne die Schnellerfassung für eine Aufgabe.",
    wirkung: { art: "erfassen", aktion: "task" as QuickCaptureActionId },
    woerter: ["neue aufgabe", "aufgabe erstellen", "aufgabe anlegen", "merke dir"],
  },
  {
    id: "neue-notiz",
    antwort: "Ich öffne die Schnellerfassung für eine Notiz.",
    wirkung: { art: "erfassen", aktion: "note" as QuickCaptureActionId },
    woerter: ["neue notiz", "notiz erstellen", "notiz anlegen", "notier"],
  },
  {
    id: "neuer-termin",
    antwort: "Ich öffne die Schnellerfassung für einen Termin.",
    wirkung: { art: "erfassen", aktion: "event" as QuickCaptureActionId },
    woerter: ["neuer termin", "termin erstellen", "termin anlegen", "eintragen im kalender"],
  },
  {
    id: "einstellungen",
    antwort: "Ich öffne die Einstellungen.",
    wirkung: { art: "oeffnen", tab: "settings" as TabId },
    woerter: ["einstellungen", "settings", "konfiguration"],
  },
];

/** Die Vorschläge, die im leeren Panel stehen. */
export const JARVIS_VORSCHLAEGE: readonly string[] = [
  "Was steht heute an?",
  "Öffne meine Lernkarten",
  "Zeig mir mein Training",
  "Neue Aufgabe",
];

/**
 * Findet die beste Absicht zu einer Eingabe.
 * `null` heisst ehrlich: verstanden habe ich das nicht — dann wird gesucht.
 */
export function absichtFuer(eingabe: string): JarvisAbsicht | null {
  const text = eingabe.trim().toLocaleLowerCase("de-CH");
  if (text.length < 2) return null;
  let beste: { absicht: JarvisAbsicht; punkte: number } | null = null;
  for (const absicht of JARVIS_ABSICHTEN) {
    for (const wort of absicht.woerter) {
      let punkte = 0;
      if (text === wort) punkte = 100;
      else if (text.startsWith(wort)) punkte = 80;
      else if (text.includes(wort)) punkte = 60 + Math.min(wort.length, 20);
      if (punkte > (beste?.punkte ?? 0)) beste = { absicht, punkte };
    }
  }
  return beste ? beste.absicht : null;
}
