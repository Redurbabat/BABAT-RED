// Dokumentation der Tastenkürzel im RED Kalender.
// Hinweis: dies ist eine Referenzliste (Cheat Sheet) für sinnvolle/geplante
// Kalender-Interaktionen — nicht zwingend bereits an echte Key-Handler verdrahtet.

export interface Shortcut {
  tasten: string;
  beschreibung: string;
}

export const KALENDER_SHORTCUTS: Shortcut[] = [
  { tasten: "→", beschreibung: "Nächster Tag/Monat" },
  { tasten: "←", beschreibung: "Vorheriger Tag/Monat" },
  { tasten: "T", beschreibung: "Heute" },
  { tasten: "N", beschreibung: "Neuer Termin" },
  { tasten: "Esc", beschreibung: "Dialog schließen" },
  { tasten: "/", beschreibung: "Suche fokussieren" },
  { tasten: "1–5", beschreibung: "Ansicht wechseln (Tag/Woche/Monat/Jahr/Agenda)" },
  { tasten: "Entf", beschreibung: "Ausgewählten Termin löschen" },
  { tasten: "Strg+F", beschreibung: "Termine durchsuchen" },
  { tasten: "?", beschreibung: "Diese Kurzübersicht anzeigen" },
];
