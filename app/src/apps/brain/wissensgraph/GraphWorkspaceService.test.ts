import { describe, it, expect, beforeEach } from "vitest";
import { loadGraphWorkspaces, saveGraphWorkspace, deleteGraphWorkspace, type GraphWorkspace } from "./GraphWorkspaceService";

/* Graph-Workspaces (gespeicherte Welt-Ansichten) leben in localStorage, Cap 6,
 * mit Validierung. Tests sichern Speichern/Laden/Löschen und die Kappe. */

const NEU = (name: string): Omit<GraphWorkspace, "id" | "createdAt"> => ({
  name, style: "galaxy", palette: "standard", motion: 1, focusDepth: 2, hiddenRelations: [],
});

beforeEach(() => localStorage.removeItem("redOs.graphWorkspaces.v1"));

describe("Graph-Workspaces", () => {
  it("startet leer", () => {
    expect(loadGraphWorkspaces()).toEqual([]);
  });

  it("speichert mit generierter id + createdAt und lädt wieder", () => {
    const liste = saveGraphWorkspace(NEU("Meine Welt"));
    expect(liste).toHaveLength(1);
    expect(liste[0].name).toBe("Meine Welt");
    expect(liste[0].id).toBeTruthy();
    expect(liste[0].createdAt).toBeTruthy();
    expect(loadGraphWorkspaces()).toHaveLength(1);
  });

  it("kappt auf maximal 6 Workspaces (neueste vorne)", () => {
    let liste: GraphWorkspace[] = [];
    for (let i = 0; i < 8; i++) liste = saveGraphWorkspace(NEU(`W${i}`));
    expect(liste).toHaveLength(6);
    expect(liste[0].name).toBe("W7");
  });

  it("löscht einen Workspace per id", () => {
    const liste = saveGraphWorkspace(NEU("Weg"));
    const rest = deleteGraphWorkspace(liste[0].id);
    expect(rest).toEqual([]);
    expect(loadGraphWorkspaces()).toEqual([]);
  });
});
