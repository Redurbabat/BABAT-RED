import { describe, expect, it } from "vitest";
import { DOMAINS } from "../registry/navigationRegistry";
import { SPACES } from "../registry/spaceRegistry";
import {
  parseRedRoute,
  routeForTab,
  routeHash,
  routeImAppModus,
} from "./redOsRouter";

describe("RED OS route registry", () => {
  it("keeps every space home route reachable", () => {
    for (const space of SPACES) {
      expect(parseRedRoute(`#/${space.id}`), `space ${space.id}`).toEqual({
        space: space.id,
        tab: space.tab,
      });
    }
  });

  it("keeps every domain module reachable through a direct route", () => {
    for (const domain of DOMAINS) {
      for (const module of domain.module) {
        expect(parseRedRoute(`#/${module.tab}`), `${domain.id}/${module.tab}`).not.toBeNull();
      }
    }
  });

  it("round-trips every registered domain module", () => {
    for (const domain of DOMAINS) {
      for (const module of domain.module) {
        const route = routeForTab(module.tab);
        expect(parseRedRoute(routeHash(route)), module.tab).toEqual(route);
      }
    }
  });

  it("rejects unknown routes", () => {
    expect(parseRedRoute("#/does-not-exist")).toBeNull();
  });

  it("preserves a module path and round-trips a Fitness deep link", () => {
    const route = routeForTab("fitness", ["plan"]);
    expect(routeHash(route)).toBe("#/health/fitness/plan");
    expect(parseRedRoute(routeHash(route))).toEqual(route);
    expect(parseRedRoute("#/fitness/plan")).toEqual(route);
  });

  it("decodes encoded path segments and rejects malformed or empty segments", () => {
    const route = routeForTab("fitness", ["meal prep", "Woche/A"]);
    expect(routeHash(route)).toBe("#/health/fitness/meal%20prep/Woche%2FA");
    expect(parseRedRoute(routeHash(route))).toEqual(route);
    expect(parseRedRoute("#/health/fitness//plan")).toBeNull();
    expect(parseRedRoute("#/health/fitness/%E0%A4%A")).toBeNull();
  });

  it("normalizes mismatched space/tab pairs to the tab's canonical space", () => {
    expect(parseRedRoute("#/finance/fitness/fortschritt")).toEqual({
      space: "health",
      tab: "fitness",
      path: ["fortschritt"],
    });
  });

  it("round-trips canonical product context independently from legacy ownership", () => {
    const timeTasks = routeForTab("fokus", [], "time");
    const projectTasks = routeForTab("fokus", [], "projects");
    expect(routeHash(timeTasks)).toBe("#/time/tasks");
    expect(routeHash(projectTasks)).toBe("#/projects/tasks");
    expect(parseRedRoute("#/time/tasks")).toEqual(timeTasks);
    expect(parseRedRoute("#/projects/tasks")).toEqual(projectTasks);
  });

  it("supports the independent Tools app home", () => {
    const tools = routeForTab("werkstaetten", [], "tools");
    expect(routeHash(tools)).toBe("#/tools");
    expect(parseRedRoute("#/tools")).toMatchObject({ domainId: "tools", tab: "werkstaetten" });
  });

  it("guards foreign routes in app mode and preserves same-domain routes", () => {
    expect(routeImAppModus(routeForTab("finance"), "fitness")).toEqual(
      routeForTab("fitness"),
    );
    expect(routeImAppModus(routeForTab("ernaehrung"), "fitness")).toEqual(
      routeForTab("ernaehrung"),
    );
  });
});
