export const FITNESS_VIEW_IDS = [
  "heute",
  "ernaehrung",
  "plan",
  "rezepte",
  "einkauf",
  "vorrat",
  "prep",
  "fortschritt",
  "training",
  "settings",
] as const;

export type FitnessViewId = (typeof FITNESS_VIEW_IDS)[number];

export type FitnessViewDefinition = {
  id: FitnessViewId;
  label: string;
  shortLabel: string;
  icon: string;
  gruppe: "primaer" | "mehr";
  beschreibung: string;
};

export const FITNESS_DEFAULT_VIEW: FitnessViewId = "heute";
export const FITNESS_VIEW_STORAGE_KEY = "redOs.fitnessAnsicht";

export const FITNESS_VIEWS: readonly FitnessViewDefinition[] = [
  {
    id: "heute",
    label: "Heute",
    shortLabel: "Heute",
    icon: "🎯",
    gruppe: "primaer",
    beschreibung: "Tagesziele und aktuelle Signale",
  },
  {
    id: "ernaehrung",
    label: "Ernährung",
    shortLabel: "Ernährung",
    icon: "🍽️",
    gruppe: "mehr",
    beschreibung: "Plan und Tagesernährung",
  },
  {
    id: "plan",
    label: "Plan",
    shortLabel: "Plan",
    icon: "📅",
    gruppe: "primaer",
    beschreibung: "14-Tage-Zyklus und Planung",
  },
  {
    id: "rezepte",
    label: "Rezepte",
    shortLabel: "Rezepte",
    icon: "🍳",
    gruppe: "mehr",
    beschreibung: "Rezepte und Makros",
  },
  {
    id: "einkauf",
    label: "Einkauf",
    shortLabel: "Einkauf",
    icon: "🛒",
    gruppe: "primaer",
    beschreibung: "Wochenliste und Bedarf",
  },
  {
    id: "vorrat",
    label: "Vorrat",
    shortLabel: "Vorrat",
    icon: "📦",
    gruppe: "mehr",
    beschreibung: "Bestand und Reservierungen",
  },
  {
    id: "prep",
    label: "Meal Prep",
    shortLabel: "Meal Prep",
    icon: "🥣",
    gruppe: "mehr",
    beschreibung: "Vorbereitung am Sonntag und Mittwoch",
  },
  {
    id: "fortschritt",
    label: "Fortschritt",
    shortLabel: "Fortschritt",
    icon: "📈",
    gruppe: "primaer",
    beschreibung: "Gewicht, Körper und Trends",
  },
  {
    id: "training",
    label: "Training",
    shortLabel: "Training",
    icon: "💪",
    gruppe: "mehr",
    beschreibung: "Gym, Pläne und Workouts",
  },
  {
    id: "settings",
    label: "Einstellungen",
    shortLabel: "Einstellungen",
    icon: "⚙️",
    gruppe: "mehr",
    beschreibung: "Ziele, Einheiten und Datenschutz",
  },
] as const;

const FITNESS_VIEW_SET = new Set<string>(FITNESS_VIEW_IDS);
const FITNESS_VIEW_MAP = new Map(FITNESS_VIEWS.map((view) => [view.id, view]));

export function istFitnessViewId(value: unknown): value is FitnessViewId {
  return typeof value === "string" && FITNESS_VIEW_SET.has(value);
}

export function fitnessViewMeta(id: FitnessViewId): FitnessViewDefinition {
  return FITNESS_VIEW_MAP.get(id) ?? FITNESS_VIEWS[0];
}

export function leseFitnessView(
  storage: Pick<Storage, "getItem" | "removeItem"> = localStorage,
): FitnessViewId {
  try {
    const value = storage.getItem(FITNESS_VIEW_STORAGE_KEY);
    if (istFitnessViewId(value)) return value;
    if (value !== null) storage.removeItem(FITNESS_VIEW_STORAGE_KEY);
  } catch {
    // Private/volle Browser-Speicher dürfen die Navigation nie blockieren.
  }
  return FITNESS_DEFAULT_VIEW;
}

export function merkeFitnessView(
  view: FitnessViewId,
  storage: Pick<Storage, "setItem"> = localStorage,
): void {
  try {
    storage.setItem(FITNESS_VIEW_STORAGE_KEY, view);
  } catch {
    // Die URL bleibt die Quelle; Persistenz ist nur Komfort.
  }
}

export type FitnessViewAufloesung = {
  view: FitnessViewId;
  quelle: "route" | "storage" | "default";
  kanonisch: boolean;
};

/**
 * Ein gültiger Deep Link gewinnt vor dem gespeicherten Wert. Eine leere Route
 * übernimmt den validierten letzten Wert; ungültige/zu lange Routen fallen
 * bewusst auf „Heute“ zurück.
 */
export function fitnessViewAusPfad(
  path: readonly string[] | undefined,
  gespeichert: FitnessViewId = FITNESS_DEFAULT_VIEW,
): FitnessViewAufloesung {
  if (!path?.length) {
    return {
      view: gespeichert,
      quelle: gespeichert === FITNESS_DEFAULT_VIEW ? "default" : "storage",
      kanonisch: false,
    };
  }
  if (path.length === 1 && istFitnessViewId(path[0])) {
    return { view: path[0], quelle: "route", kanonisch: true };
  }
  return {
    view: FITNESS_DEFAULT_VIEW,
    quelle: "default",
    kanonisch: false,
  };
}

export function fitnessViewPfad(view: FitnessViewId): [FitnessViewId] {
  return [view];
}
