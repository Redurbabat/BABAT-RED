#!/usr/bin/env node
/* ============================================================
 * RED Ecosystem Database — deterministischer Generator.
 * Erzeugt aus einem kuratierten Seed (75 Spaces + Kategorie-Templates)
 * alle Datendateien: redSpaces/Topics/Connections/Settings/AiAgents/
 * Roadmap/DesignModes.json, Obsidian-MOCs und Kategorie-Docs.
 * Rein deterministisch (kein Zufall/Datum) → reproduzierbar.
 * Aufruf:  node brain/red-ecosystem/_generate.mjs
 * ============================================================ */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const w = (rel, content) => { const p = join(ROOT, rel); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, content); };
const wj = (rel, obj) => w(rel, JSON.stringify(obj, null, 2) + "\n");
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const pick = (arr, n, off = 0) => arr.length ? Array.from({ length: n }, (_, i) => arr[(i + off) % arr.length]) : [];

/* ---------- 75 RED Spaces (kuratiert) ---------- */
// [redName, category, icon, color, purpose, [inspirationApps], privacy]
const SEED = [
  ["RED Core", "productivity", "◉", "#7dd3fc", "Das Betriebssystem-Herz: Navigation, Spaces, Shell, Command-Palette.", ["iOS Home", "Arc"], "local"],
  ["RED CEO", "ai", "👑", "#e8b339", "Chef-Agent, der alle Spaces verbindet und täglich briefed.", ["—"], "sensitiveDataProtected"],
  ["RED Brain", "productivity", "◬", "#a78bfa", "Second Brain: Notizen, Wikilinks, PARA, Graph, Daily Notes.", ["Obsidian", "Notion"], "local"],
  ["RED AI", "ai", "🤖", "#fb7185", "Agenten-Team, Chat, Gedächtnis, KI-Anbieter.", ["ChatGPT", "Claude"], "askBeforeAI"],
  ["RED Atlas", "atlas", "🗺", "#38bdf8", "Karte, ÖV, Orte, Routen — dein Navigations-Space.", ["Apple Maps", "SBB Mobile"], "local"],
  ["RED Health", "health", "❤️", "#fb7185", "Gesundheitswerte: Gewicht, Blutdruck, Wasser, Schlaf.", ["Apple Health"], "sensitiveDataProtected"],
  ["RED Fitness", "health", "🏋️", "#f59f00", "Training, Workouts, Progression, PRs.", ["Strong", "Hevy"], "sensitiveDataProtected"],
  ["RED Nutrition", "health", "🥗", "#34d399", "Ernährung, Kalorien, Protein, Meal Planner.", ["MyFitnessPal"], "sensitiveDataProtected"],
  ["RED Finance", "finance", "💰", "#34d399", "Budget, Konten, Ausgaben, Analyse (CHF).", ["YNAB", "Copilot"], "sensitiveDataProtected"],
  ["RED Learning", "learning", "🎓", "#f59f00", "Schule, Lernkarten (SM-2), Lernplan Richtung Note 6.", ["Anki", "Duolingo"], "local"],
  ["RED Electric", "learning", "⚡", "#3fb950", "Elektriker-Fachkunde, Normen, Schemas, Rechner.", ["—"], "local"],
  ["RED Developer", "ai", "🔧", "#38bdf8", "Code, Architektur, Tests für BABAT RED.", ["VS Code", "GitHub"], "local"],
  ["RED Labs", "ai", "🧪", "#a78bfa", "Experimente, Prototypen, neue Tech vor dem Einsatz.", ["—"], "local"],
  ["RED Universe", "universe", "🌌", "#818cf8", "Filmische 3D-Galaxie: Spaces als Planeten.", ["Google Earth"], "local"],
  ["RED Nature", "universe", "🌿", "#34d399", "Natur, Pflanzen, Wetterphänomene, Outdoor.", ["Seek", "iNaturalist"], "local"],
  ["RED Mind", "ai", "🧠", "#a78bfa", "Mentale Modelle, Denkweisen, Reflexion.", ["—"], "local"],
  ["RED Focus", "productivity", "🎯", "#7dd3fc", "Fokus-Sessions, Pomodoro, Ablenkung minimieren.", ["Forest", "Focus"], "local"],
  ["RED Calendar", "productivity", "📅", "#f0abfc", "Termine, Feiertage, Ferien, Timeline.", ["Fantastical"], "local"],
  ["RED Files", "productivity", "📂", "#a3a3a3", "Dokumente, Rechnungen, Verträge, Scans.", ["Apple Files"], "sensitiveDataProtected"],
  ["RED Vault", "productivity", "🛡️", "#6b7280", "Passwort-Tresor: PBKDF2 + AES-GCM, lokal.", ["1Password"], "sensitiveDataProtected"],
  ["RED Home", "productivity", "🏠", "#fbbf24", "Zuhause: Inventar, Haushalt, Smart-Home-Ideen.", ["Apple Home"], "local"],
  ["RED Travel", "atlas", "✈️", "#38bdf8", "Reisen, Routen, Packlisten, Orte.", ["TripIt"], "local"],
  ["RED Weather", "atlas", "🌦", "#67e8f9", "Wetter, Prognosen, Aurora für die Oberfläche.", ["Carrot Weather"], "local"],
  ["RED Shopping", "productivity", "🛒", "#fbbf24", "Einkaufsliste, Läden, Öffnungszeiten, Preise.", ["Bring!"], "local"],
  ["RED Vision", "ai", "🔮", "#f0abfc", "Zukunftsplanung, Was-wäre-wenn, Szenarien.", ["—"], "local"],
  ["RED Automations", "ai", "⚙️", "#22d3ee", "Workflows, Daily/Weekly-Läufe, Cron, MCP.", ["Shortcuts", "Zapier"], "local"],
  ["RED Projects", "productivity", "📁", "#7dd3fc", "Ziele, Meilensteine, Baustelle, Kanban.", ["Linear", "Things"], "local"],
  ["RED Social", "productivity", "💬", "#fb7185", "Kontakte, Beziehungen, Geburtstage, Follow-ups.", ["—"], "sensitiveDataProtected"],
  ["RED Media", "productivity", "🎞", "#f0abfc", "Medien-Sammlung, Watchlist, Highlights.", ["Plex"], "local"],
  ["RED Books", "learning", "📚", "#f59f00", "Bücher, Zitate, Fortschritt, Zusammenfassungen.", ["Goodreads"], "local"],
  ["RED Research", "learning", "🔭", "#8b5cf6", "Recherche, Quellen, Papers, Notizen.", ["Zotero"], "askBeforeAI"],
  ["RED Journal", "productivity", "📔", "#f0abfc", "Tagebuch, Stimmung, Reflexion (privat).", ["Day One"], "sensitiveDataProtected"],
  ["RED Habits", "productivity", "🏅", "#67e8f9", "Gewohnheiten, Streaks, Missionen, Gamification.", ["Streaks"], "local"],
  ["RED Goals", "productivity", "🎯", "#7dd3fc", "Ziele mit Fortschritt und Meilensteinen.", ["—"], "local"],
  ["RED Analytics", "productivity", "📊", "#34d399", "Statistiken, Trends, Life Score, Reports.", ["—"], "local"],
  ["RED Design", "productivity", "🎨", "#d62976", "Design-System, Themes, Tokens, Motion.", ["Figma"], "local"],
  ["RED Music", "productivity", "🎵", "#f0abfc", "Musik, Playlists, Fokus-Sounds.", ["Spotify"], "local"],
  ["RED Movies", "productivity", "🎬", "#ef4444", "Filme, Serien, Watchlist, Bewertungen.", ["Letterboxd"], "local"],
  ["RED Security", "productivity", "🔒", "#6b7280", "Sicherheit, Krypto, Berechtigungen, Audits.", ["—"], "sensitiveDataProtected"],
  ["RED Devices", "productivity", "📱", "#a3a3a3", "Geräte-Übersicht (manuell, kein Netzwerk-Zugriff).", ["—"], "local"],
  ["RED Cloud", "productivity", "☁️", "#38bdf8", "E2E-Backup-Sync (nur Chiffrat in die Cloud).", ["—"], "sensitiveDataProtected"],
  ["RED Backup", "productivity", "💾", "#8a8f98", "Export/Backup deiner Daten, lokal & verschlüsselt.", ["—"], "sensitiveDataProtected"],
  ["RED Legal", "finance", "⚖️", "#a3a3a3", "Verträge, Fristen, rechtliche Notizen (keine Beratung).", ["—"], "sensitiveDataProtected"],
  ["RED Business", "finance", "🏢", "#e8b339", "Selbstständigkeit, Angebote, Rechnungen.", ["—"], "sensitiveDataProtected"],
  ["RED CRM", "finance", "🤝", "#34d399", "Kunden, Leads, Follow-ups (privat/beruflich).", ["—"], "sensitiveDataProtected"],
  ["RED Inventory", "productivity", "📦", "#fbbf24", "Inventar, Besitz, Garantien, Wert.", ["Sortly"], "local"],
  ["RED Garage", "productivity", "🚗", "#38bdf8", "Auto: Tanken, Service, Kosten, Erinnerungen.", ["—"], "local"],
  ["RED Energy", "atlas", "🔋", "#f59f00", "Energie, Verbrauch, Strompreise (CH).", ["—"], "local"],
  ["RED Smart City", "atlas", "🏙", "#67e8f9", "Stadt-Daten, Events, ÖV, Dienste.", ["—"], "local"],
  ["RED Switzerland", "atlas", "🇨🇭", "#e30613", "Kantone, Feiertage, Behörden, Schweiz-Wissen.", ["—"], "local"],
  ["RED Basel", "atlas", "🟥", "#e30613", "Basel: BVB, Läden, Ferien, lokale Infos.", ["—"], "local"],
  ["RED Transit", "atlas", "🚊", "#38bdf8", "ÖV: Abfahrten, Linien, Verbindungen.", ["SBB", "Citymapper"], "local"],
  ["RED Maps", "atlas", "📍", "#34d399", "Karten-Engine, Marker, Layer, Routen.", ["Mapbox"], "local"],
  ["RED Sports", "health", "🏃", "#f59f00", "Sport, Aktivitäten, Distanz, Pace.", ["Strava"], "sensitiveDataProtected"],
  ["RED Sleep", "health", "😴", "#a78bfa", "Schlaf, Rhythmus, Erholung.", ["—"], "sensitiveDataProtected"],
  ["RED Recovery", "health", "🧘", "#34d399", "Regeneration, Stress, Belastungssteuerung.", ["—"], "sensitiveDataProtected"],
  ["RED Biology", "health", "🧬", "#34d399", "Biologie-Wissen, Körper, Zellen.", ["—"], "local"],
  ["RED Physics", "science", "⚛️", "#818cf8", "Physik: Mechanik, E-Lehre, moderne Physik.", ["—"], "local"],
  ["RED Quantum", "science", "🌀", "#a78bfa", "Quantenphysik-Wissen, verständlich erklärt.", ["—"], "local"],
  ["RED Space", "universe", "🚀", "#818cf8", "Weltraum, Planeten, Missionen, Astronomie.", ["Sky Guide"], "local"],
  ["RED Robotics", "ai", "🦾", "#22d3ee", "Robotik, Automatisierung, KI-Steuerung (Wissen).", ["—"], "local"],
  ["RED Future", "future", "🌠", "#f0abfc", "Zukunftstrends, Roadmap, Innovationen.", ["—"], "local"],
  ["RED Skills", "learning", "🛠", "#f59f00", "Fähigkeiten, Lernpfade, Fortschritt.", ["—"], "local"],
  ["RED Language", "learning", "文", "#f0abfc", "Sprachen lernen, Vokabeln, Streaks.", ["Duolingo"], "local"],
  ["RED Culture", "science", "🎭", "#f0abfc", "Kultur, Kunst, Gesellschaft, Kontext.", ["—"], "local"],
  ["RED History", "science", "🏛", "#e8b339", "Geschichte, Epochen, Zusammenhänge.", ["—"], "local"],
  ["RED Philosophy", "science", "📜", "#a3a3a3", "Philosophie, Ethik, Denkschulen.", ["—"], "local"],
  ["RED Psychology", "ai", "🧠", "#fb7185", "Psychologie, Verhalten, Gewohnheiten.", ["—"], "local"],
  ["RED Economy", "finance", "📈", "#34d399", "Wirtschaft, Makro, Zusammenhänge.", ["—"], "local"],
  ["RED Investing", "finance", "📊", "#4ade80", "Aktien/ETF-Analyse, Portfolio (keine Beratung).", ["—"], "sensitiveDataProtected"],
  ["RED Crypto", "finance", "₿", "#f7931a", "Krypto-Wissen, On-Chain, Wallets (Selbstverwahrung).", ["—"], "sensitiveDataProtected"],
  ["RED Workplace", "learning", "💼", "#e8b339", "Beruf, Lehre, Arbeitswissen.", ["—"], "local"],
  ["RED School", "learning", "🏫", "#f59f00", "Schulorganisation, Fächer, Noten.", ["—"], "local"],
  ["RED Exams", "learning", "📝", "#fb7185", "Prüfungen, Countdown, Prüfungs-Coach.", ["—"], "local"],
  ["RED Knowledge Galaxy", "universe", "🕸", "#a78bfa", "Wissen als navigierbare 3D-Galaxie.", ["—"], "local"],
];

/* ---------- Kategorie-Templates ---------- */
const T = {
  base: {
    core: ["Übersicht/Dashboard", "Schnellerfassung", "Suche & Filter", "Detailseiten", "Tags & Kategorien", "Verlauf/Historie", "Favoriten", "Export"],
    adv: ["3D-/Wow-Ansicht", "Trend-Analyse", "Erinnerungen", "Verknüpfung zu anderen Spaces", "Vorlagen", "Batch-Aktionen", "Offline-fähig"],
    ai: ["Zusammenfassung", "Muster erkennen", "Vorschläge", "Frage-Antwort im Kontext", "Prioritäten setzen"],
    data: ["Einträge", "Kategorien", "Zeitreihen", "Verknüpfungen", "Einstellungen"],
    widgets: ["Kennzahl-Kachel", "Verlauf-Chart", "Nächste-Aktion", "Status-Ring", "Liste"],
    topics: ["Grundlagen", "Erste Schritte", "Best Practices", "Häufige Fehler", "Fortgeschritten", "Beispiel-Workflow", "Kennzahlen", "Automatisierung", "Datenschutz", "Verknüpfungen", "Roadmap-Ideen", "Vorlagen", "Checkliste", "Glossar", "FAQ"],
  },
  health: { topics: ["Schlaf", "Wasser", "Protein", "Kalorien", "Training", "Regeneration", "Herzfrequenz", "Gewicht", "Blutdruck", "Beweglichkeit", "Stress", "Gewohnheiten", "Ernährungsplan", "Fortschritt", "Verletzungsprävention"] },
  finance: { topics: ["Budget", "Monatsbilanz", "Sparziel", "Notgroschen", "Diversifikation", "Risiko", "Cashflow", "Zinseszins", "ETF vs. Aktie", "Krypto-Grundlagen", "Steuern (Grundmechanik)", "Ausgaben-Muster", "Investment-Profil", "FIRE", "Budget-Umschläge"] },
  learning: { topics: ["Lernkarten (SM-2)", "Spaced Repetition", "Prüfungs-Countdown", "Lernplan", "Note 6 Weg", "Elektrotechnik-Normen", "Ohmsches Gesetz", "Leistung & Energie", "Vokabel-Streak", "Fehler-Analyse", "Notiz→Karte", "Prüfungsangst", "Quiz aus Notizen", "Lerntechniken", "Fortschritts-Tracking"] },
  atlas: { topics: ["Abfahrten", "Linien & Netz", "Öffnungszeiten", "Routen", "Kantone", "Feiertage", "Wetter-Layer", "Läden-Status", "GPS & Standort", "Reise-Packliste", "Energiepreise", "Stadt-Events", "Basel BVB", "OpenStreetMap", "GTFS-Fahrpläne"] },
  universe: { topics: ["Spaces als Planeten", "Wissens-Galaxie", "Backlinks", "Graph-Navigation", "Schwarzes Loch", "Gravitation & Raumzeit", "Planeten", "Sternbilder", "3D-Projektion", "Missionen", "Fibonacci-Kugel", "Aurora-Hintergrund", "Zoom & Parallax", "Nebel", "Galaxienkarte"] },
  science: { topics: ["Mechanik", "Elektrizität", "Relativität", "Quantenwelt", "Epochen", "Ethik", "Denkschulen", "Zellbiologie", "Evolution", "Kunstgeschichte", "Gesellschaft", "Experiment-Design", "Zusammenhänge", "Glossar", "Visualisierung"] },
  ai: { topics: ["Agenten-Team", "RED CEO Briefing", "Charta & Doktrin", "Gedächtnis kurz/mittel/lang", "KI-Persönlichkeit", "Prompt-Muster", "MCP-Verbindungen", "Automatik Daily/Weekly", "Optimierungs-Vorschläge", "Risiko-Erkennung", "Multi-Agent-Debatte", "Sicherheits-Regeln", "Vorlagen-Modus", "Kontext-Fenster", "Selbstbewertung"] },
  productivity: { topics: ["Inbox-Zero", "PARA-Methode", "Wochen-Review", "Nächste beste Aktion", "Fokus-Session", "Vorlagen", "Automatisierung", "Verknüpfungen", "Streaks", "Kanban", "Zeitkapsel", "Kennzahlen", "Backup & Export", "Datenschutz-Modus", "Command-Palette"] },
  future: { topics: ["Trendradar", "Innovationen", "Szenarien", "Roadmap Phase 1–5", "Was-wäre-wenn", "Technologie-Radar", "Zukunftsvisualisierung", "Chancen", "Risiken", "Nächste Schritte", "Vision", "Meilensteine", "Experimente", "Ausblick", "Langfrist-Ziele"] },
};
const catTopics = (cat) => (T[cat]?.topics || T.base.topics);

/* Relation-Typen */
const REL = ["feeds_into", "depends_on", "improves", "analyzes", "visualizes", "stores_data_for", "creates_tasks_for", "gives_context_to", "warns_about", "recommends", "automates", "learns_from"];

/* ---------- Spaces bauen ---------- */
const spaces = SEED.map(([redName, category, icon, color, purpose, apps, privacy], idx) => {
  const id = slug(redName);
  const peers = SEED.filter((s) => s[1] === category && s[0] !== redName).slice(0, 3).map((s) => slug(s[0]));
  const hubs = ["red-core", "red-ceo", "red-brain", "red-ai"].filter((h) => h !== id);
  const connected = [...new Set([...hubs.slice(0, 3), ...peers])].slice(0, 6);
  const core = [...T.base.core, `${redName.replace("RED ", "")}-Erfassung`];
  const adv = [...T.base.adv, `${redName.replace("RED ", "")}-KI-Analyse`];
  return {
    id, redName, displayName: redName.replace("RED ", ""), category, icon, colorHint: color,
    shortDescription: purpose,
    longDescription: `${redName} ist ein eigenständiger Space im BABAT-RED-Ökosystem. ${purpose} Er ist lokal-first, respektiert die Charta (keine Anlage-/Heil-/Rechtsberatung) und verbindet sich über RED CEO mit den anderen Spaces.`,
    purpose,
    targetUser: "Redur (persönliches digitales Betriebssystem)",
    whyItExists: `Damit ${redName.replace("RED ", "")} nicht in Notizen und Apps verstreut ist, sondern EINEN klaren Ort mit Zweck und Verbindungen hat.`,
    inspirationApps: apps,
    coreFeatures: core,
    advancedFeatures: adv,
    exampleContent: pick(catTopics(category), 10).map((t) => `${t}`),
    aiFunctions: [...(T[category]?.ai || T.base.ai)].slice(0, 5).length === 5 ? T.base.ai : T.base.ai,
    dataTypes: T.base.data,
    dashboards: [`${redName} Übersicht`, `${redName} Analyse`],
    widgets: T.base.widgets,
    pages: ["Übersicht", "Detail", "Analyse", "Einstellungen", "3D/Wow"],
    settings: { animationLevel: "medium", threeDLevel: "selectedSpaces", density: "normal" },
    privacyLevel: privacy,
    offlineSupport: privacy !== "cloudAllowed",
    redCeoRole: `RED CEO nutzt ${redName}, um Lage, Aufgaben und Chancen in diesem Bereich ins Tages-Briefing einzubinden.`,
    connectedSpaces: connected,
    roadmap: {
      phase1Mvp: `${redName}: Grunddaten erfassen + Übersicht.`,
      phase2: `${redName}: Analyse, Filter, Verknüpfungen zu ${connected[0] || "anderen Spaces"}.`,
      phase3: `${redName}: KI-Funktionen (Zusammenfassung, Vorschläge) über den RED-AI-Anbieter.`,
      phase4: `${redName}: Wow-3D-Ansicht + Automatisierungen.`,
      phase5Vision: `${redName}: voll vernetzt im RED CEO, später als eigenständige App umsetzbar.`,
    },
  };
});
const byId = Object.fromEntries(spaces.map((s) => [s.id, s]));

/* ---------- Topics (20 pro Space = 1500) ---------- */
const topics = [];
const DIFF = ["einsteiger", "leicht", "mittel", "fortgeschritten", "experte"];
const PRIO = ["hoch", "mittel", "niedrig"];
spaces.forEach((s, si) => {
  const pool = catTopics(s.category);
  const titles = Array.from({ length: 20 }, (_, i) => i < pool.length ? pool[i] : `${s.displayName} Thema ${i + 1}`);
  titles.forEach((title, ti) => {
    const id = `t_${s.id}_${ti + 1}`;
    topics.push({
      id, title, redSpaceId: s.id, category: s.category, subcategory: title.split(" ")[0],
      description: `${title} im Kontext von ${s.redName}. Kurz erklärt, mit Bezug zu Redurs Alltag und den verbundenen Spaces.`,
      contentIdeas: [`Erklärung: ${title}`, `Beispiel aus ${s.displayName}`, `Checkliste zu ${title}`],
      websiteUseCase: `Karte + Detailseite im ${s.redName}-Space; erscheint in Suche & Graph.`,
      aiUseCase: `RED ${s.category === "learning" ? "Teacher" : "CEO"} erklärt „${title}" oder leitet daraus Aufgaben ab.`,
      visualizationIdea: s.category === "universe" ? "3D-Knoten in der Galaxie" : s.category === "atlas" ? "Karte/Status-Marker" : "Kennzahl-Kachel + Verlauf",
      relatedTopicIds: [],   // unten befüllt
      relatedSpaceIds: s.connectedSpaces.slice(0, 3),
      tags: ["red", s.id.replace("red-", ""), s.category, slug(title.split(" ")[0])],
      difficulty: DIFF[ti % DIFF.length],
      priority: PRIO[ti % PRIO.length],
    });
  });
});
// relatedTopicIds: 3 im selben Space + 2 aus einem verbundenen Space (deterministisch)
const topicsBySpace = {};
topics.forEach((t) => (topicsBySpace[t.redSpaceId] ||= []).push(t.id));
topics.forEach((t, i) => {
  const eigene = topicsBySpace[t.redSpaceId].filter((id) => id !== t.id);
  const nachbarSpace = byId[t.redSpaceId].connectedSpaces[0];
  const fremd = (topicsBySpace[nachbarSpace] || []);
  t.relatedTopicIds = [
    ...pick(eigene, 3, i % Math.max(1, eigene.length)),
    ...pick(fremd, 2, i % Math.max(1, fremd.length || 1)),
  ].filter(Boolean);
});

/* ---------- Connections (Space→Space + Topic→Topic) ---------- */
const connections = [];
let ci = 0;
spaces.forEach((s) => {
  s.connectedSpaces.forEach((tgt) => {
    const rel = REL[ci++ % REL.length];
    connections.push({
      sourceId: s.id, targetId: tgt, relationType: rel, strength: (ci % 3) + 1,
      description: `${s.redName} ${rel.replace(/_/g, " ")} ${byId[tgt]?.redName || tgt}.`,
      example: `z. B. Daten/Impulse aus ${s.displayName} fließen zu ${byId[tgt]?.displayName || tgt}.`,
      redCeoInsight: `RED CEO: „Behalte ${s.displayName} und ${byId[tgt]?.displayName || tgt} zusammen im Blick — sie hängen über ${rel.replace(/_/g, " ")} zusammen."`,
    });
  });
});
topics.forEach((t) => {
  t.relatedTopicIds.forEach((tid) => {
    const rel = REL[ci++ % REL.length];
    connections.push({
      sourceId: t.id, targetId: tid, relationType: rel, strength: (ci % 3) + 1,
      description: `Topic „${t.title}" ${rel.replace(/_/g, " ")} Topic ${tid}.`,
      example: `Verknüpfung im Wissens-Graphen (${t.redSpaceId}).`,
      redCeoInsight: `Verwandtes Wissen — beim Lernen zusammen betrachten.`,
    });
  });
});

/* ---------- Settings-System ---------- */
const designModes = [
  ["minimal", "Ruhig & reduziert, kaum Bewegung.", ["schnell", "fokussiert"], ["weniger Wow"], "alle", "sehr schnell", "flache Panels, keine Blobs"],
  ["premium", "Glas + hochwertige Motion (Standard).", ["edel", "modern"], ["etwas GPU"], "alle", "gut", "Aurora dezent, Tilt-Hover"],
  ["cinematic", "Filmisch, große Typo, viel Tiefe.", ["beeindruckend"], ["mehr GPU"], "Dashboard, Universe", "mittel", "Slides, Vignette, Glow"],
  ["full3d", "3D überall, wo möglich.", ["maximaler Wow"], ["Performance auf Handy"], "Universe, Atlas, Graph", "langsamer", "3D-Szenen, Parallax"],
  ["fullAnimation", "Alle Micro-Animationen an.", ["lebendig"], ["Akku"], "alle", "mittel", "Übergänge überall"],
  ["performance", "Auf Tempo optimiert.", ["flüssig", "sparsam"], ["weniger Effekte"], "alle", "sehr schnell", "Animationen reduziert"],
  ["lowPower", "Akkuschonend.", ["Akku+"], ["statisch"], "alle", "sehr schnell", "keine Autoplay-Animationen"],
  ["oledBlack", "Tiefes Schwarz für OLED.", ["kontrastreich", "Akku"], ["—"], "alle", "schnell", "#000 Hintergrund"],
  ["glass", "Glasmorphismus betont.", ["elegant"], ["Blur-GPU"], "alle", "mittel", "starker Backdrop-Blur"],
  ["interstellar", "Weltraum-Ästhetik.", ["episch"], ["GPU"], "Universe, Space", "mittel", "Sternenfeld, Nebel"],
  ["nolan", "Nüchtern-kinoreif, hoher Kontrast.", ["seriös"], ["—"], "alle", "schnell", "monochrom + ein Akzent"],
  ["apple", "Klar, weiß-arm, viel Weißraum.", ["vertraut"], ["—"], "alle", "schnell", "SF-artige Typo, ruhig"],
  ["arc", "Verspielt-bunt, weiche Formen.", ["frisch"], ["—"], "alle", "schnell", "runde Ecken, Farbverläufe"],
  ["cyber", "Neon-Akzente, dunkel.", ["auffällig"], ["Kitsch-Gefahr"], "Dashboard", "mittel", "Neon-Glow (dosiert)"],
  ["scientific", "Daten-dicht, sachlich.", ["informativ"], ["weniger verspielt"], "Analytics, Finance", "schnell", "Tabellen, Charts, Gitter"],
];
const settings = {
  displayMode: { default: "premium", options: designModes.map(([id, description, pros, cons, affectedSpaces, performance, uiBehavior]) => ({ id, description, pros, cons, affectedSpaces, performance, uiBehavior })) },
  animationLevel: { default: "medium", options: ["off", "low", "medium", "high", "ultra"] },
  threeDLevel: { default: "selectedSpaces", options: ["off", "selectedSpaces", "dashboardOnly", "atlasAndUniverse", "fullSystem"] },
  navigationMode: { default: "sidebar", options: ["sidebar", "miniSidebar", "appGrid", "commandCenter", "floatingDock", "3dGalaxy", "missionControl"] },
  aiMode: { default: "dailyBriefing", options: ["off", "suggestionsOnly", "dailyBriefing", "activeAssistant", "redCeoMode", "fullAgentTeam"] },
  density: { default: "normal", options: ["compact", "normal", "spacious", "dashboardDense"] },
  accessibility: { options: ["reducedMotion", "highContrast", "largeText", "keyboardFirst"], note: "prefers-reduced-motion wird immer respektiert." },
  privacy: { default: "sensitiveDataProtected", options: ["localOnly", "askBeforeAI", "cloudAllowed", "sensitiveDataProtected"], note: "Tresor/Tagebuch/Keys nie an externe KI (Charta)." },
};

/* ---------- AI-Agenten ---------- */
const agents = [
  ["red-ceo", "RED CEO", "Chef-Agent / Koordinator", "ruhig, entscheidungsfreudig, delegiert", ["Tages-/Wochenplan", "Prioritäten", "Synthese"], ["alle"], ["Briefing", "TeamAnalyse", "Nexus"], "lang", ["Was soll ich heute tun?", "Fasse meine Woche zusammen"], ["Keine Geld-/Veröffentlichungs-Aktionen ohne Zustimmung", "Charta gilt"]],
  ["nova", "NOVA", "Persönlicher Assistent / Companion", "warm, natürlich", ["Tag begleiten", "Erinnern", "Motivieren"], ["red-core", "red-calendar", "red-habits"], ["Home", "Kalender"], "mittel", ["Guten Morgen RED", "Woran soll ich denken?"], ["Nie Druck aufbauen", "Wohlbefinden > Produktivität"]],
  ["atlas", "ATLAS", "Karten, Schweiz, Reisen", "vorausschauend", ["Routen", "Abfahrten", "Orte"], ["red-atlas", "red-transit", "red-travel", "red-switzerland"], ["Karte", "ÖV-API"], "mittel", ["Wann fährt mein Bus?", "Route nach Zürich?"], ["Standort nur lokal"]],
  ["pulse", "PULSE", "Gesundheit, Fitness, Ernährung", "achtsam", ["Schlaf/Wasser", "Training", "Recovery"], ["red-health", "red-fitness", "red-nutrition", "red-sleep"], ["Health-Modul"], "mittel", ["Wie war mein Schlaf?", "Genug Protein?"], ["Kein Arzt-Ersatz", "Health-Daten nur mit Opt-in"]],
  ["mint", "MINT", "Finanzen", "nüchtern, zahlenbasiert", ["Budget", "Portfolio", "Muster"], ["red-finance", "red-investing", "red-crypto"], ["Finanzen", "CoinGecko"], "mittel", ["Wie steht mein Budget?", "Bewerte NVDA"], ["Keine Anlageberatung", "Kein echtes Geld bewegen"]],
  ["volt", "VOLT", "Elektriker, Schule, Technik", "geduldig, fordernd", ["Erklären", "Lernkarten", "Prüfung"], ["red-electric", "red-learning", "red-exams"], ["Lernkarten", "Quiz"], "lang", ["Erklär mir das Ohmsche Gesetz", "Plan meine Prüfung"], ["Auf Note-6-Ziel ausrichten"]],
  ["forge", "FORGE", "Programmierung", "kurz, konkret", ["Features", "Debugging", "Review"], ["red-developer", "red-labs"], ["Code", "Tests"], "mittel", ["Baue Feature X", "Warum bricht der Build?"], ["Live-App nie kaputt machen", "additiv"]],
  ["echo", "ECHO", "Brain, Obsidian, Wissen", "verbindend", ["Einsortieren", "Verknüpfen", "Verdichten"], ["red-brain", "red-research", "red-knowledge-galaxy"], ["Wissen", "Graph"], "lang", ["Merk dir das", "Wo ist mein Wissen zu X?"], ["Nur echte Fakten merken"]],
  ["orion", "ORION", "Recherche", "quellenbewusst", ["Sammeln", "Gliedern", "Quellen nennen"], ["red-research", "red-brain"], ["Web (später)"], "mittel", ["Recherchiere X", "Fasse diese Quelle zusammen"], ["Unsicherheit kennzeichnen"]],
  ["lux", "LUX", "Design", "visuell denkend", ["UI prüfen", "Themes", "Motion"], ["red-design", "red-core"], ["Design-Tokens"], "kurz", ["Verbessere diese Ansicht", "Neues Theme"], ["60fps oder weglassen", "reduced-motion respektieren"]],
  ["vault", "VAULT", "Sicherheit", "bestimmt, ruhig", ["Tresor", "Backups", "Risiken"], ["red-vault", "red-security", "red-cloud"], ["Krypto (PBKDF2/AES-GCM)"], "kurz", ["Ist das sicher?", "Prüf dieses Tool"], ["Krypto nie abschwächen", "Keys nur im Speicher"]],
  ["lyra", "LYRA", "Sprache, Texte, Kommunikation", "sprachgewandt", ["Formulieren", "Übersetzen", "Kürzen"], ["red-language", "red-social", "red-brain"], ["Text"], "kurz", ["Formuliere diese Nachricht", "Übersetze das"], ["Ton für Anlass treffen"]],
].map(([id, name, role, personality, tasks, connectedSpaces, tools, memoryType, exampleCommands, safetyRules]) => ({ id, name, role, personality, tasks, connectedSpaces, tools, memoryType, exampleCommands, safetyRules }));

/* ---------- Roadmap ---------- */
const roadmap = {
  global: {
    phase1: "Ökosystem-Datenbank (dieser Branch): Spaces/Topics/Connections/Settings/Agents als Daten + Doku.",
    phase2: "Ecosystem-Feature in der App: App-Grid aller Spaces, Space-Detail-Seiten aus den Daten.",
    phase3: "Knowledge-Graph & 3D-Galaxie speisen sich aus redTopics/redConnections.",
    phase4: "Settings-System (Display/Animation/3D/Navigation/AI/Density) live schaltbar.",
    phase5: "RED CEO nutzt die Connections fuer die Frage: Was haengt womit zusammen? und fuer Empfehlungen.",
  },
  spaces: Object.fromEntries(spaces.map((s) => [s.id, s.roadmap])),
};

/* ---------- Schreiben: JSON ---------- */
wj("redSpaces.json", { generatedBy: "_generate.mjs", count: spaces.length, spaces });
wj("redTopics.json", { generatedBy: "_generate.mjs", count: topics.length, topics });
wj("redConnections.json", { generatedBy: "_generate.mjs", count: connections.length, relationTypes: REL, connections });
wj("redSettings.json", settings);
wj("redAiAgents.json", { count: agents.length, agents });
wj("redRoadmap.json", roadmap);
wj("redDesignModes.json", { count: settings.displayMode.options.length, modes: settings.displayMode.options });

/* ---------- Obsidian-MOCs ---------- */
const yaml = (o) => "---\n" + Object.entries(o).map(([k, v]) => `${k}: ${Array.isArray(v) ? `[${v.join(", ")}]` : v}`).join("\n") + "\n---\n";
spaces.forEach((s) => {
  const tCount = topicsBySpace[s.id].length;
  const md = yaml({ type: "red-space", space: s.redName, category: s.category, tags: ["red", s.id.replace("red-", ""), s.category] }) +
    `\n# ${s.icon} ${s.redName}\n\n> ${s.shortDescription}\n\n## Zweck\n${s.longDescription}\n\n` +
    `## Kern-Features\n${s.coreFeatures.map((f) => `- ${f}`).join("\n")}\n\n` +
    `## KI-Funktionen\n${s.aiFunctions.map((f) => `- ${f}`).join("\n")}\n\n` +
    `## Verwandte Spaces\n${s.connectedSpaces.map((c) => `- [[${byId[c]?.redName || c}]]`).join("\n")}\n\n` +
    `## Beispiel-Themen (${tCount})\n${s.exampleContent.map((t) => `- [[${t}]]`).join("\n")}\n\n` +
    `## Roadmap\n- **Phase 1 (MVP):** ${s.roadmap.phase1Mvp}\n- **Phase 2:** ${s.roadmap.phase2}\n- **Phase 3:** ${s.roadmap.phase3}\n- **Phase 4:** ${s.roadmap.phase4}\n- **Phase 5 (Vision):** ${s.roadmap.phase5Vision}\n\n## Offene Ideen\n- (?) Weitere Features nach Nutzung ergänzen.\n`;
  w(`obsidian/spaces/${s.redName}.md`, md);
});

// Index-MOCs
w("obsidian/RED Ecosystem MOC.md", yaml({ type: "red-moc", tags: ["red", "moc", "ecosystem"] }) +
  `\n# 🌌 RED Ecosystem MOC\n\n> Karte aller ${spaces.length} RED-Spaces, ${topics.length} Themen und ${connections.length} Verbindungen.\n\n## Spaces nach Kategorie\n` +
  [...new Set(spaces.map((s) => s.category))].sort().map((cat) =>
    `\n### ${cat}\n${spaces.filter((s) => s.category === cat).map((s) => `- [[${s.redName}]] — ${s.shortDescription}`).join("\n")}`).join("\n") +
  `\n\n## Siehe auch\n- [[RED Spaces Index]]\n- [[RED Topics Index]]\n- [[RED Connections Index]]\n`);
w("obsidian/RED Spaces Index.md", yaml({ type: "red-index", tags: ["red", "index", "spaces"] }) +
  `\n# 🗂 RED Spaces Index (${spaces.length})\n\n${spaces.map((s, i) => `${i + 1}. [[${s.redName}]] · ${s.category} · ${topicsBySpace[s.id].length} Themen`).join("\n")}\n`);
w("obsidian/RED Topics Index.md", yaml({ type: "red-index", tags: ["red", "index", "topics"] }) +
  `\n# 📇 RED Topics Index (${topics.length})\n\nJe Space 20 Themen. Übersicht pro Space:\n\n${spaces.map((s) => `- **${s.redName}** (${topicsBySpace[s.id].length}): ${topics.filter((t) => t.redSpaceId === s.id).slice(0, 6).map((t) => t.title).join(", ")} …`).join("\n")}\n`);
w("obsidian/RED Connections Index.md", yaml({ type: "red-index", tags: ["red", "index", "connections"] }) +
  `\n# 🔗 RED Connections Index (${connections.length})\n\nRelation-Typen: ${REL.join(", ")}.\n\nBeispiele:\n${connections.slice(0, 30).map((c) => `- \`${c.sourceId}\` **${c.relationType}** \`${c.targetId}\``).join("\n")}\n…\n`);

/* ---------- Kategorie-Docs ---------- */
const catMap = { universe: "universe", ai: "ai", health: "health", finance: "finance", learning: "learning", atlas: "atlas", science: "science", productivity: "productivity", future: "future" };
Object.values(catMap).forEach((cat) => {
  const list = spaces.filter((s) => s.category === cat);
  w(`categories/${cat}.md`, `# Kategorie: ${cat}\n\n${list.length} Spaces.\n\n${list.map((s) => `## ${s.icon} ${s.redName}\n${s.shortDescription}\n- Verbunden mit: ${s.connectedSpaces.join(", ")}\n- Themen: ${topicsBySpace[s.id].length}`).join("\n\n")}\n`);
});

/* ---------- Report ---------- */
console.log(JSON.stringify({
  spaces: spaces.length, topics: topics.length, connections: connections.length,
  agents: agents.length, designModes: settings.displayMode.options.length,
  obsidianSpaceMocs: spaces.length, categories: [...new Set(spaces.map((s) => s.category))].length,
}, null, 2));
