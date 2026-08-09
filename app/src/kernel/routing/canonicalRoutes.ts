import type { TabId } from "../../app/redOsSpaces";

const CANONICAL_ROUTES: Record<string, TabId> = {
  "/home": "dashboard",
  "/time": "kalender", "/time/calendar": "kalender", "/time/tasks": "fokus", "/time/plan": "wochenplan",
  "/knowledge": "knowledge", "/knowledge/notes": "knowledge", "/knowledge/brain": "wissensgraph",
  "/health": "health", "/health/training": "fitness", "/health/body": "gesundheit", "/health/nutrition": "ernaehrung", "/health/recovery": "wohl",
  "/finance": "finance", "/finance/transactions": "finance", "/finance/budgets": "budget",
  "/projects": "projects", "/projects/contacts": "kontakte", "/files": "documents", "/universe": "universum", "/ai": "aichat", "/system": "settings",
};

export function tabForCanonicalPath(path: string): { tab: TabId; path: string[] } | undefined {
  const normalized = `/${path.replace(/^#?\/?/, "").replace(/\/+$/, "")}`;
  const direct = CANONICAL_ROUTES[normalized];
  if (direct) return { tab: direct, path: [] };
  const note = normalized.match(/^\/knowledge\/notes\/([^/]+)$/);
  if (note) return { tab: "knowledge", path: [decodeURIComponent(note[1]!)] };
  const workout = normalized.match(/^\/health\/workout\/([^/]+)$/);
  if (workout) return { tab: "fitness", path: [decodeURIComponent(workout[1]!)] };
  const project = normalized.match(/^\/projects\/([^/]+)$/);
  if (project) return { tab: "projects", path: [decodeURIComponent(project[1]!)] };
  return undefined;
}

export function canonicalPathForTab(tab: TabId, path: readonly string[] = []): string | undefined {
  const base = Object.entries(CANONICAL_ROUTES).find(([, value]) => value === tab)?.[0];
  if (!base) return undefined;
  return path.length ? `${base}/${path.map(encodeURIComponent).join("/")}` : base;
}
