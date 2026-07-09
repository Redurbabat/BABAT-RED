import type { TabId } from "../app/redOsSpaces";
import type { DB } from "../database/schema";
import { heutePlan } from "../apps/learning/lexis/services/LexisService";

/* ============================================================
 * 🧭 Navigations-Registry — die 11 Haupt-Domänen der obersten Ebene.
 * Verdichtet die früher ~59 Top-Level-Spaces zu 11 Domänen; die Module
 * erscheinen als Sub-Nav ihrer Domäne. Reine Anzeige-Schicht: Routing,
 * SpaceId und die Module-Registry bleiben unangetastet (jedes Modul rendert
 * weiter über seinen Tab). Alte Hash-Routen (#/lexis …) bleiben gültig.
 * ============================================================ */

/** badge: optionaler Live-Zähler am Nav-Eintrag (LX-016) — klein halten, wird bei jedem Render gerufen. */
export interface NavModul {
  tab: TabId;
  label: string;
  icon: string;
  badge?: (db: DB) => number;
  /** Nachtschicht Block 3: nicht in der Sub-Nav zeigen (Tab bleibt aber gültig —
   * für Breadcrumb, Favoriten, ⌘K und Alt-Links). Muster: Learning-Gruppen. */
  versteckt?: boolean;
}
export interface NavDomain {
  id: string;
  label: string;
  shortLabel: string;
  icon: string;
  accent: string;
  tone: string;
  module: NavModul[];
}

export const DOMAINS: NavDomain[] = [
  {
    id: "home", label: "Home", shortLabel: "Home", icon: "🏠", accent: "#f472b6", tone: "Dein Start",
    module: [
      { tab: "dashboard", label: "Dashboard", icon: "🏠" },
      { tab: "home", label: "Home", icon: "🏡" },
      { tab: "discover", label: "Entdecken", icon: "✨" },
      { tab: "wrapped", label: "Wrapped", icon: "🎁" },
      { tab: "erfolge", label: "Erfolge", icon: "🏆" },
      { tab: "missionen", label: "Missionen", icon: "🎯" },
      { tab: "statistik", label: "Statistik", icon: "📊" },
      { tab: "wochenfilm", label: "Wochenfilm", icon: "🎬" },
      { tab: "zeitmaschine", label: "Zeitmaschine", icon: "⏳" },
      { tab: "energie", label: "Energy", icon: "⚡" },
      { tab: "zukunft", label: "Zukunft", icon: "🔮" },
      { tab: "lifegps", label: "Life GPS", icon: "🧭" },
      { tab: "zeitkapsel", label: "Zeitkapsel", icon: "🕰" },
      { tab: "atlas", label: "Atlas", icon: "🗺" },
      { tab: "reisen", label: "Reisen", icon: "✈️" },
      { tab: "neu", label: "Neu", icon: "🆕" },
      { tab: "pings", label: "Erinnerungen", icon: "🔔" },
    ],
  },
  {
    id: "learning", label: "Learning", shortLabel: "Learning", icon: "🎓", accent: "#7dd3fc", tone: "Lernen & Wissen",
    /* Nachtschicht Block 3 (A3: max. 4 Unterseiten): sichtbar sind App-Home +
     * 4 Gruppen; alle alten Tabs bleiben GÜLTIG (versteckt) — sie rendern in den
     * Gruppen als Unteransichten und funktionieren weiter als Direkt-Links. */
    module: [
      { tab: "learning", label: "Übersicht", icon: "🎓" },
      { tab: "lernheute", label: "Heute", icon: "🌅", badge: (db) => heutePlan(db).wdh.length },
      { tab: "schuleelektro", label: "Schule & Elektro", icon: "🏫" },
      { tab: "sprachen", label: "Sprachen", icon: "🗣" },
      { tab: "lernwerkstatt", label: "Werkstatt & Statistik", icon: "🛠" },
      { tab: "lernen", label: "Lernen", icon: "📖", versteckt: true },
      { tab: "lexis", label: "Lexis", icon: "🗣", versteckt: true },
      { tab: "flashcards", label: "Karten", icon: "🃏", versteckt: true },
      { tab: "challenges", label: "Challenges", icon: "🏁", versteckt: true },
      { tab: "lexisstats", label: "Lexis-Statistik", icon: "📊", versteckt: true },
      { tab: "lexisgraph", label: "Lern-Graph", icon: "🕸", versteckt: true },
      { tab: "wordgalaxy", label: "Word-Galaxy", icon: "🌌", versteckt: true },
      { tab: "reader", label: "Reader", icon: "📖", versteckt: true },
      { tab: "recall", label: "Recall", icon: "🔁", versteckt: true },
      { tab: "path", label: "Pfad", icon: "🧭", versteckt: true },
      { tab: "lernstoff", label: "Lernstoff", icon: "📥", versteckt: true },
      { tab: "exam", label: "Prüfung", icon: "📝", versteckt: true },
      { tab: "pruefungscoach", label: "Coach", icon: "🎯", versteckt: true },
      { tab: "tutor", label: "Tutor", icon: "👨‍🏫", versteckt: true },
      { tab: "arena", label: "Arena", icon: "🎮", versteckt: true },
      { tab: "lernlabor", label: "Lernlabor", icon: "🔬", versteckt: true },
      { tab: "werkstatt", label: "Kartenwerkstatt", icon: "🛠", versteckt: true },
      { tab: "autokarten", label: "Auto-Karten", icon: "⚙️", versteckt: true },
      { tab: "konjugation", label: "Konjugation", icon: "🔤", versteckt: true },
      { tab: "sprachlabor", label: "Sprachlabor", icon: "🧪", versteckt: true },
      { tab: "sprachreport", label: "Sprachreport", icon: "📈", versteckt: true },
      { tab: "schule", label: "Schule", icon: "🏫", versteckt: true },
      { tab: "elektriker", label: "Elektriker", icon: "⚡", versteckt: true },
    ],
  },
  {
    id: "brain", label: "Brain", shortLabel: "Brain", icon: "🧠", accent: "#a78bfa", tone: "Zweites Gehirn",
    module: [
      { tab: "zwilling", label: "RED Twin", icon: "🪞" },
      { tab: "wissen", label: "Notizen", icon: "🧠" },
      { tab: "versionen", label: "Versionen", icon: "🕰" },
      { tab: "reasoning", label: "Reasoning", icon: "🔁" },
      { tab: "memoryrank", label: "MemoryRank", icon: "🏅" },
      { tab: "dna", label: "Knowledge DNA", icon: "🧬" },
      { tab: "verbindungen", label: "Verbindungen", icon: "🔗" },
      { tab: "luecken", label: "Wissenslücken", icon: "🧭" },
      { tab: "widerspruch", label: "Widersprüche", icon: "⚖️" },
      { tab: "chancen", label: "Chancen", icon: "💡" },
      { tab: "zins", label: "Zinseszins", icon: "📈" },
      { tab: "wiki", label: "Wikipedia", icon: "📖" },
      { tab: "handbuch", label: "Handbuch", icon: "📘" },
      { tab: "mentor", label: "Mentor", icon: "🧑‍🏫" },
      { tab: "muster", label: "Schatten", icon: "🕶" },
      { tab: "lesestoff", label: "Bücher-Netz", icon: "📚" },
      { tab: "gedankenkette", label: "Gedankenketten", icon: "🧩" },
      { tab: "essenz", label: "Essenz", icon: "🔺" },
      { tab: "wissensgraph", label: "Graph", icon: "🕸" },
      { tab: "gargantua", label: "Gargantua", icon: "🌌" },
      { tab: "memory", label: "Memory", icon: "💾" },
      { tab: "suche", label: "Suche", icon: "🔍" },
      { tab: "explorer", label: "Explorer", icon: "🧭" },
      { tab: "puzzle", label: "Puzzle", icon: "🧩" },
    ],
  },
  {
    id: "projects", label: "Projects", shortLabel: "Projects", icon: "📌", accent: "#f59e0b", tone: "Alltag & Vorhaben",
    module: [
      { tab: "projects", label: "Übersicht", icon: "📌" },
      { tab: "ziele", label: "Ziele", icon: "🎯" },
      { tab: "inventar", label: "Inventar", icon: "📦" },
      { tab: "business", label: "Business", icon: "💼" },
      { tab: "contentplan", label: "Content-Plan", icon: "🎥" },
      { tab: "kalender", label: "Kalender", icon: "📅" },
      { tab: "baustelle", label: "Baustelle", icon: "🏗" },
      { tab: "erinnerungen", label: "Erinnerungen", icon: "⏰" },
      { tab: "wochenplan", label: "Wochenplan", icon: "🗓" },
      { tab: "gewohnheiten", label: "Gewohnheiten", icon: "✅" },
      { tab: "fokus", label: "Fokus", icon: "🎯" },
      { tab: "alltaghelfer", label: "Alltag-Helfer", icon: "🧰" },
      { tab: "auto", label: "Auto", icon: "🚗" },
      { tab: "buecher", label: "Bücher", icon: "📚" },
      { tab: "rezepte", label: "Rezepte", icon: "🍳" },
      { tab: "mealplan", label: "Mealplan", icon: "🍽" },
      { tab: "einkaufsliste", label: "Einkauf", icon: "🛒" },
      { tab: "kontakte", label: "Kontakte", icon: "👥" },
      { tab: "tagebuch", label: "Tagebuch", icon: "📔" },
    ],
  },
  {
    id: "finance", label: "Finance", shortLabel: "Finance", icon: "💰", accent: "#22c55e", tone: "Geld & Investment",
    module: [
      { tab: "finance", label: "Übersicht", icon: "💰" },
      { tab: "finanzen", label: "Finanzen", icon: "💵" },
      { tab: "investai", label: "Invest AI", icon: "📈" },
      { tab: "tradingjournal", label: "Trading-Journal", icon: "📓" },
      { tab: "budget", label: "Budget", icon: "🧧" },
    ],
  },
  {
    id: "health", label: "Health", shortLabel: "Health", icon: "❤️", accent: "#ef4444", tone: "Körper & Wohl",
    module: [
      { tab: "health", label: "Übersicht", icon: "❤️" },
      { tab: "gesundheit", label: "Gesundheit", icon: "🩺" },
      { tab: "gym", label: "Gym", icon: "🏋️" },
      { tab: "anatomy", label: "Anatomie", icon: "🧬" },
      { tab: "intima", label: "Intima", icon: "❤️‍🔥" },
      { tab: "wohl", label: "Wohl", icon: "🌿" },
      { tab: "notfall", label: "Notfall", icon: "🚨" },
      { tab: "survival", label: "Survival", icon: "🧭" },
    ],
  },
  {
    id: "documents", label: "Documents", shortLabel: "Docs", icon: "📄", accent: "#38bdf8", tone: "Dateien & Datenschutz",
    module: [
      { tab: "documents", label: "Übersicht", icon: "📄" },
      { tab: "dokumente", label: "Dokumente", icon: "🗂" },
      { tab: "pdftools", label: "PDF-Werkzeuge", icon: "📄" },
      { tab: "datenschutz", label: "Datenschutz", icon: "🔐" },
    ],
  },
  {
    id: "universe", label: "Universe", shortLabel: "Universe", icon: "🌌", accent: "#8b5cf6", tone: "Erkundbare Welten",
    module: [
      { tab: "realm", label: "Realm", icon: "🏰" },
      { tab: "universe", label: "Universum", icon: "🌌" },
      { tab: "verbunden", label: "Verbunden", icon: "🌌" },
      { tab: "digitaltwin", label: "Digital Twin", icon: "🪞" },
      { tab: "space", label: "Space", icon: "🚀" },
      { tab: "earth", label: "Earth", icon: "🌍" },
      { tab: "ocean", label: "Ocean", icon: "🌊" },
      { tab: "galerie", label: "Galerie", icon: "🏛" },
      { tab: "city", label: "City", icon: "🏙" },
      { tab: "metro", label: "Metro", icon: "Ⓜ" },
      { tab: "museum", label: "Museum", icon: "🏺" },
      { tab: "singularity", label: "Singularity", icon: "🕳" },
    ],
  },
  {
    id: "ai", label: "AI Council", shortLabel: "AI", icon: "🤖", accent: "#22d3ee", tone: "Agenten & Reasoning",
    module: [
      { tab: "redos", label: "RED OS", icon: "🖥" },
      { tab: "redmax", label: "RED MAX", icon: "🟥" },
      { tab: "council", label: "Übersicht", icon: "🤖" },
      { tab: "redai", label: "RED AI", icon: "💬" },
      { tab: "rat", label: "Rat", icon: "⚖️" },
      { tab: "entscheidung", label: "Decision Sim", icon: "🎲" },
      { tab: "autopilot", label: "Autopilot", icon: "🛸" },
      { tab: "automationen", label: "Automationen", icon: "⚙️" },
      { tab: "simulator", label: "Simulator", icon: "🔮" },
      { tab: "creator", label: "Creator", icon: "🎨" },
      { tab: "persona", label: "Persona", icon: "🎭" },
      { tab: "ops", label: "RED Ops", icon: "⚙️" },
      { tab: "prompts", label: "Prompts", icon: "📚" },
      { tab: "trust", label: "RED Trust", icon: "🛡" },
      { tab: "conductor", label: "RED Conductor", icon: "🔁" },
      { tab: "skills", label: "RED Skills", icon: "🧩" },
    ],
  },
  {
    id: "tools", label: "Tools", shortLabel: "Tools", icon: "🔧", accent: "#fb923c", tone: "Werkzeug & Technik",
    module: [
      { tab: "workshop", label: "Workshop", icon: "🔧" },
      { tab: "garage", label: "Garage", icon: "🚗" },
      { tab: "engineer", label: "Engineer", icon: "⚙️" },
      { tab: "electric", label: "Electric", icon: "⚡" },
      { tab: "labor", label: "Labor", icon: "🧪" },
      { tab: "robotics", label: "Robotics", icon: "🤖" },
      { tab: "drone", label: "Drone", icon: "🛸" },
      { tab: "builder", label: "Builder", icon: "🏗" },
      { tab: "home3d", label: "Home", icon: "🏠" },
      { tab: "redcode", label: "RED Code", icon: "🧰" },
      { tab: "sidecars", label: "Sidecars", icon: "🔌" },
      { tab: "audionotiz", label: "Audio-Notiz", icon: "🎙" },
      { tab: "crawl", label: "Web→Notiz", icon: "🕸" },
      { tab: "webagent", label: "Web-Agent", icon: "🌐" },
    ],
  },
  {
    id: "settings", label: "Settings", shortLabel: "Settings", icon: "⚙️", accent: "#94a3b8", tone: "System & Look",
    module: [
      { tab: "settings", label: "Einstellungen", icon: "⚙️" },
      { tab: "fehlerlog", label: "Fehler-Log", icon: "🩺" },
      { tab: "module", label: "Module", icon: "🎚" },
      { tab: "leistung", label: "Leistung", icon: "📉" },
      { tab: "papierkorb", label: "Papierkorb", icon: "🗑" },
      { tab: "palette", label: "Palette", icon: "🎨" },
      { tab: "studio", label: "Studio", icon: "🎛" },
      { tab: "ecosystem", label: "Ecosystem", icon: "🌐" },
      { tab: "passwort", label: "Tresor", icon: "🔐" },
    ],
  },
];

/** Erster Tab einer Domäne — geöffnet, wenn man die Domänen-Kachel klickt. */
export function domainHome(d: NavDomain): TabId {
  return d.module[0].tab;
}

/** Domäne, die den aktiven Tab enthält (für Highlight + Sub-Nav). */
export function domainVonTab(tab: TabId): NavDomain {
  return DOMAINS.find((d) => d.module.some((m) => m.tab === tab)) ?? DOMAINS[0];
}

/** ⭐ Lookup Tab → {label, icon} über alle Domänen (für Favoriten-Reihe u. a.). */
let tabMetaCache: Partial<Record<TabId, NavModul>> | null = null;
export function alleTabsMitMeta(): Partial<Record<TabId, NavModul>> {
  if (!tabMetaCache) {
    tabMetaCache = {};
    for (const d of DOMAINS) for (const m of d.module) tabMetaCache[m.tab] = m;
  }
  return tabMetaCache;
}
