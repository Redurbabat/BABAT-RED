import type { TabId } from "../app/redOsSpaces";
import type { DB } from "../database/schema";
import { iso } from "../utils/date";

/* 🔢 Badge-Rechner LAZY (Boot-Pfad-Regel aus core/module.ts): heutePlan/
 * budgetUebersicht kommen per dynamischem import() aus navigationBadges.ts —
 * bis dahin zeigen die zwei Badges 0. Nach dem Laden stößt "red-badges" die
 * Shell an (gleiches Muster wie red-module-flags). */
const badgeFns: {
  heutePlan?: typeof import("./navigationBadges").heutePlan;
  budgetUebersicht?: typeof import("./navigationBadges").budgetUebersicht;
  dringendeSignale?: typeof import("./navigationBadges").dringendeSignale;
  countdownsBald?: typeof import("./navigationBadges").countdownsBald;
} = {};
void import("./navigationBadges").then((m) => {
  badgeFns.heutePlan = m.heutePlan;
  badgeFns.budgetUebersicht = m.budgetUebersicht;
  badgeFns.dringendeSignale = m.dringendeSignale;
  badgeFns.countdownsBald = m.countdownsBald;
  if (typeof window !== "undefined") window.dispatchEvent(new Event("red-badges"));
}).catch(() => { /* Badges sind Komfort — die Nav läuft auch ohne */ });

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
    id: "home", label: "Start", shortLabel: "Start", icon: "🏠", accent: "#e0404d", tone: "Dein Start",
    module: [
      { tab: "dashboard", label: "Dashboard", icon: "🏠" },
      { tab: "mitarbeiter", label: "RED Mitarbeiter", icon: "🤝", badge: (db) => badgeFns.dringendeSignale?.(db) ?? 0 },
      { tab: "rueckblick", label: "Rückblick", icon: "🏆" },
      { tab: "kompass", label: "Kompass", icon: "🧭" },
      { tab: "countdowns", label: "Countdowns", icon: "📅", badge: () => badgeFns.countdownsBald?.() ?? 0 },
      { tab: "unterhaltung", label: "Unterhaltung", icon: "🎬" },
      { tab: "unterwegs", label: "Unterwegs", icon: "🗺" },
      { tab: "homemehr", label: "Weitere Module", icon: "📌" },
      { tab: "lesezeichen", label: "Lesezeichen", icon: "📚" , versteckt: true },
      { tab: "geschenke", label: "Geschenke", icon: "🎁" , versteckt: true },
      { tab: "feiertage", label: "Feiertage", icon: "📅" , versteckt: true },
      { tab: "watchlist", label: "Watchlist", icon: "🎬" , versteckt: true },
      { tab: "kino", label: "RED Kino", icon: "🎞" , versteckt: true },
      { tab: "radio", label: "RED Radio", icon: "📻" , versteckt: true },
      { tab: "music", label: "Musik", icon: "🎵" , versteckt: true },
      { tab: "home", label: "Home", icon: "🏡" , versteckt: true },
      { tab: "discover", label: "Entdecken", icon: "✨" , versteckt: true },
      { tab: "wrapped", label: "Wrapped", icon: "🎁" , versteckt: true },
      { tab: "erfolge", label: "Erfolge", icon: "🏆" , versteckt: true },
      { tab: "missionen", label: "Missionen", icon: "🎯" , versteckt: true },
      { tab: "statistik", label: "Statistik", icon: "📊" , versteckt: true },
      { tab: "wochenfilm", label: "Wochenfilm", icon: "🎬" , versteckt: true },
      { tab: "zeitmaschine", label: "Zeitmaschine", icon: "⏳" , versteckt: true },
      { tab: "energie", label: "Energy", icon: "⚡" , versteckt: true },
      { tab: "zukunft", label: "Zukunft", icon: "🔮" , versteckt: true },
      { tab: "lifegps", label: "Life GPS", icon: "🧭" , versteckt: true },
      { tab: "zeitkapsel", label: "Zeitkapsel", icon: "🕰" , versteckt: true },
      { tab: "atlas", label: "Atlas", icon: "🗺" , versteckt: true },
      { tab: "reisen", label: "Reisen", icon: "✈️" , versteckt: true },
      { tab: "neu", label: "Neu", icon: "🆕" , versteckt: true },
      { tab: "pings", label: "Erinnerungen", icon: "🔔" , versteckt: true },
    ],
  },
  {
    id: "calendar", label: "Kalender", shortLabel: "Kalender", icon: "CAL", accent: "#86aac1", tone: "Zeit & Fokus",
    module: [
      { tab: "kalender", label: "Cockpit", icon: "CAL" },
      { tab: "kalenderheute", label: "Heute", icon: "DAY" },
      { tab: "kalenderwoche", label: "Woche", icon: "WK" },
      { tab: "kalendermonat", label: "Monat", icon: "MO" },
      { tab: "kalenderagenda", label: "Agenda", icon: "LIST" },
      { tab: "kalenderjahr", label: "Jahr", icon: "YR" },
      { tab: "kalenderanalyse", label: "Analyse", icon: "STAT" },
    ],
  },
  {
    id: "learning", label: "Lernen", shortLabel: "Lernen", icon: "🎓", accent: "#62b6cb", tone: "Lernen & Wissen",
    /* Nachtschicht Block 3 (A3: max. 4 Unterseiten): sichtbar sind App-Home +
     * 4 Gruppen; alle alten Tabs bleiben GÜLTIG (versteckt) — sie rendern in den
     * Gruppen als Unteransichten und funktionieren weiter als Direkt-Links. */
    module: [
      { tab: "learning", label: "Übersicht", icon: "🎓" },
      { tab: "lernheute", label: "Heute", icon: "🌅", badge: (db) => badgeFns.heutePlan?.(db).wdh.length ?? 0 },
      { tab: "schuleelektro", label: "Schule & Elektro", icon: "🏫",
        /* 500er #172: fällige, offene Hausaufgaben als Badge (lokale Tagesgrenze) */
        badge: (db) => (db.hausaufgaben || []).filter((h) => !h.done && h.faellig && h.faellig <= iso(new Date())).length },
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
      { tab: "sprachpakete", label: "Sprach-Pakete", icon: "🌍", versteckt: true },
      { tab: "fotovokabeln", label: "Foto-Vokabeln", icon: "📸", versteckt: true },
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
      { tab: "schaltsim", label: "Schalt-Sim", icon: "🔌", versteckt: true },
      { tab: "voltarena", label: "Volt Arena", icon: "🕹", versteckt: true },
    ],
  },
  {
    id: "brain", label: "Brain", shortLabel: "Brain", icon: "🧠", accent: "#8b79c9", tone: "Zweites Gehirn",
    module: [
      { tab: "knowledge", label: "Übersicht", icon: "⌂" },
      { tab: "zwilling", label: "RED Twin", icon: "🪞" },
      { tab: "notizen", label: "Notizen", icon: "📝" },
      { tab: "denknetz", label: "Denk-Netz", icon: "🕸" },
      { tab: "brainanalyse", label: "Analyse", icon: "🧬" },
      { tab: "braincoach", label: "Wissen & Coach", icon: "📚" },
      { tab: "wissen", label: "Notizen", icon: "🧠" , versteckt: true },
      { tab: "versionen", label: "Versionen", icon: "🕰" , versteckt: true },
      { tab: "reasoning", label: "Reasoning", icon: "🔁" , versteckt: true },
      { tab: "memoryrank", label: "MemoryRank", icon: "🏅" , versteckt: true },
      { tab: "dna", label: "Knowledge DNA", icon: "🧬" , versteckt: true },
      { tab: "verbindungen", label: "Verbindungen", icon: "🔗" , versteckt: true },
      { tab: "luecken", label: "Wissenslücken", icon: "🧭" , versteckt: true },
      { tab: "widerspruch", label: "Widersprüche", icon: "⚖️" , versteckt: true },
      { tab: "chancen", label: "Chancen", icon: "💡" , versteckt: true },
      { tab: "zins", label: "Zinseszins", icon: "📈" , versteckt: true },
      { tab: "wiki", label: "Wikipedia", icon: "📖" , versteckt: true },
      { tab: "handbuch", label: "Handbuch", icon: "📘" , versteckt: true },
      { tab: "mentor", label: "Mentor", icon: "🧑‍🏫" , versteckt: true },
      { tab: "zweitgehirn", label: "Zweitgehirn", icon: "🧠" , versteckt: true },
      { tab: "muster", label: "Schatten", icon: "🕶" , versteckt: true },
      { tab: "lesestoff", label: "Bücher-Netz", icon: "📚" , versteckt: true },
      { tab: "gedankenkette", label: "Gedankenketten", icon: "🧩" , versteckt: true },
      { tab: "essenz", label: "Essenz", icon: "🔺" , versteckt: true },
      { tab: "wissensgraph", label: "Graph", icon: "🕸" , versteckt: true },
      { tab: "pflege", label: "Graph-Pflege", icon: "🩺" , versteckt: true },
      { tab: "gargantua", label: "Gargantua", icon: "🌌" , versteckt: true },
      { tab: "memory", label: "Memory", icon: "💾" , versteckt: true },
      { tab: "suche", label: "Suche", icon: "🔍" , versteckt: true },
      { tab: "explorer", label: "Explorer", icon: "🧭" , versteckt: true },
      { tab: "puzzle", label: "Puzzle", icon: "🧩" , versteckt: true },
    ],
  },
  {
    id: "projects", label: "Projekte", shortLabel: "Projekte", icon: "📌", accent: "#c57c53", tone: "Alltag & Vorhaben",
    module: [
      { tab: "projects", label: "Übersicht", icon: "📌" },
      { tab: "planung", label: "Planung", icon: "📅" },
      { tab: "vorhaben", label: "Vorhaben", icon: "🏗" },
      { tab: "haushalt", label: "Haushalt", icon: "🍽" },
      { tab: "routinen", label: "Routinen & Tagebuch", icon: "✅" },
      { tab: "projarbeit", label: "Arbeit", icon: "💼" },
      { tab: "datenbank", label: "Datenbank", icon: "🗃" , versteckt: true },
      { tab: "arbeitszeit", label: "Arbeitszeit", icon: "🗓" , versteckt: true },
      { tab: "checklisten", label: "Checklisten", icon: "📋" , versteckt: true },
      { tab: "offerte", label: "Offerte", icon: "🧾" , versteckt: true },
      { tab: "ziele", label: "Ziele", icon: "🎯" , versteckt: true },
      { tab: "inventar", label: "Inventar", icon: "📦" , versteckt: true },
      { tab: "business", label: "Business", icon: "💼" , versteckt: true },
      { tab: "board", label: "Projekte-Board", icon: "🗂" },
      { tab: "contentplan", label: "Content-Plan", icon: "🎥" , versteckt: true },
      { tab: "baustelle", label: "Baustelle", icon: "🏗" , versteckt: true },
      { tab: "erinnerungen", label: "Erinnerungen", icon: "⏰" , versteckt: true },
      { tab: "wochenplan", label: "Wochenplan", icon: "🗓" , versteckt: true },
      { tab: "gewohnheiten", label: "Gewohnheiten", icon: "✅" , versteckt: true },
      { tab: "fokus", label: "Fokus", icon: "🎯" , versteckt: true },
      { tab: "alltaghelfer", label: "Alltag-Helfer", icon: "🧰" , versteckt: true },
      { tab: "auto", label: "Auto", icon: "🚗" , versteckt: true },
      { tab: "buecher", label: "Bücher", icon: "📚" , versteckt: true },
      { tab: "rezepte", label: "Rezepte", icon: "🍳" , versteckt: true },
      { tab: "mealplan", label: "Mealplan", icon: "🍽" , versteckt: true },
      { tab: "einkaufsliste", label: "Einkauf", icon: "🛒" , versteckt: true },
      { tab: "kontakte", label: "Kontakte", icon: "👥" , versteckt: true },
      { tab: "tagebuch", label: "Tagebuch", icon: "📔" , versteckt: true },
    ],
  },
  {
    id: "finance", label: "Finanzen", shortLabel: "Finanzen", icon: "💰", accent: "#6fa999", tone: "Geld & Investment",
    module: [
      { tab: "finance", label: "Übersicht", icon: "💰" },
      { tab: "finanzen", label: "Finanzen", icon: "💵" },
      { tab: "investai", label: "Invest AI", icon: "📈" },
      { tab: "sparziel", label: "Sparziel", icon: "🎯" },
      { tab: "tradingjournal", label: "Trading-Journal", icon: "📓" },
      { tab: "budget", label: "Budget", icon: "🧧",
        /* 500er #266: Ampel — Anzahl Kategorien über 100 % des Monats-Budgets */
        badge: (db) => badgeFns.budgetUebersicht?.(db).filter((z) => z.budget > 0 && z.prozent >= 100).length ?? 0 },
    ],
  },
  {
    id: "health", label: "Körper", shortLabel: "Körper", icon: "❤️", accent: "#dd7f6e", tone: "Körper & Wohl",
    module: [
      { tab: "health", label: "Übersicht", icon: "❤️" },
      { tab: "fitness", label: "Fitness", icon: "🏋️" },
      { tab: "koerper", label: "Körper", icon: "🩺" },
      { tab: "ernaehrung", label: "Ernährungsplan", icon: "🍽" },
      { tab: "wohlprivat", label: "Wohl & Privat", icon: "🌿" },
      { tab: "atem", label: "Atem", icon: "🧘" },
      { tab: "healthrechner", label: "Rechner & Werte", icon: "🧮" },
      { tab: "sicherheit", label: "Notfall & Survival", icon: "🚨" },
      { tab: "kraftrechner", label: "Kraft-Rechner", icon: "🏋️" , versteckt: true },
      { tab: "schlafrechner", label: "Schlafrechner", icon: "🌙" , versteckt: true },
      { tab: "promille", label: "Promille-Rechner", icon: "🍺" , versteckt: true },
      { tab: "gesundheit", label: "Gesundheit", icon: "🩺" , versteckt: true },
      { tab: "gym", label: "Gym", icon: "🏋️" , versteckt: true },
      { tab: "anatomy", label: "Anatomie", icon: "🧬" , versteckt: true },
      { tab: "intima", label: "Intima", icon: "❤️‍🔥" , versteckt: true },
      { tab: "wohl", label: "Wohl", icon: "🌿" , versteckt: true },
      { tab: "notfall", label: "Notfall", icon: "🚨" , versteckt: true },
      { tab: "survival", label: "Survival", icon: "🧭" , versteckt: true },
    ],
  },
  {
    id: "documents", label: "Dokumente", shortLabel: "Doks", icon: "📄", accent: "#c0b8a4", tone: "Dateien & Datenschutz",
    module: [
      { tab: "documents", label: "Übersicht", icon: "📄" },
      { tab: "dokumente", label: "Dokumente", icon: "🗂" },
      { tab: "pdftools", label: "PDF-Werkzeuge", icon: "📄" },
      { tab: "papers", label: "RED Papers", icon: "📑" },
      { tab: "litmap", label: "Literatur-Karte", icon: "🗺" },
      { tab: "datenschutz", label: "Datenschutz", icon: "🔐" },
    ],
  },
  {
    id: "universe", label: "Universe", shortLabel: "Universe", icon: "🌌", accent: "#7d6fc9", tone: "Erkundbare Welten",
    module: [
      { tab: "universum", label: "Universum", icon: "🌌" },
      { tab: "realm", label: "Realm", icon: "🏰" , versteckt: true },
      { tab: "welten", label: "Welten", icon: "🏙" },
      { tab: "naturwelten", label: "Natur", icon: "🌍" },
      { tab: "welten3d", label: "3D-Welten", icon: "🪐" },
      { tab: "opensea", label: "Open Sea", icon: "🌊" , versteckt: true },
      { tab: "satelliten", label: "Satelliten", icon: "🛰" , versteckt: true },
      { tab: "blackhole", label: "Gargantua 3D", icon: "🕳" , versteckt: true },
      { tab: "weltkarte", label: "Welt-Karte 3D", icon: "🗺" , versteckt: true },
      { tab: "universe", label: "Universum", icon: "🌌" , versteckt: true },
      { tab: "verbunden", label: "Verbunden", icon: "🌌" , versteckt: true },
      { tab: "digitaltwin", label: "Digital Twin", icon: "🪞" , versteckt: true },
      { tab: "space", label: "Space", icon: "🚀" , versteckt: true },
      { tab: "earth", label: "Earth", icon: "🌍" , versteckt: true },
      { tab: "ocean", label: "Ocean", icon: "🌊" , versteckt: true },
      { tab: "galerie", label: "Galerie", icon: "🏛" , versteckt: true },
      { tab: "city", label: "City", icon: "🏙" , versteckt: true },
      { tab: "metro", label: "Metro", icon: "Ⓜ" , versteckt: true },
      { tab: "museum", label: "Museum", icon: "🏺" , versteckt: true },
      { tab: "singularity", label: "Singularity", icon: "🕳" , versteckt: true },
    ],
  },
  {
    id: "ai", label: "KI-Rat", shortLabel: "KI", icon: "🤖", accent: "#df3a3a", tone: "Agenten & Reasoning",
    module: [
      { tab: "redos", label: "RED OS", icon: "🖥" , versteckt: true },
      { tab: "aichat", label: "Chat & Rat", icon: "💬" },
      { tab: "aimax", label: "RED MAX", icon: "🟥" },
      { tab: "aiauto", label: "Autonomie", icon: "⚙️" },
      { tab: "aiwerkzeuge", label: "Denk-Werkzeuge", icon: "🎲" },
      { tab: "mediastudio", label: "Media Studio", icon: "🎬" },
      { tab: "toolcall", label: "RED Werkzeuge", icon: "🎛" },
      { tab: "redmax", label: "RED MAX", icon: "🟥" , versteckt: true },
      { tab: "council", label: "Übersicht", icon: "🤖" },
      { tab: "redai", label: "RED AI", icon: "💬" , versteckt: true },
      { tab: "rat", label: "Rat", icon: "⚖️" , versteckt: true },
      { tab: "entscheidung", label: "Decision Sim", icon: "🎲" , versteckt: true },
      { tab: "autopilot", label: "Autopilot", icon: "🛸" , versteckt: true },
      { tab: "automationen", label: "Automationen", icon: "⚙️" , versteckt: true },
      { tab: "simulator", label: "Simulator", icon: "🔮" , versteckt: true },
      { tab: "creator", label: "Creator", icon: "🎨" , versteckt: true },
      { tab: "persona", label: "Persona", icon: "🎭" , versteckt: true },
      { tab: "ops", label: "RED Ops", icon: "⚙️" , versteckt: true },
      { tab: "prompts", label: "Prompts", icon: "📚" , versteckt: true },
      { tab: "trust", label: "RED Trust", icon: "🛡" , versteckt: true },
      { tab: "conductor", label: "RED Conductor", icon: "🔁" , versteckt: true },
      { tab: "loop", label: "RED Loop OS", icon: "🔄" , versteckt: true },
      { tab: "skills", label: "RED Skills", icon: "🧩" , versteckt: true },
    ],
  },
  {
    id: "tools", label: "Werkzeuge", shortLabel: "Werkzeuge", icon: "🔧", accent: "#7686a2", tone: "Werkzeug & Technik",
    module: [
      { tab: "werkstaetten", label: "Werkstätten", icon: "🔧" },
      { tab: "techlabs", label: "Tech-Labs", icon: "🤖" },
      { tab: "werkzeugkasten", label: "Werkzeugkasten", icon: "🧰" },
      { tab: "toolrechner", label: "Rechner", icon: "🧮" },
      { tab: "tooltext", label: "Text & Code", icon: "🔤" },
      { tab: "toolspiele", label: "Helfer & Spiele", icon: "🎲" },
      { tab: "vernetzt", label: "Vernetzt", icon: "🔌" },
      { tab: "workshop", label: "Workshop", icon: "🔧" , versteckt: true },
      { tab: "redcode", label: "RED Code", icon: "🧰" , versteckt: true },
      { tab: "codestudio", label: "Code Studio", icon: "💻" , versteckt: true },
      { tab: "rechner", label: "Rechner", icon: "🧮" , versteckt: true },
      { tab: "zufall", label: "Zufall", icon: "🎲" , versteckt: true },
      { tab: "texttools", label: "Text-Werkzeuge", icon: "🔤" , versteckt: true },
      { tab: "farben", label: "Farben", icon: "🎨" , versteckt: true },
      { tab: "timer", label: "Timer", icon: "⏱" , versteckt: true },
      { tab: "teiler", label: "Kosten-Teiler", icon: "🧾" , versteckt: true },
      { tab: "zahlen", label: "Zahlen", icon: "🔢" , versteckt: true },
      { tab: "umrechner", label: "Umrechner", icon: "📐" , versteckt: true },
      { tab: "kopfrechnen", label: "Kopfrechnen", icon: "🧮" , versteckt: true },
      { tab: "zeitzonen", label: "Zeitzonen", icon: "🌐" , versteckt: true },
      { tab: "geometrie", label: "Geometrie", icon: "📐" , versteckt: true },
      { tab: "statrechner", label: "Statistik-Rechner", icon: "📊" , versteckt: true },
      { tab: "bruch", label: "Bruchrechner", icon: "➗" , versteckt: true },
      { tab: "datum", label: "Datum-Rechner", icon: "📆" , versteckt: true },
      { tab: "codierer", label: "Codierer", icon: "🔡" , versteckt: true },
      { tab: "massstab", label: "Maßstab & Gefälle", icon: "📏" , versteckt: true },
      { tab: "metronom", label: "Metronom", icon: "🎼" , versteckt: true },
      { tab: "buchstabieren", label: "Buchstabieren", icon: "🔤" , versteckt: true },
      { tab: "koordinaten", label: "Koordinaten", icon: "🗺" , versteckt: true },
      { tab: "passwortpruefer", label: "Passwort-Prüfer", icon: "🔐" , versteckt: true },
      { tab: "noten", label: "Noten & Frequenz", icon: "🎵" , versteckt: true },
      { tab: "textbausteine", label: "Textbausteine", icon: "📝" , versteckt: true },
      { tab: "jass", label: "Jass-Zähler", icon: "🃏" , versteckt: true },
      { tab: "dart", label: "Dart-Zähler", icon: "🎯" , versteckt: true },
      { tab: "iban", label: "IBAN-Prüfer", icon: "🔢" , versteckt: true },
      { tab: "garage", label: "Garage", icon: "🚗" , versteckt: true },
      { tab: "engineer", label: "Engineer", icon: "⚙️" , versteckt: true },
      { tab: "electric", label: "Electric", icon: "⚡" , versteckt: true },
      { tab: "labor", label: "Labor", icon: "🧪" , versteckt: true },
      { tab: "robotics", label: "Robotics", icon: "🤖" , versteckt: true },
      { tab: "drone", label: "Drone", icon: "🛸" , versteckt: true },
      { tab: "builder", label: "Builder", icon: "🏗" , versteckt: true },
      { tab: "home3d", label: "Home", icon: "🏠" , versteckt: true },
      
      { tab: "sidecars", label: "Sidecars", icon: "🔌" , versteckt: true },
      { tab: "audionotiz", label: "Audio-Notiz", icon: "🎙" , versteckt: true },
      { tab: "crawl", label: "Web→Notiz", icon: "🕸" , versteckt: true },
      { tab: "webagent", label: "Web-Agent", icon: "🌐" , versteckt: true },
    ],
  },
  {
    id: "settings", label: "Einstellungen", shortLabel: "Einstellungen", icon: "⚙️", accent: "#a89f95", tone: "System & Look",
    module: [
      // 💾 Badge (500er #426): 1 = Backup fehlt oder ist ≥7 Tage alt.
      { tab: "settings", label: "Einstellungen", icon: "⚙️", badge: (db) => {
        const l = db.settings?.lastBackup;
        return !l || (Date.now() - Date.parse(l)) / 86_400_000 >= 7 ? 1 : 0;
      } },
      { tab: "look", label: "Look", icon: "🎨" },
      { tab: "system", label: "System", icon: "🧰" },
      { tab: "kontrolle", label: "Kontrolle", icon: "🎛" },
      { tab: "schutz", label: "Daten & Schutz", icon: "🔐" },
      { tab: "fehlerlog", label: "Fehler-Log", icon: "🩺" , versteckt: true },
      { tab: "diagnose", label: "Diagnose", icon: "🧪" , versteckt: true },
      { tab: "geraete", label: "Geräte", icon: "🖥️" },
      { tab: "module", label: "Module", icon: "🎚" , versteckt: true },
      { tab: "leistung", label: "Leistung", icon: "📉" , versteckt: true },
      { tab: "papierkorb", label: "Papierkorb", icon: "🗑" , versteckt: true },
      { tab: "palette", label: "Palette", icon: "🎨" , versteckt: true },
      { tab: "studio", label: "Studio", icon: "🎛" , versteckt: true },
      { tab: "ecosystem", label: "Ecosystem", icon: "🌐" , versteckt: true },
      { tab: "passwort", label: "Tresor", icon: "🔐" , versteckt: true },
    ],
  },
];

/** Erster SICHTBARER Tab einer Domäne — geöffnet, wenn man die Domänen-Kachel klickt.
 * Versteckte Module (z. B. ai→redos) würden sonst ohne aktiven Sub-Nav-Eintrag landen. */
export function domainHome(d: NavDomain): TabId {
  return (d.module.find((m) => !m.versteckt) ?? d.module[0]).tab;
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
