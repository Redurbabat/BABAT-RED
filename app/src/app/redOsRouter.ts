import type { SpaceId, TabId } from "./redOsSpaces";
import { getSpace, spaceFromTab } from "./redOsSpaces";
import { domainVonTab } from "../registry/navigationRegistry";
import { domainRegistry, type DomainId } from "../kernel/registry/domainRegistry";
import { canonicalPathForContext, routeContextForCanonicalPath } from "../kernel/routing/canonicalRoutes";

export type RedRoute = {
  space: SpaceId;
  tab: TabId;
  /** Product context is independent from the legacy renderer ownership. */
  domainId?: DomainId;
  sectionId?: string;
  /** Optionale modulinterne Route, z. B. `["plan"]` bei RED Fitness. */
  path?: string[];
};

export const RED_ROUTE_CHANGE_EVENT = "red-route-change";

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
  "mediastudio",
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
  "kalenderheute",
  "kalenderwoche",
  "kalendermonat",
  "kalenderagenda",
  "kalenderjahr",
  "kalenderanalyse",
  "baustelle",
  "schule",
  "sprachen",
  "elektriker",
  "passwort",
  "statistik",
  "lernen",
  "finanzen",
  "investai",
  "sparziel",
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
  "loop",
  "redos",
  "redmax",
  "skills",
  "toolcall",
  "realm",
  "autokarten",
  "zeitkapsel",
  "pruefungscoach",
  "lernheute",
  "schuleelektro",
  "lernwerkstatt",
  "gym",
  "fitness",
  "ernaehrung",
  "koerper",
  "atem",
  "kraftrechner",
  "promille",
  "schlafrechner",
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
  "countdowns",
  "lesezeichen",
  "geschenke",
  "watchlist",
  "kino",
  "radio",
  "papers",
  "codestudio",
  "opensea",
  "satelliten",
  "litmap",
  "blackhole",
  "feiertage",
  "mitarbeiter",
  "unterwegs",
  "homemehr",
  "unterhaltung",
  "toolrechner",
  "tooltext",
  "toolspiele",
  "projarbeit",
  "healthrechner",
  "welten3d",
  "planung",
  "vorhaben",
  "arbeitszeit",
  "checklisten",
  "offerte",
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
  "rechner",
  "zufall",
  "texttools",
  "farben",
  "timer",
  "teiler",
  "zahlen",
  "umrechner",
  "kopfrechnen",
  "zeitzonen",
  "geometrie",
  "statrechner",
  "bruch",
  "datum",
  "codierer",
  "massstab",
  "metronom",
  "buchstabieren",
  "koordinaten",
  "passwortpruefer",
  "noten",
  "textbausteine",
  "jass",
  "werkzeugkasten",
  "iban",
  "dart",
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
  "geraete",
  "board",
  "datenbank",
  "reader",
  "sprachpakete",
  "fotovokabeln",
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

function containsControlCharacters(value: string): boolean {
  return Array.from(value).some((character) => {
    const codePoint = character.codePointAt(0) ?? 0;
    return codePoint <= 31 || codePoint === 127;
  });
}

function dekodierePfad(teile: readonly string[]): string[] | null {
  const pfad: string[] = [];
  for (const teil of teile) {
    if (!teil) return null;
    try {
      const dekodiert = decodeURIComponent(teil);
      if (!dekodiert || containsControlCharacters(dekodiert)) return null;
      pfad.push(dekodiert);
    } catch {
      return null;
    }
  }
  return pfad;
}

export function parseRedRoute(hash = window.location.hash): RedRoute | null {
  const raw = hash.replace(/^#\/?/, "").trim();
  if (!raw) return null;

  const [spacePart, tabPart, ...rest] = raw.split("/");
  if (isSpaceId(spacePart) && (tabPart === undefined || isTabId(tabPart))) {
    const fallbackTab = getSpace(spacePart).tab;
    const tab = isTabId(tabPart) ? tabPart : fallbackTab;
    const path = isTabId(tabPart) ? dekodierePfad(rest) : [];
    if (path === null) return null;
    return {
      // Ein Tab gehört immer zu genau einem kanonischen Space. Fremde Paare
      // wie #/finance/fitness werden beim nächsten Write auf health korrigiert.
      space: spaceFromTab(tab),
      tab,
      ...(path.length ? { path } : {}),
    };
  }

  const canonical = routeContextForCanonicalPath(raw);
  if (canonical) {
    return {
      space: spaceFromTab(canonical.tab),
      tab: canonical.tab,
      domainId: canonical.domainId,
      sectionId: canonical.sectionId,
      ...(canonical.path.length ? { path: canonical.path } : {}),
    };
  }

  if (isTabId(spacePart)) {
    const pathTeile = tabPart === undefined ? [] : [tabPart, ...rest];
    const path = dekodierePfad(pathTeile);
    if (path === null) return null;
    return {
      space: spaceFromTab(spacePart),
      tab: spacePart,
      ...(path.length ? { path } : {}),
    };
  }

  return null;
}

export function routeForTab(tab: TabId, path: readonly string[] = [], domainId?: DomainId): RedRoute {
  const section = domainId
    ? domainRegistry[domainId].sections.find((candidate) => candidate.legacyTab === tab)
    : undefined;
  return {
    space: spaceFromTab(tab),
    tab,
    ...(domainId && section ? { domainId, sectionId: section.id } : {}),
    ...(path.length ? { path: [...path] } : {}),
  };
}

export function routeForSpace(space: SpaceId): RedRoute {
  return { space, tab: getSpace(space).tab };
}

export function routeHash(route: RedRoute): string {
  if (route.domainId && route.sectionId) {
    const canonical = canonicalPathForContext(route.domainId, route.sectionId, route.path);
    if (canonical) return `#${canonical}`;
  }
  const spaceHome = getSpace(route.space).tab;
  const path = (route.path ?? []).map((segment) => {
    if (!segment || containsControlCharacters(segment)) {
      throw new Error("Ungültiges internes Routensegment.");
    }
    return encodeURIComponent(segment);
  }).join("/");
  if (!path && route.tab === spaceHome) return `#/${route.space}`;
  return `#/${route.space}/${route.tab}${path ? `/${path}` : ""}`;
}

/** Erzwingt im Einzel-App-Modus dieselbe Domain und bewahrt interne Pfade. */
export function routeImAppModus(
  route: RedRoute,
  aktiveApp: "alle" | TabId,
): RedRoute {
  if (aktiveApp === "alle") return route;
  return domainVonTab(route.tab).id === domainVonTab(aktiveApp).id
    ? route
    : routeForTab(aktiveApp);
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
  // pushState/replaceState lösen selbst kein popstate/hashchange aus.
  // Dieses Ereignis hält App-Shell und modulinterne Router synchron.
  window.dispatchEvent(new Event(RED_ROUTE_CHANGE_EVENT));
}
