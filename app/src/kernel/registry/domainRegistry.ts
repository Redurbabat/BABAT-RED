import type { LucideIcon } from "lucide-react";
import {
  Bot,
  BrainCircuit,
  CalendarDays,
  FileStack,
  FolderKanban,
  HeartPulse,
  Home,
  Landmark,
  MoreHorizontal,
  Orbit,
  Settings,
  Wrench,
} from "lucide-react";

export type DomainId =
  | "home"
  | "time"
  | "knowledge"
  | "health"
  | "finance"
  | "projects"
  | "files"
  | "universe"
  | "ai"
  | "tools"
  | "system";

export type LegacyDomainId =
  | "home"
  | "calendar"
  | "learning"
  | "brain"
  | "projects"
  | "finance"
  | "health"
  | "documents"
  | "universe"
  | "ai"
  | "tools"
  | "settings";

export interface DomainSectionDefinition {
  id: string;
  label: string;
  legacyTab: string;
}

export interface DomainDefinition {
  id: DomainId;
  label: string;
  shortLabel: string;
  route: `/${string}`;
  accent: string;
  icon: LucideIcon;
  legacyEntryTab: string;
  legacyDomainIds: LegacyDomainId[];
  sections: DomainSectionDefinition[];
  launcher: "primary" | "apps" | "system";
}

export const domainRegistry: Record<DomainId, DomainDefinition> = {
  home: {
    id: "home",
    label: "Startseite",
    shortLabel: "Home",
    route: "/home",
    accent: "#ef2d36",
    icon: Home,
    legacyEntryTab: "dashboard",
    legacyDomainIds: ["home"],
    launcher: "primary",
    sections: [
      { id: "today", label: "Heute", legacyTab: "dashboard" },
      { id: "focus", label: "Fokus", legacyTab: "fokus" },
      { id: "overview", label: "Überblick", legacyTab: "rueckblick" },
      { id: "insights", label: "Insights", legacyTab: "statistik" },
    ],
  },
  time: {
    id: "time",
    label: "Zeit",
    shortLabel: "Zeit",
    route: "/time",
    accent: "#e9673f",
    icon: CalendarDays,
    legacyEntryTab: "kalender",
    legacyDomainIds: ["calendar"],
    launcher: "primary",
    sections: [
      { id: "today", label: "Heute", legacyTab: "kalender" },
      { id: "calendar", label: "Kalender", legacyTab: "kalender" },
      { id: "tasks", label: "Aufgaben", legacyTab: "fokus" },
      { id: "plan", label: "Plan", legacyTab: "wochenplan" },
    ],
  },
  knowledge: {
    id: "knowledge",
    label: "Wissen",
    shortLabel: "Wissen",
    route: "/knowledge",
    accent: "#7d73e6",
    icon: BrainCircuit,
    legacyEntryTab: "knowledge",
    legacyDomainIds: ["learning", "brain"],
    launcher: "primary",
    sections: [
      { id: "notes", label: "Notizen", legacyTab: "knowledge" },
      { id: "brain", label: "Brain", legacyTab: "wissensgraph" },
      { id: "learning", label: "Lernen", legacyTab: "learning" },
      { id: "school", label: "Schule", legacyTab: "schule" },
      { id: "languages", label: "Sprachen", legacyTab: "lexis" },
      { id: "electric", label: "Elektro", legacyTab: "elektriker" },
      { id: "reader", label: "Reader", legacyTab: "reader" },
    ],
  },
  health: {
    id: "health",
    label: "Körper",
    shortLabel: "Körper",
    route: "/health",
    accent: "#39a989",
    icon: HeartPulse,
    legacyEntryTab: "health",
    legacyDomainIds: ["health"],
    launcher: "primary",
    sections: [
      { id: "overview", label: "Übersicht", legacyTab: "health" },
      { id: "training", label: "Training", legacyTab: "fitness" },
      { id: "body", label: "Körper", legacyTab: "gesundheit" },
      { id: "nutrition", label: "Ernährung", legacyTab: "ernaehrung" },
      { id: "recovery", label: "Recovery", legacyTab: "wohl" },
    ],
  },
  finance: {
    id: "finance",
    label: "Finanzen",
    shortLabel: "Finanzen",
    route: "/finance",
    accent: "#d3a64c",
    icon: Landmark,
    legacyEntryTab: "finance",
    legacyDomainIds: ["finance"],
    launcher: "apps",
    sections: [
      { id: "overview", label: "Übersicht", legacyTab: "finance" },
      { id: "accounts", label: "Konten", legacyTab: "finance" },
      { id: "transactions", label: "Transaktionen", legacyTab: "finance" },
      { id: "budgets", label: "Budgets", legacyTab: "budget" },
      { id: "investments", label: "Investments", legacyTab: "investai" },
    ],
  },
  projects: {
    id: "projects",
    label: "Projekte",
    shortLabel: "Projekte",
    route: "/projects",
    accent: "#568bd5",
    icon: FolderKanban,
    legacyEntryTab: "projects",
    legacyDomainIds: ["projects"],
    launcher: "apps",
    sections: [
      { id: "overview", label: "Übersicht", legacyTab: "projects" },
      { id: "tasks", label: "Aufgaben", legacyTab: "fokus" },
      { id: "boards", label: "Boards", legacyTab: "board" },
      { id: "construction", label: "Baustelle", legacyTab: "baustelle" },
      { id: "inventory", label: "Inventar", legacyTab: "inventar" },
    ],
  },
  files: {
    id: "files",
    label: "Dateien",
    shortLabel: "Dateien",
    route: "/files",
    accent: "#6f93b5",
    icon: FileStack,
    legacyEntryTab: "documents",
    legacyDomainIds: ["documents"],
    launcher: "apps",
    sections: [
      { id: "recent", label: "Zuletzt", legacyTab: "documents" },
      { id: "documents", label: "Dokumente", legacyTab: "documents" },
      { id: "pdf", label: "PDF", legacyTab: "pdftools" },
      { id: "privacy", label: "Datenschutz", legacyTab: "datenschutz" },
    ],
  },
  universe: {
    id: "universe",
    label: "Universe",
    shortLabel: "Universe",
    route: "/universe",
    accent: "#8d69ce",
    icon: Orbit,
    legacyEntryTab: "universum",
    legacyDomainIds: ["universe"],
    launcher: "apps",
    sections: [
      { id: "world", label: "Welt", legacyTab: "weltkarte" },
      { id: "atlas", label: "Atlas", legacyTab: "atlas" },
      { id: "astronomy", label: "Astronomie", legacyTab: "space" },
      { id: "digitalTwin", label: "Digital Twin", legacyTab: "digitaltwin" },
      { id: "simulations", label: "Simulationen", legacyTab: "universum" },
    ],
  },
  ai: {
    id: "ai",
    label: "KI",
    shortLabel: "KI",
    route: "/ai",
    accent: "#d84e73",
    icon: Bot,
    legacyEntryTab: "redos",
    legacyDomainIds: ["ai"],
    launcher: "apps",
    sections: [
      { id: "assistant", label: "Assistent", legacyTab: "aichat" },
      { id: "agents", label: "Agenten", legacyTab: "council" },
      { id: "automation", label: "Automationen", legacyTab: "aiauto" },
      { id: "history", label: "Verlauf", legacyTab: "ops" },
      { id: "permissions", label: "Berechtigungen", legacyTab: "trust" },
    ],
  },
  tools: {
    id: "tools",
    label: "Werkzeuge",
    shortLabel: "Tools",
    route: "/tools",
    accent: "#7387a8",
    icon: Wrench,
    legacyEntryTab: "werkstaetten",
    legacyDomainIds: ["tools"],
    launcher: "apps",
    sections: [
      { id: "overview", label: "Übersicht", legacyTab: "werkstaetten" },
      { id: "calculate", label: "Rechnen", legacyTab: "toolrechner" },
      { id: "engineering", label: "Technik", legacyTab: "techlabs" },
      { id: "textCode", label: "Text & Code", legacyTab: "tooltext" },
      { id: "everyday", label: "Alltag", legacyTab: "werkzeugkasten" },
      { id: "audio", label: "Audio", legacyTab: "audionotiz" },
      { id: "web", label: "Web", legacyTab: "vernetzt" },
      { id: "games", label: "Spiele & Helfer", legacyTab: "toolspiele" },
    ],
  },
  system: {
    id: "system",
    label: "System",
    shortLabel: "System",
    route: "/system",
    accent: "#9aa2aa",
    icon: Settings,
    legacyEntryTab: "settings",
    legacyDomainIds: ["settings"],
    launcher: "system",
    sections: [
      { id: "settings", label: "Einstellungen", legacyTab: "settings" },
      { id: "privacy", label: "Datenschutz", legacyTab: "schutz" },
      { id: "backup", label: "Backup", legacyTab: "schutz" },
      { id: "modules", label: "Module", legacyTab: "module" },
      { id: "performance", label: "Performance", legacyTab: "leistung" },
      { id: "devices", label: "Geräte", legacyTab: "geraete" },
      { id: "diagnostics", label: "Diagnose", legacyTab: "diagnose" },
    ],
  },
};

export interface MobileNavigationItem {
  id: DomainId | "more";
  label: string;
  icon: LucideIcon;
  domainId?: DomainId;
}

export const primaryMobileNavigation: readonly MobileNavigationItem[] = [
  { id: "home", label: "Home", icon: Home, domainId: "home" },
  { id: "time", label: "Zeit", icon: CalendarDays, domainId: "time" },
  { id: "knowledge", label: "Wissen", icon: BrainCircuit, domainId: "knowledge" },
  { id: "health", label: "Körper", icon: HeartPulse, domainId: "health" },
  { id: "more", label: "Mehr", icon: MoreHorizontal },
] as const;

export const launcherDomains = Object.values(domainRegistry).filter((domain) => domain.launcher === "apps");

export const legacyDomainToDomain = Object.fromEntries(
  Object.values(domainRegistry).flatMap((domain) => domain.legacyDomainIds.map((legacyId) => [legacyId, domain.id])),
) as Record<LegacyDomainId, DomainId>;

export function domainForLegacyDomain(legacyId: LegacyDomainId): DomainDefinition {
  return domainRegistry[legacyDomainToDomain[legacyId]];
}

export function domainForLegacyTab(tab: string, legacyDomainId?: LegacyDomainId): DomainDefinition {
  if (legacyDomainId) return domainForLegacyDomain(legacyDomainId);
  return Object.values(domainRegistry).find((domain) =>
    domain.legacyEntryTab === tab || domain.sections.some((section) => section.legacyTab === tab)
  ) ?? domainRegistry.home;
}
