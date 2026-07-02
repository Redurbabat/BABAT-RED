export type SpaceId =
  | "dashboard"
  | "learning"
  | "finance"
  | "knowledge"
  | "documents"
  | "projects"
  | "health"
  | "wardrobe"
  | "council"
  | "settings";

export type TabId =
  | "home"
  | SpaceId
  | "gewohnheiten"
  | "ziele"
  | "buecher"
  | "einkaufsliste"
  | "kontakte"
  | "notfall"
  | "tagebuch"
  | "flashcards"
  | "rezepte"
  | "auto"
  | "erinnerungen"
  | "kalender"
  | "baustelle"
  | "schule"
  | "sprachen"
  | "elektriker"
  | "passwort"
  | "statistik"
  | "lernen"
  | "finanzen"
  | "wissen"
  | "redai"
  | "dokumente"
  | "gesundheit"
  | "einstellungen";

export type SpaceNavItem = {
  id: string;
  label: string;
  icon: string;
  tab?: TabId;
  description?: string;
};

export type SpaceDefinition = {
  id: SpaceId;
  label: string;
  shortLabel: string;
  icon: string;
  accent: string;
  tone: string;
  summary: string;
  tab: TabId;
  nav: SpaceNavItem[];
};

export const SPACES: SpaceDefinition[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    shortLabel: "Home",
    icon: "⌂",
    accent: "#7dd3fc",
    tone: "Operations",
    summary: "Heute, Ziele, Status und schnelle Sprünge.",
    tab: "dashboard",
    nav: [
      { id: "overview", label: "Übersicht", icon: "⌂", tab: "dashboard" },
      { id: "today", label: "Heute", icon: "☉" },
      { id: "tasks", label: "Aktuelle Aufgaben", icon: "✓", tab: "schule" },
      { id: "quick", label: "Schnellzugriffe", icon: "⌘" },
    ],
  },
  {
    id: "learning",
    label: "Schule / Learning",
    shortLabel: "Learning",
    icon: "⚡",
    accent: "#67e8f9",
    tone: "Grade 6 trajectory",
    summary: "Elektriker-Ausbildung, Fächer, Prüfungen und Note-6-System.",
    tab: "learning",
    nav: [
      { id: "overview", label: "Übersicht", icon: "⌂", tab: "learning" },
      { id: "subjects", label: "Fächer", icon: "▦", tab: "schule" },
      { id: "electrical", label: "Elektrotechnik", icon: "⚡", tab: "elektriker" },
      { id: "tasks", label: "Aufgaben", icon: "✓", tab: "schule" },
      { id: "exams", label: "Prüfungen", icon: "✎", tab: "schule" },
      { id: "cards", label: "Karteikarten", icon: "▣", tab: "flashcards" },
      { id: "grade6", label: "Notenziel 6", icon: "◎", tab: "learning" },
      { id: "plan", label: "Lernplan", icon: "◷", tab: "lernen" },
      { id: "formulas", label: "Formeln", icon: "ƒ", tab: "elektriker" },
      { id: "norms", label: "Normen", icon: "§", tab: "elektriker" },
      { id: "weaknesses", label: "Schwächen", icon: "△", tab: "learning" },
      { id: "teacher", label: "KI-Lehrer", icon: "AI", tab: "redai" },
    ],
  },
  {
    id: "finance",
    label: "Finance",
    shortLabel: "Finance",
    icon: "CHF",
    accent: "#e8b339",
    tone: "Cashflow cockpit",
    summary: "Budget, Konten, Ausgaben, Ziele und Analyse.",
    tab: "finance",
    nav: [
      { id: "overview", label: "Übersicht", icon: "⌂", tab: "finance" },
      { id: "accounts", label: "Konten", icon: "◫" },
      { id: "expenses", label: "Ausgaben", icon: "−", tab: "finanzen" },
      { id: "income", label: "Einnahmen", icon: "+", tab: "finanzen" },
      { id: "budget", label: "Budget", icon: "◷", tab: "finanzen" },
      { id: "portfolio", label: "Portfolio", icon: "↗", tab: "finanzen" },
      { id: "simulator", label: "Simulator", icon: "∑" },
      { id: "bills", label: "Rechnungen", icon: "□" },
      { id: "stats", label: "Statistiken", icon: "▥", tab: "statistik" },
      { id: "analysis", label: "AI Analysis", icon: "AI", tab: "redai" },
    ],
  },
  {
    id: "knowledge",
    label: "Knowledge / Brain",
    shortLabel: "Brain",
    icon: "◬",
    accent: "#a78bfa",
    tone: "Second brain",
    summary: "Notizen, Daily Notes, Graph, Tags und Templates.",
    tab: "knowledge",
    nav: [
      { id: "notes", label: "Notizen", icon: "□", tab: "knowledge" },
      { id: "daily", label: "Daily Notes", icon: "☉", tab: "wissen" },
      { id: "projects", label: "Projekte", icon: "▤", tab: "projects" },
      { id: "resources", label: "Ressourcen", icon: "◫", tab: "wissen" },
      { id: "graph", label: "Graph", icon: "⌁", tab: "wissen" },
      { id: "tags", label: "Tags", icon: "#" },
      { id: "backlinks", label: "Backlinks", icon: "↩", tab: "wissen" },
      { id: "templates", label: "Templates", icon: "▧", tab: "wissen" },
      { id: "inbox", label: "Inbox", icon: "↓", tab: "wissen" },
    ],
  },
  {
    id: "documents",
    label: "Documents",
    shortLabel: "Docs",
    icon: "▧",
    accent: "#f8fafc",
    tone: "File desk",
    summary: "Dokumente, Vorlagen und Ablage.",
    tab: "documents",
    nav: [
      { id: "overview", label: "Übersicht", icon: "⌂", tab: "documents" },
      { id: "files", label: "Dateien", icon: "▧", tab: "dokumente" },
      { id: "templates", label: "Templates", icon: "□" },
    ],
  },
  {
    id: "projects",
    label: "Projects",
    shortLabel: "Projects",
    icon: "▤",
    accent: "#38bdf8",
    tone: "Build system",
    summary: "Projekte, Ziele, Baustellen und nächste Schritte.",
    tab: "projects",
    nav: [
      { id: "overview", label: "Übersicht", icon: "⌂", tab: "projects" },
      { id: "goals", label: "Ziele", icon: "◎", tab: "ziele" },
      { id: "calendar", label: "Kalender", icon: "◷", tab: "kalender" },
      { id: "work", label: "Baustelle", icon: "▥", tab: "baustelle" },
    ],
  },
  {
    id: "health",
    label: "Health",
    shortLabel: "Health",
    icon: "♡",
    accent: "#34d399",
    tone: "Body metrics",
    summary: "Gesundheit, Gewohnheiten, Streaks und Stabilität.",
    tab: "health",
    nav: [
      { id: "overview", label: "Übersicht", icon: "⌂", tab: "health" },
      { id: "metrics", label: "Gesundheit", icon: "♡", tab: "gesundheit" },
      { id: "habits", label: "Gewohnheiten", icon: "✓", tab: "gewohnheiten" },
      { id: "journal", label: "Tagebuch", icon: "□", tab: "tagebuch" },
    ],
  },
  {
    id: "wardrobe",
    label: "Wardrobe",
    shortLabel: "Wardrobe",
    icon: "◇",
    accent: "#c4b5fd",
    tone: "Mockup space",
    summary: "Platzhalter für Stil, Outfits und persönliche Systeme.",
    tab: "wardrobe",
    nav: [
      { id: "overview", label: "Übersicht", icon: "⌂", tab: "wardrobe" },
      { id: "closet", label: "Kleiderschrank", icon: "◇" },
      { id: "ideas", label: "Ideen", icon: "✦" },
    ],
  },
  {
    id: "council",
    label: "AI / RED Council",
    shortLabel: "Council",
    icon: "AI",
    accent: "#fb7185",
    tone: "Agent command",
    summary: "Sichtbare RED-Agenten mit Rollen, Status und Empfehlungen.",
    tab: "council",
    nav: [
      { id: "overview", label: "Übersicht", icon: "⌂", tab: "council" },
      { id: "chat", label: "RED AI", icon: "AI", tab: "redai" },
      { id: "memory", label: "Memory", icon: "◬", tab: "wissen" },
      { id: "security", label: "Security RED", icon: "◈" },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    shortLabel: "Settings",
    icon: "⚙",
    accent: "#94a3b8",
    tone: "System control",
    summary: "Profil, Theme, Sicherheit und Systemeinstellungen.",
    tab: "settings",
    nav: [
      { id: "profile", label: "Profil", icon: "◉", tab: "settings" },
      { id: "theme", label: "Theme", icon: "◐", tab: "settings" },
      { id: "account", label: "Account", icon: "◎", tab: "settings" },
      { id: "vault", label: "Safe Mode", icon: "◈", tab: "passwort" },
    ],
  },
];

export const LEGACY_TAB_TO_SPACE: Partial<Record<TabId, SpaceId>> = {
  home: "dashboard",
  dashboard: "dashboard",
  lernen: "learning",
  schule: "learning",
  elektriker: "learning",
  flashcards: "learning",
  finanzen: "finance",
  finance: "finance",
  wissen: "knowledge",
  knowledge: "knowledge",
  dokumente: "documents",
  documents: "documents",
  ziele: "projects",
  kalender: "projects",
  baustelle: "projects",
  health: "health",
  gesundheit: "health",
  gewohnheiten: "health",
  tagebuch: "health",
  redai: "council",
  council: "council",
  einstellungen: "settings",
  settings: "settings",
  passwort: "settings",
};

export function getSpace(spaceId: SpaceId): SpaceDefinition {
  return SPACES.find((space) => space.id === spaceId) ?? SPACES[0];
}

export function spaceFromTab(tab: TabId): SpaceId {
  return LEGACY_TAB_TO_SPACE[tab] ?? "dashboard";
}
