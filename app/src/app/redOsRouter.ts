import type { SpaceId, TabId } from "./redOsSpaces";
import { getSpace, spaceFromTab } from "./redOsSpaces";

export type RedRoute = {
  space: SpaceId;
  tab: TabId;
};

const VALID_SPACES: SpaceId[] = [
  "dashboard",
  "learning",
  "finance",
  "knowledge",
  "documents",
  "projects",
  "health",
  "alltag",
  "atlas",
  "council",
  "settings",
  "intima",
  "discover",
  "memory",
  "metro",
  "museum",
  "lab",
  "story",
  "persona",
  "datenschutz",
  "explorer",
  "puzzle",
  "tutor",
  "automationen",
  "arena",
  "lernlabor",
  "werkstatt",
  "sprachlabor",
  "budget",
  "fokus",
  "wohl",
  "alltaghelfer",
  "suche",
  "wrapped",
  "erfolge",
  "pings",
  "neu",
  "palette",
  "konjugation",
  "sprachreport",
  "wochenplan",
  "anatomy",
  "space",
  "earth",
  "ocean",
  "galerie",
  "city",
  "workshop",
  "garage",
  "engineer",
  "electric",
  "labor",
  "robotics",
  "drone",
  "builder",
  "home3d",
  "survival",
  "verbunden",
  "digitaltwin",
  "weltkarte",
];

const VALID_TABS: TabId[] = [
  "studio",
  "home",
  "dashboard",
  "learning",
  "finance",
  "knowledge",
  "documents",
  "projects",
  "health",
  "alltag",
  "council",
  "settings",
  "gewohnheiten",
  "ziele",
  "buecher",
  "einkaufsliste",
  "kontakte",
  "notfall",
  "tagebuch",
  "flashcards",
  "rezepte",
  "auto",
  "erinnerungen",
  "kalender",
  "baustelle",
  "schule",
  "sprachen",
  "elektriker",
  "passwort",
  "statistik",
  "lernen",
  "finanzen",
  "investai",
  "wissen",
  "redai",
  "dokumente",
  "gesundheit",
  "einstellungen",
  "atlas",
  "universe",
  "singularity",
  "simulator",
  "creator",
  "missionen",
  "rat",
  "autopilot",
  "wissensgraph",
  "gargantua",
  "lexis",
  "recall",
  "exam",
  "path",
  "lernstoff",
  "intima",
  "discover",
  "memory",
  "metro",
  "museum",
  "persona",
  "datenschutz",
  "explorer",
  "puzzle",
  "tutor",
  "automationen",
  "arena",
  "lernlabor",
  "werkstatt",
  "sprachlabor",
  "budget",
  "fokus",
  "wohl",
  "alltaghelfer",
  "suche",
  "wrapped",
  "erfolge",
  "pings",
  "neu",
  "palette",
  "konjugation",
  "sprachreport",
  "wochenplan",
  "anatomy",
  "space",
  "earth",
  "ocean",
  "galerie",
  "city",
  "workshop",
  "garage",
  "engineer",
  "electric",
  "labor",
  "robotics",
  "drone",
  "builder",
  "home3d",
  "survival",
  "verbunden",
  "digitaltwin",
  "reasoning",
  "zweitgehirn",
  "memoryrank",
  "dna",
  "verbindungen",
  "pflege",
  "luecken",
  "widerspruch",
  "chancen",
  "zins",
  "wiki",
  "handbuch",
  "zukunft",
  "mentor",
  "muster",
  "lesestoff",
  "gedankenkette",
  "essenz",
  "zwilling",
  "zeitmaschine",
  "energie",
  "entscheidung",
  "ops",
  "trust",
  "conductor",
  "redos",
  "redmax",
  "skills",
  "realm",
  "autokarten",
  "zeitkapsel",
  "pruefungscoach",
  "lernheute",
  "schuleelektro",
  "lernwerkstatt",
  "gym",
  "koerper",
  "wohlprivat",
  "sicherheit",
  "aichat",
  "aimax",
  "aiauto",
  "aiwerkzeuge",
  "notizen",
  "denknetz",
  "brainanalyse",
  "braincoach",
  "rueckblick",
  "kompass",
  "unterwegs",
  "homemehr",
  "planung",
  "vorhaben",
  "haushalt",
  "routinen",
  "werkstaetten",
  "techlabs",
  "vernetzt",
  "universum",
  "welten",
  "naturwelten",
  "look",
  "system",
  "schutz",
  "wochenfilm",
  "ecosystem",
  "sidecars",
  "crawl",
  "pdftools",
  "webagent",
  "redcode",
  "inventar",
  "challenges",
  "lifegps",
  "lexisstats",
  "lexisgraph",
  "schaltsim",
  "voltarena",
  "fehlerlog",
  "prompts",
  "versionen",
  "module",
  "reisen",
  "business",
  "wordgalaxy",
  "mealplan",
  "contentplan",
  "leistung",
  "tradingjournal",
  "papierkorb",
  "kontrolle",
  "diagnose",
  "board",
  "reader",
  "audionotiz",
  "music",
  "weltkarte",
];

function isSpaceId(value: string | undefined): value is SpaceId {
  return !!value && VALID_SPACES.includes(value as SpaceId);
}

function isTabId(value: string | undefined): value is TabId {
  return !!value && VALID_TABS.includes(value as TabId);
}

export function parseRedRoute(hash = window.location.hash): RedRoute | null {
  const raw = hash.replace(/^#\/?/, "").trim();
  if (!raw) return null;

  const [spacePart, tabPart] = raw.split("/").filter(Boolean);
  if (isSpaceId(spacePart)) {
    const fallbackTab = getSpace(spacePart).tab;
    const tab = isTabId(tabPart) ? tabPart : fallbackTab;
    return { space: spacePart, tab };
  }

  if (isTabId(spacePart)) {
    return { space: spaceFromTab(spacePart), tab: spacePart };
  }

  return null;
}

export function routeForTab(tab: TabId): RedRoute {
  return { space: spaceFromTab(tab), tab };
}

export function routeForSpace(space: SpaceId): RedRoute {
  return { space, tab: getSpace(space).tab };
}

export function routeHash(route: RedRoute): string {
  const spaceHome = getSpace(route.space).tab;
  return route.tab === spaceHome ? `#/${route.space}` : `#/${route.space}/${route.tab}`;
}

export function writeRoute(route: RedRoute, replace = false) {
  const nextHash = routeHash(route);
  const nextUrl = `${window.location.pathname}${window.location.search}${nextHash}`;
  if (window.location.hash === nextHash) return;
  if (replace) {
    window.history.replaceState(null, "", nextUrl);
  } else {
    window.history.pushState(null, "", nextUrl);
  }
}
