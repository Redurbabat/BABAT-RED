import { domainRegistry } from "./domainRegistry";

export interface CommandDefinition {
  id: string;
  label: string;
  keywords: string[];
  route?: string;
  action?: "quickCapture" | "search" | "backup" | "theme";
}

export const commandRegistry: readonly CommandDefinition[] = [
  ...Object.values(domainRegistry).map((domain) => ({ id: `open.${domain.id}`, label: `${domain.label} öffnen`, keywords: [domain.label, ...domain.sections.map((section) => section.label)], route: domain.route })),
  { id: "create.task", label: "Neue Aufgabe", keywords: ["todo", "erstellen"], action: "quickCapture" },
  { id: "create.event", label: "Neuer Termin", keywords: ["kalender", "erstellen"], action: "quickCapture" },
  { id: "create.note", label: "Neue Notiz", keywords: ["wissen", "schreiben"], action: "quickCapture" },
  { id: "global.search", label: "BABAT RED durchsuchen", keywords: ["finden", "suche"], action: "search" },
  { id: "backup.create", label: "Backup erstellen", keywords: ["sicherung", "export"], action: "backup" },
  { id: "theme.change", label: "Darstellung ändern", keywords: ["theme", "hell", "dunkel"], action: "theme" },
] as const;
