import { DOMAINS } from "../../registry/navigationRegistry";
import type { TabId } from "../redOsSpaces";

/* ============================================================
 * 🤫 RED Quiet Shell — fünf Wege statt zwölf
 *
 * BABAT RED hat nicht zu wenig Funktionen, sondern zu viele
 * gleichzeitig sichtbare. Diese Datei ist die Antwort darauf:
 * die zwölf gewachsenen Bereiche werden auf FÜNF permanente
 * Wege verdichtet.
 *
 *   Heute · Lernen · Wissen · Körper · Mehr
 *
 * Nichts verschwindet. Jeder der zwölf Bereiche wohnt in genau
 * einem Weg (Test deckt das ab), jedes der 263 Module bleibt über
 * seinen Weg, über „Mehr", über die Suche und über seinen alten
 * Deep-Link erreichbar. Es ist eine Anzeigeschicht, keine neue
 * Datenwelt: Routing, TabIds und Registry bleiben unangetastet.
 *
 * Die zweite Ebene zeigt bewusst WENIGE Einträge je Weg. Alles
 * Weitere erscheint erst, wenn der Bereich geöffnet ist — oder
 * über Suche und App-Bibliothek.
 * ============================================================ */

export type QuietAreaId = "heute" | "lernen" | "wissen" | "koerper" | "mehr";

/** Ein Eintrag der zweiten Ebene. `tab` ist eine echte Route. */
export interface QuietEntry {
  tab: TabId;
  label: string;
  /** Legacy-Domäne — nur für das Symbol. */
  legacyDomainId: string;
}

export interface QuietArea {
  id: QuietAreaId;
  label: string;
  /** Ein Satz, der sagt, wofür der Weg da ist. */
  hinweis: string;
  /** Wohin der Klick auf den Weg führt. `null` = öffnet die App-Bibliothek. */
  entryTab: TabId | null;
  /** Welche der gewachsenen Bereiche hier wohnen (für die aktive Markierung). */
  legacyDomainIds: readonly string[];
  /** Symbol: wir ziehen es aus der bestehenden Bereichs-Symbolik, damit die
   * Shell kein einziges zusätzliches Icon-Bündel laden muss. */
  iconDomainId: string;
  /** Bereichsfarbe — dieselbe, die der gewachsene Bereich schon hatte. */
  accent: string;
  /** Die sichtbare zweite Ebene. */
  entries: readonly QuietEntry[];
}

/** Die Farbe des gewachsenen Bereichs — nicht neu erfunden, nur übernommen. */
function farbe(legacyDomainId: string): string {
  return DOMAINS.find((item) => item.id === legacyDomainId)?.accent ?? "var(--red-brand)";
}

function eintrag(legacyDomainId: string, tab: string, label?: string): QuietEntry {
  const domain = DOMAINS.find((item) => item.id === legacyDomainId);
  const modul = domain?.module.find((item) => item.tab === tab);
  return { tab: tab as TabId, label: label ?? modul?.label ?? tab, legacyDomainId };
}

export const QUIET_AREAS: readonly QuietArea[] = [
  {
    id: "heute",
    iconDomainId: "home",
    accent: farbe("home"),
    label: "Heute",
    hinweis: "Dein Tag: Termine, Aufgaben, Erinnerungen.",
    entryTab: "dashboard" as TabId,
    legacyDomainIds: ["home", "calendar"],
    entries: [
      eintrag("home", "dashboard", "Heute"),
      eintrag("calendar", "kalender", "Kalender"),
      eintrag("projects", "fokus", "Aufgaben"),
      eintrag("projects", "wochenplan", "Plan"),
      eintrag("home", "rueckblick", "Rückblick"),
    ],
  },
  {
    id: "lernen",
    iconDomainId: "learning",
    accent: farbe("learning"),
    label: "Lernen",
    hinweis: "Schule, Elektriker, Sprachen, Karten und Prüfungen.",
    entryTab: "learning" as TabId,
    legacyDomainIds: ["learning"],
    entries: [
      eintrag("learning", "learning", "Übersicht"),
      eintrag("learning", "lernheute", "Heute fällig"),
      eintrag("learning", "schule", "Schule"),
      eintrag("learning", "elektriker", "Elektriker"),
      eintrag("learning", "sprachen", "Sprachen"),
      eintrag("learning", "flashcards", "Karten"),
      eintrag("learning", "exam", "Prüfung"),
    ],
  },
  {
    id: "wissen",
    iconDomainId: "brain",
    accent: farbe("brain"),
    label: "Wissen",
    hinweis: "Notizen, Brain, Dokumente und Projekte.",
    entryTab: "notizen" as TabId,
    legacyDomainIds: ["brain", "documents", "projects"],
    entries: [
      eintrag("brain", "notizen", "Notizen"),
      eintrag("brain", "wissensgraph", "Brain"),
      eintrag("documents", "dokumente", "Dokumente"),
      eintrag("documents", "pdftools", "PDF"),
      eintrag("projects", "projects", "Projekte"),
      eintrag("projects", "baustelle", "Baustelle"),
    ],
  },
  {
    id: "koerper",
    iconDomainId: "health",
    accent: farbe("health"),
    label: "Körper",
    hinweis: "Training, Ernährung, Schlaf und Werte.",
    entryTab: "health" as TabId,
    legacyDomainIds: ["health"],
    entries: [
      eintrag("health", "health", "Übersicht"),
      eintrag("health", "fitness", "Fitness"),
      eintrag("health", "gym", "Gym"),
      eintrag("health", "gesundheit", "Körperwerte"),
      eintrag("health", "ernaehrung", "Ernährung"),
      eintrag("health", "wohl", "Erholung"),
    ],
  },
  {
    id: "mehr",
    iconDomainId: "tools",
    accent: farbe("tools"),
    label: "Mehr",
    hinweis: "Alle weiteren Apps — Finanzen, Universe, KI, Werkzeuge, System.",
    entryTab: null,
    legacyDomainIds: ["finance", "universe", "ai", "tools", "settings"],
    entries: [
      eintrag("finance", "finanzen", "Finanzen"),
      eintrag("universe", "universum", "Universe"),
      eintrag("ai", "aichat", "KI"),
      eintrag("tools", "werkstaetten", "Werkzeuge"),
      eintrag("settings", "settings", "Einstellungen"),
    ],
  },
] as const;

/** Welcher Weg gehört zu diesem gewachsenen Bereich? */
export function areaForLegacyDomain(legacyDomainId: string): QuietArea {
  return QUIET_AREAS.find((area) => area.legacyDomainIds.includes(legacyDomainId)) ?? QUIET_AREAS[4];
}

/** Welcher Weg gehört zu diesem Tab? Erst über die Einträge, dann über den Bereich. */
export function areaForTab(tab: TabId, legacyDomainId?: string): QuietArea {
  const direkt = QUIET_AREAS.find((area) => area.entries.some((entry) => entry.tab === tab));
  if (direkt) return direkt;
  if (legacyDomainId) return areaForLegacyDomain(legacyDomainId);
  const domain = DOMAINS.find((item) => item.module.some((modul) => modul.tab === tab));
  return domain ? areaForLegacyDomain(domain.id) : QUIET_AREAS[4];
}

/** Wie der Weg vorgelesen wird. „Mehr" allein sagt niemandem, was passiert. */
export function wegBeschriftung(weg: QuietArea): string {
  return weg.entryTab === null ? "Mehr — alle Apps" : weg.label;
}
