import { describe, expect, it } from "vitest";
import { canonicalPathForContext, canonicalPathForTab, routeContextForCanonicalPath, tabForCanonicalPath } from "./canonicalRoutes";

describe("canonicalRoutes", () => {
  it("löst 2031-Domänenrouten auf", () => {
    expect(tabForCanonicalPath("/time/tasks")?.tab).toBe("fokus");
    expect(tabForCanonicalPath("/health/training")?.tab).toBe("fitness");
  });
  it("bewahrt stabile Detail-IDs", () => {
    expect(tabForCanonicalPath("/projects/abc-123")).toEqual({ tab: "projects", path: ["abc-123"] });
    expect(canonicalPathForTab("dashboard")).toBe("/home");
  });

  it("bewahrt den Produktkontext unabhaengig vom Legacy-Tab", () => {
    expect(routeContextForCanonicalPath("/time/tasks")).toMatchObject({ domainId: "time", sectionId: "tasks", tab: "fokus" });
    expect(routeContextForCanonicalPath("/projects/tasks")).toMatchObject({ domainId: "projects", sectionId: "tasks", tab: "fokus" });
    expect(canonicalPathForContext("time", "tasks")).toBe("/time/tasks");
    expect(canonicalPathForTab("fokus", [], "projects")).toBe("/projects/tasks");
  });

  it("stellt alle elf App-Homes bereit", () => {
    const homes = ["home", "time", "knowledge", "health", "finance", "projects", "files", "universe", "ai", "tools", "system"];
    expect(homes.every((domain) => routeContextForCanonicalPath(`/${domain}`))).toBe(true);
  });
});
