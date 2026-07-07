export type SpaceId =
  | "dashboard"
  | "discover"
  | "learning"
  | "finance"
  | "knowledge"
  | "documents"
  | "projects"
  | "health"
  | "alltag"
  | "atlas"
  | "council"
  | "settings"
  | "intima"
  | "memory"
  | "metro"
  | "museum"
  | "lab"
  | "story"
  | "persona"
  | "datenschutz"
  | "explorer"
  | "puzzle"
  | "tutor"
  | "automationen"
  | "arena"
  | "lernlabor"
  | "werkstatt"
  | "sprachlabor"
  | "budget"
  | "fokus"
  | "wohl"
  | "alltaghelfer"
  | "suche"
  | "wrapped"
  | "erfolge"
  | "pings"
  | "neu"
  | "palette"
  | "konjugation"
  | "sprachreport"
  | "wochenplan"
  | "anatomy"
  | "space"
  | "earth"
  | "ocean"
  | "galerie"
  | "city"
  | "workshop"
  | "garage"
  | "engineer"
  | "electric"
  | "labor"
  | "robotics"
  | "drone"
  | "builder"
  | "home3d"
  | "survival"
  | "verbunden"
  | "digitaltwin"
  | "studio";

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
  | "investai"
  | "wissen"
  | "redai"
  | "dokumente"
  | "atlas"
  | "gesundheit"
  | "universe"
  | "singularity"
  | "simulator"
  | "creator"
  | "missionen"
  | "rat"
  | "autopilot"
  | "wissensgraph"
  | "gargantua"
  | "lexis"
  | "recall"
  | "exam"
  | "path"
  | "intima"
  | "discover"
  | "memory"
  | "metro"
  | "museum"
  | "persona"
  | "datenschutz"
  | "explorer"
  | "puzzle"
  | "tutor"
  | "automationen"
  | "arena"
  | "lernlabor"
  | "werkstatt"
  | "sprachlabor"
  | "budget"
  | "fokus"
  | "wohl"
  | "alltaghelfer"
  | "suche"
  | "wrapped"
  | "erfolge"
  | "pings"
  | "neu"
  | "palette"
  | "konjugation"
  | "sprachreport"
  | "wochenplan"
  | "anatomy"
  | "space"
  | "earth"
  | "ocean"
  | "galerie"
  | "city"
  | "workshop"
  | "garage"
  | "engineer"
  | "electric"
  | "labor"
  | "robotics"
  | "drone"
  | "builder"
  | "home3d"
  | "survival"
  | "verbunden"
  | "digitaltwin"
  | "realm"
  | "autokarten"
  | "zeitkapsel"
  | "pruefungscoach"
  | "wochenfilm"
  | "ecosystem"
  | "einstellungen";

export type SpaceNavItem = {
  id: string;
  label: string;
  icon: string;
  tab: TabId;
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
      { id: "today", label: "Heute", icon: "☉", tab: "home" },
      { id: "tasks", label: "Aktuelle Aufgaben", icon: "✓", tab: "schule" },
      { id: "wochenfilm", label: "Wochen-Film", icon: "🎬", tab: "wochenfilm" },
      { id: "realm", label: "RED Realm", icon: "🏙", tab: "realm", description: "Realm Mode: dein OS als begehbare Welt" },
      { id: "universe", label: "Universe (3D)", icon: "🌌", tab: "universe", description: "Galaxie deiner Spaces" },
      { id: "singularity", label: "Singularity", icon: "🧠", tab: "singularity", description: "Verbindende Intelligenz" },
      { id: "missionen", label: "Missionen", icon: "🎯", tab: "missionen", description: "Tägliche Missionen & XP" },
      { id: "simulator", label: "Simulator", icon: "🔮", tab: "simulator", description: "Was-wäre-wenn-Entscheidungen" },
      { id: "creator", label: "Creator Studio", icon: "🎨", tab: "creator", description: "Themes & Widgets" },
      { id: "autopilot", label: "Autopilot", icon: "🤖", tab: "autopilot", description: "Automatisches Aufräumen" },
      { id: "ecosystem", label: "Ökosystem", icon: "🌐", tab: "ecosystem" },
    ],
  },
  {
    id: "discover",
    label: "RED Discover",
    shortLabel: "Discover",
    icon: "✨",
    accent: "#e8b339",
    tone: "Tägliche Entdeckungen",
    summary: "Was RED heute in deinen Daten gefunden hat — Lücken, Fälliges, Zusammenhänge.",
    tab: "discover",
    nav: [
      { id: "overview", label: "Übersicht", icon: "✨", tab: "discover", description: "Tägliche Entdeckungen aus allen Bereichen" },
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
      { id: "subjects", label: "Fächer & Prüfungen", icon: "▦", tab: "schule" },
      { id: "electrical", label: "Elektrotechnik", icon: "⚡", tab: "elektriker" },
      { id: "cards", label: "Karteikarten", icon: "▣", tab: "flashcards" },
      { id: "path", label: "RED Path", icon: "🧭", tab: "path", description: "Geführte Tages-Session: was heute am meisten bringt" },
      { id: "recall", label: "RED Recall", icon: "🧠", tab: "recall", description: "Fächerübergreifende Wiederholung mit FSRS-Scheduler" },
      { id: "exam", label: "RED Exam", icon: "EX", tab: "exam", description: "Mock Exams mit offenen Antworten und Fehleranalyse" },
      { id: "autocards", label: "Auto-Karten", icon: "🎴", tab: "autokarten" },
      { id: "examcoach", label: "Prüfungs-Coach", icon: "🧑‍🏫", tab: "pruefungscoach" },
      { id: "plan", label: "Lernplan", icon: "◷", tab: "lernen" },
      { id: "lexis", label: "RED Lexis", icon: "📖", tab: "lexis", description: "Sprach-Ökosystem: Kurdisch lernen — Wörterbuch, Alphabet, SM-2" },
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
      { id: "entries", label: "Buchungen & Budget", icon: "◫", tab: "finanzen" },
      { id: "invest", label: "Invest AI", icon: "◈", tab: "investai" },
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
      { id: "graph3d", label: "Graph 3D", icon: "🕸", tab: "wissensgraph" },
      { id: "gargantua", label: "Gargantua", icon: "🕳", tab: "gargantua", description: "Kino-Ansicht: deine Daten kreisen um das schwarze Loch" },
      { id: "zeitkapsel", label: "Zeitkapsel", icon: "🕰", tab: "zeitkapsel" },
      { id: "projects", label: "Projekte", icon: "▤", tab: "projects" },
      { id: "docs", label: "Dokumente", icon: "▧", tab: "dokumente" },
      { id: "ai", label: "RED AI", icon: "AI", tab: "redai" },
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
      { id: "brain", label: "Notizen (Brain)", icon: "◬", tab: "wissen" },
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
    label: "RED Health OS",
    shortLabel: "Health",
    icon: "♡",
    accent: "#34d399",
    tone: "Body operating system",
    summary: "Today Score, Hydration, Schlaf, Gewicht/BMI, Blutdruck, Recovery und Challenges — aus echten Daten.",
    tab: "health",
    nav: [
      { id: "overview", label: "Dashboard", icon: "⌂", tab: "health", description: "Today Score, Recovery und echte Health-Kennzahlen" },
      { id: "metrics", label: "Health-Daten", icon: "♡", tab: "gesundheit", description: "Wasser, Schlaf, Gewicht/BMI, Blutdruck" },
      { id: "challenges", label: "Challenges", icon: "✓", tab: "gewohnheiten", description: "Gewohnheiten und Serien" },
      { id: "goals", label: "Goals", icon: "◎", tab: "ziele", description: "Körper- und Fitnessziele" },
      { id: "analytics", label: "Analytics", icon: "▥", tab: "statistik", description: "Heatmaps und Berichte" },
      { id: "coach", label: "AI Coach", icon: "AI", tab: "redai", description: "Trainer via RED Council" },
      { id: "knowledge", label: "Knowledge", icon: "□", tab: "wissen", description: "Health-Wissen im Brain" },
      { id: "settings", label: "Settings", icon: "⚙", tab: "settings", description: "Datenschutz und Ziele" },
      { id: "studio", label: "RED Studio", icon: "🎛", tab: "studio", description: "Navigation selbst gestalten: Sichtbarkeit, Reihenfolge, Namen" },
    ],
  },
  {
    id: "alltag",
    label: "Alltag",
    shortLabel: "Alltag",
    icon: "✦",
    accent: "#fbbf24",
    tone: "Daily life",
    summary: "Einkauf, Erinnerungen, Kontakte, Rezepte, Bücher, Auto, Notfall.",
    tab: "alltag",
    nav: [
      { id: "overview", label: "Übersicht", icon: "⌂", tab: "alltag" },
      { id: "einkauf", label: "Einkaufsliste", icon: "▤", tab: "einkaufsliste" },
      { id: "erinnerungen", label: "Erinnerungen", icon: "◷", tab: "erinnerungen" },
      { id: "kontakte", label: "Kontakte", icon: "◉", tab: "kontakte" },
      { id: "rezepte", label: "Rezepte", icon: "▦", tab: "rezepte" },
      { id: "buecher", label: "Bücher", icon: "□", tab: "buecher" },
      { id: "auto", label: "Auto", icon: "◫", tab: "auto" },
      { id: "notfall", label: "Notfall", icon: "✚", tab: "notfall" },
    ],
  },
  {
    id: "atlas",
    label: "RED Atlas",
    shortLabel: "Atlas",
    icon: "🗺️",
    accent: "#38bdf8",
    tone: "Mobility",
    summary: "Karte, Schweiz, Basel, ÖV, Routen, Orte und Wetter.",
    tab: "atlas",
    nav: [
      { id: "overview", label: "Übersicht", icon: "⌂", tab: "atlas", description: "Karte, ÖV-Status, Abfahrten und CEO-Empfehlung" },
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
      { id: "rat", label: "RED Rat", icon: "⚖️", tab: "rat", description: "Multi-Agenten-Debatte mit CEO-Verdichtung" },
      { id: "memory", label: "Memory", icon: "◬", tab: "wissen" },
    ],
  },
  {
    id: "lab",
    label: "RED Lab",
    shortLabel: "Lab",
    icon: "🔬",
    accent: "#22d3ee",
    tone: "Was wäre wenn?",
    summary: "Szenarien durchspielen und Ideen simulieren.",
    tab: "simulator",
    nav: [
      { id: "overview", label: "Übersicht", icon: "🔬", tab: "simulator", description: "Simulationen und Was-wäre-wenn-Szenarien" },
    ],
  },
  {
    id: "story",
    label: "RED Story",
    shortLabel: "Story",
    icon: "📖",
    accent: "#fb7185",
    tone: "Dein Leben als Geschichte",
    summary: "Deine Woche als Film — Kapitel, Momente, Erfolge.",
    tab: "wochenfilm",
    nav: [
      { id: "overview", label: "Übersicht", icon: "📖", tab: "wochenfilm", description: "Wochen-Film und Lebensgeschichte" },
    ],
  },
  {
    id: "explorer",
    label: "RED Explorer",
    shortLabel: "Explorer",
    icon: "🧭",
    accent: "#7dd3fc",
    tone: "Geführter Drilldown",
    summary: "Wähle etwas und zieh weiter — Verbindungen durch dein ganzes Wissen.",
    tab: "explorer",
    nav: [
      { id: "overview", label: "Übersicht", icon: "🧭", tab: "explorer", description: "Startpunkt wählen, Verbindungen erkunden, hinspringen" },
    ],
  },
  {
    id: "puzzle",
    label: "RED Puzzle",
    shortLabel: "Puzzle",
    icon: "🧩",
    accent: "#a78bfa",
    tone: "Selbst-Diagnose",
    summary: "Das System prüft sich selbst: Duplikate, kaputte Links, Waisen, Karten-Probleme.",
    tab: "puzzle",
    nav: [
      { id: "overview", label: "Übersicht", icon: "🧩", tab: "puzzle", description: "Befunde ansehen und beheben" },
    ],
  },
  {
    id: "tutor",
    label: "RED Tutor",
    shortLabel: "Tutor",
    icon: "🎓",
    accent: "#38bdf8",
    tone: "Geführte Lektionen",
    summary: "Lektionen mit Text, eingebetteten Karten und Quiz — Fortschritt pro Lektion.",
    tab: "tutor",
    nav: [
      { id: "overview", label: "Lektionen", icon: "🎓", tab: "tutor", description: "Lektion wählen und durcharbeiten" },
    ],
  },
  {
    id: "automationen",
    label: "RED Automations",
    shortLabel: "Automations",
    icon: "⚙️",
    accent: "#22c55e",
    tone: "wenn → dann",
    summary: "Einfache lokale Regeln, die für dich mitdenken — transparent & abschaltbar.",
    tab: "automationen",
    nav: [
      { id: "overview", label: "Regeln", icon: "⚙️", tab: "automationen", description: "Regeln ein/aus, Status, Protokoll" },
    ],
  },
  {
    id: "arena",
    label: "RED Arena",
    shortLabel: "Arena",
    icon: "🎮",
    accent: "#f43f5e",
    tone: "Wissens-Roguelike",
    summary: "Ein echtes Spiel: überlebe die Wellen, der Kampf wird von deinen Lernkarten gespeist.",
    tab: "arena",
    nav: [
      { id: "overview", label: "Spielen", icon: "🎮", tab: "arena", description: "RED Arena starten" },
    ],
  },
  {
    id: "lernlabor",
    label: "RED Lernlabor",
    shortLabel: "Lernlabor",
    icon: "🔬",
    accent: "#818cf8",
    tone: "Lern-Analytik",
    summary: "Aktivitäts-Heatmap, Schwächen-Radar und Leitner-Box — deine Lerndaten sichtbar.",
    tab: "lernlabor",
    nav: [
      { id: "overview", label: "Übersicht", icon: "🔬", tab: "lernlabor", description: "Heatmap, Radar, Leitner-Box" },
    ],
  },
  {
    id: "werkstatt",
    label: "RED Kartenwerkstatt",
    shortLabel: "Werkstatt",
    icon: "🛠",
    accent: "#f59e0b",
    tone: "Karten bauen",
    summary: "Bulk-Import, Lückentext-Karten und ein Prüfungs-Trainer.",
    tab: "werkstatt",
    nav: [
      { id: "overview", label: "Werkstatt", icon: "🛠", tab: "werkstatt", description: "Karten erzeugen & Prüfung üben" },
    ],
  },
  {
    id: "sprachlabor",
    label: "RED Sprachlabor",
    shortLabel: "Sprachlabor",
    icon: "🎧",
    accent: "#2dd4bf",
    tone: "Hören & Sätze",
    summary: "Hörquiz und Satz-Trainer über deine LEXIS-Wörter.",
    tab: "sprachlabor",
    nav: [
      { id: "overview", label: "Übungen", icon: "🎧", tab: "sprachlabor", description: "Hörquiz & Satz-Trainer" },
    ],
  },
  {
    id: "budget",
    label: "RED Budget",
    shortLabel: "Budget",
    icon: "💰",
    accent: "#22c55e",
    tone: "Umschlag-Budgets",
    summary: "Monatsbudgets je Kategorie, Abo-Erkennung und Bilanz-Verlauf.",
    tab: "budget",
    nav: [
      { id: "overview", label: "Übersicht", icon: "💰", tab: "budget", description: "Budgets, Abos, Verlauf" },
    ],
  },
  {
    id: "fokus",
    label: "RED Fokus",
    shortLabel: "Fokus",
    icon: "✅",
    accent: "#f472b6",
    tone: "Aufgaben-Zentrale",
    summary: "Alle offenen Aufgaben, Hausaufgaben und fälligen Ziele an einem Ort.",
    tab: "fokus",
    nav: [
      { id: "overview", label: "Aufgaben", icon: "✅", tab: "fokus", description: "Alles Offene gebündelt" },
    ],
  },
  {
    id: "wohl",
    label: "RED Wohl",
    shortLabel: "Wohl",
    icon: "🌿",
    accent: "#34d399",
    tone: "Stimmung & Energie",
    summary: "Privates Stimmungs-/Energie-Tagebuch mit Trend und Gewohnheits-Zusammenhang.",
    tab: "wohl",
    nav: [
      { id: "overview", label: "Heute", icon: "🌿", tab: "wohl", description: "Stimmung & Energie festhalten" },
    ],
  },
  {
    id: "alltaghelfer",
    label: "RED Alltag-Helfer",
    shortLabel: "Alltag",
    icon: "🧺",
    accent: "#fb923c",
    tone: "Kochen & Kontakte",
    summary: "Rezept-Zutaten auf die Einkaufsliste und kommende Geburtstage im Blick.",
    tab: "alltaghelfer",
    nav: [
      { id: "overview", label: "Helfer", icon: "🧺", tab: "alltaghelfer", description: "Rezept→Einkauf & Geburtstage" },
    ],
  },
  {
    id: "suche",
    label: "RED Suche",
    shortLabel: "Suche",
    icon: "🔎",
    accent: "#60a5fa",
    tone: "Volltext über alles",
    summary: "Schnelle Suche über Notizen, Karten, Ziele, Kontakte & mehr — mit gespeicherten Suchen.",
    tab: "suche",
    nav: [
      { id: "overview", label: "Suchen", icon: "🔎", tab: "suche", description: "Volltextsuche + gespeicherte Suchen" },
    ],
  },
  {
    id: "wrapped",
    label: "RED Wrapped",
    shortLabel: "Wrapped",
    icon: "🎁",
    accent: "#e879f9",
    tone: "Rückblick",
    summary: "Dein RED-Jahr/Monat in Zahlen — spielerischer Rückblick aus deinen Daten.",
    tab: "wrapped",
    nav: [
      { id: "overview", label: "Rückblick", icon: "🎁", tab: "wrapped", description: "Deine Zahlen im Zeitraum" },
    ],
  },
  {
    id: "erfolge",
    label: "RED Erfolge",
    shortLabel: "Erfolge",
    icon: "🏅",
    accent: "#facc15",
    tone: "Achievements",
    summary: "Badges, Level und LifeScore an einem Ort.",
    tab: "erfolge",
    nav: [
      { id: "overview", label: "Erfolge", icon: "🏅", tab: "erfolge", description: "Abzeichen, Level, LifeScore" },
    ],
  },
  {
    id: "pings",
    label: "RED Erinnerungen",
    shortLabel: "Pings",
    icon: "🔔",
    accent: "#38bdf8",
    tone: "Benachrichtigungen",
    summary: "Lokale Erinnerungen an fällige Karten & Aufgaben (opt-in).",
    tab: "pings",
    nav: [
      { id: "overview", label: "Erinnerungen", icon: "🔔", tab: "pings", description: "Benachrichtigungen aktivieren" },
    ],
  },
  {
    id: "neu",
    label: "Was ist neu",
    shortLabel: "Neu",
    icon: "🆕",
    accent: "#c084fc",
    tone: "Changelog",
    summary: "Die zuletzt gebauten Bereiche — mit Direktsprung.",
    tab: "neu",
    nav: [
      { id: "overview", label: "Neu", icon: "🆕", tab: "neu", description: "Was ist neu in RED" },
    ],
  },
  {
    id: "palette",
    label: "RED Palette",
    shortLabel: "Palette",
    icon: "🎨",
    accent: "#f0abfc",
    tone: "Akzentfarben",
    summary: "Fertige Farb-Paletten und ein eigener Akzent-Picker — live in der ganzen App.",
    tab: "palette",
    nav: [
      { id: "overview", label: "Farben", icon: "🎨", tab: "palette", description: "Palette wählen" },
    ],
  },
  {
    id: "konjugation",
    label: "RED Konjugation",
    shortLabel: "Konjugation",
    icon: "🔤",
    accent: "#f472b6",
    tone: "Verben-Trainer",
    summary: "Kurmancî-Verben in der Gegenwart üben (Multiple Choice).",
    tab: "konjugation",
    nav: [
      { id: "overview", label: "Üben", icon: "🔤", tab: "konjugation", description: "Verben konjugieren" },
    ],
  },
  {
    id: "sprachreport",
    label: "RED Sprachreport",
    shortLabel: "Sprachreport",
    icon: "📊",
    accent: "#2dd4bf",
    tone: "Sprach-Fortschritt",
    summary: "Wochenüberblick deiner LEXIS-Sprache: Wörter, Streak, Themen, Tagesziel.",
    tab: "sprachreport",
    nav: [
      { id: "overview", label: "Report", icon: "📊", tab: "sprachreport", description: "Sprach-Fortschritt" },
    ],
  },
  {
    id: "wochenplan",
    label: "RED Wochenplan",
    shortLabel: "Wochenplan",
    icon: "🗓",
    accent: "#34d399",
    tone: "7-Tage-Lernplan",
    summary: "Abgeleiteter Lernplan für die Woche: Prüfungen, Recall, LEXIS, schwaches Fach.",
    tab: "wochenplan",
    nav: [
      { id: "overview", label: "Woche", icon: "🗓", tab: "wochenplan", description: "7-Tage-Lernplan" },
    ],
  },
  {
    id: "anatomy",
    label: "RED Human",
    shortLabel: "Anatomie",
    icon: "🧬",
    accent: "#f472b6",
    tone: "Digitale Anatomie",
    summary: "Erkunde den Körper in Pseudo-3D: Organe, Schichten, Wissen und Quiz.",
    tab: "anatomy",
    nav: [
      { id: "overview", label: "Körper", icon: "🧬", tab: "anatomy", description: "Anatomie-Explorer" },
    ],
  },
  {
    id: "space",
    label: "RED Space",
    shortLabel: "Space",
    icon: "🚀",
    accent: "#fbbf24",
    tone: "Das Sonnensystem",
    summary: "Fliege durch das Sonnensystem: Planeten, Monde und Fakten in Pseudo-3D.",
    tab: "space",
    nav: [
      { id: "overview", label: "Sonnensystem", icon: "🚀", tab: "space", description: "Planeten-Explorer" },
    ],
  },
  {
    id: "earth",
    label: "RED Earth",
    shortLabel: "Earth",
    icon: "🌍",
    accent: "#34d399",
    tone: "Der Globus",
    summary: "Drehe die Erde: Kontinente, Städte und Naturwunder erkunden.",
    tab: "earth",
    nav: [
      { id: "overview", label: "Globus", icon: "🌍", tab: "earth", description: "Erd-Explorer" },
    ],
  },
  {
    id: "ocean",
    label: "RED Ocean",
    shortLabel: "Ocean",
    icon: "🌊",
    accent: "#38bdf8",
    tone: "Die Ozeane",
    summary: "Tauche von der Oberfläche bis in die Tiefsee — Schichten und Lebewesen.",
    tab: "ocean",
    nav: [
      { id: "overview", label: "Tiefen", icon: "🌊", tab: "ocean", description: "Ozean-Explorer" },
    ],
  },
  {
    id: "galerie",
    label: "RED Galerie",
    shortLabel: "Galerie",
    icon: "🏛",
    accent: "#e8b339",
    tone: "Das Wissens-Museum",
    summary: "Kuratierte Themen-Flügel: Dinosaurier, Raumfahrt, Kunst, Technik, Geschichte.",
    tab: "galerie",
    nav: [
      { id: "overview", label: "Ausstellung", icon: "🏛", tab: "galerie", description: "Wissens-Museum" },
    ],
  },
  {
    id: "city",
    label: "RED City",
    shortLabel: "City",
    icon: "🏙",
    accent: "#a78bfa",
    tone: "Wissen als Stadt",
    summary: "Deine Daten als Stadt — Gebäude wachsen mit dem Wissen; Antippen öffnet den Bereich.",
    tab: "city",
    nav: [
      { id: "overview", label: "Stadt", icon: "🏙", tab: "city", description: "Wissens-Stadt" },
    ],
  },
  {
    id: "workshop",
    label: "RED Workshop",
    shortLabel: "Workshop",
    icon: "🔧",
    accent: "#f59e0b",
    tone: "Werkzeug-Explorer",
    summary: "Werkzeuge erkunden: Bohrmaschine, Multimeter, Säge & Co. — Aufbau und Funktion.",
    tab: "workshop",
    nav: [
      { id: "overview", label: "Werkzeuge", icon: "🔧", tab: "workshop", description: "Werkzeug-Explorer" },
    ],
  },
  {
    id: "garage",
    label: "RED Garage",
    shortLabel: "Garage",
    icon: "🚗",
    accent: "#ef4444",
    tone: "Auto-Explorer",
    summary: "Das Auto erkunden: Motor, Getriebe, Bremsen, Batterie — wie ein Fahrzeug funktioniert.",
    tab: "garage",
    nav: [
      { id: "overview", label: "Fahrzeug", icon: "🚗", tab: "garage", description: "Auto-Explorer" },
    ],
  },
  {
    id: "engineer",
    label: "RED Engineer",
    shortLabel: "Engineer",
    icon: "⚙️",
    accent: "#22d3ee",
    tone: "Mechanik-Explorer",
    summary: "Mechanik erkunden: Zahnräder, Hebel, Hydraulik, Turbinen — die Prinzipien der Technik.",
    tab: "engineer",
    nav: [
      { id: "overview", label: "Mechanik", icon: "⚙️", tab: "engineer", description: "Mechanik-Explorer" },
    ],
  },
  {
    id: "electric",
    label: "RED Electric",
    shortLabel: "Electric",
    icon: "⚡",
    accent: "#facc15",
    tone: "Schaltungs-Explorer",
    summary: "Elektronik erkunden: Batterie, Widerstand, LED, Arduino — wie ein Stromkreis arbeitet.",
    tab: "electric",
    nav: [
      { id: "overview", label: "Schaltung", icon: "⚡", tab: "electric", description: "Elektronik-Explorer" },
    ],
  },
  {
    id: "labor",
    label: "RED Labor",
    shortLabel: "Labor",
    icon: "🧪",
    accent: "#4ade80",
    tone: "Experimente-Explorer",
    summary: "Virtuelle Experimente: Chemie, Physik, Biologie — sicher entdecken und verstehen.",
    tab: "labor",
    nav: [
      { id: "overview", label: "Experimente", icon: "🧪", tab: "labor", description: "Experimente-Explorer" },
    ],
  },
  {
    id: "robotics",
    label: "RED Robotics",
    shortLabel: "Robotics",
    icon: "🤖",
    accent: "#38bdf8",
    tone: "Roboter-Explorer",
    summary: "Roboter aus Modulen: Sensoren, KI-Steuerung, Arme und Räder — wie Maschinen wahrnehmen und handeln.",
    tab: "robotics",
    nav: [
      { id: "overview", label: "Roboter", icon: "🤖", tab: "robotics", description: "Roboter-Explorer" },
    ],
  },
  {
    id: "drone",
    label: "RED Drone",
    shortLabel: "Drone",
    icon: "🛸",
    accent: "#22d3ee",
    tone: "Drohnen-Explorer",
    summary: "Die Drohne verstehen: Rotoren, Flugregler, GPS und Kamera — die Physik des Fliegens.",
    tab: "drone",
    nav: [
      { id: "overview", label: "Drohne", icon: "🛸", tab: "drone", description: "Drohnen-Explorer" },
    ],
  },
  {
    id: "builder",
    label: "RED Builder",
    shortLabel: "Builder",
    icon: "🏗",
    accent: "#f97316",
    tone: "Bauen & Fabrik",
    summary: "Bauen, Materialien und Produktionsketten: von Beton und Stahl bis zur Fabrik Erz → Auto.",
    tab: "builder",
    nav: [
      { id: "overview", label: "Bauwelt", icon: "🏗", tab: "builder", description: "Bau-Explorer" },
    ],
  },
  {
    id: "home3d",
    label: "RED Home",
    shortLabel: "Home",
    icon: "🏠",
    accent: "#f472b6",
    tone: "Zuhause-Explorer",
    summary: "Das Zuhause entdecken: Räume, Smart Home und Energie — Ideen für Komfort und Effizienz.",
    tab: "home3d",
    nav: [
      { id: "overview", label: "Zuhause", icon: "🏠", tab: "home3d", description: "Home-Explorer" },
    ],
  },
  {
    id: "survival",
    label: "RED Survival",
    shortLabel: "Survival",
    icon: "🧭",
    accent: "#84cc16",
    tone: "Überlebenswissen",
    summary: "Grundwissen für den Notfall: Erste Hilfe, Orientierung, Wasser, Feuer und Schutz.",
    tab: "survival",
    nav: [
      { id: "overview", label: "Szenarien", icon: "🧭", tab: "survival", description: "Survival-Explorer" },
    ],
  },
  {
    id: "verbunden",
    label: "RED Verbunden",
    shortLabel: "Verbunden",
    icon: "🌌",
    accent: "#a78bfa",
    tone: "Alles ist verbunden",
    summary: "Die Wissenskette von der Schraube bis zur Geschichte — plus RED Forge, die aus Wissen Ideen schmiedet.",
    tab: "verbunden",
    nav: [
      { id: "overview", label: "Kette", icon: "🌌", tab: "verbunden", description: "Wissenskette + Forge" },
    ],
  },
  {
    id: "digitaltwin",
    label: "RED Digital Twin",
    shortLabel: "Twin",
    icon: "🪞",
    accent: "#a78bfa",
    tone: "Dein digitaler Zwilling",
    summary: "Dein Zuhause als anklickbare Szene — Objekte anlegen, mit Wissen verknüpfen. Alles privat.",
    tab: "digitaltwin",
    nav: [
      { id: "overview", label: "Zwilling", icon: "🪞", tab: "digitaltwin", description: "Digital-Twin-Szene" },
    ],
  },
  {
    id: "datenschutz",
    label: "RED Datenschutz",
    shortLabel: "Datenschutz",
    icon: "🔐",
    accent: "#34d399",
    tone: "Consent & Privatsphäre",
    summary: "Du entscheidest, was das Gerät je verlässt — FADP/GDPR-orientiert.",
    tab: "datenschutz",
    nav: [
      { id: "overview", label: "Übersicht", icon: "🔐", tab: "datenschutz", description: "Einwilligungen, Schutzklassen, Datenquellen" },
    ],
  },
  {
    id: "persona",
    label: "RED Persona",
    shortLabel: "Persona",
    icon: "🎭",
    accent: "#a78bfa",
    tone: "Arbeitsmodi",
    summary: "Rolle wählen — das OS passt Look und Start-Bereich an.",
    tab: "persona",
    nav: [
      { id: "overview", label: "Übersicht", icon: "🎭", tab: "persona", description: "Arbeitsmodi: Student, Profi, Kreativ, Fokus …" },
    ],
  },
  {
    id: "museum",
    label: "RED Museum",
    shortLabel: "Museum",
    icon: "🏛",
    accent: "#e8b339",
    tone: "Deine Trophäenhalle",
    summary: "Deine Erfolge als Vitrinen — wächst mit allem, was du lernst und erreichst.",
    tab: "museum",
    nav: [
      { id: "overview", label: "Übersicht", icon: "🏛", tab: "museum", description: "Erfolge, Meilensteine und Sammlungen" },
    ],
  },
  {
    id: "metro",
    label: "RED Metro",
    shortLabel: "Metro",
    icon: "Ⓜ",
    accent: "#f472b6",
    tone: "Apps als U-Bahn-Netz",
    summary: "Deine Bereiche als Liniennetz — Datenflüsse sichtbar, Station antippen.",
    tab: "metro",
    nav: [
      { id: "overview", label: "Übersicht", icon: "Ⓜ", tab: "metro", description: "Liniennetz aller Bereiche mit fließenden Daten" },
    ],
  },
  {
    id: "memory",
    label: "RED Memory",
    shortLabel: "Memory",
    icon: "🧠",
    accent: "#38bdf8",
    tone: "Erinnern statt suchen",
    summary: "Eine Suche über alle Bereiche — Tresor und Tagebuch bleiben privat.",
    tab: "memory",
    nav: [
      { id: "overview", label: "Übersicht", icon: "🧠", tab: "memory", description: "Volltext-Suche über Notizen, Ziele, Kontakte, Karten …" },
    ],
  },
  {
    id: "intima",
    label: "RED Intima",
    shortLabel: "Intima",
    icon: "❤️",
    accent: "#fb7185",
    tone: "Aufklärung & Beziehungen (18+)",
    summary: "Sachliche Bildung zu Beziehungen, Aufklärung und Gesundheit — privat.",
    tab: "intima",
    nav: [
      { id: "overview", label: "Übersicht", icon: "❤️", tab: "intima", description: "Themen, Quiz, Beziehungskompass, Glossar (18+, privat)" },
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
  discover: "discover",
  lernen: "learning",
  schule: "learning",
  elektriker: "learning",
  flashcards: "learning",
  recall: "learning",
  exam: "learning",
  path: "learning",
  sprachen: "learning",
  lexis: "learning",
  realm: "dashboard",
  finanzen: "finance",
  finance: "finance",
  investai: "finance",
  statistik: "finance",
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
  alltag: "alltag",
  einkaufsliste: "alltag",
  erinnerungen: "alltag",
  kontakte: "alltag",
  rezepte: "alltag",
  buecher: "alltag",
  auto: "alltag",
  notfall: "alltag",
  atlas: "atlas",
  universe: "dashboard",
  singularity: "dashboard",
  simulator: "lab",
  creator: "dashboard",
  missionen: "dashboard",
  autopilot: "dashboard",
  wissensgraph: "knowledge",
  gargantua: "knowledge",
  autokarten: "learning",
  pruefungscoach: "learning",
  wochenfilm: "story",
  ecosystem: "dashboard",
  zeitkapsel: "knowledge",
  rat: "council",
  redai: "council",
  council: "council",
  einstellungen: "settings",
  studio: "settings",
  settings: "settings",
  passwort: "settings",
  intima: "intima",
  memory: "memory",
  metro: "metro",
  museum: "museum",
  persona: "persona",
  datenschutz: "datenschutz",
  explorer: "explorer",
  puzzle: "puzzle",
  tutor: "tutor",
  automationen: "automationen",
  arena: "arena",
  lernlabor: "lernlabor",
  werkstatt: "werkstatt",
  sprachlabor: "sprachlabor",
  budget: "budget",
  fokus: "fokus",
  wohl: "wohl",
  alltaghelfer: "alltaghelfer",
  suche: "suche",
  wrapped: "wrapped",
  erfolge: "erfolge",
  pings: "pings",
  neu: "neu",
  palette: "palette",
  konjugation: "konjugation",
  sprachreport: "sprachreport",
  wochenplan: "wochenplan",
  anatomy: "anatomy",
  space: "space",
  earth: "earth",
  ocean: "ocean",
  galerie: "galerie",
  city: "city",
  workshop: "workshop",
  garage: "garage",
  engineer: "engineer",
  electric: "electric",
  labor: "labor",
  robotics: "robotics",
  drone: "drone",
  builder: "builder",
  home3d: "home3d",
  survival: "survival",
  verbunden: "verbunden",
  digitaltwin: "digitaltwin",
};

/** ✨ Visuelle Handschrift pro Space (gezeichnet von SpaceSignatur.tsx).
 * Spaces ohne Eintrag (documents, settings) bleiben bewusst ruhig. */
export type SignaturArt = "partikel" | "netz" | "puls" | "orbit" | "blitz";
export const SIGNATUR_ART: Partial<Record<SpaceId, SignaturArt>> = {
  dashboard: "orbit",
  learning: "blitz",
  finance: "partikel",
  knowledge: "netz",
  projects: "orbit",
  health: "puls",
  alltag: "partikel",
  atlas: "netz",
  council: "netz",
};

export function getSpace(spaceId: SpaceId): SpaceDefinition {
  return SPACES.find((space) => space.id === spaceId) ?? SPACES[0];
}

export function spaceFromTab(tab: TabId): SpaceId {
  return LEGACY_TAB_TO_SPACE[tab] ?? "dashboard";
}
