import type { IntentDomain, IntentSprache } from "./IntentTypes";
import type { TabId } from "../../../../app/redOsSpaces";

/* ============================================================
 * 🎯 Intent-Regeln (Daten, keine Logik) — DE/KU/EN.
 * Jede Regel: Domäne + Schlüsselwörter (mehrsprachig) + optional
 * Tab-Vorschlag + Aktions-Text. Reihenfolge = Priorität bei Gleichstand
 * (spezifische Domänen vor „chat"). Erweiterbar ohne Code-Änderung.
 * Kurmancî bewusst mit Hawar-Zeichen (ê î û ş ç) berücksichtigt.
 * ============================================================ */

export interface IntentRegel {
  domain: IntentDomain;
  /** Kleingeschriebene Wortstämme/Phrasen; Teilstring-Treffer zählt. */
  woerter: string[];
  tab?: TabId;
  aktion?: string;
}

export const INTENT_REGELN: IntentRegel[] = [
  // — Learning —
  {
    domain: "learning",
    woerter: [
      "karteikarte", "karteikarten", "lernkarte", "lernkarten", "flashcard", "flashcards",
      "quiz", "abfragen", "üben", "lernen üben", "prüfung üben", "vokabel",
      "flashcard", "flash card", "practice", "quiz me",
      "kartên", "biqedîne", "hînbûn", // ku
    ],
    tab: "flashcards",
    aktion: "Karteikarten erstellen",
  },
  // — Kalender —
  {
    domain: "kalender",
    woerter: [
      "termin", "erinnere mich", "erinner mich", "erinnerung", "kalender", "morgen um", "heute um",
      "uhr ein", "plane", "planen", "einplanen", "meeting", "appointment", "remind me", "schedule",
      "bîranîn", "saet", // ku
    ],
    tab: "kalender",
    aktion: "Kalender-Eintrag anlegen",
  },
  // — Aufgabe / To-Do —
  {
    domain: "aufgabe",
    woerter: [
      "to-do", "todo", "aufgabe", "erledigen", "abhaken", "task", "besorgen", "kaufen",
      "erledige", "add task", " erk ", // ku: erk = Aufgabe — mit Wortgrenzen (der Text ist
      // space-umrandet), sonst feuert der 3-Zeichen-Teilstring auf „Werk/merken/Verkehr/stärker".
    ],
    tab: "schule",
    aktion: "Als To-Do übernehmen",
  },
  // — Finanzen —
  {
    domain: "finanzen",
    woerter: [
      "ausgabe", "ausgegeben", "einnahme", "budget", "gekostet", "chf", "franken", "gekauft für",
      "buchung", "konto", "sparen", "spending", "expense", "income", "diravê", // ku: Geld
    ],
    tab: "finanzen",
    aktion: "Buchung erfassen",
  },
  // — Research —
  {
    domain: "research",
    woerter: [
      "recherchiere", "recherche", "finde heraus", "such nach quellen", "quellen", "studien",
      "vergleiche", "was gibt es neues", "research", "find out", "look up", "lêkolîn", // ku
    ],
    tab: "redai",
    aktion: "Recherche starten",
  },
  // — Notiz / Brain —
  {
    domain: "notiz",
    woerter: [
      "notiz", "notier", "merk dir", "halte fest", "idee festhalten", "schreib auf",
      "note this", "jot down", "remember that", "nivîs", // ku
    ],
    tab: "wissen",
    aktion: "Notiz im Brain anlegen",
  },
  // — Dev —
  {
    domain: "dev",
    woerter: [
      "code", "funktion", "bug", "refaktor", "datei", "diff", "pull request", " pr ", "test schreiben",
      "implementiere", "programmier", "commit", "repository", "function", "fix the",
    ],
    tab: "redcode",
    aktion: "In RED Code öffnen",
  },
  // — Navigation / UI —
  {
    domain: "navigation",
    woerter: [
      "öffne", "zeig mir", "geh zu", "wechsle zu", "zeige", "open ", "go to", "show me", "veke", // ku: öffne
    ],
    aktion: "Bereich öffnen",
  },
];

/** Grobe Spracherkennung aus einfachen Signalen (keine Bibliothek). */
export function erkenneSprache(text: string): IntentSprache {
  const t = text.toLowerCase();
  // Kurmancî: Hawar-Sonderzeichen oder häufige Funktionswörter
  if (/[êîûşç]/.test(t) || /\b(ez|tu|çi|ye|dike|min|bo)\b/.test(t)) return "ku";
  // Deutsch: Umlaute/ß oder typische Funktionswörter
  if (/[äöüß]/.test(t) || /\b(ich|und|der|die|das|mir|mich|für|erstelle|zeig|öffne)\b/.test(t)) return "de";
  // Englisch: typische Funktionswörter
  if (/\b(the|and|please|create|show|make|find|remind)\b/.test(t)) return "en";
  return "unbekannt";
}
