import type { GraphPalette, GraphStil, UniKante } from "./UniversumGraph";

export type GraphWorkspace = {
  id: string;
  name: string;
  style: GraphStil;
  palette: GraphPalette;
  motion: number;
  focusDepth: number;
  hiddenRelations: UniKante["art"][];
  createdAt: string;
};

const STORAGE_KEY = "redOs.graphWorkspaces.v1";
const MAX_WORKSPACES = 6;

export function loadGraphWorkspaces(): GraphWorkspace[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isWorkspace).slice(0, MAX_WORKSPACES);
  } catch { return []; }
}

export function saveGraphWorkspace(workspace: Omit<GraphWorkspace, "id" | "createdAt">): GraphWorkspace[] {
  const next: GraphWorkspace = {
    ...workspace,
    id: `workspace-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  const all = [next, ...loadGraphWorkspaces()].slice(0, MAX_WORKSPACES);
  persist(all);
  return all;
}

export function deleteGraphWorkspace(id: string): GraphWorkspace[] {
  const all = loadGraphWorkspaces().filter((workspace) => workspace.id !== id);
  persist(all);
  return all;
}

function persist(workspaces: GraphWorkspace[]): void {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(workspaces)); } catch { /* Session-only */ }
}

function isWorkspace(value: unknown): value is GraphWorkspace {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<GraphWorkspace>;
  return typeof candidate.id === "string" && typeof candidate.name === "string"
    && typeof candidate.style === "string" && typeof candidate.palette === "string"
    && typeof candidate.motion === "number" && typeof candidate.focusDepth === "number"
    && Array.isArray(candidate.hiddenRelations);
}
