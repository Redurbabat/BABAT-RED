import type { TabId } from "../../../../app/redOsSpaces";

/* 🎭 RED Persona — Arbeitsmodi (aus RED Max übernommen, an BABAT RED angepasst).
 * Eine Rolle gestaltet das OS um: Design-Preset (RedLook) + Start-Bereich. */

export interface Persona {
  id: string;
  icon: string;
  name: string;
  pitch: string;
  presetId: string; // ID aus RED_PRESETS (settings/redPresets)
  startTab: TabId;
}

export const PERSONAS: Persona[] = [
  { id: "student", icon: "🎓", name: "Student:in", pitch: "Lernen zuerst — Lexis, Recall, Prüfungen.", presetId: "scientific", startTab: "learning" },
  { id: "profi", icon: "💼", name: "Profi", pitch: "Fokus auf Aufgaben, Projekte und Finanzen.", presetId: "apple", startTab: "dashboard" },
  { id: "kreativ", icon: "🎨", name: "Kreativ", pitch: "Ideen, Notizen und das zweite Gehirn.", presetId: "cinematic", startTab: "knowledge" },
  { id: "fokus", icon: "🎯", name: "Fokus", pitch: "Ablenkung aus — heute das Wichtigste (RED Path).", presetId: "performance", startTab: "path" },
  { id: "sprachen", icon: "🗣", name: "Sprach-Modus", pitch: "Voll in RED Lexis eintauchen.", presetId: "glass", startTab: "lexis" },
  { id: "nacht", icon: "🌙", name: "Nacht / Ruhe", pitch: "Dunkel, ruhig, augenschonend.", presetId: "oled", startTab: "dashboard" },
  { id: "gesund", icon: "❤️", name: "Gesundheit", pitch: "Körper zuerst — Schlaf, Sport, Ernährung.", presetId: "tesla", startTab: "health" },
  { id: "kino", icon: "🎬", name: "Kino", pitch: "Maximale Wow-Optik, Nolan-Look.", presetId: "nolan", startTab: "dashboard" },
];
