import type { TabId } from "../../app/redOsSpaces";

/* Verknüpft Ökosystem-Spaces mit den bereits gebauten, voll funktionalen
 * Modulen der App. Ein Space mit Eintrag hier öffnet direkt die echte App;
 * Spaces ohne Eintrag bekommen den generischen RED-Space-Workspace. */
export const SPACE_TO_TAB: Record<string, TabId> = {
  // Produktivität / Alltag
  "red-core": "dashboard",
  "red-home": "dashboard",
  "red-calendar": "kalender",
  "red-files": "dokumente",
  "red-vault": "passwort",
  "red-security": "passwort",
  "red-shopping": "einkaufsliste",
  "red-projects": "baustelle",
  "red-journal": "tagebuch",
  "red-habits": "gewohnheiten",
  "red-goals": "ziele",
  "red-analytics": "statistik",
  "red-design": "creator",
  "red-backup": "einstellungen",
  "red-garage": "auto",

  // KI
  "red-ceo": "rat",
  "red-ai": "redai",
  "red-automations": "autopilot",
  "red-mind": "wissen",

  // Atlas / Mobilität
  "red-atlas": "atlas",
  "red-travel": "atlas",
  "red-weather": "atlas",
  "red-smart-city": "atlas",
  "red-switzerland": "atlas",
  "red-basel": "atlas",
  "red-transit": "atlas",
  "red-maps": "atlas",

  // Gesundheit
  "red-health": "gesundheit",
  "red-fitness": "gesundheit",
  "red-nutrition": "rezepte",
  "red-sports": "gesundheit",
  "red-sleep": "gesundheit",
  "red-recovery": "gesundheit",

  // Finanzen
  "red-finance": "finanzen",
  "red-crm": "kontakte",
  "red-investing": "investai",
  "red-crypto": "investai",

  // Lernen
  "red-learning": "lernen",
  "red-electric": "elektriker",
  "red-books": "buecher",
  "red-research": "wissen",
  "red-skills": "flashcards",
  "red-language": "sprachen",
  "red-school": "schule",
  "red-exams": "pruefungscoach",

  // Universe / Wissen
  "red-universe": "universe",
  "red-space": "universe",
  "red-brain": "wissen",
  "red-knowledge-galaxy": "wissensgraph",
};

export function tabForSpace(spaceId: string): TabId | undefined {
  return SPACE_TO_TAB[spaceId];
}
