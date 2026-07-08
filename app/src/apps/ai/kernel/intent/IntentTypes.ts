import type { TabId } from "../../../../app/redOsSpaces";

/* ============================================================
 * 🎯 RED Intent Router — Typen (OS-Fahrplan / Odysseus-Idee #1).
 * Clean-room TypeScript: KEIN Odysseus-Code, nur das Prinzip
 * „günstig & deterministisch klassifizieren, bevor ein Modell/Tool
 * angeworfen wird". Mehrsprachig (DE/KU/EN, später mehr).
 * ============================================================ */

/** Die Absicht hinter einer Nutzer-Nachricht (grobe Domäne). */
export type IntentDomain =
  | "chat"       // reine Frage/Erklärung → normaler Tutor, kein Werkzeug
  | "learning"   // Karteikarten/Quiz/üben
  | "kalender"   // Termin/Erinnerung anlegen
  | "notiz"      // Notiz/Idee festhalten (Brain)
  | "finanzen"   // Ausgabe/Budget/Buchung
  | "research"   // recherchieren, Quellen, „finde heraus"
  | "aufgabe"    // To-Do/Aufgabe
  | "navigation" // „öffne …", „zeig mir …", UI
  | "dev";       // Code/Datei/Entwicklung (RED Code / RED MAX)

export interface IntentTreffer {
  domain: IntentDomain;
  /** 0..1 — grobe Zuversicht (Anzahl/Stärke der Signale). */
  konfidenz: number;
  /** Vorschlag: welcher Tab würde helfen (für den Aktions-Chip). */
  vorschlagTab?: TabId;
  /** Menschlich lesbarer Aktions-Vorschlag, z. B. „5 Karteikarten erstellen". */
  aktion?: string;
  /** Welche Sprache erkannt wurde (für Debug/Tuning). */
  sprache: IntentSprache;
  /** Getroffene Schlüsselwörter (Debug/Transparenz). */
  signale: string[];
}

export type IntentSprache = "de" | "ku" | "en" | "unbekannt";
