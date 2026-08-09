import type { TabId } from "../../app/redOsSpaces";
import type { DomainId } from "../registry/domainRegistry";

export interface CanonicalRouteContext {
  domainId: DomainId;
  sectionId: string;
  tab: TabId;
  path: string[];
  canonicalPath: string;
}

type StaticRoute = Omit<CanonicalRouteContext, "path" | "canonicalPath">;

const CANONICAL_ROUTES: Record<string, StaticRoute> = {
  "/home": { domainId: "home", sectionId: "today", tab: "dashboard" },
  "/home/focus": { domainId: "home", sectionId: "focus", tab: "fokus" },
  "/time": { domainId: "time", sectionId: "today", tab: "kalender" },
  "/time/calendar": { domainId: "time", sectionId: "calendar", tab: "kalender" },
  "/time/tasks": { domainId: "time", sectionId: "tasks", tab: "fokus" },
  "/time/plan": { domainId: "time", sectionId: "plan", tab: "wochenplan" },
  "/knowledge": { domainId: "knowledge", sectionId: "notes", tab: "knowledge" },
  "/knowledge/notes": { domainId: "knowledge", sectionId: "notes", tab: "knowledge" },
  "/knowledge/brain": { domainId: "knowledge", sectionId: "brain", tab: "wissensgraph" },
  "/knowledge/learning": { domainId: "knowledge", sectionId: "learning", tab: "learning" },
  "/knowledge/school": { domainId: "knowledge", sectionId: "school", tab: "schule" },
  "/knowledge/languages": { domainId: "knowledge", sectionId: "languages", tab: "lexis" },
  "/knowledge/electric": { domainId: "knowledge", sectionId: "electric", tab: "elektriker" },
  "/knowledge/reader": { domainId: "knowledge", sectionId: "reader", tab: "reader" },
  "/health": { domainId: "health", sectionId: "overview", tab: "health" },
  "/health/training": { domainId: "health", sectionId: "training", tab: "fitness" },
  "/health/body": { domainId: "health", sectionId: "body", tab: "gesundheit" },
  "/health/nutrition": { domainId: "health", sectionId: "nutrition", tab: "ernaehrung" },
  "/health/recovery": { domainId: "health", sectionId: "recovery", tab: "wohl" },
  "/finance": { domainId: "finance", sectionId: "overview", tab: "finance" },
  "/finance/transactions": { domainId: "finance", sectionId: "transactions", tab: "finance" },
  "/finance/budgets": { domainId: "finance", sectionId: "budgets", tab: "budget" },
  "/finance/investments": { domainId: "finance", sectionId: "investments", tab: "investai" },
  "/projects": { domainId: "projects", sectionId: "overview", tab: "projects" },
  "/projects/tasks": { domainId: "projects", sectionId: "tasks", tab: "fokus" },
  "/projects/contacts": { domainId: "projects", sectionId: "overview", tab: "kontakte" },
  "/projects/boards": { domainId: "projects", sectionId: "boards", tab: "board" },
  "/files": { domainId: "files", sectionId: "recent", tab: "documents" },
  "/files/documents": { domainId: "files", sectionId: "documents", tab: "documents" },
  "/files/pdf": { domainId: "files", sectionId: "pdf", tab: "pdftools" },
  "/universe": { domainId: "universe", sectionId: "simulations", tab: "universum" },
  "/universe/world": { domainId: "universe", sectionId: "world", tab: "weltkarte" },
  "/universe/atlas": { domainId: "universe", sectionId: "atlas", tab: "atlas" },
  "/ai": { domainId: "ai", sectionId: "assistant", tab: "aichat" },
  "/ai/agents": { domainId: "ai", sectionId: "agents", tab: "council" },
  "/ai/automation": { domainId: "ai", sectionId: "automation", tab: "aiauto" },
  "/tools": { domainId: "tools", sectionId: "overview", tab: "werkstaetten" },
  "/tools/calculate": { domainId: "tools", sectionId: "calculate", tab: "toolrechner" },
  "/tools/engineering": { domainId: "tools", sectionId: "engineering", tab: "techlabs" },
  "/tools/text-code": { domainId: "tools", sectionId: "textCode", tab: "tooltext" },
  "/tools/everyday": { domainId: "tools", sectionId: "everyday", tab: "werkzeugkasten" },
  "/tools/audio": { domainId: "tools", sectionId: "audio", tab: "audionotiz" },
  "/tools/web": { domainId: "tools", sectionId: "web", tab: "vernetzt" },
  "/tools/games": { domainId: "tools", sectionId: "games", tab: "toolspiele" },
  "/system": { domainId: "system", sectionId: "settings", tab: "settings" },
  "/system/modules": { domainId: "system", sectionId: "modules", tab: "module" },
  "/system/diagnostics": { domainId: "system", sectionId: "diagnostics", tab: "diagnose" },
};

function normalize(path: string): string {
  return `/${path.replace(/^#?\/?/, "").replace(/\/+$/, "")}`;
}

function context(staticRoute: StaticRoute, canonicalPath: string, path: string[] = []): CanonicalRouteContext {
  return { ...staticRoute, path, canonicalPath };
}

function decodeSegment(value: string): string | undefined {
  try {
    const decoded = decodeURIComponent(value);
    const hasControlCharacter = [...decoded].some((character) => {
      const code = character.charCodeAt(0);
      return code <= 31 || code === 127;
    });
    return decoded && !hasControlCharacter ? decoded : undefined;
  } catch {
    return undefined;
  }
}

export function routeContextForCanonicalPath(path: string): CanonicalRouteContext | undefined {
  const normalized = normalize(path);
  const direct = CANONICAL_ROUTES[normalized];
  if (direct) return context(direct, normalized);
  const note = normalized.match(/^\/knowledge\/notes\/([^/]+)$/);
  const noteId = note ? decodeSegment(note[1]!) : undefined;
  if (noteId) return context(CANONICAL_ROUTES["/knowledge/notes"]!, normalized, [noteId]);
  const workout = normalized.match(/^\/health\/workout\/([^/]+)$/);
  const workoutId = workout ? decodeSegment(workout[1]!) : undefined;
  if (workoutId) return context(CANONICAL_ROUTES["/health/training"]!, normalized, [workoutId]);
  const project = normalized.match(/^\/projects\/([^/]+)$/);
  const projectId = project ? decodeSegment(project[1]!) : undefined;
  if (projectId) return context(CANONICAL_ROUTES["/projects"]!, normalized, [projectId]);
  return undefined;
}

export function tabForCanonicalPath(path: string): { tab: TabId; path: string[] } | undefined {
  const route = routeContextForCanonicalPath(path);
  return route ? { tab: route.tab, path: route.path } : undefined;
}

export function canonicalPathForContext(domainId: DomainId, sectionId: string, path: readonly string[] = []): string | undefined {
  const base = Object.entries(CANONICAL_ROUTES)
    .find(([, route]) => route.domainId === domainId && route.sectionId === sectionId)?.[0];
  if (!base) return undefined;
  return path.length ? `${base}/${path.map(encodeURIComponent).join("/")}` : base;
}

export function canonicalPathForTab(tab: TabId, path: readonly string[] = [], preferredDomainId?: DomainId): string | undefined {
  const base = Object.entries(CANONICAL_ROUTES)
    .find(([, route]) => route.tab === tab && (!preferredDomainId || route.domainId === preferredDomainId))?.[0];
  if (!base) return undefined;
  return path.length ? `${base}/${path.map(encodeURIComponent).join("/")}` : base;
}

export const canonicalRouteEntries = Object.entries(CANONICAL_ROUTES).map(([path, route]) => ({ path, ...route }));
